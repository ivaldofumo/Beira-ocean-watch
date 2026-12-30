"""Fetch the fallback 168 h model snapshot on the 0.5° sampling mesh."""
from pathlib import Path
import json,base64,struct,datetime as dt, urllib.request as u
root=Path('webgis')
z=struct.unpack('<159600h',base64.b64decode(json.loads((root/'seabed.js').read_text().split('=',1)[1].strip()[:-1])))
points=[(x/2,y/2) for y in range(-38,-43,-1) for x in range(69,74) if z[(-180-10*y)*420+x*10-600]<0]
names=['Pemba','Nacala','Angoche','Quelimane','Vilankulo','Inhambane','Maputo','Ponta do Ouro']
points.extend([(40.9,-13),(41,-14.55),(40.25,-16.4),(37.25,-18.45),(35.85,-22),(35.75,-23.85),(33.3,-25.9),(33.15,-26.85)])
print([(p,z[int((-9-p[1])*20)*420+int((p[0]-30)*20)]) for p in points[16:]],flush=True)
def axis(i):
    return ','.join(f'{p[i]:g}' for p in points)
args='?latitude='+axis(1)+'&longitude='+axis(0)+'&forecast_hours=168&timezone=GMT&cell_selection=sea&hourly='
data=[]
for url in ['https://marine-api.open-meteo.com/v1/marine'+args+'wave_height,sea_surface_temperature,ocean_current_velocity,ocean_current_direction,sea_level_height_msl,wave_period,wave_direction','https://api.open-meteo.com/v1/forecast'+args+'wind_speed_10m,wind_direction_10m,pressure_msl&wind_speed_unit=ms']:
    with u.urlopen(url,timeout=60) as r:
        payload=json.load(r)
        assert len(payload)==len(points)
        data.append(payload)
(root/'sofala.js').write_text('const sofala='+json.dumps(dict(points=points,names=names,at=dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds'),data=data),separators=(',',':'),allow_nan=False)+';')
