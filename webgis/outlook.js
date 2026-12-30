'use strict';
function initOutlook(){
 const el=id=>document.getElementById(id),on=(id,fn)=>el(id).onclick=fn;
 const pts=sofala.points,colour=['#103f67','#125f8a','#087c8a','#119892','#74ceaa','#bde49c','#f2db79','#ffac64','#ec7545','#a83640'];
 let idx=16,mode=0,step=0,record,clock,auto,loaded=0,online=false,running=false;
 const fmt=n=>Number.isFinite(n)?num(n):'—';
 const loc=([x,y])=>fmt(-y)+'° S · '+fmt(x)+'° E';
 const local=t=>new Date(Date.parse(t+'Z')+7200000).toISOString().slice(0,16).replace('T',' ');
 function file(name,str){
  const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([str],{type:name.endsWith('.csv')?'text/csv':'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
 }
 function parse(pair,at){
  const [m,w]=pair,times=m[0].hourly.time;
  if(m.length!==pts.length||w.length!==pts.length||times.length<2||times.length>168||!times.every((v,i)=>/^\d{4}-\d\d-\d\dT\d\d:00$/.test(v)&&(!i||Date.parse(v+'Z')-Date.parse(times[i-1]+'Z')===3600000)))throw Error('Janela inválida');
  const cells=pts.map(([x,y],i)=>{
   const a=m[i],b=w[i];
   for(const r of [a,b])if(r.utc_offset_seconds!==0||!(Math.abs(r.longitude-x)<.4&&Math.abs(r.latitude-y)<.4))throw Error('Grelha');
   if(a.hourly_units.wave_height!=='m'||b.hourly_units.wind_speed_10m!=='m/s')throw Error('Unidades');
   const vars=[a,b].map((r,j)=>{
    const ar=r.hourly[j?'wind_speed_10m':'wave_height'];
    const byTime=new Map(r.hourly.time.map((t,k)=>[t,ar[k]]));
    return times.map(t=>Number.isFinite(byTime.get(t))&&byTime.get(t)>=0?byTime.get(t):null);
   });
   function range(r,key,unit,scale=1){
    if(r.hourly_units[key]!==unit)return times.map(()=>null);
    const byTime=new Map(r.hourly.time.map((t,k)=>[t,r.hourly[key]?.[k]]));
    return times.map(t=>Number.isFinite(byTime.get(t))?byTime.get(t)*scale:null);
   }
   vars.push(range(a,'sea_surface_temperature','°C'),range(a,'ocean_current_velocity','km/h',1/3.6),range(a,'sea_level_height_msl','m'),range(a,'ocean_current_direction','°'),range(b,'wind_direction_10m','°'));
   return {vars,coords:[a.longitude,a.latitude,b.longitude,b.latitude]};
  });
  if(!cells.some(c=>c.vars.slice(0,2).every(a=>a.some(Number.isFinite))))throw Error('Sem dados');
  return {times,cells,at};
 }
 const atlas=mozambique(pts,i=>{idx=i;draw()},j=>{mode=j;draw()});
 function plot(id,series,labels,dates,focus){
  const box=el(id),width=Math.max(box.clientWidth,265),h=focus?75:175,l=40,r=width-13;
  const x=i=>l+(r-l)*i/(dates.length-1);
  const palette=['#007b81','#aa4d16'];
  let html='';
  series.forEach((s,j)=>{
   const max=Math.max(.1,...(focus?s:series.flat()).filter(Number.isFinite))*1.1;
   const top=focus?j*110+22:32,y=n=>top+h*(1-n/max);
   let d='';
   s.forEach((n,i)=>{if(n!=null)d+=(s[i-1]==null?'M':'L')+x(i)+' '+y(n)});
   html+='<text x="'+(focus?0:j*145)+'" y="'+(focus?top-8:16)+'" fill="'+palette[j]+'" font-weight="600">'+labels[j]+'</text>';
   if(focus||!j)html+='<text y="'+(top+9)+'">'+fmt(max)+'</text><text y="'+(top+h)+'">0</text><path d="M40 '+top+'H'+r+'M40 '+(top+h/2)+'H'+r+'M40 '+(top+h)+'H'+r+'" stroke="#d5e4e9"/>';
   html+='<path d="'+d+'" stroke="'+palette[j]+'" stroke-width="2.25" fill="none"/>';
   if(focus&&s[step]!=null)html+='<circle cx="'+x(step)+'" cy="'+y(s[step])+'" r="4" fill="'+palette[j]+'"/>';
  });
  if(focus)html+='<path d="M'+x(step)+' 18V207" stroke="#345168" stroke-dasharray="4 3"/>';
  box.innerHTML='<svg viewBox="0 0 '+width+' 232" font-size="13" fill="#465d70">'+html+'<text x="40" y="226">'+dates[0].slice(5)+'</text><text x="'+r+'" text-anchor="end" y="226">'+dates.at(-1).slice(5)+'</text></svg>';
  if(focus)box.onclick=e=>{step=Math.min(dates.length-1,Math.max(0,Math.round((e.clientX-box.getBoundingClientRect().left-l)/(r-l)*(dates.length-1))));draw()}
 }
 function compare(){
  const ev=el('compareSea').value,d=comparison[ev],a=d.series.map(v=>v[1]),b=d.series.map(v=>v[2]);
  plot('comparePlot',[a,b],['WW3 (m)','ERA5 (m)'],d.series.map(v=>v[0]),false);
  const stats=pairScores(a,b);
  el('scores').innerHTML=[['Pares',a.length],['Máx. WW3',fmt(Math.max(...a))+' m'],['Máx. ERA5',fmt(Math.max(...b))+' m'],['Dif. média',fmt(d.bias)+' m'],['RMSE',fmt(d.rmse)+' m'],['Pearson r',fmt(d.r)],['SI',fmt(stats.si)+' %'],['MAE',fmt(stats.mae)+' m']].map(([title,v])=>'<div>'+title+'<b>'+v+'</b></div>').join('');
  on('pairCsv',()=>file(ev+'-comparacao.csv',['utc,ww3_m,era5_m',...d.series.map(([t,a,b])=>[t.replace(' ','T')+'Z',a,b].join(','))].join('\n')));
 }
 const updateEpisodes=initEpisodes(pts,local,file,(i,j)=>{
  halt();idx=i;step=j;mode=0;
  el('zone').value=i>=16?'national':'local';el('param').selectedIndex=0;
  draw();el('atlas').scrollIntoView({block:'start'})
 });
 function draw(){
  updateEpisodes(record,online);
  const {times,cells}=record,{vars,coords}=cells[idx],expired=Date.parse(times.at(-1)+'Z')+3600000<=Date.now();
  const archive=expired||Date.parse(times[step]+'Z')+3600000<=Date.now();
  const paired=cells.filter(c=>c.vars[0][step]!=null&&c.vars[1][step]!=null).length;
  el('fresh').textContent=(expired?'Arquivo expirado':online?'Dados recebidos':'Cópia guardada')+' · '+local(record.at.slice(0,16))+' · UTC+2 · Ondas e vento em '+paired+'/'+cells.length+' pontos';
  el('fresh').className=online&&!expired?'':'warn';
  el('valid').textContent=(archive?'Arquivo · ':'')+local(times[step]);
  el('whenSea').max=times.length-1;el('whenSea').value=step;el('offset').textContent=(step+1)+' / '+times.length;
  const site=referenceSites.find(s=>s.point.every((v,j)=>v===pts[idx][j]));
  const utc=times[step]+'Z';
  localClimate('forecastRef',...pts[idx],vars[0][step],utc,site);
  el('openRef').hidden=!site;
  el('openRef').onclick=()=>window.showClimate(site,new Date(utc).getUTCMonth());
  el('whereSea').textContent=(idx>=16?sofala.names[idx-16]+' · ':'')+loc(pts[idx]);
  el('waveNow').textContent=fmt(vars[0][step])+' m';el('windNow').textContent=fmt(vars[1][step])+' m/s';
  el('realGrid').textContent='Células devolvidas · Ondas '+loc(coords)+' · Vento '+loc(coords.slice(2));
  atlas.draw(cells,idx,mode,step);
  el('thermal').textContent='TSM · '+fmt(vars[2][step])+' °C';
  el('speed').textContent='Corrente · '+fmt(vars[3][step])+' m/s';
  el('level').textContent='Nível · '+fmt(vars[4][step])+' m';
  plot('timeChart',vars.slice(0,2),['Altura significativa (m)','Vento a 10 m (m/s)'],times.map(local),true);
  const sector=el('sector'),end=Math.min(step+24,times.length),hours=end-step;
  const peak=(s,unit)=>{
   const values=s.slice(step,end),known=values.filter(Number.isFinite),n=Math.max(...known);
   return !known.length?'sem dados':fmt(n)+' '+unit+' em '+local(times[step+values.indexOf(n)])+' ('+known.length+'/'+hours+' h)';
  };
  const extra=['As condições no ponto de pesca podem diferir das da praia de lançamento. Consulte os avisos marítimos antes de sair.','A grelha regional não resolve o canal de acesso. Confirme maré, correntes e restrições junto da autoridade portuária.','A altura das ondas ao largo não indica a altura de inundação em terra. Acompanhe os avisos das autoridades locais.'];
  const hsCheck=site?waveEpisodes(times,vars[0],site,step,end):null;
  const indicator=hsCheck?.valid?'Hs igual ou superior ao P95 local em '+hsCheck.high+' de '+hsCheck.valid+' h válidas (ERA5, 1991–2020). ':'';
  const msg=(archive?'ARQUIVO · ':online?'':'CÓPIA GUARDADA · ')+(idx>=16?sofala.names[idx-16]+' · ':'')+sector.value+' · '+loc(pts[idx])+' · '+local(times[step])+' a '+local(times[end-1])+' (UTC+2). Máximo de Hs '+peak(vars[0],'m')+'. Vento máximo a 10 m '+peak(vars[1],'m/s')+'. '+indicator+extra[sector.selectedIndex];
  el('brief').textContent=msg;
  on('printBrief',()=>{halt();printOcean(msg,record.at,el('realGrid').textContent,el('timeChart').innerHTML);});
  on('briefFile',()=>file('boletim-mocambique.txt',msg+'\n\nProduto experimental · Open-Meteo (CC BY 4.0) · https://open-meteo.com/\nConsulta em '+record.at+'\n'+el('realGrid').textContent+'\nNão substitui avisos oficiais.'));
  on('seaFile',()=>file('mocambique.csv',['time_utc,lon,lat,hs_m,wind_m_s,wave_lon,wave_lat,wind_lon,wind_lat,sst_c,current_m_s,sea_level_m,current_to_deg,wind_from_deg',...times.map((t,i)=>[t+'Z',...pts[idx],vars[0][i],vars[1][i],...coords,...vars.slice(2).map(s=>s[i])].join(','))].join('\n')));
 }
 function halt(){clearInterval(clock);clock=null;el('runSea').textContent='Animar'}
 async function renew(){
  if(running)return;
  running=true;el('renew').disabled=true;el('renew').textContent='A consultar…';
  const axis=j=>pts.map(p=>p[j]).join(',');
  const params='?latitude='+axis(1)+'&longitude='+axis(0)+'&forecast_hours=168&timezone=GMT&cell_selection=sea&hourly=';
  try{
   const result=await Promise.all(['https://marine-api.open-meteo.com/v1/marine'+params+'wave_height,sea_surface_temperature,ocean_current_velocity,ocean_current_direction,sea_level_height_msl','https://api.open-meteo.com/v1/forecast'+params+'wind_speed_10m,wind_direction_10m&wind_speed_unit=ms'].map(async url=>{
    const r=await fetch(url,{signal:AbortSignal.timeout(30000),cache:'no-store'});if(!r.ok)throw Error();return r.json()
   }));
   const next=parse(result,new Date().toISOString());
   if(Math.abs(Date.parse(next.times[0]+'Z')-Date.now())>3600000)throw Error('Horário desactualizado');
   if(Date.parse(next.times.at(-1)+'Z')<Date.parse(record.times.at(-1)+'Z'))throw Error();
   const target=record.times[step];record=next;step=Math.max(0,next.times.indexOf(target));loaded=Date.now();online=true;
  }catch{online=false}
  finally{running=false;el('renew').disabled=false;el('renew').textContent='Actualizar';if(!el('outlook').hidden)draw()}
 }
 function show(){
  el('outlook').hidden=false;document.body.classList.add('fore');
  for(const id of ['regional','history','idaiPanel','ocean'])el(id).hidden=true;
  if(window.casePauseOcean)window.casePauseOcean();
  if(el('casePlay').textContent==='Ⅱ')el('casePlay').click();
  document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-pressed',b.id==='forecastTab'));
  draw();compare();if(Date.now()-loaded>3600000)renew();
  clearInterval(auto);auto=setInterval(renew,3600000);
 }
 for(const btn of document.querySelectorAll('.tabs button'))if(btn.id!=='forecastTab')btn.addEventListener('click',()=>{el('outlook').hidden=true;atlas.stop();document.body.classList.remove('fore');el('forecastTab').setAttribute('aria-pressed',false);halt();clearInterval(auto)},true);
 on('forecastTab',show);on('renew',renew);
 on('runSea',()=>{if(clock)return halt();el('runSea').textContent='Parar';clock=setInterval(()=>{step=(step+1)%record.times.length;draw()},800)});
 el('whenSea').oninput=e=>{halt();step=+e.target.value;draw()};
 el('sector').onchange=draw;el('compareSea').onchange=compare;
 window.addEventListener('resize',()=>{if(!el('outlook').hidden){draw();compare()}});
 record=parse(sofala.data,sofala.at);el('forecastTab').click()
}
