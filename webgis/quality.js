'use strict';
function checkNational(a){
 if(a?.points?.length!==238||a.coupled?.length!==238)throw Error('Lote incompleto');
 const counts=Array.from({length:9},()=>Array(24).fill(0));
 for(let i=0;i<238;i++){
  const [pos,x,y,...sea]=a.points[i],[wx,wy,...air]=a.coupled[i];
  const X=a.x[pos%23],Y=a.y[Math.floor(pos/23)];
  if(![x,y,wx,wy,X,Y].every(Number.isFinite)||Math.abs(x-X)>.221||Math.abs(y-Y)>.221||Math.abs(wx-X)>.401||Math.abs(wy-Y)>.401||sea.length!==4||air.length!==5)throw Error('Células incompatíveis');
  [...sea,...air].forEach((r,k)=>{
   if(!Array.isArray(r)||r.length!==24)throw Error('Série incompleta');
   for(let j=0;j<24;j++){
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
function localClimate(id,x,y,h,utc){
 const box=document.getElementById(id);
 box.hidden=x!==35.5||y!==-20||!Number.isFinite(h);
 if(box.hidden)return;
 const m=new Date(utc).getUTCMonth(),ref=waveClimate.months[m],diff=h-ref.mean;
 box.textContent='Beira · '+monthNames[m]+' (UTC) · ERA5 1991–2020. Média de Hs '+num(ref.mean)+' m. Diferença '+(diff>0?'+':'')+num(diff)+' m. '+(h>=ref.p99?'Atinge ou supera o P99':h>=ref.p95?'Entre P95 e P99':'Abaixo do P95')+' (P95 '+num(ref.p95)+' m, P99 '+num(ref.p99)+' m). Comparação entre produtos, sem classificação de risco.'
}
function pairScores(a,b){
 const mean=v=>v.reduce((x,y)=>x+y,0)/v.length;
 const x=mean(a),y=mean(b),dx=a.map(v=>v-x),dy=b.map(v=>v-y);
 const diff=dx.map((v,i)=>v-dy[i]),sq=v=>v*v;
 const denom=Math.sqrt(mean(dx.map(sq))*mean(dy.map(sq)));
 return {si:y>0?100*Math.sqrt(mean(diff.map(sq)))/y:null,r:denom&&a.length>=3?mean(dx.map((v,i)=>v*dy[i]))/denom:null,mae:mean(a.map((v,i)=>Math.abs(v-b[i])))}
}
function initReference(){
 const rows=[...waveClimate.months,waveClimate.annual];
 const render=i=>{
  const s=rows[i];
  document.getElementById('refValues').textContent=s.n.toLocaleString('pt-PT')+' horas · Média '+num(s.mean)+' m · P95 '+num(s.p95)+' m · P99 '+num(s.p99)+' m · Máximo '+num(s.peak)+' m'
 };
 const sel=document.getElementById('refMonth');
 [...monthNames,'Ano completo'].forEach((m,i)=>sel.add(new Option(m,i)));
 sel.value='12';sel.onchange=()=>render(+sel.value);render(12);
 const csv=['mes_utc,n,media_m,p95_m,p99_m,max_m',...rows.map((r,i)=>[i===12?'anual':i+1,r.n,r.mean,r.p95,r.p99,r.peak].join(','))].join('\n');
 document.getElementById('refCsv').href='data:text/csv;charset=utf-8,'+encodeURIComponent(csv);
 const cat=canalCatalog;
 document.getElementById('inventory').textContent=new Set(cat.map(s=>s.sid)).size+' identificadores distintos · '+cat.filter(s=>s.provisional).length+' provisórios · '+cat.filter(s=>s.name==='UNNAMED').length+' sem nome · '+cat.filter(s=>s.wind==null).length+' sem vento WMO no recorte.'
}
