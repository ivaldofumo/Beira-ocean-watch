const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const load=name=>fs.readFileSync('webgis/'+name+'.js','utf8');
const {checkNational,gridAge,pairScores,canalCatalog,waveClimate,comparison}=vm.runInNewContext(['quality','catalog','climate','comparison'].map(load).join('\n')+'\n;({checkNational,gridAge,pairScores,canalCatalog,waveClimate,comparison})');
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
