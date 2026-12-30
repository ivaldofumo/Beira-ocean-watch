const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const load=name=>fs.readFileSync('webgis/'+name+'.js','utf8');
const {checkNational,gridAge,pairScores,referenceSites,canalCatalog,waveClimate,comparison}=vm.runInNewContext(['climate','coastClimate','quality','catalog','comparison'].map(load).join('\n')+'\n;({checkNational,gridAge,pairScores,referenceSites,canalCatalog,waveClimate,comparison})');
const data=require('../avaliacao-sumativa/data/latest/national.json');
assert.equal(checkNational(data).length,9);
for(const corrupt of [a=>a.coupled.pop(),a=>a.points[1][3][0]=-1,a=>a.coupled[2][5][3]=361,a=>a.coupled[1][0]+=1,a=>a.coupled.slice(0,60).forEach(r=>r[4][1]=null)]){
 const a=structuredClone(data);corrupt(a);assert.throws(()=>checkNational(a))
}
assert.equal(gridAge(data,23,Date.parse(data.times.at(-1))+1),'Previsão expirada');
assert.equal(gridAge(data,0,Date.parse(data.times[1])),'Horário passado');
assert.equal(gridAge(data,23,Date.parse(data.times[16])),'Recolha há mais de 36 h');
assert.equal(waveClimate.months.reduce((n,r)=>n+r.n,0),262992);
assert.equal(new Set(canalCatalog.map(r=>r.sid)).size,canalCatalog.length);
for(const s of canalCatalog){
 assert.ok(s.path.some(r=>r[0].startsWith(s.date)&&r[1]>=32&&r[1]<=45&&r[2]>=-27&&r[2]<=-10),s.sid);
 assert.ok(s.path.every((r,i)=>!i||r[0]>s.path[i-1][0]),s.sid)
}
for(const d of Object.values(comparison)){
 const a=d.series.map(r=>r[1]),b=d.series.map(r=>r[2]),s=pairScores(a,b);
 assert.ok(Math.abs(s.r-d.r)<1e-6);
 assert.ok(Math.abs(s.si-100*Math.sqrt(d.rmse**2-d.bias**2)*b.length/b.reduce((n,v)=>n+v,0))<1e-5)
}
console.log('OK · grelha, datas, climatologia, catálogo e métricas')
assert.equal(referenceSites.length,9);
assert.equal(new Set(referenceSites.map(r=>r.grid.join(','))).size,9);
const pts=vm.runInNewContext(load('sofala')+'\n;sofala');
for(const site of referenceSites){
 const [x,y]=site.grid;
 assert.ok(data.points.some(p=>p[0]===(y+27)*46+2*(x-33)));
 assert.equal(site.annual.n,262992);
 assert.equal(site.months.length,12);
 assert.equal(site.months.reduce((a,r)=>a+r.n,0),site.annual.n);
 assert.ok(Math.abs(site.months.reduce((a,r)=>a+r.mean*r.n,0)/site.annual.n-site.annual.mean)<1e-8);
 for(const r of [site.annual,...site.months])assert.ok(r.mean>0&&r.p95<=r.p99&&r.p99<=r.peak);
 const idx=pts.points.findIndex(pt=>pt.join(',')===site.point.join(','));
 assert.ok(idx>=0);
 assert.equal(idx===6?'Beira':pts.names[idx-16],site.name)
}
console.log('OK · nove referências, 117 resumos e ligação aos pontos de previsão')
const waveEpisodes=vm.runInNewContext(load('episodes')+'\n;waveEpisodes');
const synthetic={months:Array.from({length:12},(_,i)=>({p95:i===0?2:1,p99:i===0?3:2}))};
const stamps=['2026-12-31T21:00','2026-12-31T22:00','2026-12-31T23:00','2027-01-01T00:00','2027-01-01T01:00','2027-01-01T02:00','2027-01-01T04:00'];
const result=waveEpisodes(stamps,[1,2,1.8,1.8,null,3,4],synthetic,0,7);
assert.equal(result.valid,6);assert.equal(result.high,5);
assert.equal(result.events.length,3);assert.equal(result.events[0].peak,1);
assert.equal(result.events[0].last,2);assert.equal(result.events[0].n99,1);
assert.equal(waveEpisodes(stamps,[null,NaN,-1,0],synthetic,0,4).valid,1);
assert.equal(waveEpisodes(stamps,[2,2,2],synthetic,1,2).events[0].first,1);
for(const s of referenceSites){
 const idx=pts.points.findIndex(pt=>pt.join(',')===s.point.join(','));
 const h=pts.data[0][idx].hourly;
 const res=waveEpisodes(h.time,h.wave_height,s,0,h.time.length);
 assert.equal(res.high,res.events.reduce((n,r)=>n+1+r.last-r.first,0));
 console.log(s.name,res.valid,res.high,res.events.length)
}
const {compareMeasured,buildReport,mozTime}=vm.runInNewContext(['climate','coastClimate','quality','validation','episodes','bulletins'].map(load).join('\n')+'\n;({compareMeasured,buildReport,mozTime})',{num:(n,d=2)=>n.toFixed(d)});
assert.equal(mozTime('2026-12-31T22:00Z'),'2027-01-01 00:00');
const testSeries={at:'2026-12-30T00:00Z',times:['2026-12-31T21:00','2026-12-31T22:00','2026-12-31T23:00'],cells:[{coords:[35.5,-20,35.5,-20],vars:Array.from({length:10},()=>[1,2,3])}]};
const testReport=buildReport(testSeries,0,0,24,null,'Beira',[35.5,-20],1,true);
assert.equal(testReport.labels.length,3);assert.equal(testReport.table[0][2],'2.00');
const measured='lon,lat,utc,hs_m\n35.5,-20,2026-12-31T21:00Z,1\n35.5,-20,2026-12-31T22:00Z,1\n35.5,-20,2026-12-31T23:00Z,2';
const score=compareMeasured(testReport.csv,measured,Date.UTC(2027,0,2));
assert.equal(score.n,3);assert.equal(score.bias,2/3);assert.equal(score.rmse,Math.sqrt(2/3));
assert.throws(()=>compareMeasured(testReport.csv,measured,Date.UTC(2026,0,1)));
assert.throws(()=>compareMeasured(testReport.csv,measured.replaceAll('35.5','35.4'),Date.UTC(2027,0,2)));
console.log('OK · boletins, mudança de ano e comparação com medições de teste')
