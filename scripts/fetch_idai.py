"""Download source subsets to a local cache. Do not commit raw files."""
import itertools
import sys
import time
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlopen

folder=Path(sys.argv[1])
folder.mkdir(parents=True,exist_ok=True)

def fetch(name,url):
    target=folder/name
    if target.exists():
        return
    print(name,flush=True)
    with urlopen(url,timeout=180) as response:
        content=response.read()
    if not content or content[:30].lower().startswith(b'<html'):
        raise ValueError(name)
    target.write_bytes(content)
    time.sleep(2)

fetch('gebco.jpg','https://wms.gebco.net/mapserv?request=getmap&service=wms&BBOX=-22,34,-18,38&crs=EPSG:4326&format=image/jpeg&layers=gebco_latest&width=960&height=960&version=1.3.0')
fetch('waves.grb','https://polar.ncep.noaa.gov/waves/hindcasts/multi_1/201903/gribs/multi_1.glo_30m.hs.201903.grb2')
for day in range(10,21):
    fetch(f'sst{day}.nc',f'https://www.ncei.noaa.gov/data/sea-surface-temperature-optimum-interpolation/v2.1/access/avhrr/201903/oisst-avhrr-v02r01.201903{day}.nc')

xs=[34+.25*i for i in range(17)]
ys=[-22+i*.25 for i in range(17)]
coords=list(itertools.product(ys,xs))
for start in range(0,len(coords),80):
    chunk=coords[start:start+80]
    def axis(i):
        return ','.join(str(p[i]) for p in chunk)
    fetch('met'+str(start),'https://archive-api.open-meteo.com/v1/archive?latitude='+axis(0)+'&longitude='+axis(1)+'&hourly=wind_speed_10m,wind_direction_10m,pressure_msl&models=era5&cell_selection=nearest&wind_speed_unit=ms&start_date=2019-03-10&end_date=2019-03-20&elevation='+','.join(['nan']*len(chunk)))

for k in ['surf_el','water_u','water_v','salinity']:
    query=k+'[763:1:850]'+('' if k=='surf_el' else '[0:1:0]')+'[1450:5:1550][425:2:475]'
    fetch(k,'https://tds.hycom.org/thredds/dodsC/GLBy0.08/expt_93.0.ascii?'+quote(query,safe=':'))
