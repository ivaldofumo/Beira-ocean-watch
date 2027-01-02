"""Public marine data. Retain dated files and never replace a failed source with empty results."""
from pathlib import Path
from datetime import datetime, timezone, timedelta
import json, gzip, urllib.request, re, os, time

root=Path('avaliacao-sumativa/data/latest')
out=root/'monitor'
now=datetime.now(timezone.utc)
def fetch(url):
    with urllib.request.urlopen(url,timeout=70) as f:return f.read()
def save(path,payload):
    path.parent.mkdir(exist_ok=True,parents=True)
    tmp=path.with_suffix('.tmp')
    tmp.write_text(json.dumps(payload,separators=(',',':'),allow_nan=False))
    tmp.replace(path)
def archive():
    data=json.loads((root/'national.json').read_text())
    at=datetime.fromisoformat(data['at'])
    if at.tzinfo is None:raise ValueError('missing UTC offset')
    at=at.astimezone(timezone.utc)
    assert len(data['points'])==238 and len(data['times'])==56 and at<=now
    key=at.strftime('%Y%m%dT%H%M%SZ')
    times=[datetime.fromisoformat(t) for t in data['times']]
    if abs((times[0]-at).total_seconds())>3600 or any(b-a!=timedelta(hours=3) for a,b in zip(times,times[1:])):
        raise ValueError('invalid time axis')
    if len(set(tuple(p[1:3]) for p in data['points']))!=238:raise ValueError('duplicate coordinates')
    bins=[[0,0] for _ in range(7)]
    for p in data['points']:
        if len(p[3])!=56:raise ValueError('invalid Hs series')
        for t,h in zip(times,p[3]):
            if h is not None and not 0<=h<2500:raise ValueError('invalid Hs')
            lead=(t-at).total_seconds()/3600
            if 0<lead<=168:
                b=bins[int((lead-1e-9)//24)]
                b[0]+=int(h is not None)
                b[1]+=1
    if any(n<.75*m or not m for n,m in bins):raise ValueError('low Hs coverage')
    dest=out/'forecasts'/(key+'.json')
    if not dest.exists():save(dest,data)
    index=sorted((p.stem for p in dest.parent.glob('*.json')),reverse=True)
    save(out/'index.json',index)
    save(out/'coverage.json',dict(at=at.isoformat(),valid_expected=bins))
    return len(index)
def argo():
    import netCDF4
    latest={}
    limit=(now-timedelta(days=30)).strftime('%Y%m%d%H%M%S')
    upper=now.strftime('%Y%m%d%H%M%S')
    url='https://data-argo.ifremer.fr/'
    with urllib.request.urlopen(url+'ar_index_global_prof.txt.gz',timeout=90) as response, gzip.GzipFile(fileobj=response) as stream:
        for line in stream:
            fields=line.decode().split(',')
            if len(fields)<5 or not limit<=fields[1]<=upper:continue
            path,t,y,x=fields[:4]
            if not re.fullmatch(r'[a-z]+/\d+/profiles/[RD]\d+_\d+\.nc',path) or not x or not y:continue
            if not (-26<float(y)<-11 and 35<float(x)<43):continue
            id=path.split('/')[1]
            if id not in latest or t>latest[id][0]:latest[id]=(t,path,float(x),float(y))
    result=[]
    for id,(t,path,x,y) in sorted(latest.items(),key=lambda kv:kv[1],reverse=True):
        try:
            with netCDF4.Dataset('profile',memory=fetch(url+'dac/'+path)) as ds:
                ds.set_auto_mask(False)
                v=lambda k:ds[k][0]
                if v('POSITION_QC')!=b'1' or v('JULD_QC')!=b'1':continue
                m=v('DATA_MODE').decode()
                keys=[k+('_ADJUSTED' if m in 'AD' else '') for k in ['PRES','TEMP','PSAL']]
                a=[[round(float(z),3) for z in r[:3]] for r in zip(*[v(k) for k in keys],*[v(k+'_QC') for k in keys]) if all(q==b'1' for q in r[3:]) and 0<=r[0]<3000 and -3<r[1]<40 and 0<r[2]<45]
                if len(a)>5:result.append(dict(id=id,x=x,y=y,date=t,path=path,mode=m,a=sorted(a)))
        except Exception as ex:print(id,type(ex).__name__)
    if not result:raise ValueError('no profiles')
    save(out/'argo.json',dict(at=now.isoformat(),profiles=result,candidates=len(latest)))
    return len(result)
def parse_drift(line):
    f=line.split()
    if len(f)<7 or not f[0].isdigit():return
    try:
        if len(f[4])==4:
            hour,minute=divmod(int(f[4]),100)
            i=5
        else:
            hour,minute=map(int,f[4:6])
            i=6
        stamp=datetime(*map(int,f[1:4]),hour,minute,tzinfo=timezone.utc)
        y,x=map(float,f[i:i+2])
        if -90<=y<=90 and -180<=x<=180:return f[0],stamp,x,y
    except (ValueError,OverflowError):return

def drift():
    rows={}
    received=parsed=0
    for hour in range(0,24,3):
        try:lines=fetch('https://www.ndbc.noaa.gov/data/hourly2/hour_%02d.drift'%hour).decode().splitlines()
        except (OSError,UnicodeError):continue
        received+=1
        for line in lines:
            rec=parse_drift(line)
            if not rec:continue
            parsed+=1
            station,stamp,x,y=rec
            if -26<y<-11 and 35<x<43 and now-timedelta(hours=48)<=stamp<=now:
                rows[(station,stamp.isoformat())]=[station,stamp.isoformat(),x,y]
    print('NDBC',received,parsed,len(rows))
    if not received:raise ValueError('fonte indisponível')
    if not parsed:raise ValueError('sem linhas interpretáveis')
    if rows:save(out/'drift.json',dict(at=now.isoformat(),positions=sorted(rows.values())))
    return f'{len(rows)} posições regionais recentes, {received}/8 ficheiros lidos, {parsed} registos globais interpretados'

def journal(states):
    # Failed probes and empty but successful responses are different outcomes.
    file=out/'health.json'
    prev=json.loads(file.read_text()) if file.exists() else {}
    history=prev.get('history',[])
    opened=prev.get('opened',{})
    checks={key:('falha' if value.startswith('Erro') else 'ok') for key,value in states.items()}
    source=os.environ.get('UPSTREAM_STATUS')
    if source:
        checks['actualizacao']='ok' if source=='success' else 'falha'
    if checks.get('archive')=='ok':
        at=datetime.fromisoformat(json.loads((out/'coverage.json').read_text())['at'])
        checks['frescura']='ok' if now-at<=timedelta(hours=30) else 'falha'
    recovered={}
    stamp=now.isoformat()
    for key,result in checks.items():
        if result=='falha':
            opened.setdefault(key,stamp)
        elif key in opened:
            recovered[key]=round((now-datetime.fromisoformat(opened.pop(key))).total_seconds()/60,1)
    history.append(dict(at=stamp,checks=checks,recovered=recovered))
    save(file,dict(history=history[-400:],opened=opened))
def report(states):
    lines=['# Mozambique Ocean Watch · Controlo de dados','',now.strftime('Verificação em %d/%m/%Y às %H:%M UTC'),'']
    for name,value in states.items():lines.append(f'- **{name}** — {value}')
    if 'archive' in states and not states['archive'].startswith('Erro'):
        c=json.loads((out/'coverage.json').read_text())
        at=datetime.fromisoformat(c['at'])
        lines+=['',at.strftime('Previsão recolhida em %d/%m/%Y às %H:%M UTC.'),'']
        if now-at>timedelta(hours=30):
            lines+=['**Atenção. Recolha com mais de 30 horas.**','']
            print('::warning::Recolha com mais de 30 horas')
        lines+=['| Dia após recolha | Hs disponíveis | Total previsto | Cobertura |','|---|---:|---:|---:|']
        for i,(n,m) in enumerate(c['valid_expected'],1):
            lines.append(f'| {i} | {n} | {m} | {100*n/m:.1f}% |')
        lines+=['','Cada valor corresponde a um ponto e instante futuro. A cobertura mede disponibilidade, não precisão. A antecedência é relativa à recolha. O dia 7 pode ser incompleto.']
    out.mkdir(parents=True,exist_ok=True)
    (out/'README.md').write_text('\n'.join(lines)+'\n')
if __name__=='__main__':
    states={}
    for run in (archive,argo,drift):
        try:
            value=run()
            states[run.__name__]=str(value)+{archive:' recolhas arquivadas',argo:' perfis nos últimos 30 dias',drift:''}[run]
        except Exception as e:
            states[run.__name__]='Erro de recolha · '+type(e).__name__
            print('::warning::'+run.__name__+' '+str(e),flush=True)
    journal(states)
    report(states)
    print(states)
    if states['archive'].startswith('Erro'):raise RuntimeError('archive')
