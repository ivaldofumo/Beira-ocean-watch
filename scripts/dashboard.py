"""Serve grouped verification data and recent OSMC drifter fixes via NOAA GDP."""
from monitor_ocean import out, now, save, fetch, datetime, timedelta, json
import csv, re
from collections import defaultdict
from urllib.parse import quote

def gdp(url):
    since=now-timedelta(hours=48)
    query='platform_code,platform_type,time,longitude,latitude&latitude>=-26&latitude<=-11&longitude>=35&longitude<=43&time>='+since.strftime('%Y-%m-%dT%H:%M:%SZ')
    lines=fetch(url+quote(query,safe=',&:')).decode().splitlines()
    if not lines or not lines[0].startswith('platform_code,platform_type,time,longitude,latitude'):raise ValueError('schema')
    rows=set()
    for code,kind,t,x,y in csv.reader(lines[2:]):
        if 'drift' not in kind.lower() or not re.fullmatch('[0-9]{4,12}',code):continue
        try:dt=datetime.fromisoformat(t);x,y=float(x),float(y)
        except ValueError:continue
        if since<=dt<=now and 35<x<43 and -26<y<-11:rows.add((code,dt.isoformat(),x,y))
    return sorted(rows)

def read(name):
    return json.loads((out/name).read_text())

def main():
    status='unavailable'
    rows=[]
    for name,url in [('GDP','https://erddap.aoml.noaa.gov/gdp/erddap/tabledap/OSMC_RealTime.csv?'),('OSMC','https://osmc.noaa.gov/erddap/tabledap/OSMC_30day.csv?')]:
        try:
            rows=gdp(url)
            status=name
            save(out/'gdp.json',dict(at=now.isoformat(),positions=rows,source=name))
            if rows:break
        except Exception as e:
            print('::warning::'+name+' '+str(e))
    groups=defaultdict(list)
    with (out/'verification/pairs.csv').open() as f:
        for r in csv.DictReader(f):
            key=(r['sample'],r['variable'],r['source'],r['collectedUTC'],r['validUTC'],int(r['day']),float(r['lon']),float(r['lat']),float(r['forecast']))
            groups[key].append(float(r['observed']))
    pairs=[[*k,sum(v)/len(v),len(v)] for k,v in groups.items()]
    argo=read('argo.json')
    report=(out/'README.md').read_text()
    save(out/'dashboard.json',dict(at=now.isoformat(),coverage=read('coverage.json'),cycles=len(read('index.json')),argo=[argo['at'],len(argo['profiles'])],drift=next((l.split('—')[-1].strip() for l in report.splitlines() if '**drift**' in l),'—'),gdp="ok" if status!="unavailable" else status,provider=status,fixes=rows,pairs=pairs,verification=(out/'verification/README.md').read_text().splitlines()[2]))
if __name__=='__main__':main()
