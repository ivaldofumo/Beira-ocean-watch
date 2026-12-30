"""Pair the supplied hourly ERA5 series and the NOAA WW3 archive at 20 S 35.5 E."""
import xarray as xr
import base64, json, numpy as np, sys
from pathlib import Path
p=Path('webgis')
d=xr.open_dataset(sys.argv[1])
assert (float(d.latitude),float(d.longitude),d.swh.units)==(-20.,35.5,'m')
events={}
for name in ['idai','desmond','favio']:
    data=json.loads((p/(name+'Sea.js')).read_text().split('=',1)[1].strip()[:-1])
    series=[]
    for t,blob in sorted(data.items()):
        ww=int(np.frombuffer(base64.b64decode(blob),dtype='<u2').reshape(39,43)[22,11])
        era=float(d.swh.sel(valid_time=np.datetime64(t)))
        if ww!=65535 and np.isfinite(era):
            series.append([t,ww/100,round(era,5)])
    a,b=np.array([r[1:] for r in series]).T
    events[name]=dict(series=series,bias=float((a-b).mean()),rmse=float(np.sqrt(np.mean((a-b)**2))),r=float(np.corrcoef(a,b)[0,1]))
    print(name,len(series),a.max(),b.max(),events[name]['bias'],events[name]['rmse'],events[name]['r'])
(p/'comparison.js').write_text('const comparison='+json.dumps(events,allow_nan=False,separators=(',',':'))+';')
