import ctypes as c,sys
n=c.CDLL('libnetcdf.so.22')
f=c.c_int()
assert not n.nc_open(sys.argv[1].encode(),0,c.byref(f))
def read(key):
 i=c.c_int(); d=c.c_int();size=c.c_size_t();buf=c.create_string_buffer(1000)
 assert not n.nc_inq_varid(f,key.encode(),c.byref(i))
 assert not n.nc_inq_varndims(f,i,c.byref(d)) and d.value<=1
 size.value=1
 if d.value:
  assert not n.nc_inq_vardimid(f,i,c.byref(d))
  assert not n.nc_inq_dimlen(f,d,c.byref(size))
 a=(c.c_double*size.value)()
 assert not n.nc_get_var_double(f,i,a)
 n.nc_get_att_text(f,i,b'units',buf)
 print(key,len(a),a[:2],a[-1],buf.value,min(a),max(a))
 return a,buf.value
# python scripts/climate.py ERA5.nc (requires libnetcdf on Linux)
from datetime import datetime,timezone
import statistics,math,json,hashlib,pathlib
lat=read("latitude")[0][0]
lon=read("longitude")[0][0]
ts,unit=read("valid_time")
hs,u=read("swh")
if (lat,lon,unit,u)!=(-20,35.5,b"seconds since 1970-01-01",b"m"):raise ValueError("Unexpected ERA5 metadata")
if len(ts)!=262992 or len(hs)!=len(ts):raise ValueError("Incomplete reference")
months=[[] for _ in range(12)]
for i,(t,h) in enumerate(zip(ts,hs)):
 if t!=662688000+i*3600 or not math.isfinite(h) or not 0<=h<100:raise ValueError(i)
 months[datetime.fromtimestamp(t,timezone.utc).month-1].append(h)
def stats(v):
 q=statistics.quantiles(v,n=100,method='inclusive')
 return dict(n=len(v),mean=statistics.mean(v),p95=q[94],p99=q[98],peak=max(v))
ref=dict(sha256=hashlib.sha256(pathlib.Path(sys.argv[1]).read_bytes()).hexdigest(),months=list(map(stats,months)),annual=stats(hs))
print(ref['annual'],ref['months'][-1])
pathlib.Path('webgis/climate.js').write_text('const waveClimate='+json.dumps(ref)+';\n')
