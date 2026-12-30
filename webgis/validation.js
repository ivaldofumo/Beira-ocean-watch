'use strict';
function compareMeasured(pred,obs,now=Date.now()){
 function read(src,model){
  const [header,...rows]=src.trim().replace(/^\uFEFF/,'').split(/\r?\n/);
  const columns=header.split(',').map(k=>k.trim()),required=['lon','lat','utc','hs_m'];
  if(model)required.push('recolha');
  if(!required.every(k=>columns.includes(k))||new Set(columns).size!==columns.length)throw Error('Verifique as colunas e o separador dos ficheiros.');
  const map=new Map();let skipped=0;
  for(const line of rows){
   if(!line.trim())continue;
   const f=line.split(',').map(v=>v.trim()),get=k=>f[columns.indexOf(k)];
   const utc=get('utc'),h=Number(get('hs_m')),x=Number(get('lon')),y=Number(get('lat')),date=Date.parse(utc);
   if(f.length!==columns.length||!get('lon')||!get('lat')||!get('hs_m')||!(x>=30&&x<=51&&y>=-28&&y<=-9&&Number.isFinite(h)&&h>=0)||!/^\d{4}-\d\d-\d\dT\d\d:00(:00)?Z$/.test(utc)||!Number.isFinite(date)||date>now||new Date(date).toISOString().slice(0,16)!==utc.slice(0,16)){skipped++;continue}
   const collection=model?Date.parse(get('recolha')):null;
   if(model&&(!/(Z|[+-]\d\d:\d\d)$/.test(get('recolha'))||!Number.isFinite(collection)||collection>=date)){skipped++;continue}
   const key=[x,y,date].join('/');
   if(map.has(key))throw Error('Há horas duplicadas no mesmo ponto. Use uma previsão por instante.');
   map.set(key,{h,x,y,date,collection})
  }
  return {map,skipped}
 }
 const a=read(pred,true),b=read(obs,false),pairs=[];
 for(const [k,v] of a.map)if(b.map.has(k))pairs.push({...v,obs:b.map.get(k).h});
 if(pairs.length<2)throw Error('Menos de dois pares válidos. Verifique coordenadas, horas UTC já decorridas e recolha anterior à previsão.');
 if(new Set(pairs.map(p=>p.x+','+p.y)).size!==1)throw Error('Compare um único ponto de cada vez.');
 const x=pairs.map(p=>p.h),y=pairs.map(p=>p.obs),d=x.map((v,i)=>v-y[i]),mean=v=>v.reduce((s,n)=>s+n,0)/v.length;
 return {...pairScores(x,y),bias:mean(d),rmse:Math.sqrt(mean(d.map(v=>v*v))),n:x.length,excluded:a.skipped+b.skipped+a.map.size+b.map.size-2*x.length,pairs}
}
function initValidation(){
 const g=id=>document.getElementById(id),result=g('validationResult');
 g('runValidation').onclick=async()=>{
  const f=g('predCsv').files[0],o=g('obsCsv').files[0];
  if(!f||!o){result.textContent='Seleccione a previsão guardada e as medições.';return}
  try{
   const r=compareMeasured(await f.text(),await o.text()),fmt=n=>Number.isFinite(n)?num(n,3):'indefinido';
   const lead=r.pairs.map(p=>(p.date-p.collection)/3600000);
   result.textContent=r.n+' pares · '+r.excluded+' linhas excluídas ou sem par. Antecedência desde a recolha de '+num(Math.min(...lead),1)+' a '+num(Math.max(...lead),1)+' h. Viés '+fmt(r.bias)+' m · RMSE '+fmt(r.rmse)+' m · MAE '+fmt(r.mae)+' m · SI '+fmt(r.si)+' % · Pearson r '+fmt(r.r)+'.'
  }catch(e){result.textContent=e.message}
 };
 for(const id of ['predCsv','obsCsv'])g(id).onchange=()=>{result.textContent=''}
}
