function initCoupling(){
 let bank,bankStatus,national;
 function switchArea(){
  if(!bank)return;
  window.casePauseOcean?.();
  const coast=$('#domain').value==='coast'&&national;
  data=coast||bank;$('#domain').value=coast?'coast':'local';
  $('#ocean').classList.toggle('national',!!coast);
  $('#status').classList.toggle('model',!!coast);
  $('#status').textContent=coast?(Date.parse(data.times.at(-1))<Date.now()?'Previsão expirada':'Previsão')+' · Open-Meteo · 238 pontos · 0,5° · '+stamp(0)+' a '+stamp(data.times.length-1)+' (UTC+2)':bankStatus;
  $('#slider').max=data.times.length-1;
  labels[1]=coast?'Período das ondas':'Período médio Tm02';labels[2]=coast?'Corrente superficial':'Corrente total';
  for(const b of document.querySelectorAll('[data-k="5"],[data-k="6"]'))b.disabled=!coast&&!bank.met;
  if(!coast&&!bank.met&&k>=5){$('[data-k].active').classList.remove('active');k=0;$('[data-k="0"]').classList.add('active')}
  lon=cx=35.5;lat=cy=-20;z=1;
  t=coast?Math.min(data.times.length-1,Math.max(0,Math.ceil((Date.now()-Date.parse(data.times[0])-3599999)/10800000))):Math.min(24,data.times.length-1);
  if(!$('#ocean').hidden)render()
 }
 window.useCoast=a=>{
  if(!a?.coupled||a.at===national?.at||a.coupled.length!==238||a.points.length!==238||![24,56].includes(a.times.length))return;
  let cells=new Map();
  const div=(v,n)=>Number.isFinite(v)?v/n:null;
  for(let i=0;i<a.points.length;i++){
   const [p,mx,my,h,temp,speed,dir]=a.points[i],extra=a.coupled[i];
   if(!Array.isArray(extra)||extra.length!==7||!extra.slice(2).every(s=>Array.isArray(s)&&s.length===a.times.length)||!extra.slice(0,2).every(Number.isFinite))return;
   const [wx,wy,period,wave,wind,from,pressure]=extra;
   const rows=a.times.map((_,j)=>[div(h[j],100),div(period[j],100),div(speed[j],1000),wave[j],dir[j],div(wind[j],100),div(pressure[j],10),from[j]]);
   const x=a.x[p%23],y=a.y[Math.floor(p/23)];
   cells.set(x+','+y,{x,y,mx,my,wx,wy,rows})
  }
  national={cells,times:a.times,at:a.at};$('#domain').options[0].disabled=false;
  if(bank&&(!data.cells&&$('#domain').options[0].dataset.waiting||$('#domain').value==='coast')){delete $('#domain').options[0].dataset.waiting;$('#domain').value='coast';switchArea()}
 };
 $('#domain').onchange=switchArea;
 
 function setup(){
  bank=data;bankStatus=$('#status').textContent;
  $('#domain').options[0].disabled=!national;
  if(national)switchArea();else {$('#domain').options[0].dataset.waiting='1';$('#domain').value='local'}
 }
 if(window.bankReady)setup();else window.addEventListener('bankReady',setup,{once:true})
}
let nationalBase;
function currentCell(){return data.cells.get(lon+','+lat)}
function drawNational(){
 const w=600,h=760;
 if(!nationalBase){
  const b=nationalBase=document.createElement('canvas');b.width=w;b.height=h;
  const c=b.getContext('2d'),bed=new Int16Array(Uint8Array.from(atob(seabed),s=>s.charCodeAt(0)).buffer);
  for(let j=0;j<h;j+=2)for(let i=0;i<w;i+=2){
   const a=bed[j/2*420+i/2];c.fillStyle=a<0?'#304559':a>400?'#bfd1c4':'#dce7d8';c.fillRect(i,j,2,2)
  }
 }
 canvas.width=w;canvas.height=h;ctx.drawImage(nationalBase,0,0);
 const project=(x,y)=>[(x-30)*40,(-9-y)*40];
 for(const {x,y,rows} of data.cells.values()){
  const row=rows[t],v=row[k];if(v==null)continue;
  const [a,b]=project(x,y),lo=k===6?1000:0;
  ctx.fillStyle=seaTones[Math.min(9,Math.max(0,Math.floor((v-lo)/(limits[k]-lo)*10)))];ctx.fillRect(a-10,b-10,20,20);
  const angle=k>=5?row[7]:k===2?row[4]:row[3];
  if($('#vectors').checked&&angle!=null&&Number.isInteger(y)&&Number.isInteger(x)){
   ctx.save();ctx.translate(a,b);ctx.rotate((angle+(k===2?0:180))*Math.PI/180);ctx.beginPath();ctx.moveTo(0,8);ctx.lineTo(0,-8);ctx.lineTo(-5,-2);ctx.moveTo(0,-8);ctx.lineTo(5,-2);ctx.lineWidth=3.5;ctx.strokeStyle='#08344a';ctx.stroke();ctx.lineWidth=1.8;ctx.strokeStyle='white';ctx.stroke();ctx.restore()
  }
 }
 coastLabels(ctx,project);
 ctx.beginPath();ctx.arc(...project(lon,lat),10,0,7);ctx.strokeStyle='#072642';ctx.lineWidth=7;ctx.stroke();ctx.strokeStyle='white';ctx.lineWidth=3;ctx.stroke()
}
function pickNational(x,y){
 x=Math.round(x*2)/2;y=Math.round(y*2)/2;
 if(!data.cells.has(x+','+y)){$('#info').textContent='Sem cobertura nessa célula. Mantém-se o ponto anterior.';return}
 lon=x;lat=y;render()
}
