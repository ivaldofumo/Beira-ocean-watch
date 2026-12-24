"""Run with a local NOAA IBTrACS SI v04r01 CSV as argument."""
import sys,json
from pathlib import Path
import pandas as pd
import numpy as np

df=pd.read_csv(sys.argv[1],usecols=['SID','ISO_TIME','NAME','LAT','LON','TRACK_TYPE','NATURE','WMO_WIND','WMO_PRES'],skiprows=[1],skipinitialspace=True)
df=df[df.TRACK_TYPE.eq('main') & df.ISO_TIME.str[:4].between('1991','2020')].copy()
lat,lon=np.radians(df.LAT),np.radians(df.LON)
ref=np.radians(-19.83)
df['km']=12742*np.arcsin(np.sqrt(np.sin((lat-ref)/2)**2+np.cos(ref)*np.cos(lat)*np.sin((lon-np.radians(34.84))/2)**2))
tracks=[]
for sid,g in df.groupby('SID'):
    g=g.sort_values('ISO_TIME')
    near=g[g.NATURE.eq('TS') & (g.km<=200)]
    if near.empty:continue
    r=near.loc[near.km.idxmin()]
    points=g[g.km<=550]
    tracks.append(dict(id=sid,name=r.NAME,date=r.ISO_TIME[:16],distance=round(r.km,1),
        point=[r.LON,r.LAT],path=points[['LON','LAT','ISO_TIME']].values.tolist()))
tracks.sort(key=lambda a:a['date'],reverse=True)
print([(t['date'],t['name'],t['distance']) for t in tracks])
Path('webgis/tracks.js').write_text('const tracks='+json.dumps(tracks,allow_nan=False,separators=(',',':'))+';')
