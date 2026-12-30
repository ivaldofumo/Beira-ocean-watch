'use strict';
function checkNational(a){
 if(a?.points?.length!==238||a.coupled?.length!==238)throw Error('Lote incompleto');
 const counts=Array.from({length:9},()=>Array(a.times.length).fill(0));
 for(let i=0;i<238;i++){
  const [pos,x,y,...sea]=a.points[i],[wx,wy,...air]=a.coupled[i];
  const X=a.x[pos%23],Y=a.y[Math.floor(pos/23)];
  if(![x,y,wx,wy,X,Y].every(Number.isFinite)||Math.abs(x-X)>.221||Math.abs(y-Y)>.221||Math.abs(wx-X)>.401||Math.abs(wy-Y)>.401||sea.length!==4||air.length!==5)throw Error('Células incompatíveis');
  [...sea,...air].forEach((r,k)=>{
   if(!Array.isArray(r)||r.length!==a.times.length)throw Error('Série incompleta');
   for(let j=0;j<a.times.length;j++){
    const v=r[j];if(v===null)continue;
    if(!Number.isFinite(v)||(k!==1&&v<0)||([3,5,7].includes(k)&&v>360)||(k===8&&v===0))throw Error('Valor inválido');
    counts[k][j]++
   }
  })
 }
 if(Math.min(...counts.flat())<179)throw Error('Cobertura insuficiente');
 return counts
}
function gridAge(a,i,now=Date.now()){
 if(now>Date.parse(a.times.at(-1)))return 'Previsão expirada';
 if(Date.parse(a.times[i])+3600000<=now)return 'Horário passado';
 if(now-Date.parse(a.at)>36*3600000)return 'Recolha há mais de 36 h';
 return 'Previsão costeira'
}
const monthNames='Janeiro Fevereiro Março Abril Maio Junho Julho Agosto Setembro Outubro Novembro Dezembro'.split(' ');
const referenceSites=[...coastClimate,{...waveClimate,name:'Beira',grid:[35.5,-20],point:[35.5,-20]}].sort((a,b)=>b.grid[1]-a.grid[1]);
const climateCoord=site=>num(-site.grid[1])+'° S, '+num(site.grid[0])+'° E';
function localClimate(id,x,y,h,utc,site=referenceSites.find(s=>s.grid[0]===x&&s.grid[1]===y)){
 const box=document.getElementById(id);
 box.hidden=!site||!Number.isFinite(h);
 if(box.hidden)return;
 const m=new Date(utc).getUTCMonth(),ref=site.months[m],diff=h-ref.mean;
 box.textContent=site.name+' · '+monthNames[m]+' (UTC) · ERA5 1991–2020 · '+climateCoord(site)+'. Média de Hs '+num(ref.mean)+' m. Diferença '+(diff>0?'+':'')+num(diff)+' m. '+(h>=ref.p99?'Atinge ou supera o P99':h>=ref.p95?'Entre P95 e P99':'Abaixo do P95')+' (P95 '+num(ref.p95)+' m, P99 '+num(ref.p99)+' m). As células dos modelos podem diferir. Sem classificação de risco.'
}
function pairScores(a,b){
 const mean=v=>v.reduce((x,y)=>x+y,0)/v.length;
 const x=mean(a),y=mean(b),dx=a.map(v=>v-x),dy=b.map(v=>v-y);
 const diff=dx.map((v,i)=>v-dy[i]),sq=v=>v*v;
 const denom=Math.sqrt(mean(dx.map(sq))*mean(dy.map(sq)));
 return {si:y>0?100*Math.sqrt(mean(diff.map(sq)))/y:null,r:denom&&a.length>=3?mean(dx.map((v,i)=>v*dy[i]))/denom:null,mae:mean(a.map((v,i)=>Math.abs(v-b[i])))}
}
function initReference(){
 const g=id=>document.getElementById(id),sel=g('refMonth'),loc=g('refSite'),periods=[...monthNames,'Ano completo'];
 const stats=(site,i)=>i===12?site.annual:site.months[i];
 referenceSites.forEach(s=>loc.add(new Option(s.name,s.name)));
 periods.forEach((m,i)=>sel.add(new Option(m,i)));
 loc.value='Beira';sel.value='12';
 const limit=Math.ceil(Math.max(...referenceSites.flatMap(r=>r.months.map(m=>m.p99))));
 function update(){
  const i=+sel.value,site=referenceSites.find(s=>s.name===loc.value),s=stats(site,i);
  g('refCoord').textContent='Ao largo de '+site.name+' · '+climateCoord(site)+' · '+s.n.toLocaleString('pt-PT')+' horas';
  g('refValues').textContent='Média '+num(s.mean)+' m · P95 '+num(s.p95)+' m · P99 '+num(s.p99)+' m · Máximo '+num(s.peak)+' m';
  g('refTitle').textContent=periods[i]+' · Comparação em metros';
  const body=g('refTable').tBodies[0];body.replaceChildren();
  for(const r of referenceSites){
   const tr=body.insertRow(),button=document.createElement('button');
   button.textContent=r.name;button.setAttribute('aria-pressed',r===site);
   button.onclick=()=>{loc.value=r.name;update();loc.scrollIntoView({block:'center'})};
   tr.insertCell().append(button);
   for(const field of ['mean','p95','p99'])tr.insertCell().textContent=num(stats(r,i)[field]);
  }
  const X=m=>33+26*m,Y=v=>151-132*v/limit;
  let svg='<svg viewBox="0 0 342 178" role="img" aria-label="Ciclo mensal de '+site.name+' em metros" font-size="10" fill="#24445a">';
  for(let k=0;k<=limit;k++)svg+='<path stroke="#dce7ea" d="M23 '+Y(k)+'H334"/><text x="7" y="'+(Y(k)+3)+'">'+k+'</text>';
  if(i<12)svg+='<rect x="'+(X(i)-11)+'" y="19" width="22" height="132" fill="#0a798b" opacity=".09"/>';
  for(const [field,c] of [['mean','#007b80'],['p95','#4169a0'],['p99','#ab5720']]){
   svg+='<polyline fill="none" stroke-width="2" stroke="'+c+'" points="'+site.months.map((v,m)=>X(m)+','+Y(v[field])).join(' ')+'"/>';
   site.months.forEach((v,m)=>svg+='<circle cx="'+X(m)+'" cy="'+Y(v[field])+'" r="'+(m===i?4:2.3)+'" fill="'+c+'"><title>'+monthNames[m]+' · '+num(v[field])+' m</title></circle>')
  }
  g('seasonCycle').innerHTML=svg+monthNames.map((m,j)=>'<text text-anchor="middle" x="'+X(j)+'" y="169">'+m.slice(0,3)+'</text>').join('')+'</svg>';
 }
 sel.onchange=loc.onchange=update;update();
 const csv=['local,lon_era5,lat_era5,mes_utc,n,media_m,p95_m,p99_m,max_m,fonte',...referenceSites.flatMap(site=>[...site.months,site.annual].map((r,i)=>[site.name,...site.grid,i===12?'anual':i+1,r.n,r.mean,r.p95,r.p99,r.peak,site.url?'ERA5-Ocean via Open-Meteo':'ERA5 CDS'].join(',')))].join('\n');
 g('refCsv').href='data:text/csv;charset=utf-8,'+encodeURIComponent(csv);
 const cat=canalCatalog;
 document.getElementById('inventory').textContent=new Set(cat.map(s=>s.sid)).size+' identificadores distintos · '+cat.filter(s=>s.provisional).length+' provisórios · '+cat.filter(s=>s.name==='UNNAMED').length+' sem nome · '+cat.filter(s=>s.wind==null).length+' sem vento WMO no recorte.'
}
