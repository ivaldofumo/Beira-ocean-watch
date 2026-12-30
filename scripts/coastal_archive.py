"""Prepare date-labelled satellite layers from NOAA. Never backfill gaps."""
from pathlib import Path
import csv,sys,json,numpy as np,xarray as xr
from urllib.request import urlretrieve
from urllib.parse import quote
p=Path(sys.argv[1])
p.mkdir(exist_ok=True,parents=True)
def fetch(key,url):
    if not (p/key).exists():urlretrieve(url,p/key)
    return p/key
out={}
def layer(key,t,lon,lat,z):
    print(key,t,len(lon),len(lat),np.nanmin(z),np.nanmax(z),np.isfinite(z).sum())
    assert np.isfinite(z).any()
    out[key]=dict(date=t,x=lon.tolist(),y=lat.tolist(),values=[float(round(float(v),4)) if np.isfinite(v) else None for v in z.flat])
for key,ds,var in [('sss','noaacwSMAPsssDaily','sss'),('chl','noaacwNPPN20S3ASCIDINEOFDaily','chlor_a')]:
    query=quote(var+'[(last)][0][(-28):1:(-9)][(30):1:(44)]',safe='(),:')
    f=fetch(key+'south','https://coastwatch.noaa.gov/erddap/griddap/'+ds+'.csv?'+query)
    rows=list(csv.reader(f.open()))[2:]
    assert len(set(r[0] for r in rows))==1
    a=np.array([r[2:] for r in rows],float)
    x,y=np.unique(a[:,1]),np.unique(a[:,0])
    z=np.full((len(y),len(x)),np.nan)
    z[np.searchsorted(y,a[:,0]),np.searchsorted(x,a[:,1])]=a[:,2]
    layer(key,rows[0][0][:10],x,y,z)
f=fetch('sst6','https://www.ncei.noaa.gov/data/sea-surface-temperature-optimum-interpolation/v2.1/access/avhrr/202612/oisst-avhrr-v02r01.20261225_preliminary.nc')
with xr.open_dataset(f) as d:
    a=d.anom.sel(lat=slice(-28,-9),lon=slice(30,44)).squeeze()
    layer('anom',str(a.time.values)[:10],a.lon.values,a.lat.values,a.values)
Path('webgis/satellite.js').write_text('const satellite='+json.dumps(out,allow_nan=False,separators=(',',':'))+';')
