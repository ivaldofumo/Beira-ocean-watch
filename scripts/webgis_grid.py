"""Export the common times without spatial interpolation."""
import json
import numpy as np
import pandas as pd


def export_grid(waves, currents, target, sources):
    def standard(ds):
        ds = ds.rename({n: v for n,v in [('lat','latitude'),('lon','longitude'),('valid_time','time')] if n in ds.coords})
        if 'depth' in ds.dims:
            ds = ds.isel(depth=np.argmin(abs(ds.depth.values)))
        return ds.sortby('latitude').sortby('longitude')

    waves, currents = map(standard, (waves, currents))
    times = np.intersect1d(waves.time, currents.time)
    if len(times) < 2:
        raise ValueError('Sem série comum')

    def extract(ds, keys):
        def axis(a):
            x = a.values.astype(float)
            if x.size < 2 or not np.allclose(np.diff(x), 1/12, atol=0.00001):
                raise ValueError('Grelha inesperada')
            return x.round(5).tolist()
        out = dict(x=axis(ds.longitude), y=axis(ds.latitude))
        for k in keys:
            a = ds[k].sel(time=times).transpose('time','latitude','longitude').values
            if not np.isfinite(a).any():
                raise ValueError(k)
            # Integer thousandths, null on land.
            out[k] = [[int(round(float(v)*1000)) if np.isfinite(v) else None
                       for v in frame.flat] for frame in a]
        return out
    data = dict(times=[pd.Timestamp(t).isoformat()+'Z' for t in times],
                sources=sources, wave=extract(waves,['VHM0','VTM02','VMDR']),
                flow=extract(currents,['utotal','vtotal']))
    try:
        if __package__:
            from .webgis_weather import weather
        else:
            from webgis_weather import weather
        data['met'] = weather(data['times'])
    except Exception as exc:
        print(f"::warning::Atmosfera indisponível, mantendo produtos oceânicos: {exc}")
    tmp = target.with_suffix('.tmp')
    tmp.write_text(json.dumps(data, separators=(',',':'),allow_nan=False))
    tmp.replace(target)
