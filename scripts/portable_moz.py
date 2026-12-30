from pathlib import Path
import re
p=Path('webgis')
s=(p/'index.html').read_text()
s=s.replace('<link rel="stylesheet" href="channel.css">','<style>'+(p/"channel.css").read_text()+'</style>')
s=s.replace('<link rel="stylesheet" href="outlook.css">','<style>'+(p/"outlook.css").read_text()+'</style>')
s=s.replace('<link rel="stylesheet" href="moz.css">','<style>'+(p/"moz.css").read_text()+'</style>')
s=s.replace('<script src="coast.js">','<script>window.snapshot='+(p/'archive.json').read_text()+';</script><script src="coast.js">')
s=s.replace('<script src="explorer.js">','<script>window.coastal='+Path('avaliacao-sumativa/data/latest/national.json').read_text()+';</script><script src="explorer.js">')
s=re.sub(r'<script src="([a-zA-Z_]+.js)"></script>',lambda m:'<script>'+(p/m[1]).read_text()+'</script>',s)
Path('Mozambique_Ocean_Watch_WebGIS_v10.html').write_text(s)
