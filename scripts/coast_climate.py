"""python scripts/coast_climate.py /tmp/reg"""
from pathlib import Path
import json, sys, urllib.request, hashlib, time, concurrent.futures
import numpy as np
cache=Path(sys.argv[1])
cache.mkdir(exist_ok=True,parents=True)
points=json.loads(Path('webgis/sofala.js').read_text().split('=',1)[1].strip().rstrip(';'))
def get(i):
 x,y=points['points'][16+i]
 url=f'https://marine-api.open-meteo.com/v1/marine?latitude={y}&longitude={x}&start_date=1991-01-01&end_date=2020-12-31&hourly=wave_height&models=era5_ocean&cell_selection=sea&timezone=GMT&timeformat=unixtime'
 f=cache/(points['names'][i]+'.json')
 if not f.exists():
  with urllib.request.urlopen(url,timeout=100) as res:raw=res.read()
  json.loads(raw)
  f.write_bytes(raw)
 d=json.loads(f.read_bytes())
 h=np.array(d['hourly']['wave_height'],dtype=float)
 print(i,d['latitude'],d['longitude'],len(h),np.isfinite(h).sum(),h[:3],flush=True)
 assert np.array_equal(d['hourly']['time'],np.arange(662688000,1609459200,3600))
 assert d['utc_offset_seconds']==0 and d['hourly_units']['wave_height']=='m'
 assert len(h)==262992 and np.all(np.isfinite(h)&(h>=0)&(h<100))
 months=np.array(d['hourly']['time'],dtype='datetime64[s]').astype('datetime64[M]').astype(int)%12
 def stats(v):
  p95,p99=np.quantile(v,[.95,.99])
  return dict(n=len(v),mean=float(v.mean()),p95=float(p95),p99=float(p99),peak=float(v.max()))
 return dict(name=points['names'][i],point=[x,y],grid=[d['longitude'],d['latitude']],url=url,sha256=hashlib.sha256(f.read_bytes()).hexdigest(),months=[stats(h[months==j]) for j in range(12)],annual=stats(h))
with concurrent.futures.ThreadPoolExecutor(2) as pool:
 jobs=[pool.submit(get,i) for i in range(8)]
 for job in concurrent.futures.as_completed(jobs):
  if job.exception():print(repr(job.exception()),flush=True)
 out=[j.result() for j in jobs]
Path('webgis/coastClimate.js').write_text('const coastClimate='+json.dumps(out,separators=(',',':'),allow_nan=False)+';\n')
