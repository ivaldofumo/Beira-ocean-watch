'use strict';
function initCase(){
 const track=tracks.find(tr=>tr.name==='IDAI').path;
 const map=$('#caseMap'),ctx=map.getContext('2d'),img=new Image();
 const standard=[17,17,34,-22,.25,.25],hy=[26,21,34,-22,.16,.2];
 const fields=[
  ['Vento a 10 m','m/s',0,35,standard,idai.wind,'ERA5 · 0,25°'],
  ['Pressão ao nível do mar','hPa',970,1020,standard,idai.msl,'ERA5 · 0,25°'],
  ['Altura significativa','m',0,12,[9,9,34,-22,.5,.5],idai.hs,'WAVEWATCH III · 0,5°'],
  ['Temperatura superficial','°C',24,31,[16,16,34.125,-21.875,.25,.25],idai.sst,'OISST · 0,25° · diária'],
  ['Corrente superficial','m/s',0,1.8,hy,water_u.map((a,i)=>a.map((v,j)=>v==null||water_v[i][j]==null?null:Math.hypot(v,water_v[i][j]))),'HYCOM · superfície'],
  ['Salinidade superficial','psu',30,36,hy,salinity,'HYCOM · superfície'],
  ['Elevação da superfície','m',-.5,1.5,hy,surf_el,'HYCOM · nível do modelo']
 ];
 let ix=38,field=2,X=35.5,Y=-20,timer;
 const date=i=>idai.times[i].slice(8,10)+' Mar · '+idai.times[i].slice(11)+' UTC';
 const limit=(a,b)=>Math.min(b,Math.max(0,a));
 function index(j){
  const [w,h,x,y,dx,dy]=fields[j][4];
  return limit(Math.round((X-x)/dx),w-1)+w*limit(Math.round((Y-y)/dy),h-1);
 }
 function cell(j){
  const [w,h,x,y,dx,dy]=fields[j][4],n=index(j);
  return [+(x+dx*(n%w)).toFixed(3),+(y+dy*Math.floor(n/w)).toFixed(3)];
 }
 const row=(j,i)=>fields[j][5][j===3?Math.floor(i/8):i];
 const value=(j,i)=>{const v=row(j,i)[index(j)];return v==null?null:v/1000};
 const palette=['#163565','#125584','#047999','#079fa2','#41c0ae','#a7d898','#ffdc6c','#f8a74c','#e46542','#ae2444'];
 const xy=([x,y])=>[(x-34)*188,(y+22)*-200+800];
 function paint(){
  ctx.fillStyle='#dcecf4';ctx.fillRect(0,0,752,800);
  if(img.naturalWidth)ctx.drawImage(img,0,0,752,800);
  const [name,unit,lo,hi,grid]=fields[field], [w,h,x,y,dx,dy]=grid;
  ctx.globalAlpha=+$('#opacity').value/100;
  const arrows=[];
  row(field,ix).forEach((v,n)=>{
   if(v==null)return;
   const [a,b]=xy([x+(n%w)*dx,y+Math.floor(n/w)*dy]);
   ctx.fillStyle=palette[limit(Math.round((v/1000-lo)/(hi-lo)*9),9)];
   ctx.fillRect(a-dx*94,b-dy*100,dx*188+.4,dy*200+.4);
   if(field===0&&idai.wd[ix][n]!=null&&v>0)arrows.push([a,b,Math.PI*(1+idai.wd[ix][n]/180000)]);
   if(field===4&&v>0)arrows.push([a,b,Math.atan2(water_u[ix][n],water_v[ix][n])]);
  });
  for(const [a,b,r] of arrows){
   ctx.save();ctx.translate(a,b);ctx.rotate(r);ctx.strokeStyle='#ffffffed';ctx.lineWidth=2.4;ctx.stroke(new Path2D('M0 10V-10L-5 -4M0 -10L5 -4'));ctx.restore();
  }
  ctx.globalAlpha=1;
  ctx.lineWidth=1.5;ctx.strokeStyle='#203c53';ctx.beginPath();land.forEach(p=>ctx.lineTo(...xy(p)));ctx.stroke();
  ctx.font='bold 19px Arial';ctx.lineWidth=4;
  function label(txt,a,b){ctx.strokeStyle='white';ctx.fillStyle='#102f49';ctx.strokeText(txt,a,b);ctx.fillText(txt,a,b)}
  for(let i=1;i<4;i++){
   ctx.lineWidth=1;ctx.strokeStyle='#10324844';ctx.stroke(new Path2D('M'+188*i+' 0v800M0 '+200*i+'h752'));ctx.lineWidth=4;
   label((34+i)+'°E',188*i+5,24);label((18+i)+'°S',6,200*i-6)
  }
  function dot(p,r,color){ctx.beginPath();ctx.arc(...xy(p),r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=3;ctx.stroke()}
  if($('#route').checked){
   ctx.beginPath();track.forEach(p=>ctx.lineTo(...xy(p)));ctx.lineWidth=7;ctx.strokeStyle='#fff';ctx.stroke();ctx.lineWidth=3.5;ctx.strokeStyle='#961c49';ctx.stroke();
   const pos=track.find(p=>p[2].slice(0,16)===idai.times[ix].replace('T',' '));
   if(pos&&pos[0]>=34&&pos[0]<=38&&pos[1]>=-22&&pos[1]<=-18)dot(pos,13,'#bc1241');
  }
  dot([34.84,-19.83],6,'#092b42');ctx.lineWidth=4;label('Beira',86,344);
  dot([X,Y],10,'#082941');
  $('#caseLegend').textContent=name+' ('+unit+') · '+fields[field][6];
  $('#caseTicks').innerHTML='<span>≤ '+lo+'</span><span>'+((lo+hi)/2).toFixed(1)+'</span><span>≥ '+hi+'</span>';
  $('#caseBar').style.background='linear-gradient(90deg,'+palette.join(',')+')';
 }
 function show(){
  $('#caseTime').textContent=date(ix);$('#caseStep').value=ix;
  $('#casePoint').textContent=num(-Y,2)+'° S · '+num(X,2)+'° E';
  $('#caseStats').innerHTML=fields.map(([name,u],j)=>{
   const v=value(j,ix);
   return '<div class="metric">'+name+(j===3?' *':'')+'<b>'+(v==null?'—':num(v)+' '+u)+'</b></div>'
  }).join('');
  const [a,b]=cell(field);
  $('#gridPoint').textContent='Célula da camada activa · '+num(-b,3)+'° S, '+num(a,3)+'° E';
  const values=idai.times.map((_,i)=>value(field,i)),valid=values.filter(n=>n!=null);
  $('#caseSeries').textContent=fields[field][0]+' · '+fields[field][1];
  const min=Math.min(...valid),max=Math.max(...valid),x=i=>10+300*i/87,y=v=>84-(v-min)*70/(max-min||1);
  let path='';
  values.forEach((v,i)=>{if(v==null)return;
   if(field===3){if(i%8===0)path+='M'+x(i)+' '+y(v)+'H'+x(i+7)}
   else path+=(values[i-1]==null?'M':'L')+x(i)+' '+y(v);
  });
  $('#casePlot').innerHTML='<path d="M10 14H310M10 49H310M10 84H310" stroke="#dce6ec"/><path d="'+path+'" stroke="#057980" stroke-width="2.5" fill="none"/><path d="M'+x(ix)+' 6V90" stroke="#102f49" stroke-dasharray="3 2"/><g fill="#526b80" font-size="12"><text x="10" y="106">10 Mar</text><text x="144" y="106">15 Mar</text><text x="272" y="106">20 Mar</text></g>';
  const fmt=i=>field===3?date(i).split(' ·')[0]:date(i);
  $('#extremes').textContent=valid.length?'Mín. '+num(min)+' em '+fmt(values.indexOf(min))+' · Máx. '+num(max)+' em '+fmt(values.indexOf(max)):'Sem valores na célula seleccionada.';
  paint();
 }
 function stop(){clearInterval(timer);timer=null;$('#casePlay').textContent='▶'}
 $('#casePlay').onclick=()=>{if(timer)return stop();$('#casePlay').textContent='Ⅱ';timer=setInterval(()=>{ix=(ix+1)%88;show()},700)};
 $('#caseStep').oninput=e=>{ix=+e.target.value;show()};
 $('#casePlot').onclick=e=>{ix=limit(Math.round(((e.clientX-e.currentTarget.getBoundingClientRect().left)/e.currentTarget.clientWidth*320-10)*87/300),87);show()};
 $('#route').onchange=paint;$('#opacity').oninput=paint;
 map.onclick=e=>{X=Math.round((34+4*e.offsetX/map.clientWidth)*100)/100;Y=Math.round((-18-4*e.offsetY/map.clientHeight)*100)/100;show()};
 $('#resetCase').onclick=()=>{X=35.5;Y=-20;ix=38;stop();show()};
 fields.forEach(([name],j)=>{
  const btn=document.createElement('button');btn.textContent=name;btn.dataset.layer=j;
  btn.classList.toggle('active',j===field);
  btn.onclick=()=>{$('#layers .active').classList.remove('active');btn.classList.add('active');field=j;show()};
  $('#layers').append(btn);
 });
 $('#caseCsv').onclick=()=>{
  const names=['wind_m_s','pressure_hPa','Hs_m','SST_daily_C','speed_m_s','salinity_psu','surf_el_m'];
  const table=[['utc','selected_lon','selected_lat',...names.flatMap(n=>[n,n+'_lon',n+'_lat']),'wind_from_deg','u_m_s','v_m_s']];
  const scale=v=>v==null?null:v/1000;
  idai.times.forEach((s,i)=>table.push([s+'Z',X,Y,...names.flatMap((_,j)=>[value(j,i),...cell(j)]),scale(idai.wd[i][index(0)]),scale(water_u[i][index(4)]),scale(water_v[i][index(4)])]));
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([table.map(r=>r.join(',')).join('\n')],{type:'text/csv'}));a.download='Idai_'+X+'_'+Y+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 };
 $('#idaiTab').onclick=()=>{
  if(window.casePauseOcean)window.casePauseOcean();
  $('#ocean').hidden=$('#history').hidden=$('#status').hidden=true;$('#idaiPanel').hidden=false;
  document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-pressed',b.id==='idaiTab'));show()
 };
 for(const el of ['#stormTab','#oceanTab'])$(el).addEventListener('click',()=>{stop();$('#idaiPanel').hidden=true;$('#idaiTab').setAttribute('aria-pressed','false')});
 img.onload=paint;img.src=relief;
}
