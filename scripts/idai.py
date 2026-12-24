"""Build the Idai case study from cached agency downloads. See webgis/README.md."""
import sys, json, datetime as dt, base64
from pathlib import Path
import numpy as np
import xarray as xr
import eccodes as ec

folder=Path(sys.argv[1])
def raw(name):
    return (folder/name).read_bytes()
def export(name,obj):
    text=json.dumps(obj,separators=(',',':'),allow_nan=False)
    Path('webgis/'+name+'.js').write_text('const '+name+'='+text+';\n')
times=[(dt.datetime(2019,3,10)+dt.timedelta(hours=3*i)).isoformat(timespec='minutes') for i in range(88)]
def frames(a):
    return [[round(float(x)*1000) if np.isfinite(x) else None for x in row.flat] for row in a]

met=sum([json.loads(raw('met'+str(n))) for n in range(0,289,80)],[])
assert len(met)==289
for i,r in enumerate(met):
    assert abs(r['latitude']-(-22+i//17/4))<.001 and abs(r['longitude']-(34+i%17/4))<.001
    assert r['hourly']['time'][::3]==times and r['utc_offset_seconds']==0
    assert r['hourly_units']['wind_speed_10m']=='m/s'
d={'times':times}
for field,k in [('wind_speed_10m','wind'),('wind_direction_10m','wd'),('pressure_msl','msl')]:
    d[k]=frames(np.array([r['hourly'][field][::3] for r in met],float).T)
waves={}
with open(folder/'waves.grb','rb') as f:
    while (g:=ec.codes_grib_new_from_file(f)) is not None:
        try:
            date=ec.codes_get(g,'validityDate')
            if not 20190310<=date<=20190320:continue
            hour=ec.codes_get(g,'validityTime')//100
            assert ec.codes_get(g,'shortName')=='swh' and ec.codes_get(g,'units')=='m'
            a=ec.codes_get_values(g).reshape(311,720)[199:190:-1,68:77]
            assert a.shape==(9,9)
            a[a==ec.codes_get(g,'missingValue')]=np.nan
            waves[f'2019-03-{date%100:02}T{hour:02}:00']=a
        finally:ec.codes_release(g)
d['hs']=frames([waves[t] for t in times])
sst=[]
for day in range(10,21):
    with xr.open_dataset(folder/f'sst{day}.nc') as ocean:
        a=ocean.sst.sel(lat=slice(-22,-18),lon=slice(34,38)).squeeze()
        assert a.shape==(16,16) and str(ocean.time.values[0])[:10]==f'2019-03-{day}'
        sst.append(a.values)
d['sst']=frames(sst)
export('idai',d)
export('relief','data:image/jpeg;base64,'+base64.b64encode(raw('gebco.jpg')).decode())
print('wind, hPa, Hs, SST',max(row[142] for row in d['wind']),min(row[142] for row in d['msl']),max(row[39] for row in d['hs']),[r[134] for r in d['sst']])
for name in ['surf_el','salinity','water_u','water_v']:
    lines=raw(name).decode().splitlines()
    t=lines[lines.index(name+'.time[88]')+1]
    assert list(map(float,t.split(', ')))==list(range(168192,168454,3))
    if name!='surf_el':
        assert float(lines[lines.index(name+'.depth[1]')+1])==0
    a=np.array([[int(v) for v in row.split(', ')[1:]] for row in lines if row.startswith('[')],float)
    assert a.shape==(1848,26)
    a[a==-30000]=np.nan
    if name=='salinity':a+=20000
    export(name,frames(a.reshape(88,-1)/1000))
