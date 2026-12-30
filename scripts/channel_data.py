"""Rebuild compressed regional subsets. Run from the repository root."""
import base64, csv, json, sys, subprocess, tempfile
from pathlib import Path
import numpy as np
from urllib.request import urlretrieve
import eccodes as ec
cache=Path(sys.argv[1])
cache.mkdir(exist_ok=True,parents=True)

def get(file,url):
    p=cache/file
    if not p.exists():
        tmp=p.with_suffix('.part')
        urlretrieve(url,tmp)
        tmp.replace(p)
    return p

def save(k,d):
    Path('webgis/'+k+'.js').write_text('const '+k+'='+json.dumps(d,separators=(',',':'),allow_nan=False)+';\n')

def bathy():
    tiles=[get(name+'.tif',f'https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO2022/data/15s/15s_surface_elev_gtif/ETOPO_2022_v1_15s_{name}_surface.tif') for name in ('N00E030','N00E045','S15E030','S15E045')]
    with tempfile.TemporaryDirectory() as tmp:
        vrt=Path(tmp)/'full.vrt'
        subprocess.run(['gdalbuildvrt','-q',vrt,*tiles],check=True)
        # Mean of each 12 x 12 block; positive values represent land.
        out=Path(tmp)/'regional.bin'
        subprocess.run(['gdal_translate','-q','-of','ENVI','-ot','Float32','-projwin','30','-9','51','-28','-outsize','420','380','-r','average',vrt,out],check=True)
        z=np.fromfile(out,np.float32).reshape(380,420)
        assert np.isfinite(z).all() and z.min()>-11000 and z.max()<5000 and z[200,180]<-500
        print('Regional relief',z.min(),z.max(),z[220,110])
        save('seabed',base64.b64encode(np.rint(z).astype('<i2').tobytes()).decode())

def archive():
    p=get('si.csv','https://www.ncei.noaa.gov/data/international-best-track-archive-for-climate-stewardship-ibtracs/v04r01/access/csv/ibtracs.SI.list.v04r01.csv')
    storms={}
    with p.open() as f:
        for r in csv.DictReader(f,skipinitialspace=True):
            if r['TRACK_TYPE']!='main' or r['NAME'] not in ['IDAI','DESMOND','FAVIO','ELOISE','FREDDY','CHALANE'] or int(r['SEASON'])<2007 or r['SEASON']=='2009':continue
            x,y=float(r['LON']),float(r['LAT'])
            if 30<=x<=51 and -28<=y<=-9:
                storms.setdefault(r['NAME'],[]).append([r['ISO_TIME'][:16],x,y,*[float(r[key]) if r[key].strip() else None for key in ('WMO_WIND','WMO_PRES')]])
    save('regionalTracks',storms)
    print([(k,len(a),a[0],a[-1]) for k,a in storms.items()])
    for m,key,begin,end in [('201903','idaiSea',10,20),('201901','desmondSea',18,24),('200702','favioSea',17,25)]:
        f=get(m+'.grb',f'https://polar.ncep.noaa.gov/waves/hindcasts/multi_1/{m}/gribs/multi_1.glo_30m.hs.{m}.grb2')
        frames={}
        with f.open('rb') as fp:
            while (g:=ec.codes_grib_new_from_file(fp)) is not None:
                try:
                    day=ec.codes_get(g,'validityDate')%100
                    if not begin<=day<=end: continue
                    assert ec.codes_get(g,'shortName')=='swh' and ec.codes_get(g,'units')=='m'
                    assert [ec.codes_get(g,n) for n in ['Ni','Nj','latitudeOfFirstGridPointInDegrees','longitudeOfFirstGridPointInDegrees','jScansPositively']]==[720,311,77.5,0,0]
                    h=ec.codes_get(g,'validityTime')//100
                    a=ec.codes_get_values(g).reshape(311,720)[173:212,60:103]
                    a[a==ec.codes_get(g,'missingValue')]=np.nan
                    assert np.nanmax(a)<30 and np.nanmin(a)>=0
                    frames[f'{m[:4]}-{m[4:]}-{day:02} {h:02}:00']=base64.b64encode(np.where(np.isfinite(a),np.rint(a*100),65535).astype('<u2').tobytes()).decode()
                finally: ec.codes_release(g)
        print(key,len(frames))
        assert len(frames)==8*(end-begin+1)
        save(key,frames)
if __name__=='__main__':
    if 'waves' in sys.argv:archive()
    if 'depth' in sys.argv:bathy()
