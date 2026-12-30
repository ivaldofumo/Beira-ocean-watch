function mozambique(pts,select,modeChange){
 const g=id=>document.getElementById(id),bed=new Int16Array(Uint8Array.from(atob(seabed),c=>c.charCodeAt(0)).buffer);
 const limits=[[0,4,'m'],[0,18,'m/s'],[18,33,'°C'],[0,2,'m/s'],[-2,2,'m'],[29,37,'PSU'],[.05,10,'mg/m³'],[-3,3,'°C']];
 const sources=['SMAP · 0,25°','NOAA CoastWatch · DINEOF · reconstrução a 1/12°','NOAA OISST v2.1 · preliminar · 0,25°'];
 const colors=['#143976','#185f99','#108499','#18a59f','#83d7c2','#dbe7ad','#ffda81','#faa05c','#db5943','#902741'];
 let previous='',refresh=()=>{};
 g('aboutBtn').onclick=()=>g('aboutBox').showModal();
 g('expand').onclick=()=>{const a=g('atlas');a.classList.toggle('wide');document.body.classList.toggle('wideMap',a.classList.contains('wide'));g('expand').textContent=a.classList.contains('wide')?'Voltar ao painel':'Ecrã inteiro';refresh()};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&g('atlas').classList.contains('wide'))g('expand').click()});
 g('zone').onchange=()=>select(g('zone').selectedIndex?16:6);
 g('param').onchange=()=>{if(g('runSea').textContent==='Parar')g('runSea').click();modeChange(g('param').selectedIndex)};
 g('motion').checked=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 g('motion').onchange=g('contours').onchange=()=>refresh();
 async function check(){
 const info=g('liveTC');
 try{
 const q=new URLSearchParams({where:'LAT >= -28 AND LAT <= -9 AND LON >= 30 AND LON <= 45',outFields:'STORMNAME,DTG,LAT,LON,STORMID',returnGeometry:'false',f:'json'});
 const res=await fetch('https://services9.arcgis.com/RHVPKKiFTONKtxq3/arcgis/rest/services/Active_Hurricanes_v1/FeatureServer/1/query?'+q,{signal:AbortSignal.timeout(15000)});
 const data=await res.json();if(!res.ok||data.exceededTransferLimit||!Array.isArray(data.features))throw Error();
 window.dispatchEvent(new CustomEvent('stormPositions',{detail:data.features.map(a=>a.attributes)}));const recent=new Map();
 for(const {attributes:a} of data.features){
 if(!Number.isFinite(a.DTG))throw Error();
 const id=a.STORMID||a.STORMNAME;
 if(a.DTG>Date.now()-86400000&&a.DTG<=Date.now()&&a.DTG>(recent.get(id)?.DTG||0))recent.set(id,a)}
 info.textContent='Esri Active Hurricanes · consulta '+new Date().toISOString().slice(0,16).replace('T',' ')+' UTC. '+([...recent.values()].map(a=>a.STORMNAME+' · '+(-a.LAT)+'° S, '+a.LON+'° E · '+new Date(a.DTG).toISOString().slice(0,16).replace('T',' ')+' UTC').join(' / ')||'Sem posições nas últimas 24 h nesta fonte. Isto não exclui actividade ciclónica.');
 }catch{window.dispatchEvent(new CustomEvent('stormPositions',{detail:[]}));info.textContent='Consulta indisponível. Confirme a situação no boletim oficial.'}
 }
 check();setInterval(check,3600000);
 return {stop(){g('flow').replaceChildren()},draw(cells,idx,mode,step){
 const stamp=g('valid').textContent; refresh=()=>{g('valid').textContent=stamp;this.draw(cells,idx,mode,step)};
 const nat=idx>=16,[west,east,north,south]=nat?[30,44,-10,-28]:[33.5,36.95,-18.65,-21.36];
 const X=x=>(x-west)/(east-west),Y=y=>(north-y)/(north-south);
 const layer=[satellite.sss,satellite.chl,satellite.anom][mode-5], [lo,hi,u]=limits[mode];
 const colour=v=>{let f=mode===6?Math.log(v/lo)/Math.log(hi/lo):(v-lo)/(hi-lo);return colors[Math.min(9,Math.max(0,Math.floor(10*f)))]};
 const sample=(x,y)=>{const i=Math.round((x-layer.x[0])/(layer.x[1]-layer.x[0])),j=Math.round((y-layer.y[0])/(layer.y[1]-layer.y[0]));return i<0||j<0||i>=layer.x.length||j>=layer.y.length?null:layer.values[j*layer.x.length+i]};
 const canvas=g('geo'),ctx=canvas.getContext('2d'),W=720,H=nat?970:600;
 g('pointMap').classList.toggle('nat',nat);
 const key=[nat,layer?.date,mode>=5?mode:0,g('contours').checked].join('/');
 if(key!==previous){
 canvas.width=W;canvas.height=H;
 const depth=(x,y)=>bed[Math.floor((x-30)*20)+420*Math.floor((-9-y)*20)];
 for(let j=0;j<H;j+=2)for(let i=0;i<W;i+=2){
 const x=west+i/W*(east-west),y=north-j/H*(north-south),z=depth(x,y),v=layer?sample(x,y):null;
 let c=z>=0?(z>600?'#acc4b5':z>150?'#c1d3c3':'#dae5d6'):layer?(v==null?'#374d61':colour(v)):z< -2000?'#103251':z< -1000?'#154265':z< -200?'#175474':z< -50?'#206986':'#33859a';
 if(z<0&&g('contours').checked&&[-50,-200,-1000].some(t=>(z<=t)!=(depth(x+2/W*(east-west),y)<=t)||(z<=t)!=(depth(x,y-2/H*(north-south))<=t)))c='#a4d6e6';
 ctx.fillStyle=c;ctx.fillRect(i,j,2,2)}
 ctx.fillStyle='#164052';ctx.font='bold 22px sans-serif';ctx.fillText(nat?'MOÇAMBIQUE':'S O F A L A',nat?124:42,nat?335:85);
 ctx.font='bold 21px sans-serif';ctx.textAlign='right';ctx.fillText('Beira',X(34.84)*W-7,Y(-19.83)*H-6);ctx.beginPath();ctx.arc(X(34.84)*W,Y(-19.83)*H,5,0,7);ctx.fill();
 ctx.textAlign='left';const km=nat?200:50;ctx.fillStyle='#082941cc';ctx.fillRect(14,H-61,151,50);ctx.fillStyle='white';ctx.fillText('≈ '+km+' km',26,H-32);ctx.fillRect(26,H-23,W*km/(111.32*Math.cos((north+south)*Math.PI/360)*(east-west)),3);
 previous=key}
 const fmt=v=>v==null?'—':v.toFixed(2).replace('.',',');
 const vector=mode===1||mode===3;
 g('flowLabel').hidden=!vector;
 g('places').replaceChildren();let arrows='';
 pts.forEach(([x,y],i)=>{
 if((i>=16)!==nat)return;
 const v=layer?sample(x,y):cells[i].vars[mode][step],name=nat?sofala.names[i-16]:-y+'° S, '+x+'° E';
 const b=document.createElement('button');b.title=name+' · '+fmt(v)+' '+u;b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',i===idx);
 b.textContent=fmt(v);b.style.left=X(x)*100+'%';b.style.top=Y(y)*100+'%';b.style.background=v==null?'#374d61':colour(v);b.style.color=v!=null&&[4,5,6,7].includes(colors.indexOf(colour(v)))?'#092c41':'white';b.onclick=()=>select(i);g('places').append(b);
 if(nat){const tag=document.createElement('span');tag.textContent=name;tag.style.left=b.style.left;tag.style.top=b.style.top;tag.className=i>=20?'east':'';g('places').append(tag)}
 const d=cells[i].vars[mode===1?6:5][step];
 if(vector&&v>0&&d!=null){
 const angle=(d+(mode===1?180:0))%360;b.title+=' · para '+angle.toFixed(0)+'°';
 arrows+='<g transform="translate('+X(x)*W+' '+Y(y)*H+') rotate('+angle+')"><path d="M0 -59V-84 M-7 -76L0 -85L7 -76" fill="none" stroke="white" stroke-width="3"/>'+(g('motion').checked?'<circle r="4" fill="white"><animate attributeName="cy" from="-52" to="-84" dur="'+Math.max(.45,2.4/(1+v/(mode===1?5:.5)))+'s" repeatCount="indefinite"/></circle>':'')+'</g>'}
 });
 g('flow').setAttribute('viewBox','0 0 '+W+' '+H);g('flow').innerHTML=arrows;
 const val=layer?sample(...pts[idx]):cells[idx].vars[mode][step];
 g('palette').innerHTML=lo+' <i style="background:linear-gradient(90deg,'+colors.join(',')+')"></i> '+hi+' '+u+(mode===6?' · log':'');
 g('hint').textContent=(nat?sofala.names[idx-16]+' · ':'')+(-pts[idx][1])+'° S · '+pts[idx][0]+'° E';
 document.querySelector('#station .eyebrow').textContent='MODELOS · '+g('valid').textContent+' · UTC+2';
 if(layer)g('valid').textContent=layer.date+' · Arquivo';document.querySelector('#atlas .playline').hidden=!!layer;
 g('product').textContent=(layer?layer.date+' · '+sources[mode-5]+' · ':'')+(val==null?'Sem dados':fmt(val)+' '+u)+(layer?' · Cinzento no mar indica ausência de dados.':vector?' · Setas no sentido do movimento. Partículas ilustrativas.':mode===4?' · Referência global MSL, sem datum portuário.':' · Modelo no ponto seleccionado.')+' Fundo ETOPO · relevo generalizado.';
 }};
}
function printOcean(msg,at,grid){
 let stream='0.035 0.16 0.24 rg 0 710 595 132 re f\n0.07 0.7 0.65 rg 0 704 595 6 re f\n';
 function label(t,y,n=12,c='0.035 0.16 0.24'){
 const s=t.replace(/[–—]/g,'-').replace(/[^\x20-\xff]/g,' ').replace(/[\\()]/g,'\\$&');
 stream+=c+' rg BT /F '+n+' Tf 44 '+y+' Td ('+s+') Tj ET\n'}
 function wrap(str,y,len,size){
 let line='';
 for(const word of str.split(' ')){
 if(line.length+word.length>len){label(line,y,size);line='';y-=size+8}
 line+=word+' '}
 label(line,y,size)}
 label('MOZAMBIQUE OCEAN WATCH',784,23,'1 1 1');label('BOLETIM COSTEIRO   /   PRODUTO EXPERIMENTAL',748,12,'0.44 0.93 0.85');
 label('Previsão horária no ponto seleccionado',649,19);
 wrap(msg,607,66,13);wrap(grid,340,78,11);label('Consulta dos modelos em '+at,267,11);
 label('Fonte · Open-Meteo (CC BY 4.0) · https://open-meteo.com/',235,11);
 label('Hs = altura significativa das ondas. Horas locais em UTC+2.',207,11);
 label('Consulte os avisos oficiais do INAM e das autoridades marítimas.',92,12);
 const blocks=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F 4 0 R >> >> /Contents 5 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream'];
 let pdf='%PDF-1.4\n',xref='xref\n0 6\n0000000000 65535 f \n';
 blocks.forEach((b,i)=>{xref+=String(pdf.length).padStart(10,'0')+' 00000 n \n';pdf+=(i+1)+' 0 obj\n'+b+'\nendobj\n'});
 pdf+=xref+'trailer\n<< /Root 1 0 R /Size 6 >>\nstartxref\n'+pdf.length+'\n%%EOF\n';
 const a=document.createElement('a');a.download='Mozambique-Ocean-Watch.pdf';a.href=URL.createObjectURL(new Blob([Uint8Array.from(pdf,c=>c.charCodeAt(0))],{type:'application/pdf'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
