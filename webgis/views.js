'use strict';
function compare(rows){
 const pairs=rows.filter(r=>r[0]!=null&&r[5]!=null);
 $('#compare').hidden=!pairs.length;
 if(!pairs.length)return;
 const width=Math.max(300,$('#plots').clientWidth),start=56,end=width-12;
 const X=i=>start+(end-start)*i/(rows.length-1);
 let svg='<svg viewBox="0 0 '+width+' 244" role="img" aria-label="Altura das ondas e velocidade do vento por hora local" font-size="12" fill="#29475c">';
 for(const [j,top,c,label] of [[0,24,'#007b87','Altura significativa (m)'],[5,132,'#3059a3','Vento a 10 m (m/s)']]){
  const a=rows.map(r=>r[j]),max=Math.ceil(Math.max(...a.filter(v=>v!=null),.1)*10)/10;
  svg+='<text x="2" y="'+(top-8)+'" font-weight="bold" fill="'+c+'">'+label+'</text>';
  for(let q=0;q<3;q++){
   const y=top+38*q;
   svg+='<path d="M'+start+' '+y+'H'+end+'" stroke="#dae4ea"/><text x="2" y="'+(y+4)+'">'+num(max*(1-q/2))+'</text>';
  }
  const Y=n=>top+76*(1-n/max);
  let path='';
  a.forEach((v,i)=>{if(v!=null)path+=(a[i-1]==null?'M':'L')+X(i)+' '+Y(v)});
  svg+='<path fill="none" stroke="'+c+'" stroke-width="2.3" d="'+path+'"/>';
  if(a[t]!=null)svg+='<circle fill="'+c+'" cx="'+X(t)+'" cy="'+Y(a[t])+'" r="4"/>';
 }
 $('#plots').innerHTML=svg+'<path d="M'+X(t)+' 24V208" stroke="#082941" stroke-dasharray="4 4"/><text x="'+start+'" y="232">'+stamp(0).slice(5)+'</text><text x="'+end+'" y="232" text-anchor="end">'+stamp(rows.length-1).slice(5)+'</text></svg>';
 $('#plots svg').onclick=e=>move(Math.max(0,Math.min(rows.length-1,Math.round(((e.clientX-e.currentTarget.getBoundingClientRect().left)-start)/(end-start)*(rows.length-1)))));
 const peak=j=>rows.reduce((best,r,i)=>r[j]!=null&&(best<0||r[j]>rows[best][j])?i:best,-1);
 const h=peak(0),w=peak(5),r=pairScores(pairs.map(v=>v[0]),pairs.map(v=>v[5])).r;
 $('#relation').textContent=pairs.length+' pares simultâneos · Pearson r '+(r==null?'indefinido':num(r))+'. Máximo de ondas de '+num(rows[h][0])+' m em '+stamp(h)+' · Máximo de vento de '+num(rows[w][5])+' m/s em '+stamp(w)+' (UTC+2). A coincidência temporal, por si só, não demonstra causalidade.';
}
function stormView(){
 const s=tracks[+$('#storm').value];
 const pos=([x,y])=>[380+(x-34.84)*94,270-(y+19.83)*100];
 const path=pts=>pts.map(p=>pos(p).join(',')).join(' ');
 let svg='<polygon points="'+path(land)+'" fill="#f2efe4" stroke="#78918f"/>';
 for(let x=31;x<=38;x++){
  const px=pos([x,-20])[0];
  svg+='<path d="M'+px+' 0V540" stroke="#37506922"/><text x="'+(px+3)+'" y="22">'+x+'°E</text>';
 }
 for(let y=-22;y<=-18;y++){
  const py=pos([35,y])[1];
  svg+='<path d="M0 '+py+'H760" stroke="#37506922"/><text x="6" y="'+(py-6)+'">'+(-y)+'°S</text>';
 }
 svg+='<circle cx="380" cy="270" r="180" stroke="#285c79" stroke-width="2" stroke-dasharray="6 5" fill="none"/>';
 for(const tr of [...tracks.filter(a=>a!==s),s]){
  if(tr!==s&&!$('#others').checked)continue;
  const active=tr===s;
  let d='';
  tr.path.forEach((p,i)=>{
   const gap=i&&Date.parse(p[2].replace(' ','T')+'Z')-Date.parse(tr.path[i-1][2].replace(' ','T')+'Z')>21600000;
   d+=(!i||gap?'M':'L')+pos(p).join(' ');
  });
  svg+='<path d="'+d+'" fill="none" stroke="'+(active?'#006c78':'#65798e70')+'" stroke-width="'+(active?5:2)+'"/>';
 }
 for(const p of s.path){
  const [x,y]=pos(p);
  svg+='<circle cx="'+x+'" cy="'+y+'" r="4" fill="white" stroke="#006c78" stroke-width="2"><title>'+p[2]+' UTC</title></circle>';
 }
 const [x,y]=pos(s.point);
 $('#tracksMap').innerHTML=svg+'<circle cx="'+x+'" cy="'+y+'" r="10" fill="#e67427" stroke="white" stroke-width="2"/><circle cx="380" cy="270" r="5" fill="#082941"/><text x="367" y="249" text-anchor="end" font-size="21" font-weight="bold" fill="#082941" stroke="white" stroke-width="4" paint-order="stroke">Beira</text>';
 $('#pass').innerHTML='<div class="metric">Distância mínima registada<b>'+num(s.distance,1)+' km</b></div><div class="metric">Hora UTC<b>'+s.date+'</b></div><div class="metric">Posição<b>'+num(-s.point[1])+'° S · '+num(s.point[0])+'° E</b></div>';
 $('#saveTrack').onclick=()=>{
  const csv=['sid,time_utc,longitude,latitude',...s.path.map(([x,y,time])=>[s.id,time.replace(' ','T')+'Z',x,y].join(','))].join('\n');
  const a=document.createElement('a');a.download=s.id+'.csv';a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 };
}
function initViews(){
 $('#stormTab').onclick=()=>{
  if(timer)$('#play').click();
  $('#ocean').hidden=$('#status').hidden=true;$('#history').hidden=false;
  $('#stormTab').setAttribute('aria-pressed',true);$('#oceanTab').setAttribute('aria-pressed',false);
  stormView();
 };
 $('#oceanTab').onclick=()=>{
  $('#ocean').hidden=$('#status').hidden=false;$('#history').hidden=true;
  $('#stormTab').setAttribute('aria-pressed',false);$('#oceanTab').setAttribute('aria-pressed',true);render();
 };
 tracks.forEach((s,i)=>$('#storm').add(new Option((s.name==='UNNAMED'?'Sem nome':s.name)+' · '+s.date.slice(0,4),i,false,s.name==='IDAI')));
 $('#method').textContent=tracks.length+' sistemas com pelo menos uma posição de natureza tropical até 200 km da Beira entre 1991 e 2020. Os trajectos regionais incluem as demais fases até 550 km. Sem interpolação entre posições para calcular a distância mínima.';
 $('#storm').onchange=$('#others').onchange=stormView;
}
