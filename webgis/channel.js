'use strict';
function initRegional(){
 const q=id=>document.getElementById(id),on=(id,fn)=>q(id).onclick=fn;
 const root=q('regional'),map=q('regionalMap'),c=map.getContext('2d');
 const unpack=(s,signed=false)=>{
  const bytes=Uint8Array.from(atob(s),ch=>ch.charCodeAt(0)),v=new DataView(bytes.buffer);
  return Array.from({length:bytes.length/2},(_,j)=>signed?v.getInt16(j*2,true):v.getUint16(j*2,true));
 };
 const bed=unpack(seabed,true);
 const water=['#061c38','#09345d','#0d5581','#137da1','#24a1ac','#72c4bd','#bce1cc'];
 const sea=['#17396e','#2467a4','#068eaf','#10b0ae','#65c6a3','#bbd97d','#f8d55f','#fb9c47','#e55a40','#b82d50','#76174a'];
 const bound=(v,a,b)=>Math.max(a,Math.min(v,b)),fmt=(v,d=2)=>v==null?'—':num(v,d);
 const depthStops=[-5500,-4000,-2500,-1000,-200,-50,0];
 function shade(z){
  if(z>=0)return z>1700?'#a59778':z>900?'#c0b799':z>400?'#d4d0b4':'#e7e6d1';
  const j=bound(depthStops.findIndex(n=>n>=z),1,6),p=bound((z-depthStops[j-1])/(depthStops[j]-depthStops[j-1]),0,1);
  return 'rgb('+[1,3,5].map(i=>Math.round(parseInt(water[j-1].slice(i,i+2),16)*(1-p)+parseInt(water[j].slice(i,i+2),16)*p)).join(',')+')';
 }
 const base=document.createElement('canvas');base.width=420;base.height=380;
 const bc=base.getContext('2d'),cache=new Map();
 bed.forEach((v,j)=>{if(!cache.has(v))cache.set(v,shade(v));bc.fillStyle=cache.get(v);bc.fillRect(j%420,Math.floor(j/420),1,1)});
 let W,H,zoom=1,cx=40.5,cy=-18.5,sx,sy,x=35.5,y=-20,name,track,times,frames,step,playing,drag;
 const project=([a,b])=>[W/2+(a-cx)*sx,H/2+(cy-b)*sy];
 const inverse=(a,b)=>[cx+(a-W/2)/sx,cy-(b-H/2)/sy];
 const bedIndex=()=>bound(Math.floor((x-30)*20),0,419)+420*bound(Math.floor((-9-y)*20),0,379);
 const waveIndex=()=>Math.round((x-30)*2)+43*Math.round((-9-y)*2);
 const hs=i=>{const v=frames[i]?.[waveIndex()];return v==null||v===65535?null:v/100};
 const stamp=a=>Date.parse(a.replace(' ','T')+'Z');
 const cities=[['Beira',34.84,-19.83],['Maputo',32.59,-25.97],['Inhambane',35.38,-23.87],['Pemba',40.52,-12.97],['Quelimane',36.89,-17.88],['Nacala',40.68,-14.54],['Mahajanga',46.32,-15.72],['Toliara',43.67,-23.35],['Moroni',43.25,-11.7]];
 function paint(){
  if(root.hidden)return;
  W=map.clientWidth;H=map.clientHeight;if(!W||!H)return;
  const r=Math.min(2,devicePixelRatio||1);map.width=W*r;map.height=H*r;c.scale(r,r);
  sy=Math.min(W/20,H/19)*zoom;sx=sy*.95;
  const [left,top]=project([30,-9]),width=sx*21,height=sy*19;
  c.fillStyle='#0b2b42';c.fillRect(0,0,W,H);
  c.drawImage(base,left,top,width,height);
  const mode=q('rMode').value,cut=left+width*q('splitPos').value/100;
  if(mode!=='bed'&&frames.length){
   c.save();c.beginPath();c.rect(mode==='split'?cut:left,top,mode==='split'?left+width-cut:width,height);c.clip();
   frames[step].forEach((v,i)=>{
    const [a,b]=project([30+i%43/2,-9-Math.floor(i/43)/2]);
    if(v===65535)return;
    c.fillStyle=sea[Math.min(10,Math.floor(v/100))];c.fillRect(a-sx/4,b-sy/4,sx/2+.55,sy/2+.55);
   });
   c.restore();
   if(mode==='split'){
    c.strokeStyle='white';c.lineWidth=2;c.beginPath();c.moveTo(cut,top);c.lineTo(cut,top+height);c.stroke();
   }
  }
  c.save();c.beginPath();c.rect(left,top,width,height);c.clip();
  c.lineWidth=1;c.strokeStyle='#ffffff30';
  for(let lon=30;lon<=51;lon+=2){c.beginPath();c.moveTo(...project([lon,-9]));c.lineTo(...project([lon,-28]));c.stroke()}
  for(let lat=-10;lat>=-28;lat-=2){c.beginPath();c.moveTo(...project([30,lat]));c.lineTo(...project([51,lat]));c.stroke()}
  function dot(pos,size,col){c.beginPath();c.arc(...project(pos),size,0,Math.PI*2);c.fillStyle=col;c.fill();c.lineWidth=1.8;c.strokeStyle='white';c.stroke()}
  if(q('rTrack').checked){
   c.beginPath();track.forEach(([tm,a,b],i)=>{
    const br=!i||stamp(tm)-stamp(track[i-1][0])>21600000;
    c[br?'moveTo':'lineTo'](...project([a,b]));
   });
   c.lineWidth=4;c.strokeStyle='#fff';c.stroke();c.lineWidth=2;c.strokeStyle='#b52261';c.stroke();
   const p=track.find(v=>v[0]===times[step]);if(p)dot(p.slice(1),7,'#cf164c');
  }
  c.font='bold 12px Arial';c.lineJoin='round';
  cities.forEach(([txt,a,b],i)=>{
   if(W<540&&zoom===1&&[4,5,8].includes(i))return;
   const [px,py]=project([a,b]);dot([a,b],2.5,'#092d44');
   c.strokeStyle='#ffffffed';c.lineWidth=3;c.strokeText(txt,px+5,py-5);c.fillStyle='#092d44';c.fillText(txt,px+5,py-5);
  });
  dot([x,y],6,'#052e46');c.restore();
 }
 function count(){
  const limit=+q('rThreshold').value,vals=times.map((_,i)=>hs(i)).filter(v=>v!=null);
  const chart=q('rCurve');
  chart.style.display=vals.length?'block':'none';
  if(vals.length){
   const top=Math.max(...vals,0.1)*1.07,px=i=>4+208*i/(times.length-1),py=h=>56-51*h/top;
   let path='';
   times.forEach((_,i)=>{const h=hs(i);if(h!=null)path+=(!i||hs(i-1)==null?'M':'L')+px(i)+' '+py(h)});
   chart.innerHTML='<path stroke="#d2e1ea" d="M4 6H212M4 31H212M4 56H212"/><path stroke="#097989" stroke-width="2" fill="none" d="'+path+'"/><path stroke="#14354b" stroke-dasharray="3 2" d="M'+px(step)+' 3V59"/>'+(limit>=.1&&limit<=top?'<path stroke="#c57627" stroke-dasharray="4 3" d="M4 '+py(limit)+'H212"/>':'');
   chart.onclick=e=>{stop();move(bound(Math.round(((e.clientX-chart.getBoundingClientRect().left)/chart.clientWidth*216-4)*(times.length-1)/208),0,times.length-1))};
  }
  q('rCount').textContent=!vals.length?'Sem série de ondas para este ponto ou evento.':limit>=.1&&limit<=30?
   vals.filter(v=>v>=limit).length+' de '+vals.length+' instantes com Hs ≥ '+fmt(limit)+' m. Máximo de '+fmt(Math.max(...vals))+' m.':'Indique um limiar entre 0,1 e 30 m.';
 }
 function render(){
  const tm=times[step],p=track.find(v=>v[0]===tm),z=bed[bedIndex()];
  const rel=z<0?'Profundidade ≈ '+(-z)+' m':z>0?'Elevação ≈ '+z+' m':'Célula costeira ≈ 0 m';
  q('rDate').textContent=tm+' UTC';q('rStep').value=step;
  q('rTitle').textContent='ARQUIVO · '+name;
  q('rPos').textContent=fmt(-y)+'° S · '+fmt(x)+'° E';
  q('rSummary').textContent=rel+(frames.length?' · Hs '+(hs(step)==null?'—':fmt(hs(step))+' m'):'');
  q('rRead').textContent=q('rPos').textContent+' · '+q('rSummary').textContent;
  q('rCell').textContent=frames.length?'Célula Hs · '+fmt(9+Math.floor(waveIndex()/43)/2)+'° S, '+fmt(30+waveIndex()%43/2)+'° E':'Apenas trajectória e relevo disponíveis.';
  q('rStorm').innerHTML=p?'<p>Centro · '+fmt(-p[2],1)+'° S, '+fmt(p[1],1)+'° E</p><small>Vento do sistema '+fmt(p[3],0)+' kt · Pressão '+fmt(p[4],0)+' hPa</small>':'<small>Sem posição regional neste horário.</small>';
  q('rSwipe').hidden=q('rMode').value!=='split';
  const legend=(text,pal)=>'<b>'+text+'</b><div style="background:linear-gradient(90deg,'+pal.join(',')+')"></div>';
  q('rLegend').innerHTML=(q('rMode').value==='waves'?'':legend('Profundidade · 5 500 → 0 m',water))+(q('rMode').value==='bed'?'':legend('Ondas · 0 → ≥ 10 m',sea));
  count();paint();
 }
 function stop(){clearInterval(playing);playing=null;q('rPlay').textContent='▶'}
 function move(n){step=(n+times.length)%times.length;render()}
 function choose(){
  stop();const item=canalCatalog.find(r=>r.sid===q('rEvent').value);
  if(!item)return;
  name=item.name==='UNNAMED'?'SEM NOME':item.name;track=item.path;const data=wavesFor(item);
  q('chosenStorm').textContent=name+' · '+item.date.slice(0,4);
  q('eventMeta').textContent=item.sid+' · Entrada '+item.date+' · Vento máximo '+(item.wind==null?'indisponível':item.wind+' kt')+(item.provisional?' · Provisório':'')+(data?' · Ondas e trajectória':' · Trajectória e relevo');
  times=data?Object.keys(data).sort():track.map(p=>p[0]);frames=data?times.map(t=>unpack(data[t])):[];
  q('rMode').disabled=!data;q('rMode').value=data?'split':'bed';
  q('rStep').max=times.length-1;
  const focus={IDAI:'2019-03-14 18:00',DESMOND:'2019-01-21 12:00',FAVIO:'2007-02-22 06:00'};
  move(data?times.indexOf(focus[name]):Math.floor(times.length/2));
 }

 function wavesFor(r){return ({'2019063S18038':idaiSea,'2007043S11071':favioSea,'2019018S24033':desmondSea})[r.sid]}
 let results=[],last='2019063S18038';
 for(const yr of new Set(canalCatalog.map(r=>r.date.slice(0,4))))q('seasonYear').add(new Option(yr,yr));
 function filter(){
  stop();const term=q('findStorm').value.trim().toUpperCase(),year=q('seasonYear').value,band=q('windBand').value;
  results=canalCatalog.filter(r=>[r.name,r.sid,r.name==='UNNAMED'?'SEM NOME':''].join(' ').includes(term)&&r.date.startsWith(year)&&(!band||band===(r.wind==null?'na':r.wind<34?'low':r.wind<64?'mid':'high')));
  q('rEvent').replaceChildren(...results.map(r=>new Option((r.name==='UNNAMED'?'Sem nome':r.name)+' · '+r.date,r.sid)));
  q('matchCount').textContent=results.length+' de '+canalCatalog.length;
  q('csvList').disabled=q('rEvent').disabled=!results.length;
  if(!results.length){root.hidden=true;q('eventMeta').textContent='Sem resultados. Altere os filtros ou escolha Limpar.';return}
  if(results.some(r=>r.sid===last))q('rEvent').value=last;
  if(q('eventView').value==='catalog'&&!q('eventsHub').hidden)root.hidden=false;
  choose()
 }
 q('findStorm').oninput=q('seasonYear').onchange=q('windBand').onchange=filter;
 function reset(){for(const key of ['findStorm','seasonYear','windBand'])q(key).value='';filter()}
 on('resetStorm',reset);
 on('csvList',()=>saveCsv(['sid,name,first_tropical_position_utc_date,max_wmo_kt,provisional',...results.map(r=>[r.sid,r.name,r.date,r.wind,r.provisional].join(','))].join('\n'),'canal-ibtracs.csv'));
 window.openStorm=sid=>{last=sid;reset()};
 filter();
 q('rEvent').onchange=()=>{last=q('rEvent').value;choose()};q('rMode').onchange=render;q('rStep').oninput=e=>move(+e.target.value);
 q('splitPos').oninput=q('rTrack').onchange=paint;
 on('rPrev',()=>move(step-1));on('rNext',()=>move(step+1));
 on('rPlay',()=>{if(playing)return stop();playing=setInterval(()=>move(step+1),480);q('rPlay').textContent='Ⅱ'});
 on('rFold',()=>{root.classList.toggle('folded');paint()});
 on('rFull',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await root.requestFullscreen()}catch{root.classList.toggle('wide')}});
 function magnify(d){zoom=bound(zoom*d,1,10);if(zoom===1){cx=40.5;cy=-18.5}paint()}
 on('rPlus',()=>magnify(1.5));on('rMinus',()=>magnify(1/1.5));on('rHome',()=>magnify(.05));
 map.onpointerdown=e=>{map.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,cx,cy]};
 map.onpointermove=e=>{
  if(!drag)return;const a=e.clientX-drag[0],b=e.clientY-drag[1];
  if(Math.hypot(a,b)>5){drag[4]=true;cx=bound(drag[2]-a/sx,30,51);cy=bound(drag[3]+b/sy,-28,-9);paint()}
 };
 map.onpointerup=e=>{
  if(drag&&!drag[4]){
   const [a,b]=inverse(e.offsetX,e.offsetY);
   if(a>=30&&a<=51&&b>=-28&&b<=-9){x=+a.toFixed(4);y=+b.toFixed(4);clearForecast();render()}
  }drag=null;
 };
 map.onpointercancel=()=>drag=null;
 on('rExport',()=>{
  const z=bedIndex(),idx=waveIndex();
  const lines=['utc,lon,lat,etopo_lon,etopo_lat,elevation_m,hs_lon,hs_lat,hs_m,centre_lon,centre_lat,wmo_wind_kt,wmo_pres_hPa'];
  times.forEach((tm,i)=>{
   const p=track.find(v=>v[0]===tm);
   lines.push([tm.replace(' ','T')+'Z',x,y,(30.025+z%420*.05).toFixed(3),(-9.025-Math.floor(z/420)*.05).toFixed(3),bed[z],frames.length?30+idx%43/2:null,frames.length?-9-Math.floor(idx/43)/2:null,hs(i),...(p?p.slice(1):[null,null,null,null])].join(','))
  });saveCsv(lines,name+'.csv')
 });
 function saveCsv(lines,file){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/csv'}));a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
 let seq=0,refresh,forecast=null;
 function clearForecast(){
  seq++;clearInterval(refresh);forecast=null;q('rForecast').textContent='';q('rFetch').disabled=false;
 }
 function showForecast(){
  if(!forecast)return;
  const {rows,coords}=forecast,limit=+q('rThreshold').value;
  const elevated=h=>limit>=.1&&limit<=30&&h!=null&&h>=limit;
  q('rForecast').innerHTML='<p>Previsão · '+rows[0][0].slice(0,10)+' · UTC<br>'+coords+'</p><div class="hours"><table><tr><th>Mês-dia h</th><th>Hs m</th><th>Vento m/s</th></tr>'+rows.map(([t,h,w])=>'<tr class="'+(elevated(h)?'hot':'')+'"><td>'+t.slice(5,13).replace('T',' ')+'h</td><td>'+fmt(h)+'</td><td>'+fmt(w)+'</td></tr>').join('')+'</table></div><small>Amarelo indica Hs igual ou superior ao limiar. Dados de modelos Open-Meteo.</small><button id="downloadForecast">↓ Previsão CSV</button>';
  on('downloadForecast',()=>saveCsv(['utc,hs_m,wind10_m_s,hs_lon,hs_lat,wind_lon,wind_lat',...rows.map(([t,h,w])=>[t+'Z',h,w,...forecast.grid].join(','))],'previsao.csv'));
 }
 async function fetchPoint(){
  clearForecast();const token=seq,el=q('rForecast');
  if(bed[bedIndex()]>=0){el.textContent='Escolha um ponto no mar.';return}
  q('rFetch').disabled=true;el.textContent='A consultar os modelos…';
  const params='?latitude='+y+'&longitude='+x+'&forecast_hours=72&timezone=GMT&cell_selection=sea&hourly=';
  async function read(url){const r=await fetch(url,{signal:AbortSignal.timeout(16000),cache:'no-store'});if(!r.ok)throw Error();return r.json()}
  try{
   const [m,w]=await Promise.all([read('https://marine-api.open-meteo.com/v1/marine'+params+'wave_height'),read('https://api.open-meteo.com/v1/forecast'+params+'wind_speed_10m&wind_speed_unit=ms')]);
   if(token!==seq)return;
   if(m.hourly_units.wave_height!=='m'||w.hourly_units.wind_speed_10m!=='m/s'||m.utc_offset_seconds!==0||w.utc_offset_seconds!==0)throw Error();
   const wind=new Map(w.hourly.time.map((tm,i)=>[tm,w.hourly.wind_speed_10m[i]])),now=Date.now();
   const rows=m.hourly.time.map((tm,i)=>[tm,m.hourly.wave_height[i],wind.get(tm)]).filter(([tm,h,v])=>/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(tm)&&stamp(tm)>now-3600000&&stamp(tm)<=now+72*3600000&&(Number.isFinite(h)||Number.isFinite(v)));
   if(!rows.length)throw Error();
   forecast={rows,grid:[m.longitude,m.latitude,w.longitude,w.latitude],coords:'Ondas '+fmt(-m.latitude)+'° S, '+fmt(m.longitude)+'° E<br>Vento '+fmt(-w.latitude)+'° S, '+fmt(w.longitude)+'° E'};
   showForecast();
  }catch{if(token===seq)el.textContent='Previsão indisponível. Verifique a ligação ou tente novamente.'}
  finally{if(token===seq){q('rFetch').disabled=false;refresh=setInterval(fetchPoint,3600000)}}
 }
 on('rFetch',fetchPoint);q('rThreshold').oninput=()=>{count();showForecast()};
 function atRegion(active){
  document.body.classList.toggle('region',active);root.hidden=!active;q('channelTab').setAttribute('aria-pressed',active);
  if(!active){stop();clearForecast();return}
  if(q('casePlay').textContent==='Ⅱ')q('casePlay').click();
  if(window.casePauseOcean)window.casePauseOcean();
  for(const id of ['ocean','history','idaiPanel','status'])q(id).hidden=true;
  for(const id of ['oceanTab','stormTab','idaiTab'])q(id).setAttribute('aria-pressed','false');
  paint()
 }
 on('channelTab',()=>{atRegion(true);if(!results.length)root.hidden=true});
 for(const id of ['fieldTab','forecastTab','oceanTab','stormTab','idaiTab'])q(id).addEventListener('click',()=>atRegion(false),true);
 if(innerWidth<=820)root.classList.add('folded');
 new ResizeObserver(paint).observe(map);
 atRegion(false);
}
