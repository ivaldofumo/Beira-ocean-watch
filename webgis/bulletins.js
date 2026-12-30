'use strict';
const mozTime=s=>new Date(Date.parse(s)+7200000).toISOString().slice(0,16).replace('T',' ');
function calendarUI(id,times,index,set){
 const box=document.getElementById(id);
 const values=times.map(s=>mozTime(s.length===16?s+'Z':s)),cur=values[index];
 const key=values[0]+values.at(-1)+cur.slice(0,10);
 if(box.dataset.key!==key){
  box.dataset.key=key;
  box.innerHTML='<label>Dia<select aria-label="Dia"></select></label><label>Hora (UTC+2)<select aria-label="Hora de Moçambique"></select></label>';
  const [date,hour]=box.querySelectorAll('select');
  for(const day of new Set(values.map(v=>v.slice(0,10))))date.add(new Option(new Intl.DateTimeFormat('pt-PT',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(day+'T00:00Z')),day));
  date.value=cur.slice(0,10);
  values.forEach((v,i)=>{if(v.startsWith(date.value))hour.add(new Option(v.slice(11),i))});
  date.onchange=()=>{
   const hourNow=+values[+hour.value].slice(11,13);
   const ids=values.map((v,i)=>i).filter(i=>values[i].startsWith(date.value));
   const best=ids.sort((a,b)=>Math.abs(+values[a].slice(11,13)-hourNow)-Math.abs(+values[b].slice(11,13)-hourNow))[0];
   set(best)
  };
  hour.onchange=()=>set(+hour.value)
 }
 box.querySelectorAll('select')[1].value=index
}
const reportFields=['Hs (m)','Vento a 10 m (m/s)','Temperatura do mar (°C)','Corrente (m/s)','Elevação (m, MSL)','Corrente para (°)','Vento de (°)','Período das ondas (s)','Ondas de (°)','Pressão (hPa)'];
function buildReport(rec,idx,start,length,site,name,point,sector,online){
 const {times,cells}=rec,cell=cells[idx],end=Math.min(times.length,start+length),size=end-start;
 const vv=cell.vars.map(a=>a.slice(start,end)),labels=times.slice(start,end).map(t=>mozTime(t+'Z'));
 const fmt=v=>Number.isFinite(v)?num(v):'—',short=i=>labels[i].slice(5).replace(/^(..)-(..)/,'$2/$1');
 const bearing=v=>Number.isFinite(v)?['N','NE','E','SE','S','SO','O','NO'][Math.round(v/45)%8]+' ('+Math.round(v)+'°)':'sem direcção';
 const stat=vv.map(a=>{
  const b=a.filter(Number.isFinite),max=b.length?Math.max(...b):null;
  return {n:b.length,min:b.length?Math.min(...b):null,mean:b.length?b.reduce((s,n)=>s+n,0)/b.length:null,max,p:b.length?a.indexOf(max):-1}
 });
 const peak=(k,unit,d=-1,prep='de')=>{
  const q=stat[k];return q.n?fmt(q.max)+' '+unit+' em '+short(q.p)+(d<0?'':!Number.isFinite(vv[d][q.p])?', direcção indisponível':', '+prep+' '+bearing(vv[d][q.p])):'sem dados'
 };
 const hs=stat[0],wind=stat[1],cur=stat[3],p=hs.p;
 const periods=site?waveEpisodes(times,cell.vars[0],site,start,end):null;
 const climate=periods?.valid?'Hs igual ou superior ao P95 em '+periods.high+' de '+periods.valid+' horas válidas, incluindo '+periods.events.reduce((n,r)=>n+r.n99,0)+' no P99 ou acima. ERA5 1991–2020, mês UTC.':'Sem comparação climatológica para este ponto ou período.';
 let low=-1,min=Infinity;
 for(let j=0;j<size-2;j++){
  const group=vv[0].slice(j,j+3);
  if(group.every(Number.isFinite)){
   const m=group.reduce((s,n)=>s+n)/3;if(m<min){low=j;min=m}
  }
 }
 const quieter=low<0?'Sem bloco completo de três horas.':'Menor média de Hs em três horas consecutivas · '+fmt(min)+' m, de '+short(low)+' a '+short(low+2)+'.';
 const atPeak=(k,unit)=>p>=0&&vv[k][p]!=null?fmt(vv[k][p])+' '+unit:'sem dados';
 const timing=wind.n&&hs.n?'O pico do vento '+(wind.p===p?'coincide com o das ondas.':'ocorre '+Math.abs(wind.p-p)+' h '+(wind.p<p?'antes':'depois')+' do pico de Hs.'):'Sem dois máximos comparáveis.';
 const tendency=(k,u)=>{
  const a=vv[k];if(size<2||a[0]==null||a.at(-1)==null)return 'sem comparação';
  const d=a.at(-1)-a[0];return (d>0?'+':'')+fmt(d)+' '+u
 };
 const activity=[
  quieter+' No pico das ondas, vento de '+atPeak(1,'m/s')+'. A rebentação no ponto de lançamento pode diferir.',
  'Corrente máxima de '+peak(3,'m/s',5,'para')+'. Elevação no pico de Hs · '+atPeak(4,'m')+'. A grelha não resolve o canal de acesso ou a folga sob a quilha.',
  'Elevação máxima de '+peak(4,'m')+'. Na hora da maior Hs, a elevação é '+atPeak(4,'m')+'. A combinação ao largo não estima inundação em terra.',
  'Ondas no pico vindas de '+bearing(vv[8][p])+' e corrente nesse instante para '+bearing(vv[5][p])+'. O diagnóstico representa um ponto da rota.',
  quieter+' Período das ondas no pico de Hs · '+atPeak(7,'s')+'. A previsão não resolve correntes de retorno na praia.',
  'No pico de Hs, vento de '+atPeak(1,'m/s')+', corrente de '+atPeak(3,'m/s')+' e período de '+atPeak(7,'s')+'. Compare com os limites específicos da operação.'
 ][sector];
 const summary='Hs máxima de '+peak(0,'m',8)+'. Vento máximo de '+peak(1,'m/s',6)+'.';
 const diagnosis=(cur.n?'Corrente máxima de '+peak(3,'m/s',5,'para')+'. ':'')+timing+' Entre o início e o fim, variação de Hs de '+tendency(0,'m')+' e da pressão de '+tendency(9,'hPa')+'.';
 const coords=([x,y])=>num(-y,3)+'° S, '+num(x,3)+'° E';
 const state=(Date.parse(times[start]+'Z')+3600000<=Date.now()?'Início no passado · ':'')+(online?'Consulta directa':'Cópia guardada');
 const period=labels[0]+' a '+labels.at(-1)+' (UTC+2) · '+size+' de '+length+' h';
 const meta=[state+' · '+period,'Ponto solicitado · '+coords(point),'Células de ondas · '+coords(cell.coords)+' · vento · '+coords(cell.coords.slice(2)),'Recolha · '+mozTime(rec.at)+' · Emissão · '+mozTime(new Date().toISOString())+' (UTC+2)'];
 const table=[0,1,7,3,2,4,9].map(k=>[reportFields[k],fmt(stat[k].min),fmt(stat[k].mean),fmt(stat[k].max),stat[k].n?short(stat[k].p):'—',stat[k].n+'/'+size]);
 const note='Produto experimental · Open-Meteo Marine e Weather (CC BY 4.0) · ERA5/C3S. Condições ao largo, sem validação local independente. A análise não define segurança. Consulte os avisos oficiais do INAM e das autoridades marítimas.';
 const csv=['lon,lat,recolha,utc,hs_m,vento_ms,tsm_c,corrente_ms,elevacao_m,corrente_para_deg,vento_de_deg,periodo_s,ondas_de_deg,pressao_hpa',...labels.map((_,j)=>[...point,rec.at,times[start+j]+'Z',...vv.map(a=>a[j])].join(','))].join('\n');
 return {vv,labels,meta,table,summary,diagnosis,activity,climate,note,period,csv,name,point,sector}
}
function reportDeskUI(pts,parse,query,file,renew){
 const g=id=>document.getElementById(id),pick=g('stationPick'),sector=g('reportSector'),duration=g('duration');
 const names=pts.map(([x,y],i)=>i>=16?sofala.names[i-16]:i===6?'Beira':'Sofala · '+num(-y)+'° S, '+num(x)+'° E');
 for(const i of [16,17,18,19,6,20,21,22,23,...pts.map((_,i)=>i).filter(i=>i<16&&i!==6)])pick.add(new Option(names[i],i));
 sector.innerHTML=g('sector').innerHTML;
 let base,online=false,idx=16,step=0,custom,seq=0,status='',target;
 const localSite=p=>referenceSites.find(s=>s.point.every((v,i)=>v===p[i])||s.grid.every((v,i)=>v===p[i]));
 function make(rec,i,j,len,point,title,k,live){
  const r=buildReport(rec,i,j,len,localSite(point),title,point,k,live);
  r.title=title+' · '+sector.options[k].text;
  r.text=['MOZAMBIQUE OCEAN WATCH',r.title,...r.meta,'',r.summary,r.diagnosis,r.activity,r.climate,'',['Variável','Mín.','Média','Máx.','Hora do máximo','Válidos'].join(' | '),...r.table.map(row=>row.join(' | ')),'',r.note].join('\n');
  return r
 }
 function draw(){
  if(g('reports').hidden)return;
  const customMode=idx===-1,rec=customMode?custom?.rec:base;
  g('reportState').textContent=status;
  for(const id of ['reportBody','exports','reportCalendar'])g(id).hidden=!rec;
  if(!rec)return;
  if(target){
   const j=rec.times.findIndex(s=>s.slice(0,16)===target.slice(0,16));
   step=j<0?0:j;
   if(j<0)status='O instante solicitado está fora da série. Mostra-se a primeira hora disponível.';
   g('reportState').textContent=status;target=null
  }
  step=Math.min(step,rec.times.length-1);
  calendarUI('reportCalendar',rec.times,step,j=>{status='';step=j;draw()});
  const r=make(rec,customMode?0:idx,step,+duration.value,customMode?custom.point:pts[idx],customMode?'Ponto do mapa':names[idx],sector.selectedIndex,customMode||online);
  const root=g('reportBody');
  root.innerHTML='<h2></h2><p class="rMeta"></p><div class="rPlots"><canvas width="750" height="480" aria-label="Localização do ponto na costa"></canvas><canvas width="750" height="480" aria-label="Séries de ondas e vento"></canvas></div><h3>Estado do mar</h3><p></p><h3>Interpretação sectorial</h3><p></p><h3>Comparação histórica</h3><p></p><div class="rScroll"><table></table></div><small></small>';
  root.querySelector('h2').textContent=r.title;
  root.querySelectorAll('p').forEach((p,i)=>p.textContent=[r.meta.join('\n'),r.summary+' '+r.diagnosis,r.activity,r.climate][i]);
  root.querySelector('small').textContent=r.note;
  const table=root.querySelector('table');
  for(const row of [['Variável','Mín.','Média','Máx.','Hora do máximo','Válidos'],...r.table]){
   const tr=table.insertRow();for(const v of row)tr.insertCell().textContent=v
  }
  reportPlots(r,...root.querySelectorAll('canvas'));
  g('getPDF').onclick=()=>reportPDF(r);
  g('getTXT').onclick=()=>file('boletim.txt',r.text);
  g('getCSV').onclick=()=>file('boletim.csv',r.csv)
 }
 function open(){g('reportsTab').click();g('reports').scrollIntoView({block:'start'})}
 async function point(x,y,utc){
  const i=pts.findIndex(p=>p[0]===x&&p[1]===y);
  if(i!==-1){idx=i;pick.value=i;target=utc;status='';open();return}
  const token=++seq;custom={point:[x,y]};idx=-1;target=utc;
  pick.querySelector('option[value="-1"]')?.remove();pick.add(new Option('Ponto do mapa',-1));pick.value=-1;
  status='A consultar as células próximas…';open();
  try{
   const pair=await query([[x,y]]);
   if(seq!==token)return;
   custom.rec=parse(pair,new Date().toISOString(),[[x,y]]);
   if(Math.abs(Date.parse(custom.rec.times[0]+'Z')-Date.now())>3600000)throw Error();
   status='Consulta pontual independente da interpolação do mapa.'
  }catch{if(token!==seq)return;custom.rec=null;status='Sem previsão válida para estas coordenadas. Tente actualizar ou escolha uma localidade.'}
  if(idx===-1)draw()
 }
 pick.onchange=()=>{idx=+pick.value;status='';target=null;draw()};
 sector.onchange=duration.onchange=draw;
 g('updateReport').onclick=async()=>{if(idx===-1){await point(...custom.point,custom.rec?.times[step]);return}status='A actualizar…';draw();await renew();status=online?'Dados actualizados.':'Consulta indisponível. Mantida a cópia anterior.';draw()};
 return {point,show(){draw();if(idx!==-1&&Date.now()-Date.parse(base.at)>3600000)renew()},
 update(rec,live){if(idx>=0&&!target&&base&&base!==rec)target=base.times[step];base=rec;online=live;if(idx>=0)draw()},
 select(i,j,k){idx=i;pick.value=i;step=j;target=null;status='';duration.value='24';sector.selectedIndex=k;open()},
 quick(i,j,k){return make(base,i,j,24,pts[i],names[i],k,online)}}
}
let coastBase;
function reportPlots(r,map,graph){
 const c=map.getContext('2d'),b=graph.getContext('2d');
 if(!coastBase){
  coastBase=document.createElement('canvas');coastBase.width=750;coastBase.height=480;
  const bed=new Int16Array(Uint8Array.from(atob(seabed),q=>q.charCodeAt(0)).buffer),m=coastBase.getContext('2d');
  for(let y=0;y<480;y+=2)for(let x=0;x<750;x+=2){
   const dep=bed[Math.floor(y/480*380)*420+Math.floor(x/750*420)];
   m.fillStyle=dep>=0?'#e1e9de':dep>-200?'#92cfc9':'#34627c';m.fillRect(x,y,2,2)
  }
 }
 c.drawImage(coastBase,0,0);
 const [x,y]=r.point,a=(x-30)*750/21,d=(-9-y)*480/19;
 c.fillStyle='#16394e';c.font='bold 23px Arial';c.fillText('Moçambique',24,64);
 c.fillStyle='#fff';c.font='21px Arial';c.fillText('Canal de Moçambique',330,242);
 c.beginPath();c.arc(a,d,11,0,7);c.fillStyle='#bf4d1c';c.fill();c.strokeStyle='#fff';c.lineWidth=5;c.stroke();
 c.fillStyle='#092e45';c.fillRect(0,0,750,32);c.fillStyle='white';c.font='20px Arial';c.fillText('Localização aproximada · ETOPO / NOAA',15,24);
 b.fillStyle='#f1f6f7';b.fillRect(0,0,750,480);b.font='23px Arial';
 for(const j of [0,1]){
  const arr=r.vv[j],top=50+j*208,hi=Math.max(.1,...arr.filter(Number.isFinite))*1.08;
  b.fillStyle='#153b52';b.fillText(reportFields[j],16,top-17);b.font='20px Arial';
  for(let i=0;i<3;i++){b.fillText(num(hi*(1-i/2)),8,top+14+i*72);b.fillStyle='#ccdadd';b.fillRect(75,top+i*72,650,2);b.fillStyle='#153b52'}
  b.strokeStyle=b.fillStyle=j?'#ad5320':'#006f79';b.lineWidth=4;b.beginPath();
  arr.forEach((v,i)=>{if(v==null)return;const X=75+i*650/Math.max(1,arr.length-1),Y=top+144-v/hi*144;
   if(arr[i-1]==null)b.moveTo(X,Y);else b.lineTo(X,Y);b.fillRect(X-2,Y-2,4,4)});
  b.stroke();b.font='23px Arial'
 }
 b.fillStyle='#153b52';b.fillText(r.labels[0].slice(5),18,455);b.fillText('UTC+2',330,455);b.fillText(r.labels.at(-1).slice(5),580,455)
}
function reportPDF(r){
 const page=document.createElement('canvas');page.width=1240;page.height=1754;
 const c=page.getContext('2d');c.fillStyle='white';c.fillRect(0,0,1240,1754);c.fillStyle='#0c3047';c.fillRect(0,0,1240,145);
 let y=50;
 function textLine(txt,n=22,color='#183c51',bold=false){
  c.fillStyle=color;c.font=(bold?'bold ':'')+n+'px Arial';let line='';
  for(const w of txt.split(' ')){if(c.measureText(line+w).width>1120){c.fillText(line,58,y);y+=n+7;line=''}line+=w+' '}
  c.fillText(line,58,y);y+=n+8
 }
 textLine('MOZAMBIQUE OCEAN WATCH     /     BOLETIM EXPERIMENTAL',24,'#99e7db',true);
 y=108;textLine(r.title,34,'white',true);y=188;
 r.meta.forEach(m=>textLine(m,21));
 const plots=[0,1].map(()=>{const a=document.createElement('canvas');a.width=750;a.height=480;return a});
 reportPlots(r,...plots);plots.forEach((p,i)=>c.drawImage(p,58+i*571,y+4,552,353));y+=390;
 for(const [t,txt] of [['Estado do mar',r.summary+' '+r.diagnosis],['Interpretação sectorial',r.activity],['Referência histórica',r.climate]]){
  textLine(t,24,'#01636c',true);textLine(txt,20);y+=10
 }
 y+=10;
 [['Variável','Mín.','Média','Máx.','Hora do máximo','Válidos'],...r.table].forEach((row,i)=>{
  c.fillStyle=i%2?'white':'#e8f3f5';c.fillRect(52,y-29,1136,44);c.font=(i?'':'bold ')+'21px Arial';c.fillStyle='#14384b';row.forEach((v,j)=>c.fillText(v,[65,390,522,654,785,1070][j],y));y+=44
 });
 y+=13;textLine('Hs = altura significativa. MSL = nível médio do mar. As direcções referem-se à hora de cada máximo. Horas locais (UTC+2).',19);
 y+=5;textLine(r.note,19);
 const img=atob(page.toDataURL('image/jpeg',.94).split(',')[1]),stream='q 595 0 0 842 0 0 cm /P Do Q';
 const blocks=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /P 4 0 R >> >> /Contents 5 0 R >>','<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+img.length+' >>\nstream\n'+img+'\nendstream','<< /Length '+stream.length+' >>\nstream\n'+stream+'\nendstream'];
 let pdf='%PDF-1.4\n',xref='xref\n0 6\n0000000000 65535 f \n';
 blocks.forEach((v,i)=>{xref+=String(pdf.length).padStart(10,'0')+' 00000 n \n';pdf+=(i+1)+' 0 obj\n'+v+'\nendobj\n'});
 pdf+=xref+'trailer\n<< /Root 1 0 R /Size 6 >>\nstartxref\n'+pdf.length+'\n%%EOF\n';
 const link=document.createElement('a');link.download='Boletim_'+r.labels[0].slice(0,10)+'.pdf';link.href=URL.createObjectURL(new Blob([Uint8Array.from(pdf,x=>x.charCodeAt(0))],{type:'application/pdf'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),8000)
}
