(() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const chartSpecs = [
    {id:"chart-era5-monthly",url:"outputs/analise-01-era5/era5_monthly_climatology_1991_2020.csv",render:drawMonthly},
    {id:"chart-era5-annual",url:"outputs/analise-01-era5/era5_annual_summary_1991_2020.csv",render:drawAnnual},
    {id:"chart-era5-rose",url:"outputs/analise-01-era5/era5_wave_direction_frequency_16_sectors.csv",render:drawRose},
    {id:"chart-cmems-series",url:"outputs/analise-02-copernicus/copernicus_point_timeseries_3hourly_2026-12-08_17.csv",render:drawCopernicus}
  ];

  function parseCSV(source) {
    const lines = source.trim().split(/\r?\n/);
    const headers = lines.shift().split(",").map(v => v.trim());
    return lines.filter(Boolean).map(line => {
      const cells = line.split(",");
      const row = {};
      headers.forEach((header,i) => row[header] = (cells[i] ?? "").trim());
      return row;
    });
  }
  function node(svg,tag,attrs={},content=null) {
    const el=document.createElementNS(NS,tag);
    Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,String(v)));
    if(content!==null) el.textContent=content;
    svg.appendChild(el); return el;
  }
  function reset(svg,title) {
    while(svg.firstChild) svg.removeChild(svg.firstChild);
    node(svg,"title",{},title);
    node(svg,"rect",{x:0,y:0,width:720,height:380,fill:"#fff"});
  }
  function label(svg,x,y,value,attrs={}) {
    return node(svg,"text",{x,y,fill:"#617682","font-size":12,"font-family":"Arial, sans-serif",...attrs},value);
  }
  function rule(svg,x1,y1,x2,y2,attrs={}) {
    return node(svg,"line",{x1,y1,x2,y2,stroke:"#dce5ea","stroke-width":1,...attrs});
  }
  function num(v) { const n=Number(v); return Number.isFinite(n)?n:null; }
  function activate(svg) {
    const figure=svg.closest(".analysis-figure");
    const fallback=figure?.querySelector("img");
    if(fallback) fallback.hidden=true;
    svg.hidden=false; svg.dataset.loaded="true";
  }
  function drawMonthly(svg,rows) {
    reset(svg,"Climatologia mensal da altura significativa e percentil 90, ERA5 1991–2020");
    const data=rows.map(r=>({month:r.month_name,mean:num(r.Hs_mean_m),p90:num(r.Hs_P90_m)})).filter(d=>d.mean!==null&&d.p90!==null);
    if(data.length!==12) throw new Error("Climatologia mensal incompleta.");
    const L=54,R=696,T=40,B=274,H=B-T,max=Math.ceil(Math.max(...data.map(d=>d.p90))/.5)*.5;
    for(let v=0;v<=max+.001;v+=.5){const y=B-v/max*H;rule(svg,L,y,R,y);label(svg,L-10,y+4,v.toFixed(1),{"text-anchor":"end"});}
    const band=(R-L)/data.length,pts=[];
    data.forEach((d,i)=>{
      const x=L+band*(i+.5),ym=B-d.mean/max*H,yp=B-d.p90/max*H;
      node(svg,"rect",{x:x-10,y:ym,width:20,height:B-ym,rx:2,fill:"#7eb9d2"});
      pts.push(x+","+yp);
      const c=node(svg,"circle",{cx:x,cy:yp,r:4,fill:"#17496b",stroke:"#fff","stroke-width":1.5});
      node(c,"title",{},d.month+": P90 "+d.p90.toFixed(2)+" m; média "+d.mean.toFixed(2)+" m");
      label(svg,x,B+20,d.month,{"text-anchor":"middle","font-size":11});
    });
    node(svg,"polyline",{points:pts.join(" "),fill:"none",stroke:"#17496b","stroke-width":2.6,"stroke-linejoin":"round","stroke-linecap":"round"});
    node(svg,"rect",{x:165,y:312,width:11,height:11,rx:2,fill:"#7eb9d2"});label(svg,183,322,"Média mensal Hs");
    rule(svg,370,318,390,318,{stroke:"#17496b","stroke-width":2.6});label(svg,398,322,"P90 mensal");
    label(svg,360,18,"ERA5 · 1991–2020",{"text-anchor":"middle","font-size":13,"font-weight":700,fill:"#244e69"});
    activate(svg);
  }
  function drawAnnual(svg,rows) {
    reset(svg,"Variabilidade interanual da altura significativa, ERA5 1991–2020");
    const data=rows.map(r=>({year:Number(r.year),mean:num(r.Hs_mean_m),p95:num(r.Hs_P95_m)})).filter(d=>Number.isFinite(d.year)&&d.mean!==null&&d.p95!==null);
    if(data.length<20) throw new Error("Série anual incompleta.");
    const L=58,R=696,T=40,B=274,H=B-T,max=Math.ceil(Math.max(...data.map(d=>d.p95))/.5)*.5;
    for(let v=0;v<=max+.001;v+=.5){const y=B-v/max*H;rule(svg,L,y,R,y);label(svg,L-10,y+4,v.toFixed(1),{"text-anchor":"end"});}
    const x=i=>L+i/(data.length-1)*(R-L),y=v=>B-v/max*H;
    node(svg,"polyline",{points:data.map((d,i)=>x(i)+","+y(d.p95)).join(" "),fill:"none",stroke:"#17496b","stroke-width":2.2,"stroke-linejoin":"round"});
    node(svg,"polyline",{points:data.map((d,i)=>x(i)+","+y(d.mean)).join(" "),fill:"none",stroke:"#1688b4","stroke-width":2.6,"stroke-linejoin":"round"});
    data.forEach((d,i)=>{
      const c=node(svg,"circle",{cx:x(i),cy:y(d.mean),r:2.7,fill:"#1688b4"});
      node(c,"title",{},d.year+": média "+d.mean.toFixed(2)+" m; P95 "+d.p95.toFixed(2)+" m");
      if(i%5===0||i===data.length-1) label(svg,x(i),B+21,String(d.year),{"text-anchor":"middle","font-size":11});
    });
    rule(svg,190,318,210,318,{stroke:"#1688b4","stroke-width":2.6});label(svg,218,322,"Média anual");
    rule(svg,405,318,425,318,{stroke:"#17496b","stroke-width":2.2});label(svg,433,322,"P95 anual");
    label(svg,360,18,"ERA5 · 30 anos",{"text-anchor":"middle","font-size":13,"font-weight":700,fill:"#244e69"});
    activate(svg);
  }
  function drawRose(svg,rows) {
    reset(svg,"Rosa direccional da proveniência das ondas, ERA5 1991–2020");
    const data=rows.map(r=>({sector:r.sector,value:num(r.frequency_percent)})).filter(d=>d.value!==null);
    if(data.length!==16) throw new Error("Distribuição direccional incompleta.");
    const cx=360,cy=164,inner=25,maxR=112,maxValue=Math.ceil(Math.max(...data.map(d=>d.value))/10)*10;
    [10,20,30,40,50].filter(v=>v<maxValue+1).forEach(v=>{
      const rad=inner+(v/maxValue)*(maxR-inner);
      node(svg,"circle",{cx,cy,r:rad,fill:"none",stroke:"#dce5ea","stroke-width":1});
      label(svg,cx+5,cy-rad+12,v+"%",{"font-size":9,fill:"#8798a2"});
    });
    const cardinals=new Set(["N","NE","E","SE","S","SW","W","NW"]);
    data.forEach((d,i)=>{
      const angle=i*22.5,outer=inner+(d.value/maxValue)*(maxR-inner);
      const a1=(angle-8.5)*Math.PI/180,a2=(angle+8.5)*Math.PI/180;
      const p=(r,a)=>[cx+r*Math.sin(a),cy-r*Math.cos(a)];
      const p1=p(inner,a1),p2=p(outer,a1),p3=p(outer,a2),p4=p(inner,a2);
      const path="M "+p1[0]+" "+p1[1]+" L "+p2[0]+" "+p2[1]+" A "+outer+" "+outer+" 0 0 1 "+p3[0]+" "+p3[1]+" L "+p4[0]+" "+p4[1]+" A "+inner+" "+inner+" 0 0 0 "+p1[0]+" "+p1[1]+" Z";
      const petal=node(svg,"path",{d:path,fill:"#1688b4",opacity:d.sector==="SE"?1:.76,stroke:"#fff","stroke-width":1});
      node(petal,"title",{},d.sector+": "+d.value.toFixed(2)+"%");
      if(cardinals.has(d.sector)){const q=p(maxR+20,angle*Math.PI/180);label(svg,q[0],q[1]+4,d.sector,{"text-anchor":"middle","font-size":12,"font-weight":700,fill:"#385b70"});}
    });
    node(svg,"circle",{cx,cy,r:3,fill:"#17496b"});
    label(svg,360,18,"Proveniência das ondas · ERA5 1991–2020",{"text-anchor":"middle","font-size":13,"font-weight":700,fill:"#244e69"});
    const dominant=[...data].sort((a,b)=>b.value-a.value)[0];
    label(svg,360,320,"Sector dominante: "+dominant.sector+" · "+dominant.value.toFixed(1)+"%",{"text-anchor":"middle","font-size":13,"font-weight":700,fill:"#17496b"});
    activate(svg);
  }
  function drawCopernicus(svg,rows) {
    reset(svg,"Séries temporais de altura, período e direcção das ondas, Copernicus Marine");
    const data=rows.map(r=>({time:r.time_utc,hs:num(r.VHM0_m),period:num(r.VTM02_s),direction:num(r.VMDR_deg)})).filter(d=>d.hs!==null&&d.period!==null&&d.direction!==null);
    if(data.length<20) throw new Error("Série temporal Copernicus incompleta.");
    const series=[
      {key:"hs",title:"Altura significativa · VHM0 (m)",color:"#1688b4",minimum:0,step:.5},
      {key:"period",title:"Período espectral · VTM02 (s)",color:"#285d7d",minimum:0,step:.5},
      {key:"direction",title:"Proveniência · VMDR (°)",color:"#718f67",minimum:null,step:10}
    ];
    const L=66,R=694,panelH=78,tops=[38,151,264];
    series.forEach(s=>{
      const vals=data.map(d=>d[s.key]);
      const min=s.minimum===null?Math.floor(Math.min(...vals)/10)*10:0;
      let max=Math.ceil(Math.max(...vals)/s.step)*s.step;if(max<=min)max=min+1;
      const top=tops[series.indexOf(s)],bottom=top+panelH;
      rule(svg,L,top,R,top,{stroke:"#edf1f3"});rule(svg,L,bottom,R,bottom,{stroke:"#cbd8df"});
      label(svg,L,top-6,s.title,{"font-size":12,"font-weight":700,fill:"#244e69"});
      label(svg,L-9,top+10,max.toFixed(s.key==="direction"?0:1),{"text-anchor":"end","font-size":10});
      label(svg,L-9,bottom,min.toFixed(s.key==="direction"?0:1),{"text-anchor":"end","font-size":10});
      const coords=data.map((d,i)=>({x:L+i/(data.length-1)*(R-L),y:bottom-(d[s.key]-min)/(max-min)*panelH,d}));
      node(svg,"polyline",{points:coords.map(q=>q.x+","+q.y).join(" "),fill:"none",stroke:s.color,"stroke-width":2.3,"stroke-linejoin":"round","stroke-linecap":"round"});
      coords.forEach((q,i)=>{if(i%6===0||i===coords.length-1){const c=node(svg,"circle",{cx:q.x,cy:q.y,r:3,fill:s.color,stroke:"#fff","stroke-width":1});node(c,"title",{},q.d.time+" UTC · "+s.title+": "+q.d[s.key].toFixed(2));}});
    });
    label(svg,L,374,data[0].time.slice(0,10),{"font-size":11});
    label(svg,R,374,data[data.length-1].time.slice(0,10),{"font-size":11,"text-anchor":"end"});
    activate(svg);
  }
  async function loadCharts() {
    const status=document.querySelector("[data-feed-status]");
    const button=document.querySelector("[data-reload-charts]");
    if(button){button.disabled=true;button.textContent="A carregar…";}
    if(status) status.textContent="A consultar os ficheiros CSV publicados…";
    const result=await Promise.all(chartSpecs.map(async spec=>{
      const svg=document.getElementById(spec.id);
      if(!svg)return true;
      try{
        const response=await fetch(spec.url+"?_="+Date.now(),{cache:"no-store"});
        if(!response.ok)throw new Error("HTTP "+response.status);
        spec.render(svg,parseCSV(await response.text()));
        return true;
      }catch(error){svg.dataset.error=error.message;return false;}
    }));
    const loaded=result.filter(Boolean).length,failed=result.length-loaded;
    if(status){
      const time=new Date().toLocaleTimeString("pt-MZ",{hour:"2-digit",minute:"2-digit"});
      status.textContent=failed
        ? loaded+"/"+result.length+" gráficos carregados; "+failed+" ficheiro(s) indisponível(is) · consulta às "+time
        : loaded+" conjuntos CSV consultados e gráficos redesenhados · "+time;
      status.dataset.state=failed?"partial":"ready";
    }
    if(button){button.disabled=false;button.textContent="Actualizar gráficos";}
  }
  document.addEventListener("DOMContentLoaded",()=>{
    const button=document.querySelector("[data-reload-charts]");
    if(button)button.addEventListener("click",loadCharts);
    loadCharts();
  });
})();