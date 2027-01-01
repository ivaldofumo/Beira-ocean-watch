"""Daily verification, UTC. Archive regional observations, never replace missing measurements by zero."""
import json, math, statistics as st, urllib.request, csv
from datetime import datetime as D, timedelta, timezone
from pathlib import Path
from collections import defaultdict
from bisect import bisect_right
import netCDF4 as nc
import numpy as np

root=Path('avaliacao-sumativa/data/latest/monitor')
out=root/'verification'
utc=timezone.utc
now=D.now(utc)
base='https://coastwatch.noaa.gov/data/pub0010/lsa/johnk/coastwatch/'
def read(p,default=None):
    return json.loads(p.read_text()) if p.exists() else default

def satellite(m,day):
    name=m+'_'+day
    dest=out/(name+'.json')
    if dest.exists():return read(dest)
    with urllib.request.urlopen(base+m+'/'+name+'.nc', timeout=25) as response:
        raw=response.read()
    with nc.Dataset(name,memory=raw) as d:
        if d['swh'].units!='m':raise ValueError('unit')
        x,y,h,t=[d[k][:].astype(float).filled(np.nan) for k in ('lon','lat','swh','time')]
        if not len(t):raise ValueError('empty')
        ix=np.where((x>32)&(x<45)&(y>-28)&(y<-10)&(h>=0)&(h<25)&np.isfinite(t))[0]
        rows=[]
        for i in ix:
            dt=nc.num2date(t[i],d['time'].units,only_use_cftime_datetimes=False).replace(tzinfo=utc)
            if dt.strftime('%Y%m%d')==day and dt<=now:
                rows.append([dt.isoformat(),float(x[i]),float(y[i]),round(float(h[i]),3)])
    if day<now.strftime('%Y%m%d'):dest.write_text(json.dumps(rows))
    return rows

def distance(x,y,a,b):
    r=math.radians
    return 12742*math.asin(math.sqrt(math.sin(r(y-b)/2)**2+math.cos(r(y))*math.cos(r(b))*math.sin(r(x-a)/2)**2))

def match(data,obs):
    start=D.fromisoformat(data['at'])
    times=[D.fromisoformat(v) for v in data['times']]
    for kind,source,t,x,y,val,pressure in obs:
        if not start<t<=min(now,times[-1]+timedelta(minutes=90)):continue
        j=min(range(len(times)),key=lambda j:abs(times[j]-t))
        valid=times[j]
        minutes=abs((valid-t).total_seconds())/60
        hours=(valid-start).total_seconds()/3600
        if minutes>90 or not 0<hours<=168:continue
        p=min(data['points'],key=lambda p:distance(x,y,*p[1:3]))
        km=distance(x,y,*p[1:3])
        v=p[3 if kind=='Hs' else 4][j]
        if km>25 or v is None:continue
        yield [kind,source,start.isoformat(),valid.isoformat(),math.ceil(hours/24),p[1],p[2],v/100,t.isoformat(),x,y,val,pressure,km,minutes]

def scores(rows):
    if not rows:return '0 | — | — | — | — | —'
    x,y=zip(*rows)
    e=[a-b for a,b in rows]
    m=st.mean
    def fmt(v):return '—' if v is None else f'{v:.3f}'.replace('.',',')
    return ' | '.join([str(len(rows))]+[fmt(i) for i in (m(e),m(map(abs,e)),math.sqrt(m(v*v for v in e)),st.pstdev(e)/m(y) if m(y)>0 else None,st.correlation(x,y) if len(rows)>2 and min(st.pstdev(x),st.pstdev(y))>0 else None)])

def main():
    out.mkdir(exist_ok=True)
    files=sorted((root/'forecasts').glob('*.json'))
    if not files:raise RuntimeError('Sem previsões arquivadas')
    latest={p.stem[:8]:p for p in files}
    obs=[]
    errors=[]
    first=max(D.strptime(files[0].stem[:8],'%Y%m%d').date(),now.date()-timedelta(days=10))
    for i in range((now.date()-first).days+1):
        day=(first+timedelta(days=i)).strftime('%Y%m%d')
        for m in ('3a','3b','6a','j3'):
            try:
                if day<now.strftime('%Y%m%d'):satellite(m,day)
                else:errors.append(m+' '+day+' dia UTC em curso')
            except Exception as ex:
                errors.append(m+' '+day+' '+type(ex).__name__)
    for m in ('3a','3b','6a','j3'):
        prev=None
        for f in sorted(out.glob(m+'_*.json')):
            for ts,x,y,h in sorted(read(f)):
                t=D.fromisoformat(ts)
                if not prev or t-prev>timedelta(minutes=20):track=m+'_'+ts
                prev=t
                obs.append(('Hs',track,t,x,y,h,None))
    argo=read(out/'profiles.json',{})
    for p in read(root/'argo.json',{}).get('profiles',[]):
        pressure,temp,_=min(p['a'])
        if pressure<=5:argo[p['path']]=[p['date'],p['x'],p['y'],temp,pressure]
    (out/'profiles.json').write_text(json.dumps(argo,sort_keys=True))
    for path,(ts,x,y,temp,pressure) in argo.items():
        obs.append(('T',path,D.strptime(ts,'%Y%m%d%H%M%S').replace(tzinfo=utc),x,y,temp,pressure))
    # Only scan observations inside each forecast window as the archive grows.
    obs.sort(key=lambda row:row[2])
    timestamps=[row[2] for row in obs]
    summary=defaultdict(list)
    with (out/'pairs.csv.tmp').open('w',newline='') as f:
        w=csv.writer(f)
        w.writerow('sample,variable,source,collectedUTC,validUTC,day,lon,lat,forecast,obsUTC,obsLon,obsLat,observed,dbar,km,minutes'.split(','))
        for file in files:
            sample='principal' if file==latest[file.stem[:8]] else 'teste'
            groups=defaultdict(list)
            data=read(file)
            begin=bisect_right(timestamps,D.fromisoformat(data['at']))
            end=bisect_right(timestamps,D.fromisoformat(data['times'][-1])+timedelta(minutes=90))
            for row in match(data,obs[begin:end]):
                w.writerow([sample]+row)
                groups[tuple(row[:8])].append(row[11])
            for k,values in groups.items():
                summary[sample,k[0],k[4]].append((k[7],st.mean(values)))
    lines=['# Verificação experimental da previsão nacional','',now.strftime('%d/%m/%Y %H:%M UTC'),'',f'{len(files)} recolhas em {len(latest)} dia(s) UTC. {len(list(out.glob("*_*.json")))} ficheiros regionais de altimetria processados. {len(argo)} perfis Argo com nível até 5 dbar.','',
    'A análise principal usa a última recolha disponível de cada dia UTC. O teste mostra as restantes e pode repetir observações. Não combinar as amostras. Um travessão indica dados insuficientes.','',
    'A diferença é previsão menos observação. Os grupos reúnem a mesma passagem ou perfil, ponto, recolha e hora válida. Limites de 25 km e 90 minutos. Passagens segmentadas por intervalos superiores a 20 minutos. A temperatura Argo mais superficial até 5 dbar é uma aproximação à temperatura de superfície. Não há filtro de intersecção com terra, controlo adicional de contaminação costeira ou confirmação de independência. O índice de dispersão centrado (SI) só se apresenta para ondas.','',
    '[Pares individuais](pairs.csv) · [Método](../../../../../docs/metodologia-ondas.md) · [NOAA CoastWatch](https://coastwatch.noaa.gov/data/pub0010/lsa/johnk/coastwatch/)','',
    'Ficheiros pendentes ou indisponíveis nesta execução (nova tentativa até 10 dias depois) — '+(', '.join(errors) or 'nenhum')]
    for sample in ('principal','teste'):
        for kind,label in [('Hs','Altura significativa (m)'),('T','Temperatura (°C)')]:
            lines+=['',f'## {label} · {sample}','','| Dia | Grupos | Viés | MAE | RMSE | SI | Pearson |','|---|---|---|---|---|---|---|']
            for day in range(1,8):
                result=scores(summary[sample,kind,day]).split(' | ')
                if kind=='T':result[4]='—'
                lines.append('| '+str(day)+' | '+' | '.join(result)+' |')
    if not summary and (out/'pairs.csv').exists() and (out/'pairs.csv').stat().st_size>200:
        raise RuntimeError('Sem pares. Preservada a verificação anterior.')
    (out/'pairs.csv.tmp').replace(out/'pairs.csv')
    (out/'README.md').write_text('\n'.join(lines)+'\n')
    print(lines[4],errors)
if __name__=='__main__':main()
