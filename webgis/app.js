'use strict';
const $=s=>document.querySelector(s), canvas=$('canvas'), ctx=canvas.getContext('2d');
const colors=['#193567','#145689','#087d9b','#00a3ad','#45c7b6','#a6dfab','#f8e783','#ffb455','#ed7648','#b93851'];
const labels=['Altura significativa','Período médio Tm02','Corrente total','Ondas de','Corrente para','Vento a 10 m','Pressão ao nível do mar','Vento de'];
const units=['m','s','m/s','°','°','m/s','hPa','°'], limits=[4,12,2,0,0,18,1020];
let data,t,k=0,lon=35.5,lat=-20,cx=35.5,cy=-20,z=1,scale,W,H,timer,drag;
const num=(v,d=2)=>v.toFixed(d).replace('.',',');
const stamp=i=>new Date(Date.parse(data.times[i])+7200000).toISOString().slice(0,16).replace('T',' ');
const xy=(x,y)=>[W/2+(x-cx)*scale*.94,H/2-(y-cy)*scale];
const direction=(u,v)=>u||v?(Math.atan2(u,v)*180/Math.PI+360)%360:null;
function point(g,x,y){
 const i=Math.round((x-g.x[0])/(g.x[1]-g.x[0])),j=Math.round((y-g.y[0])/(g.y[1]-g.y[0]));
 return i<0||i>=g.x.length||j<0||j>=g.y.length?-1:j*g.x.length+i;
}
function val(g,a,i,j){const n=g[a][i][j];return n==null?null:n/1000}
function values(i,a,b,m=-1){
 const met=data.met&&m>=0?['wind_speed_10m','pressure_msl','wind_direction_10m'].map(key=>val(data.met,key,i,m)):[null,null,null];
 const w=data.wave,f=data.flow,u=val(f,'utotal',i,b),v=val(f,'vtotal',i,b),ok=u!=null&&v!=null;
 return [val(w,'VHM0',i,a),val(w,'VTM02',i,a),ok?Math.hypot(u,v):null,val(w,'VMDR',i,a),ok?direction(u,v):null,...met];
}
function series(){if(data.cells)return currentCell().rows;return data.times.map((_,i)=>values(i,point(data.wave,lon,lat),point(data.flow,lon,lat),data.met?point(data.met,lon,lat):-1))}
function draw(){
 if(data.cells)return drawNational();
 const g=k>=5?data.met:k===2?data.flow:data.wave;
 W=canvas.clientWidth; H=canvas.clientHeight;
 const r=devicePixelRatio||1;
 canvas.width=W*r;canvas.height=H*r;ctx.scale(r,r);
 scale=Math.max(W/13,Math.min(W/2.08,H/2.23))*z;
 const stepSize=k>=5?4:12,dx=scale*.94/stepSize,dy=scale/stepSize;
 const arrows=[];
 g.y.forEach((y,j)=>g.x.forEach((x,i)=>{
   const n=j*g.x.length+i,[a,b]=xy(x,y),vs=values(t,k===2?-1:n,k===2?n:-1,k>=5?n:-1);
   if(vs[k]==null)return;
   ctx.fillStyle=seaTones[Math.min(9,Math.max(0,Math.floor((vs[k]-(k===6?1000:0))/(limits[k]-(k===6?1000:0))*10)))];
   ctx.fillRect(a-dx/2,b-dy/2,dx+.6,dy+.6);
   const angle=k>=5?vs[7]:k===2?vs[4]:vs[3];
   const step=Math.ceil(29/dx);
   if(angle!=null&&i%step===0&&j%step===0)arrows.push([a,b,angle+(k===2?0:180)]);
 }));
 if($('#vectors').checked)for(const [x,y,d] of arrows){
   ctx.save();ctx.translate(x,y);ctx.rotate(d*Math.PI/180);
   ctx.beginPath();ctx.moveTo(0,7);ctx.lineTo(0,-7);ctx.lineTo(-4,-2);ctx.moveTo(0,-7);ctx.lineTo(4,-2);
   ctx.strokeStyle='#05254385';ctx.lineWidth=3;ctx.stroke();ctx.strokeStyle='white';ctx.lineWidth=1.4;ctx.stroke();ctx.restore();
 }
 ctx.beginPath();land.forEach(p=>ctx.lineTo(...xy(...p)));ctx.fillStyle=k>=5?'#f3f1e739':'#f3f1e7';ctx.fill();ctx.strokeStyle=k>=5?'#0b344d':'#839990';ctx.lineWidth=1;ctx.stroke();
 ctx.font='11px Arial';ctx.fillStyle='#203f54';ctx.strokeStyle='#26446625';
 for(let a=32;a<=39;a+=.5){
   const x=xy(a,0)[0];ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();ctx.fillText(num(a,1)+'°E',x+3,15);
 }
 for(let a=-23;a<-16;a+=.5){
   const y=xy(0,a)[1];ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();ctx.fillText(num(-a,1)+'°S',5,y-4);
 }
 const [bx,by]=xy(34.84,-19.83);
 ctx.fillStyle='#0c2d47';ctx.beginPath();ctx.arc(bx,by,4,0,7);ctx.fill();ctx.font='bold 15px Arial';ctx.fillText('Beira',bx-34,by-10);
 const [x,y]=xy(lon,lat);
 ctx.beginPath();ctx.arc(x,y,8,0,7);ctx.strokeStyle='#082941';ctx.lineWidth=6;ctx.stroke();ctx.strokeStyle='white';ctx.lineWidth=3;ctx.stroke();
 ctx.beginPath();ctx.arc(x,y,3,0,7);ctx.fill();
}
function render(){
 calendarUI('oceanCalendar',data.times,t,j=>{window.casePauseOcean?.();move(j)});
 $('#oceanBrief').hidden=!data.cells;
 $('#oceanBrief').onclick=()=>window.reportDesk.point(lon,lat,data.times[t]);
 $('#slider').value=t;$('#date').textContent=stamp(t);
 $('#coord').textContent=num(-lat,4)+'° S · '+num(lon,4)+'° E';
 const rows=series(),v=rows[t],u=units[k],max=limits[k];
 $('#stats').innerHTML=v.map((n,i)=>'<div class="metric">'+labels[i]+'<b>'+(n==null?'—':num(n,[3,4,7].includes(i)?0:i===6?1:2)+' '+units[i])+'</b></div>').join('');
 const m=data.met;
 if(data.cells){
  const {mx,my,wx,wy}=currentCell();
  $('#metcell').textContent='Célula marinha · '+num(-my)+'° S, '+num(mx)+'° E · Atmosfera · '+num(-wy)+'° S, '+num(wx)+'° E. Setas no sentido do movimento.';
 }else $('#metcell').textContent=m?'Célula atmosférica · '+num(-m.y[Math.round((lat+21)*4)],2)+'° S · '+num(m.x[Math.round((lon-34.5)*4)],2)+'° E':'Atmosfera indisponível para este ciclo.';
 if(data.cells)$('#status').textContent=gridAge(data,t)+' · Open-Meteo · 238 pontos · 0,5° · '+stamp(0)+' a '+stamp(data.times.length-1)+' (UTC+2)';
 localClimate('oceanRef',lon,lat,k===0?v[0]:null,data.times[t]);
 compare(rows);
 scaleKey($('.legend'),labels[k],u,k===6?1000:0,max,seaTones,v[k],false,data.cells?'#304559':'');
 $('#series').textContent=labels[k].toUpperCase()+' · '+u;
 const ys=rows.map(row=>row[k]),valid=ys.filter(n=>n!=null);
 const low=k===6&&valid.length?Math.floor(Math.min(...valid))-1:0,high=k===6?Math.ceil(Math.max(...valid))+1:Math.max(...valid,.01)*1.1,X=i=>37+250*i/(ys.length-1),Y=n=>88-78*(n-low)/(high-low);
 let path='';
 ys.forEach((n,i)=>{if(n!=null)path+=(ys[i-1]==null?'M':'L')+X(i)+' '+Y(n)});
 $('#graph').innerHTML=valid.length?
 '<g font-size="11" fill="#536b79"><text y="14">'+num(high,k===6?0:2)+'</text><text y="90">'+low+'</text><text x="37" y="106">'+stamp(0).slice(5)+'</text><text x="287" y="106" text-anchor="end">'+stamp(ys.length-1).slice(5)+'</text></g>'+
 '<path d="M37 10H287M37 49H287M37 88H287" stroke="#dae4ea"/><path fill="none" stroke="#007b87" stroke-width="2.2" d="'+path+'"/><path stroke="#16364d" stroke-dasharray="3 3" d="M'+X(t)+' 6V88"/>'+
 (v[k]==null?'':'<circle fill="#113951" stroke="white" cx="'+X(t)+'" cy="'+Y(v[k])+'" r="4"/>'):'<text y="53" fill="#485a66">Sem dados nesta célula</text>';
 $('#info').textContent=valid.length?'Mín. '+num(Math.min(...valid))+' · Máx. '+num(Math.max(...valid))+' '+u+' · '+valid.length+' instantes válidos':'Seleccione outra célula no mar.';
 $('#download').disabled=!rows.some(row=>row.some(n=>n!=null));draw();
}
function move(i){t=(i+data.times.length)%data.times.length;render()}
function zoom(f){z=Math.min(6,Math.max(1,z*f));draw()}
function select(x,y){if(data.cells)return pickNational(x,y);
 lon=Math.min(36.5,Math.max(34.5,Math.round(x*12)/12));lat=Math.min(-19,Math.max(-21,Math.round(y*12)/12));render();
}
function start(){
 for(const b of document.querySelectorAll('[data-k="5"],[data-k="6"]')) b.disabled=!data.met;
 initViews();document.getElementById('stormTab').disabled=false;document.getElementById('oceanTab').disabled=false;
 $('#slider').max=data.times.length-1;
 $('#slider').oninput=e=>move(+e.target.value);
 $('#prev').onclick=()=>move(t-1);$('#next').onclick=()=>move(t+1);
 $('#play').onclick=()=>{if(timer){clearInterval(timer);timer=null}else timer=setInterval(()=>move(t+1),800);$('#play').textContent=timer?'Ⅱ':'▶'};
 $('#vectors').onchange=draw;
 document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{$('[data-k].active').classList.remove('active');b.classList.add('active');k=+b.dataset.k;render()});
 $('#plus').onclick=()=>zoom(1.4);$('#minus').onclick=()=>zoom(1/1.4);
 $('#home').onclick=()=>{cx=35.5;cy=-20;z=1;select(cx,cy)};
 canvas.onpointerdown=e=>{if(data.cells)return;canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,cx,cy]};
 canvas.onpointermove=e=>{
   if(!drag)return;
   const dx=e.clientX-drag[0],dy=e.clientY-drag[1];
   if(Math.hypot(dx,dy)<5)return;
   drag[4]=true;cx=Math.min(36.5,Math.max(34.5,drag[2]-dx/(scale*.94)));cy=Math.min(-19,Math.max(-21,drag[3]+dy/scale));draw();
 };
 canvas.onpointercancel=()=>drag=null;
 canvas.onclick=e=>{if(data.cells)pickNational(30+15*e.offsetX/canvas.clientWidth,-9-19*e.offsetY/canvas.clientHeight)};
 canvas.onpointerup=e=>{
   if(drag&&!drag[4]){
     const x=cx+(e.offsetX-W/2)/(scale*.94),y=cy-(e.offsetY-H/2)/scale;
     if(point(data.wave,x,y)>=0)select(x,y);
     else $('#info').textContent='Fora da grelha. Mantém-se o ponto anterior.';
   }drag=null;
 };
 canvas.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();select(lon+((e.key==='ArrowRight')-(e.key==='ArrowLeft'))/(data.cells?2:12),lat+((e.key==='ArrowUp')-(e.key==='ArrowDown'))/(data.cells?2:12))}};
 $('#download').onclick=()=>{
   const cell=data.cells?currentCell():null;
   const lines=cell?['time_utc,nominal_lon,nominal_lat,hs_m,period_s,current_m_s,wave_from_deg,current_to_deg,wind10m_m_s,mslp_hPa,wind_from_deg,marine_lon,marine_lat,met_lon,met_lat',...series().map((v,i)=>[data.times[i],lon,lat,...v,cell.mx,cell.my,cell.wx,cell.wy].join(','))]:['time_utc,lon_grid,lat_grid,Hs_m,Tm02_s,speed_m_s,wave_from_deg,current_to_deg,wind10m_m_s,mslp_hPa,wind_from_deg,met_lon,met_lat',...series().map((v,i)=>[data.times[i],lon,lat,...v,data.met?Math.round(lon*4)/4:null,data.met?Math.round(lat*4)/4:null].join(','))];
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/csv'}));a.download=(cell?'costa_':'beira_')+lon.toFixed(4)+'_'+lat.toFixed(4)+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 };
 $('#sources').textContent=data.sources.join(' · ')+' · '+data.times.length+' instantes comuns. ';
 window.casePauseOcean=()=>{if(timer)$('#play').click()};window.onresize=()=>{if(!$('#ocean').hidden)render()};render();
}
async function load(){
 let archive=true;
 if(!window.snapshot&&location.protocol.startsWith('http'))try{
  const res=await fetch('../avaliacao-sumativa/data/latest/grid.json',{cache:'no-store',signal:AbortSignal.timeout(7000)});
  if(!res.ok)throw Error(res.status);
  const d=await res.json();
  if(d.times.length>1&&d.wave.VHM0&&d.flow.utotal){data=d;archive=false}
 }catch(e){console.warn('Usando arquivo',e)}
 if(archive)data=window.snapshot||await (await fetch('archive.json')).json();
 const now=Date.now();
 t=archive?Math.min(24,data.times.length-1):data.times.reduce((best,s,i)=>Math.abs(Date.parse(s)-now)<Math.abs(Date.parse(data.times[best])-now)?i:best,0);
 const expired=Date.parse(data.times.at(-1))<now;
 $('#status').textContent=archive?'Arquivo · 9–15 Dez 2026 UTC · Sem actualização em directo':expired?'Dados expirados · consulte a data':'Modelo · válido até '+stamp(data.times.length-1)+' (UTC+2)';
 start();window.bankReady=true;window.dispatchEvent(new Event("bankReady"));
}
load().catch(e=>{$('#status').textContent='Dados indisponíveis. Não foi possível abrir a grelha.';console.error(e)});
