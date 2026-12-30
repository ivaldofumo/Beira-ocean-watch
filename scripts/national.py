"""Daily regional marine forecast. Derived from Open-Meteo Marine (CC BY 4.0)."""
import json, base64, struct, math, time, urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
TARGET=ROOT/'avaliacao-sumativa/data/latest/national.json'
def generate():
    raw=(ROOT/'webgis/seabed.js').read_text().split('"')[1]
    z=struct.unpack('<159600h',base64.b64decode(raw))
    xs=[i/2 for i in range(66,89)]
    ys=[i/2 for i in range(-54,-20)]
    pts=[]
    for j,y in enumerate(ys):
        sea=[(j*len(xs)+i,x,y) for i,x in enumerate(xs) if z[int((-9-y)*20)*420+int((x-30)*20)]<0]
        pts.extend(sea[:7])
    at=datetime.now(timezone.utc)
    output={'at':at.isoformat(),'x':xs,'y':ys,'points':[]}
    for start in range(0,len(pts),45):
        batch=pts[start:start+45]
        def axis(k):return ','.join(str(p[k]) for p in batch)
        url='https://marine-api.open-meteo.com/v1/marine?latitude='+axis(2)+'&longitude='+axis(1)+'&forecast_hours=168&timezone=GMT&cell_selection=sea&hourly=wave_height,sea_surface_temperature,ocean_current_velocity,ocean_current_direction,wave_period,wave_direction'
        def request(url):
          for retry in range(3):
            try:
                with urllib.request.urlopen(url,timeout=45) as f: result=json.load(f)
                return result
            except OSError:
                if retry==2:raise
                time.sleep(4*(retry+1))
        result=request(url)
        met=request('https://api.open-meteo.com/v1/forecast?latitude='+axis(2)+'&longitude='+axis(1)+'&forecast_hours=168&timezone=GMT&cell_selection=sea&wind_speed_unit=ms&hourly=wind_speed_10m,wind_direction_10m,pressure_msl')
        if len(met)!=len(batch) or len(result)!=len(batch):raise ValueError('Incomplete batch')
        for (pos,x,y),r,m in zip(batch,result,met):
            if r['utc_offset_seconds']!=0 or abs(r['latitude']-y)>.22 or abs(r['longitude']-x)>.22:raise ValueError('Grid mismatch')
            h=r['hourly']
            ts=[t+':00Z' for t in h['time'][::3]]
            if len(ts)!=56 or ts!=output.setdefault('times',ts):raise ValueError('Time mismatch')
            row=[pos,round(r['longitude'],4),round(r['latitude'],4)]
            for key,unit,scale in [('wave_height','m',100),('sea_surface_temperature','°C',100),('ocean_current_velocity','km/h',1000/3.6),('ocean_current_direction','°',1)]:
                if r['hourly_units'][key]!=unit or len(h[key])!=168:raise ValueError(key)
                row.append([round(v*scale) if v is not None and math.isfinite(v) else None for v in h[key][::3]])
            if m['utc_offset_seconds']!=0 or m['hourly']['time']!=h['time'] or abs(m['latitude']-y)>.4 or abs(m['longitude']-x)>.4:raise ValueError('Wind mismatch')
            extra=[round(m['longitude'],4),round(m['latitude'],4)]
            for src,key,unit,scale in [(r,'wave_period','s',100),(r,'wave_direction','°',1),(m,'wind_speed_10m','m/s',100),(m,'wind_direction_10m','°',1),(m,'pressure_msl','hPa',10)]:
                if src['hourly_units'][key]!=unit or len(src['hourly'][key])!=168:raise ValueError(key)
                extra.append([round(v*scale) if v is not None and math.isfinite(v) else None for v in src['hourly'][key][::3]])
            output.setdefault('coupled',[]).append(extra)
            output['points'].append(row)
        print('Marine',len(output['points']),flush=True)
        time.sleep(1)
    if len(pts)!=238 or len(set(p[0] for p in pts))!=238:raise ValueError('Unexpected grid')
    for marine,met in zip(output['points'],output['coupled']):
        for k,values in enumerate(marine[3:]+met[2:]):
            if any(v is not None and ((k!=1 and v<0) or (k in (3,5,7) and v>360) or (k==8 and v==0)) for v in values):
                raise ValueError('Invalid values in field '+str(k))
    if len(pts)<180 or any(sum(r[k][t] is not None for r in output['points'])<.75*len(pts) for t in range(56) for k in range(3,7)):raise ValueError('Insufficient coverage')
    if any(sum(r[k][t] is not None for r in output['coupled'])<.75*len(pts) for t in range(56) for k in range(2,7)):raise ValueError('Missing atmosphere')
    dates=[datetime.fromisoformat(t) for t in ts]
    if abs((dates[0]-at).total_seconds())>3600 or any((b-a).total_seconds()!=10800 for a,b in zip(dates,dates[1:])):raise ValueError('Stale response')
    TARGET.parent.mkdir(parents=True,exist_ok=True)
    tmp=TARGET.with_suffix('.tmp')
    tmp.write_text(json.dumps(output,separators=(',',':'),allow_nan=False))
    tmp.replace(TARGET)
if __name__=='__main__':generate()
