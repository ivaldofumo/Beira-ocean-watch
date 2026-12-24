"""Collocate ECMWF model fields by valid time only. No spatial interpolation."""
import json
from urllib.parse import urlencode
from urllib.request import urlopen
from itertools import product

def weather(times, archive=False):
    x=[34.5+i/4 for i in range(9)]
    y=[-21+i/4 for i in range(9)]
    coords=list(product(y,x))
    keys=['wind_speed_10m','wind_direction_10m','pressure_msl']
    host='historical-forecast-api' if archive else 'api'
    def axis(i):
        return ','.join(str(p[i]) for p in coords)
    query=urlencode(dict(latitude=axis(0),longitude=axis(1),hourly=','.join(keys),
        wind_speed_unit='ms',timezone='UTC',start_date=times[0][:10],
        end_date=times[-1][:10],models='ecmwf_ifs025',cell_selection='nearest',
        elevation=','.join(['nan']*len(coords))),safe=',')
    with urlopen(f'https://{host}.open-meteo.com/v1/forecast?{query}',timeout=30) as resp:
        result=json.load(resp)
    if len(result)!=len(coords):
        raise ValueError('Grelha incompleta')
    out=dict(x=x,y=y,archive=archive)
    for key in keys:
        out[key]=[[] for _ in times]
    for (lat,lon),rec in zip(coords,result):
        if max(abs(rec['latitude']-lat),abs(rec['longitude']-lon))>.001 or rec['utc_offset_seconds']!=0:
            raise ValueError(f"Coordenadas inesperadas {rec['latitude']} {rec['longitude']} para {lat} {lon}")
        h=rec['hourly']
        for key,unit in zip(keys,['m/s','°','hPa']):
            if rec['hourly_units'][key]!=unit:
                raise ValueError('Unidades inesperadas')
            series=dict(zip(h['time'],h[key]))
            for i,t in enumerate(times):
                v=series.get(t[:16])
                out[key][i].append(None if v is None else round(v*1000))
    if any(all(v is None for row in out[key] for v in row) for key in keys):
        raise ValueError('Sem dados atmosféricos')
    return out

if __name__=='__main__':
    from pathlib import Path
    p=Path('webgis/archive.json')
    d=json.loads(p.read_text())
    d['met']=weather(d['times'],True)
    p.write_text(json.dumps(d,separators=(',',':')))
