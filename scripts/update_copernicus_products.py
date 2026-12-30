#!/usr/bin/env python3
"""Refresh Beira Ocean Watch using Copernicus Marine waves and SMOC products.

Only derived CSV, SVG and JSON files are retained in the repository.
Downloaded NetCDF subsets are held in a temporary runner directory.
"""
from __future__ import annotations

import html
import json
import math
import os
import re
import shutil
import sys
import tempfile
from datetime import datetime, timedelta, timezone
from pathlib import Path

import copernicusmarine
import numpy as np
import pandas as pd
import xarray as xr

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "avaliacao-sumativa" / "data" / "latest"

WEST, EAST, SOUTH, NORTH = 34.5, 36.5, -21.0, -19.0
REF_LAT, REF_LON = -20.0, 35.5

WAVE_PRODUCT = "GLOBAL_ANALYSISFORECAST_WAV_001_027"
WAVE_PREFIX = "cmems_mod_glo_wav_anfc_0.083deg_PT3H-i"
CURRENT_PRODUCT = "GLOBAL_ANALYSISFORECAST_PHY_001_024"
CURRENT_PREFIX = "cmems_mod_glo_phy_anfc_merged-uv_PT1H-i"

TIME_NAMES = ("time", "valid_time", "time_counter")
LAT_NAMES = ("latitude", "lat", "nav_lat")
LON_NAMES = ("longitude", "lon", "nav_lon")


def credentials():
    user = os.getenv("COPERNICUSMARINE_SERVICE_USERNAME", "").strip()
    password = os.getenv("COPERNICUSMARINE_SERVICE_PASSWORD", "")
    if not user or not password:
        raise RuntimeError(
            "Configure os GitHub Secrets COPERNICUSMARINE_SERVICE_USERNAME "
            "e COPERNICUSMARINE_SERVICE_PASSWORD."
        )
    return user, password


def active_dataset(product_id: str, prefix: str) -> str:
    catalogue = copernicusmarine.describe(
        product_id=product_id, disable_progress_bar=True
    )
    products = [
        p for p in (getattr(catalogue, "products", None) or [])
        if getattr(p, "product_id", None) == product_id
    ]
    if not products:
        raise RuntimeError(f"Produto não encontrado no catálogo: {product_id}")
    matches = [
        str(d.dataset_id)
        for d in (getattr(products[0], "datasets", None) or [])
        if str(getattr(d, "dataset_id", "")).startswith(prefix)
    ]
    if not matches:
        raise RuntimeError(
            f"Dataset activo não encontrado para {product_id}; prefixo esperado {prefix}."
        )
    # describe() returns default versions unless show_all_versions=True.
    return sorted(matches)[-1]


def netcdf_dataset(folder: Path) -> xr.Dataset:
    files = sorted(folder.rglob("*.nc"))
    if not files:
        raise FileNotFoundError(f"Nenhum NetCDF encontrado em {folder}")
    opened = []
    for file in files:
        try:
            opened.append(xr.open_dataset(file, engine="h5netcdf"))
        except Exception:
            opened.append(xr.open_dataset(file))
    if len(opened) == 1:
        return opened[0]
    return xr.combine_by_coords(opened, combine_attrs="drop_conflicts")


def coord(ds, candidates, label):
    for name in candidates:
        if name in ds.coords:
            return name
    for name in candidates:
        if name in ds.variables and ds[name].ndim == 1:
            return name
    raise ValueError(f"Coordenada {label} não identificada: {list(ds.coords)}")


def names(ds):
    return (
        coord(ds, TIME_NAMES, "temporal"),
        coord(ds, LAT_NAMES, "latitude"),
        coord(ds, LON_NAMES, "longitude"),
    )


def point(ds):
    t, lat, lon = names(ds)
    p = ds.sel({lat: REF_LAT, lon: REF_LON}, method="nearest")
    return p, t, {
        "latitude": float(p[lat].values),
        "longitude": float(p[lon].values),
    }


def series(p, var, t):
    if var not in p.data_vars:
        raise ValueError(f"Variável {var!r} não existe. Disponíveis: {list(p.data_vars)}")
    da = p[var].squeeze(drop=True)
    for dim in list(da.dims):
        if dim != t:
            if da.sizes[dim] != 1:
                raise ValueError(f"Dimensão não prevista em {var}: {dim}={da.sizes[dim]}")
            da = da.isel({dim: 0})
    if t not in da.dims:
        raise ValueError(f"Variável {var} não contém dimensão temporal.")
    idx = pd.to_datetime(p[t].values, utc=True)
    return pd.Series(np.asarray(da.transpose(t).values, dtype=float), index=idx)


def point_waves(ds):
    p, t, coords = point(ds)
    df = pd.DataFrame({
        "VHM0_m": series(p, "VHM0", t),
        "VTM02_s": series(p, "VTM02", t),
        "VMDR_from_deg": series(p, "VMDR", t),
    }).sort_index()
    df = df[~df.index.duplicated(keep="last")].dropna()
    if len(df) < 2:
        raise ValueError("Menos de dois registos válidos de ondas no ponto.")
    return df, coords


def first_var(ds, options):
    for option in options:
        if option in ds.data_vars:
            return option
    raise ValueError(f"Variáveis não encontradas: {options}")


def point_currents(ds):
    p, t, coords = point(ds)
    names_used = {
        "uo": first_var(ds, ["uo"]),
        "vo": first_var(ds, ["vo"]),
        "utide": first_var(ds, ["utide"]),
        "vtide": first_var(ds, ["vtide"]),
        "us": first_var(ds, ["vsdx", "ustokes"]),
        "vs": first_var(ds, ["vsdy", "vstokes"]),
    }
    uo, vo = series(p, names_used["uo"], t), series(p, names_used["vo"], t)
    ut, vt = series(p, names_used["utide"], t), series(p, names_used["vtide"], t)
    us, vs = series(p, names_used["us"], t), series(p, names_used["vs"], t)

    total_source = "published utotal/vtotal"
    if "utotal" in ds.data_vars and "vtotal" in ds.data_vars:
        u, v = series(p, "utotal", t), series(p, "vtotal", t)
    else:
        u, v = uo + ut + us, vo + vt + vs
        total_source = "vector sum of ocean + tide + Stokes components"

    df = pd.DataFrame({
        "uo_m_s": uo, "vo_m_s": vo,
        "utide_m_s": ut, "vtide_m_s": vt,
        "stokes_u_m_s": us, "stokes_v_m_s": vs,
        "utotal_m_s": u, "vtotal_m_s": v,
    }).sort_index()
    df["speed_oceanic_m_s"] = np.hypot(df.uo_m_s, df.vo_m_s)
    df["speed_tide_m_s"] = np.hypot(df.utide_m_s, df.vtide_m_s)
    df["speed_stokes_m_s"] = np.hypot(df.stokes_u_m_s, df.stokes_v_m_s)
    df["speed_total_m_s"] = np.hypot(df.utotal_m_s, df.vtotal_m_s)
    df["direction_total_towards_deg"] = (
        np.degrees(np.arctan2(df.utotal_m_s, df.vtotal_m_s)) + 360
    ) % 360
    df = df[~df.index.duplicated(keep="last")].dropna()
    if len(df) < 2:
        raise ValueError("Menos de dois registos válidos de correntes no ponto.")
    return df, coords, {**names_used, "total_velocity_source": total_source}


def write_frame(df, path):
    out = df.copy()
    out.insert(0, "time_utc", out.index.strftime("%Y-%m-%dT%H:%M:%SZ"))
    path.parent.mkdir(parents=True, exist_ok=True)
    out.to_csv(path, index=False, float_format="%.6f")


def svg_text(x, y, text, attrs=""):
    # Merge caller attributes into defaults. SVG/XML rejects duplicate
    # attribute names, so font-size/fill must never be emitted twice.
    merged = {
        "x": f"{x:.1f}",
        "y": f"{y:.1f}",
        "fill": "#536b79",
        "font-family": "Arial,sans-serif",
        "font-size": "12",
    }
    for name, value in re.findall(r'([A-Za-z_:][A-Za-z0-9_.:-]*)="([^"]*)"', attrs):
        merged[name] = value
    rendered = " ".join(
        f'{name}="{html.escape(value, quote=True)}"'
        for name, value in merged.items()
    )
    return f'<text {rendered}>{html.escape(str(text))}</text>'


def colour(value, low, high):
    frac = 0.5 if high <= low else float(np.clip((value-low)/(high-low), 0, 1))
    a, b = (237, 247, 250), (17, 103, 145)
    rgb = tuple(round(x + frac*(y-x)) for x,y in zip(a,b))
    return "#%02x%02x%02x" % rgb


def render_map(path, title, ds, when, value_name, unit, vector_names=None, point_coords=None):
    t, lat, lon = names(ds)
    field = ds[value_name].sel({t: when.to_datetime64()}, method="nearest").squeeze(drop=True)
    field = field.transpose(lat, lon)
    arr = np.asarray(field.values, dtype=float)
    valid = arr[np.isfinite(arr)]
    if not valid.size:
        raise ValueError(f"Sem células válidas para o mapa {title}.")
    lons = np.asarray(ds[lon].values, dtype=float)
    lats = np.asarray(ds[lat].values, dtype=float)
    h, w = arr.shape
    W, H, left, top, pw, ph = 720, 450, 70, 48, 570, 335
    dx, dy = pw/max(w-1,1), ph/max(h-1,1)
    low, high = float(valid.min()), float(valid.max())
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img">',
        f'<title>{html.escape(title)}</title>',
        '<defs><marker id="arr" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6z" fill="#163f5b"/></marker></defs>',
        '<rect width="100%" height="100%" fill="#fff"/>',
        svg_text(W/2, 24, title, 'text-anchor="middle" font-size="16" font-weight="700" fill="#17496b"'),
        f'<rect x="{left}" y="{top}" width="{pw}" height="{ph}" fill="#f7fafb" stroke="#bbcbd4"/>',
    ]
    for row in range(h):
        y = top + (float(lats.max())-lats[row])/max(float(lats.max()-lats.min()),1e-9)*ph - dy*.44
        for col in range(w):
            val = arr[row,col]
            if not np.isfinite(val):
                continue
            x = left + (lons[col]-float(lons.min()))/max(float(lons.max()-lons.min()),1e-9)*pw - dx*.44
            parts.append(
                f'<rect x="{x:.2f}" y="{y:.2f}" width="{dx*.88:.2f}" height="{dy*.88:.2f}" '
                f'fill="{colour(float(val),low,high)}" stroke="#fff" stroke-width=".5">'
                f'<title>{lons[col]:.3f}°E, {lats[row]:.3f}°: {val:.3f} {unit}</title></rect>'
            )
    if vector_names:
        u_name,v_name=vector_names
        u=ds[u_name].sel({t:when.to_datetime64()},method="nearest").squeeze(drop=True).transpose(lat,lon).values
        v=ds[v_name].sel({t:when.to_datetime64()},method="nearest").squeeze(drop=True).transpose(lat,lon).values
        stride=max(1,min(h,w)//7)
        for row in range(0,h,stride):
            for col in range(0,w,stride):
                if not (np.isfinite(u[row,col]) and np.isfinite(v[row,col])):
                    continue
                mag=math.hypot(float(u[row,col]),float(v[row,col]))
                if mag <= 0: continue
                x=left+(lons[col]-float(lons.min()))/max(float(lons.max()-lons.min()),1e-9)*pw
                y=top+(float(lats.max())-lats[row])/max(float(lats.max()-lats.min()),1e-9)*ph
                ex=x+float(u[row,col])/mag*12
                ey=y-float(v[row,col])/mag*12
                parts.append(f'<line x1="{x:.1f}" y1="{y:.1f}" x2="{ex:.1f}" y2="{ey:.1f}" stroke="#163f5b" stroke-width="1.5" marker-end="url(#arr)"/>')
    if point_coords:
        x=left+(point_coords["longitude"]-float(lons.min()))/max(float(lons.max()-lons.min()),1e-9)*pw
        y=top+(float(lats.max())-point_coords["latitude"])/max(float(lats.max()-lats.min()),1e-9)*ph
        parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="5" fill="#f59e0b" stroke="#fff" stroke-width="2"/>')
    for k in range(5):
        lon_tick=float(lons.min())+k*(float(lons.max())-float(lons.min()))/4
        lat_tick=float(lats.min())+k*(float(lats.max())-float(lats.min()))/4
        parts.append(svg_text(left+k*pw/4,top+ph+22,f"{lon_tick:.2f}°E",'text-anchor="middle" font-size="10"'))
        parts.append(svg_text(left-9,top+(4-k)*ph/4+4,f"{lat_tick:.2f}°",'text-anchor="end" font-size="10"'))
    parts.append(svg_text(left,420,f"{low:.3f} {unit}",'font-size="10"'))
    parts.append(svg_text(left+pw,420,f"{high:.3f} {unit}",'text-anchor="end" font-size="10"'))
    parts.append("</svg>")
    path.write_text("\n".join(parts),encoding="utf-8")


def render_chart(path, title, df, panels, height=430):
    W,left,right=760,78,730
    top,bottom,gap=50,height-55,17
    ph=(bottom-top-gap*(len(panels)-1))/len(panels)
    n=len(df)
    if n<2: raise ValueError(f"Dados insuficientes para o gráfico: {title}")
    parts=[
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {height}" role="img">',
        f'<title>{html.escape(title)}</title><rect width="100%" height="100%" fill="#fff"/>',
        svg_text(W/2,25,title,'text-anchor="middle" font-size="16" font-weight="700" fill="#17496b"'),
    ]
    for k,p in enumerate(panels):
        values=np.asarray(df[p["column"]],dtype=float)
        valid=values[np.isfinite(values)]
        if len(valid)<2: continue
        lo=float(p.get("min",valid.min()))
        hi=float(p.get("max",valid.max()))
        if hi<=lo: hi=lo+1
        y0=top+k*(ph+gap)
        y1=y0+ph
        parts.append(svg_text(left,y0-8,p["label"],'font-size="12" font-weight="700" fill="#244e69"'))
        for tick in np.linspace(lo,hi,3):
            y=y1-(tick-lo)/(hi-lo)*ph
            parts.append(f'<line x1="{left}" y1="{y:.1f}" x2="{right}" y2="{y:.1f}" stroke="#e4ecef"/>')
            parts.append(svg_text(left-9,y+4,f"{tick:.2f}",'text-anchor="end" font-size="10"'))
        points=[]
        for i,val in enumerate(values):
            if not np.isfinite(val):
                points.append(None); continue
            x=left+i/(n-1)*(right-left)
            y=y1-(float(val)-lo)/(hi-lo)*ph
            points.append((x,y))
        segment=[]
        for pt in points+[None]:
            if pt is None:
                if len(segment)>1:
                    coords=" ".join(f"{x:.1f},{y:.1f}" for x,y in segment)
                    parts.append(f'<polyline points="{coords}" fill="none" stroke="{p["color"]}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>')
                segment=[]
            else: segment.append(pt)
        times=pd.to_datetime(df["time_utc"],utc=True)
        for i in sorted(set([0,n//2,n-1])):
            x=left+i/(n-1)*(right-left)
            parts.append(svg_text(x,y1+17,times.iloc[i].strftime("%d/%m %Hh"),'text-anchor="middle" font-size="10"'))
    parts.append("</svg>")
    path.write_text("\n".join(parts),encoding="utf-8")


def main():
    user,password=credentials()
    OUT.mkdir(parents=True,exist_ok=True)
    now=datetime.now(timezone.utc).replace(minute=0,second=0,microsecond=0)
    start=now-timedelta(hours=24)
    end=now+timedelta(hours=72)

    wave_dataset=active_dataset(WAVE_PRODUCT,WAVE_PREFIX)
    current_dataset=active_dataset(CURRENT_PRODUCT,CURRENT_PREFIX)
    tmp=Path(tempfile.mkdtemp(prefix="beira-ocean-watch-"))
    waves_ds=currents_ds=None
    try:
        wave_dir=tmp/"waves"; current_dir=tmp/"currents"
        wave_dir.mkdir(); current_dir.mkdir()
        request=dict(
            minimum_longitude=WEST,maximum_longitude=EAST,
            minimum_latitude=SOUTH,maximum_latitude=NORTH,
            start_datetime=start.isoformat(timespec="seconds"),
            end_datetime=end.isoformat(timespec="seconds"),
            file_format="netcdf",coordinates_selection_method="inside",
            overwrite=True,disable_progress_bar=True,
            username=user,password=password,
        )
        print(f"Acquiring waves: {wave_dataset}")
        copernicusmarine.subset(
            dataset_id=wave_dataset,variables=["VHM0","VTM02","VMDR"],
            output_filename="beira_waves_latest.nc",output_directory=str(wave_dir),**request,
        )
        print(f"Acquiring SMOC currents: {current_dataset}")
        # Retrieve the small regional SMOC subset without restricting variables.
        # This supports catalogue variants with either vsdx/vsdy or ustokes/vstokes.
        copernicusmarine.subset(
            dataset_id=current_dataset,
            output_filename="beira_smoc_latest.nc",output_directory=str(current_dir),**request,
        )
        waves_ds=netcdf_dataset(wave_dir)
        currents_ds=netcdf_dataset(current_dir)

        for var in ("VHM0","VTM02","VMDR"):
            if var not in waves_ds.data_vars:
                raise ValueError(f"Variável de ondas ausente: {var}")
        wave_df,wave_coords=point_waves(waves_ds)
        current_df,current_coords,current_vars=point_currents(currents_ds)
        integrated=wave_df.join(
            current_df[["speed_total_m_s","direction_total_towards_deg"]],how="inner"
        ).dropna()
        if len(integrated)<2:
            raise ValueError("Não existem tempos válidos coincidentes entre ondas e correntes.")

        write_frame(wave_df,OUT/"waves_point_latest.csv")
        write_frame(current_df,OUT/"currents_point_latest.csv")
        write_frame(integrated,OUT/"integrated_waves_currents_latest.csv")

        common_time=integrated.index[int(np.argmin(np.abs(integrated.index-pd.Timestamp(now))))]
        current_u=currents_ds["utotal"] if "utotal" in currents_ds.data_vars else (
            currents_ds["uo"]+currents_ds["utide"]+currents_ds[current_vars["us"]]
        )
        current_v=currents_ds["vtotal"] if "vtotal" in currents_ds.data_vars else (
            currents_ds["vo"]+currents_ds["vtide"]+currents_ds[current_vars["vs"]]
        )
        # Render the two current/wave regional fields at a common valid time.
        # Wave direction is a "coming from" direction; convert to propagation "towards".
        w_t,w_lat,w_lon=names(waves_ds)
        w_to=(waves_ds["VMDR"]+180.0)%360.0
        waves_ds=waves_ds.assign({
            "_wave_u": np.sin(np.deg2rad(w_to)),
            "_wave_v": np.cos(np.deg2rad(w_to)),
        })
        render_map(
            OUT/"waves_map_latest.svg","Altura significativa e propagação das ondas",
            waves_ds,common_time,"VHM0","m",("_wave_u","_wave_v"),wave_coords,
        )

        currents_ds=currents_ds.assign(_total_u=current_u,_total_v=current_v)
        currents_ds=currents_ds.assign(_speed_total=np.hypot(current_u,current_v))
        render_map(
            OUT/"currents_map_latest.svg","Velocidade e direcção da corrente superficial total",
            currents_ds,common_time,"_speed_total","m/s",("_total_u","_total_v"),current_coords,
        )

        wave_csv=wave_df.copy()
        wave_csv.insert(0,"time_utc",wave_csv.index.strftime("%Y-%m-%dT%H:%M:%SZ"))
        current_csv=current_df.copy()
        current_csv.insert(0,"time_utc",current_csv.index.strftime("%Y-%m-%dT%H:%M:%SZ"))
        integrated_csv=integrated.copy()
        integrated_csv.insert(0,"time_utc",integrated_csv.index.strftime("%Y-%m-%dT%H:%M:%SZ"))

        render_chart(
            OUT/"waves_timeseries_latest.svg","Evolução temporal dos parâmetros de onda",wave_csv,
            [
                {"column":"VHM0_m","label":"Altura significativa VHM0 (m)","color":"#1688b4","min":0},
                {"column":"VTM02_s","label":"Período espectral VTM02 (s)","color":"#285d7d","min":0},
                {"column":"VMDR_from_deg","label":"Direcção de proveniência VMDR (°)","color":"#718f67","min":0,"max":360},
            ],height=455,
        )
        render_chart(
            OUT/"currents_components_latest.svg","Componentes da circulação superficial SMOC",current_csv,
            [
                {"column":"speed_oceanic_m_s","label":"Componente oceânica (m/s)","color":"#1688b4","min":0},
                {"column":"speed_tide_m_s","label":"Componente de maré (m/s)","color":"#285d7d","min":0},
                {"column":"speed_stokes_m_s","label":"Deriva de Stokes (m/s)","color":"#718f67","min":0},
                {"column":"speed_total_m_s","label":"Corrente superficial total (m/s)","color":"#b17831","min":0},
            ],height=520,
        )
        render_chart(
            OUT/"integrated_timeseries_latest.svg","Série integrada de ondas e correntes",integrated_csv,
            [
                {"column":"VHM0_m","label":"Altura significativa VHM0 (m)","color":"#1688b4","min":0},
                {"column":"speed_total_m_s","label":"Corrente superficial total (m/s)","color":"#285d7d","min":0},
            ],height=370,
        )

        wave_time_coord=names(waves_ds)[0]
        current_time_coord=names(currents_ds)[0]
        wave_times=pd.to_datetime(waves_ds[wave_time_coord].values,utc=True)
        current_times=pd.to_datetime(currents_ds[current_time_coord].values,utc=True)
        generated=datetime.now(timezone.utc)
        # Isolate optional WebGIS failures from the academic products.
        try:
            from webgis_grid import export_grid
            export_grid(waves_ds, currents_ds, OUT/"grid.json", [wave_dataset,current_dataset])
        except Exception as error:
            (OUT/"grid.json").unlink(missing_ok=True)
            print(f"::warning::WebGIS indisponível neste ciclo: {error}")

        manifest={
            "generated_at_utc":generated.isoformat(),
            "reference_time_utc":common_time.isoformat(),
            "reference_point":{
                "requested":{"latitude":REF_LAT,"longitude":REF_LON},
                "waves_returned":wave_coords,"currents_returned":current_coords,
            },
            "waves":{
                "product_id":WAVE_PRODUCT,"dataset_id":wave_dataset,
                "time_start_utc":wave_times.min().isoformat(),"time_end_utc":wave_times.max().isoformat(),
                "valid_times":int(len(wave_times)),"point_records":int(len(wave_df)),
                "last_time_utc":wave_df.index[-1].isoformat(),
                "latest":{k:float(v) for k,v in wave_df.iloc[-1].items()},
            },
            "currents":{
                "product_id":CURRENT_PRODUCT,"dataset_id":current_dataset,
                "time_start_utc":current_times.min().isoformat(),"time_end_utc":current_times.max().isoformat(),
                "valid_times":int(len(current_times)),"point_records":int(len(current_df)),
                "last_time_utc":current_df.index[-1].isoformat(),
                "variable_mapping":current_vars,
                "latest":{k:float(v) for k,v in current_df.iloc[-1].items()},
            },
            "integration":{
                "coincident_records":int(len(integrated)),
                "time_start_utc":integrated.index.min().isoformat(),
                "time_end_utc":integrated.index.max().isoformat(),
            },
            "files":[
                "waves_point_latest.csv","currents_point_latest.csv","integrated_waves_currents_latest.csv",
                "waves_map_latest.svg","currents_map_latest.svg","waves_timeseries_latest.svg",
                "currents_components_latest.svg","integrated_timeseries_latest.svg",
            ],
            "interpretation_limits":[
                "Dados de modelos/análise-previsão, não observações in situ.",
                "Tempos válidos não indicam, por si, inicialização do modelo nem lead time.",
                "Células mascaradas são mantidas como ausentes, não convertidas em zero.",
                "Não emitir alertas nem decisões de segurança com estes produtos isoladamente.",
            ],
        }
        (OUT/"manifest.json").write_text(
            json.dumps(manifest,indent=2,ensure_ascii=False),encoding="utf-8"
        )
        print(json.dumps({
            "status":"success","wave_dataset":wave_dataset,"current_dataset":current_dataset,
            "wave_records":len(wave_df),"current_records":len(current_df),
            "coincident_records":len(integrated),"map_time":common_time.isoformat(),
            "output":str(OUT),
        },indent=2))
    finally:
        if waves_ds is not None: waves_ds.close()
        if currents_ds is not None: currents_ds.close()
        shutil.rmtree(tmp,ignore_errors=True)


if __name__=="__main__":
    try:
        main()
        # Keep the most recent complete national grid if the optional service fails.
        try:
            from national import generate
            generate()
        except Exception as error:
            print(f"::warning::Grelha costeira não renovada: {type(error).__name__}")
    except Exception as exc:
        print(f"ERROR: {exc}",file=sys.stderr)
        raise

