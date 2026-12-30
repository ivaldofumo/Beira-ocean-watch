const seaTones=['#18386c','#185b91','#087fa1','#099d9d','#53c3a9','#a9db9b','#f4df7a','#f6a353','#dc5941','#95253d'];
const anomalyTones=['#173c79','#2266a2','#4196c4','#89c6dd','#d2e8f1','#f9e6cf','#fac084','#e98a56','#ca463d','#8d2037'];
function scaleKey(box,title,unit,lo,hi,tones,value,log=false,mask=''){
 const label=x=>Number(x.toFixed(3)).toString().replace('.',',');
 const pos=x=>log?Math.log(x/lo)/Math.log(hi/lo):(x-lo)/(hi-lo);
 const ticks=log?[.05,.1,.25,.5,1,2,5,10]:Array.from({length:6},(_,i)=>lo+(hi-lo)*i/5);
 const colourBand=tones.map((col,i)=>col+' '+i*10+'% '+(i+1)*10+'%').join(',');
 const pin=Number.isFinite(value)?'<em style="left:'+Math.max(0,Math.min(100,pos(value)*100))+'%"></em>':'';
 box.innerHTML='<div class="marineScale"><div class="scaleHeading"><strong>'+title+' ('+unit+')'+(log?' · log':'')+'</strong><span>'+(value==null?'Sem dados':value.toLocaleString('pt-PT',{maximumFractionDigits:2})+' '+unit)+'</span></div><div class="scaleRamp" style="background:linear-gradient(90deg,'+colourBand+')">'+pin+'</div><div class="scaleValues">'+ticks.map((v,i)=>'<span style="left:'+(pos(v)*100)+'%">'+label(v)+'</span>').join('')+'</div>'+(mask?'<div class="scaleMissing"><span style="background:'+mask+'"></span>Sem dados no mar</div>':'')+'</div>';
}
function coastLabels(ctx,project){
 ctx.save();ctx.textAlign='right';ctx.font='bold 17px Arial';ctx.lineWidth=3;ctx.strokeStyle='#e9f0df';ctx.fillStyle='#092f47';
 for(const [label,x,y] of [['Pemba',40.52,-12.97],['Nacala',40.68,-14.54],['Quelimane',36.89,-17.88],['Beira',34.84,-19.83],['Vilankulo',35.31,-22],['Inhambane',35.38,-23.87],['Maputo',32.59,-25.97]]){
 const [u,v]=project(x,y);ctx.beginPath();ctx.arc(u,v,3.6,0,7);ctx.stroke();ctx.fill();ctx.strokeText(label,u-7,v-3);ctx.fillText(label,u-7,v-3)
 }ctx.restore()
}
