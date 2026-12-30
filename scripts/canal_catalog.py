"""Usage: python scripts/canal_catalog.py ibtracs.SI.list.v04r01.csv"""
import sys,json,csv,collections
from pathlib import Path
groups=collections.defaultdict(list)
def number(s):
    return float(s) if s.strip() else None
with open(sys.argv[1],encoding='utf8') as f:
    rows=csv.DictReader(f,skipinitialspace=True)
    next(rows)
    for r in rows:
        if r['TRACK_TYPE'] not in ('main','PROVISIONAL','US-PROVISIONAL') or r['ISO_TIME']<'1980':continue
        x,y=number(r['LON']),number(r['LAT'])
        if x is None or y is None or not (30<=x<=51 and -28<=y<=-9):continue
        groups[r['SID']].append((r['ISO_TIME'][:16],x,y,number(r['WMO_WIND']),number(r['WMO_PRES']),r['NATURE'],r['NAME'],r['TRACK_TYPE']))
out=[]
for sid,rows in groups.items():
    rows.sort(key=lambda r:r[0])
    region=[r for r in rows if 32<=r[1]<=45 and -27<=r[2]<=-10]
    inside=[r for r in region if r[5]=='TS']
    if not inside:continue
    winds=[r[3] for r in inside if r[3] is not None]
    out.append(dict(sid=sid,name=inside[0][6] or 'UNNAMED',date=inside[0][0][:10],wind=max(winds,default=None),provisional=any(r[7]!='main' for r in rows),path=[r[:5] for r in rows]))
out.sort(key=lambda a:a['date'],reverse=True)
print(len(out),sum(r['provisional'] for r in out),[(r['date'],r['name']) for r in out[:14]])
print([(r['name'],r['sid']) for r in out if r['name'] in ['IDAI','FAVIO','DESMOND','FREDDY','CHALANE','ELOISE','CHIDO','KENNETH','ELINE','DINEO','GOMBE','JAPHET']])
Path('webgis/catalog.js').write_text('const canalCatalog='+json.dumps(out,separators=(',',':'),allow_nan=False)+';')
