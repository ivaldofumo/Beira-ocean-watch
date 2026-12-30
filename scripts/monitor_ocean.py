"""Public marine data. Retain dated files and never replace a failed source with empty results."""
from pathlib import Path
from datetime import datetime, timezone, timedelta
import json, gzip, urllib.request, re, os, time
import netCDF4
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
    assert len(data['points'])==238 and len(data['times'])==56 and at<=now
    key=at.strftime('%Y%m%dT%H%M%SZ')
    dest=out/'forecasts'/(key+'.json')
    if not dest.exists():save(dest,data)
    index=sorted((p.stem for p in dest.parent.glob('*.json')),reverse=True)
    save(out/'index.json',index)
    return len(index)
def argo():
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
def drift():
    rows={}
    for hour in range(0,24,3):
        try:lines=fetch('https://www.ndbc.noaa.gov/data/hourly2/hour_%02d.drift'%hour).decode().splitlines()
        except OSError:continue
        for line in lines:
            f=line.split()
            if len(f)<8 or not f[0].isdigit():continue
            try:
                offset=1 if len(f[1])==4 and f[1].startswith("20") else 3
                y,x=map(float,f[6:8] if offset==1 else f[1:3])
                stamp=datetime(*map(int,f[offset:offset+5]),tzinfo=timezone.utc)
            except (ValueError,OverflowError):continue
            if -26<y<-11 and 35<x<43 and now-timedelta(hours=48)<=stamp<=now:
                rows[(f[0],stamp.isoformat())]=[f[0],stamp.isoformat(),x,y]
    if not rows:raise ValueError('no regional NDBC positions')
    save(out/'drift.json',dict(at=now.isoformat(),positions=list(rows.values())))
    return len(rows)
if __name__=='__main__':
    for run in (archive,argo,drift):
        try:print(run.__name__,run(),flush=True)
        except Exception as e:
            print('::warning::'+run.__name__+' '+str(e),flush=True)
            if run==archive:raise
