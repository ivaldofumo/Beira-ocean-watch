async function explorer(){
 const e=id=>document.getElementById(id),root=e('explorer'),map=e('fieldMap'),c=map.getContext('2d'),back=document.createElement('canvas'),b=back.getContext('2d');
 const bed=new Int16Array(Uint8Array.from(atob(seabed),s=>s.charCodeAt(0)).buffer);
 let d=window.snapshot,mode=6,index=0,lon=35.5,lat=-20,paths=[],timer,raf,particles=[],seq=0;
 const units=['m/s','m','s','PSU','mg/m³','°C'],range=[[0,1.5],[0,3],[0,12],[29,37],[.05,10],[-3,3]],sources=['Copernicus Marine · corrente total','Copernicus Marine · altura significativa','Copernicus Marine · período Tm02','SMAP · salinidade','NOAA DINEOF · clorofila-a reconstruída','NOAA OISST · anomalia preliminar'];
 let coast,origin='Cópia incluída',busy=false;
 const live=()=>mode>=6,vector=()=>mode===0||mode===8,axis=()=>live()?coast.times:d.times;
 function unpack(a){
  if(a.x.length!==23||a.y.length!==34||a.x.some((x,i)=>x!==33+i/2)||a.y.some((y,i)=>y!==-27+i/2)||![24,56].includes(a.times.length)||a.points.length!==238||!Number.isFinite(Date.parse(a.at))||Math.abs(Date.parse(a.times[0])-Date.parse(a.at))>3600000||Date.parse(a.at)>Date.now()+3600000)throw Error();
  a.coverage=checkNational(a);const seen=new Set();
  for(const r of a.points){
   if(!Number.isInteger(r[0])||r[0]<0||r[0]>=782||seen.has(r[0])||r.length!==7||r.slice(3).some(ar=>ar.length!==a.times.length||ar.some(v=>v!==null&&!Number.isFinite(v))))throw Error();
   seen.add(r[0])
  }
  for(const name of ['hs','sst','u','v'])a[name]=a.times.map((t,i)=>{
   if(!Number.isFinite(Date.parse(t))||i&&Date.parse(t)-Date.parse(a.times[i-1])!==10800000)throw Error();
   const row=Array(782).fill(null);
   for(const [n,x,y,h,temp,speed,dir] of a.points){
    if(name==='hs'||name==='sst'){let v=(name==='hs'?h:temp)[i];if(v!=null)row[n]=v*10}
    else if(speed[i]!=null&&dir[i]!=null)row[n]=speed[i]*Math[name==='u'?'sin':'cos'](dir[i]*Math.PI/180)
   }
   if(row.filter(Number.isFinite).length<179)throw Error();return row
  });
  for(const [field,q,scale] of [['wind',4,10],['msl',6,100],['period',2,10]]){
   a[field]=a.times.map((_,i)=>{
    const row=Array(782).fill(null);
    a.coupled.forEach((r,j)=>{if(r[q][i]!=null)row[a.points[j][0]]=r[q][i]*scale});
    return row
   })
  }
  return a
 }
 function freshIndex(){return Math.max(0,Math.min(coast.times.length-1,Math.ceil((Date.now()-Date.parse(coast.times[0])-3599999)/10800000)))}
 if(window.coastal){try{coast=unpack(window.coastal);index=freshIndex();window.useCoast(coast)}catch{window.coastal=null}}
 async function renewGrid(){
  if(busy)return;busy=true;e('gridReload').disabled=true;e('gridReload').textContent='A verificar…';
  try{
   const r=await fetch('https://raw.githubusercontent.com/ivaldofumo/Beira-ocean-watch/main/avaliacao-sumativa/data/latest/national.json?hour='+Math.floor(Date.now()/3600000),{cache:'no-store',signal:AbortSignal.timeout(18000)});
   if(!r.ok)throw Error();const a=unpack(await r.json());
   if(coast&&Date.parse(a.at)<Date.parse(coast.at)){origin='Mantida a grelha mais recente · versão remota anterior';return}
   if(!coast||a.at!==coast.at){coast=a;if(live()){stop();index=freshIndex()}}
   origin='Grelha verificada no GitHub'
  }catch{origin='Actualização indisponível · última cópia'}
  finally{if(coast?.coupled)window.useCoast(coast);busy=false;e('gridReload').disabled=false;e('gridReload').textContent='Actualizar grelha';
   if(!coast&&live()){mode=0;index=24;e('fieldLayer').selectedIndex=0;e('pointNote').textContent='Grelha nacional indisponível. Arquivo de Sofala activo.'}
   render();animate()}
 }
 e('gridReload').onclick=renewGrid;
 const national=()=>mode>=3,grid=()=>live()?coast:national()?[satellite.sss,satellite.chl,satellite.anom][mode-3]:mode?d.wave:d.flow;
 units.push('m','°C','m/s');range.push([0,4],[20,32],[0,2]);sources.push('Open-Meteo Marine · altura significativa','Open-Meteo Marine · temperatura superficial','Open-Meteo Marine · corrente superficial');
 units.push('m/s','hPa','s');range.push([0,20],[990,1030],[0,15]);
 sources.push('Open-Meteo · vento a 10 m','Open-Meteo · pressão ao nível médio do mar','Open-Meteo Marine · período das ondas');
 const frame=()=>national()?[30,44,-10,-28]:[34.5,36.5,-19,-21];
 const xy=(x,y)=>{let [w,r,n,s]=frame();return [(x-w)*map.width/(r-w),(y-n)*map.height/(s-n)]};
 const ll=(x,y)=>{let [w,r,n,s]=frame();return [w+x/map.width*(r-w),n+y/map.height*(s-n)]};
 const depth=(x,y)=>bed[Math.floor((x-30)*20)+420*Math.min(379,Math.floor((-9-y)*20))];
 function sample(x,y){
  const g=grid(),w=g.x.length,h=g.y.length,i=(x-g.x[0])*(w-1)/(g.x[w-1]-g.x[0]),j=(y-g.y[0])*(h-1)/(g.y[h-1]-g.y[0]);
  if(national()&&!live())return Math.round(i)<0||Math.round(i)>=w||Math.round(j)<0||Math.round(j)>=h?null:g.values[Math.round(j)*w+Math.round(i)];
  if(i<-.0003||i>w-1+.0003||j<0||j>h-1)return null;
  const a=Math.min(w-2,Math.max(0,Math.floor(i))),f=Math.min(h-2,Math.floor(j)),p=f*w+a,u=Math.min(1,Math.max(0,i-a)),v=j-f;
  function interp(arr){
   let z=0;
   for(let [k,wt] of [[p,(1-u)*(1-v)],[p+1,u*(1-v)],[p+w,(1-u)*v],[p+w+1,u*v]]){
    if(wt<1e-6)continue;if(arr[k]==null)return null;z+=arr[k]*wt
   }return z/1000
  }
  if(live()){
   if(mode!==8)return interp(g[['hs','sst',null,'wind','msl','period'][mode-6]][index]);
   const u=interp(g.u[index]),v=interp(g.v[index]);return u==null||v==null?null:[Math.hypot(u,v),u,v]
  }
  if(mode)return interp(g[mode===1?'VHM0':'VTM02'][index]);
  let U=interp(g.utotal[index]),V=interp(g.vtotal[index]);return U==null||V==null?null:[Math.hypot(U,V),U,V];
 }
 const fmt=v=>v.toFixed(2).replace('.',','),stamp=()=>live()?new Date(Date.parse(coast.times[index])+7200000).toISOString().slice(0,16).replace('T',' ')+' UTC+2':national()?grid().date:d.times[index].slice(0,16).replace('T',' ')+' UTC';
 function weatherOverlay(){
  const pressures=coast.msl[index];
  b.save();
  if(e('isobars').checked){
   const labelled=new Set();
   for(let j=0;j<33;j++)for(let i=0;i<22;i++){
    const n=j*23+i,zz=[n,n+1,n+24,n+23].map(k=>pressures[k]);
    if(!zz.every(Number.isFinite))continue;
    const coords=[[0,0],[1,0],[1,1],[0,1]].map(([u,v])=>xy(coast.x[i+u],coast.y[j+v]));
    for(let h=Math.ceil(Math.min(...zz)/2000)*2000;h<=Math.max(...zz);h+=2000){
     const crossings=[];
     for(let a=0;a<4;a++){
      const z=(a+1)%4;if((zz[a]<h)===(zz[z]<h))continue;
      const f=(h-zz[a])/(zz[z]-zz[a]);
      crossings.push(coords[a].map((v,k)=>v+f*(coords[z][k]-v)))
     }
     if(crossings.length===4&&(zz.reduce((x,y)=>x+y,0)/4<h)===(zz[0]<h))crossings.push(crossings.shift());
     for(let q=0;q<crossings.length;q+=2){
      b.beginPath();b.moveTo(...crossings[q]);b.lineTo(...crossings[q+1]);b.strokeStyle='#0b263f';b.lineWidth=3;b.stroke();b.strokeStyle='#ffffff';b.lineWidth=1.5;b.stroke();
      if(!labelled.has(h)&&j>1&&j<31){
       const [x,y]=crossings[q];b.font='bold 13px Arial';b.fillStyle='#0b2a40';b.fillRect(x-17,y-9,36,18);b.fillStyle='white';b.fillText(String(h/1000),x-14,y+5);labelled.add(h)
      }
     }
    }
   }
  }
  if(e('windArrows').checked)coast.points.forEach(([n],i)=>{
   const x=coast.x[n%23],y=coast.y[Math.floor(n/23)],v=coast.coupled[i][4][index],angle=coast.coupled[i][5][index];
   if(!Number.isInteger(x)||!Number.isInteger(y)||angle==null||!v)return;
   b.save();b.translate(...xy(x,y));b.rotate((angle+180)*Math.PI/180);
   b.beginPath();b.moveTo(0,9);b.lineTo(0,-9);b.lineTo(-5,-3);b.moveTo(0,-9);b.lineTo(5,-3);
   b.strokeStyle='#07263d';b.lineWidth=4;b.stroke();b.strokeStyle='white';b.lineWidth=2;b.stroke();b.restore()
  });
  b.restore()
 }
 e('windArrows').onchange=e('isobars').onchange=render;
 function render(){
  if(root.hidden||!d||live()&&!coast)return;
  const [l,h]=range[mode],nat=national(),palette=mode===5?anomalyTones:seaTones;
  back.width=map.width=600;back.height=map.height=nat?820:640;
  for(let y=0;y<map.height;y+=2)for(let x=0;x<600;x+=2){
   let [X,Y]=ll(x,y),z=depth(X,Y),s=sample(X,Y),val=Array.isArray(s)?s[0]:s;
   let f=mode===4?Math.log(val/l)/Math.log(h/l):(val-l)/(h-l);
   b.fillStyle=z>=0?(z>300?'#bccfc3':'#dce5d5'):val==null?'#304559':palette[Math.max(0,Math.min(9,Math.floor(f*10)))];b.fillRect(x,y,2,2)
  }
  e('overlayControls').hidden=!live();if(live())weatherOverlay();
  b.font='bold 17px sans-serif';b.fillStyle='#14374b';if(nat)coastLabels(b,xy);else{b.textAlign='right';const [bx,by]=xy(34.84,-19.83);b.fillText('Beira',bx-6,by-8);b.beginPath();b.arc(bx,by,4,0,7);b.fill()}
  b.textAlign='left';b.fillText(nat?'MOÇAMBIQUE':'SOFALA',20,nat?258:44);
  e('mapCalendar').hidden=!live();
  if(live())calendarUI('mapCalendar',axis(),index,j=>{stop();index=j;render()});
  e('fieldDate').textContent=stamp();e('fieldTime').max=axis().length-1;e('fieldTime').value=index;e('fieldControls').hidden=nat&&!live();e('showStreams').hidden=e('streamNote').hidden=!vector();
  const past=live()&&gridAge(coast,index);
  e('fieldKind').textContent=live()?past.toUpperCase():'ARQUIVO OCEANOGRÁFICO';
  e('gridInfo').hidden=e('gridReload').hidden=!live();
  if(live())e('gridInfo').textContent=origin+' · recolha '+coast.at.slice(0,16).replace('T',' ')+' UTC. '+(Date.now()>Date.parse(coast.times.at(-1))?'Grelha expirada. ':'')+'Último instante '+coast.times.at(-1).slice(0,16).replace('T',' ')+' UTC. 238 pontos · 0,5° · intervalo de 3 h. Células válidas neste instante · '+(mode===8?coast.points.filter(r=>r[5][index]!=null&&r[6][index]!=null).length:coast.coverage[[0,1,2,6,8,4][mode-6]][index])+'/238.';
  e('fieldSource').textContent=sources[mode]+(live()?' (CC BY 4.0) · interpolação bilinear na faixa costeira. Sem extrapolação.':nat?' · Célula mais próxima.':' · Interpolação bilinear sem preencher lacunas.')+' Cinzento no mar indica dados ausentes.';
  inspect();paint()
 }
 function inspect(){if(live()&&!coast)return;
  e('mapBrief').hidden=!live()||depth(lon,lat)>=0;
  e('mapBrief').onclick=()=>window.reportDesk.point(lon,lat,axis()[index]);
  e('refJump').hidden=!live();
  e('refJump').value=referenceSites.find(s=>s.grid[0]===lon&&s.grid[1]===lat)?.name||'';
  e('fieldLon').value=lon.toFixed(4);e('fieldLat').value=lat.toFixed(4);
  const s=sample(lon,lat),val=Array.isArray(s)?s[0]:s;
  scaleKey(e('fieldLegend'),['Corrente superficial','Altura significativa','Período médio','Salinidade','Clorofila-a','Anomalia térmica','Altura significativa','Temperatura superficial','Corrente superficial','Vento a 10 m','Pressão ao nível do mar','Período das ondas'][mode],units[mode],...range[mode],mode===5?anomalyTones:seaTones,depth(lon,lat)>=0?null:val,mode===4,'#304559');
  localClimate('mapRef',lon,lat,(mode===6||mode===1)&&depth(lon,lat)<0?val:null,axis()[index]);
  e('reading').textContent=depth(lon,lat)>=0?'Terra · ETOPO':val==null?'Sem dados':fmt(val)+' '+units[mode]+(vector()&&val>0?' · para '+Math.round((Math.atan2(s[1],s[2])*180/Math.PI+360)%360)%360+'°':'');
 }
 function paint(){
  if(root.hidden||!d||live()&&!coast)return;
  c.drawImage(back,0,0);
  if(vector()&&e('streams').checked){
   c.lineWidth=1.4;c.strokeStyle='#ffffffc9';c.beginPath();
   for(const p of particles){
    let [x,y]=ll(p.x,p.y),s=sample(x,y);
    if(!s||depth(x,y)>=0||--p.life<=0){p.x=Math.random()*600;p.y=Math.random()*map.height;p.life=25+Math.random()*65;continue}
    c.moveTo(p.x,p.y);p.x+=s[1]*2;p.y-=s[2]*2;c.lineTo(p.x+s[1]*5,p.y-s[2]*5)
   }c.stroke()
  }
  for(const path of paths){
   c.beginPath();let last;
   for(const a of path){let [x,y]=xy(a.LON,a.LAT);if(!last||a.DTG-last>43200000)c.moveTo(x,y);else c.lineTo(x,y);last=a.DTG}
   c.strokeStyle='#ffed86';c.lineWidth=4;c.stroke();let a=path.at(-1),[x,y]=xy(a.LON,a.LAT);c.fillStyle='#b92145';c.beginPath();c.arc(x,y,8,0,7);c.fill();c.font='bold 16px sans-serif';c.fillStyle='#082941';c.fillText(a.STORMNAME||a.STORMID,x+10,y)
  }
  let [x,y]=xy(lon,lat);c.beginPath();c.arc(x,y,8,0,7);c.strokeStyle='#062544';c.lineWidth=6;c.stroke();c.strokeStyle='white';c.lineWidth=3;c.stroke()
 }
 function animate(){
  cancelAnimationFrame(raf);if(root.hidden||!vector()||live()&&!coast||!e('streams').checked)return;
  let then=0;function loop(t){if(t-then>35){paint();then=t}raf=requestAnimationFrame(loop)}raf=requestAnimationFrame(loop)
 }
 particles=Array.from({length:1100},()=>({x:0,y:0,life:0}));
 e('streams').checked=!matchMedia('(prefers-reduced-motion: reduce)').matches;e('streams').onchange=()=>{animate();paint()};
 function pick(x,y){
  const [w,r,n,s]=frame();if(x<w||x>r||y>n||y<s){e('pointNote').textContent='Fora do mapa. Longitude '+w+' a '+r+' e latitude '+s+' a '+n+'.';return}
  lon=x;lat=y;seq++;e('pointNote').textContent='';e('pointFetch').disabled=depth(x,y)>=0;inspect();paint()
 }
 e('refJump').add(new Option('Escolher ponto ERA5',''));
 for(const site of referenceSites)e('refJump').add(new Option(site.name,site.name));
 e('refJump').onchange=()=>{const site=referenceSites.find(s=>s.name===e('refJump').value);if(site)pick(...site.grid)};
 map.onclick=event=>{const r=map.getBoundingClientRect();pick(...ll((event.clientX-r.left)*600/r.width,(event.clientY-r.top)*map.height/r.height))};
 e('pointForm').onsubmit=ev=>{ev.preventDefault();pick(+e('fieldLon').value,+e('fieldLat').value)};
 function stop(){clearInterval(timer);timer=null;e('fieldPlay').textContent='Animar datas'}
 e('fieldTime').oninput=ev=>{stop();index=+ev.target.value;render()};
 e('fieldPlay').onclick=()=>{if(timer)return stop();e('fieldPlay').textContent='Pausar';timer=setInterval(()=>{index=(index+1)%axis().length;render()},950)};
 e('fieldLayer').onchange=ev=>{stop();const prev=live();mode=ev.target.selectedIndex;if(live()&&!coast){mode=0;ev.target.selectedIndex=0;renewGrid()}if(prev!==live())index=live()?freshIndex():24;if(!national()&&(lon<34.5||lon>36.5||lat< -21||lat> -19))pick(35.5,-20);render();animate()};
 e('pointFetch').onclick=async()=>{
  const token=++seq,out=e('pointNote');out.textContent='A consultar Open-Meteo…';
  try{
   const r=await fetch('https://marine-api.open-meteo.com/v1/marine?latitude='+lat.toFixed(4)+'&longitude='+lon.toFixed(4)+'&cell_selection=sea&forecast_hours=24&timezone=GMT&hourly=wave_height,sea_surface_temperature,ocean_current_velocity',{signal:AbortSignal.timeout(16000)});
   const m=await r.json();if(token!==seq)return;
   if(!r.ok||!m.hourly||Math.abs(m.latitude-lat)>.4||Math.abs(m.longitude-lon)>.4||m.utc_offset_seconds!==0)throw Error();
   const rows=m.hourly.time.map((t,i)=>[t,i]).filter(([t])=>Date.parse(t+'Z')+3600000>Date.now());
   const peaks=rows.map(([,i])=>m.hourly.wave_height[i]).filter(Number.isFinite);if(!peaks.length)throw Error();
   out.textContent='Open-Meteo · célula '+fmt(m.longitude)+'° E, '+fmt(-m.latitude)+'° S. '+rows[0][0].replace('T',' ')+' a '+rows.at(-1)[0].replace('T',' ')+' UTC. Hs máxima '+fmt(Math.max(...peaks))+' m em '+peaks.length+' horários válidos.'
  }catch{if(token===seq)out.textContent='Previsão indisponível para este ponto.'}
 };
 window.addEventListener('stormPositions',ev=>{
  const groups=new Map();for(const a of ev.detail){if(a.DTG<Date.now()-72*3600000||a.DTG>Date.now()||![a.DTG,a.LON,a.LAT].every(Number.isFinite))continue;
   const id=a.STORMID||a.STORMNAME;if(!id)continue;if(!groups.has(id))groups.set(id,[]);groups.get(id).push(a)}
  paths=[...groups.values()].map(p=>p.sort((a,b)=>a.DTG-b.DTG)).filter(p=>p.at(-1).DTG>Date.now()-86400000);paint()
 });
 new MutationObserver(()=>{e('stormReport').textContent=e('liveTC').textContent}).observe(e('liveTC'),{childList:true});
 e('stormReport').textContent=e('liveTC').textContent;
 for(const btn of document.querySelectorAll('.tabs button'))btn.addEventListener('click',()=>{
  stop();root.hidden=btn.id!=='fieldTab';e('fieldTab').setAttribute('aria-pressed',!root.hidden);document.body.classList.toggle('fieldView',!root.hidden);
  if(!root.hidden){
   window.casePauseOcean?.();if(e('casePlay').textContent==='Ⅱ')e('casePlay').click();
   for(const id of ['ocean','history','idaiPanel','regional','status','outlook'])e(id).hidden=true;
   document.querySelectorAll('.tabs button').forEach(a=>a.setAttribute('aria-pressed',a===btn));render()
  }animate()
 },true);
 renewGrid();setInterval(renewGrid,3600000);
 if(!d){try{d=await (await fetch('archive.json')).json();render()}catch{e('fieldDate').textContent='Arquivo indisponível'}}
}
