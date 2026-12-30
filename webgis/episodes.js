'use strict';
// Each sample is compared with the reference for its own UTC month.
function waveEpisodes(times,hs,site,start,end){
 let episode=null,valid=0,high=0;
 const events=[];
 for(let j=start;j<end;j++){
  const h=hs[j],utc=Date.parse(times[j]+'Z'),ref=site.months[new Date(utc).getUTCMonth()];
  if(!Number.isFinite(h)||h<0||!ref){episode=null;continue}
  valid++;
  if(h<ref.p95){episode=null;continue}
  high++;
  if(!episode||utc!==Date.parse(times[episode.last]+'Z')+3600000){
   episode={first:j,last:j,peak:j,n99:0,first99:null};
   events.push(episode)
  }
  episode.last=j;
  if(h>hs[episode.peak])episode.peak=j;
  if(h>=ref.p99){episode.n99++;episode.first99??=j}
 }
 return {events,valid,high}
}
function initEpisodes(pts,local,file,jump){
 const g=id=>document.getElementById(id),range=g('episodeRange');
 const refs=referenceSites.map(site=>({site,index:pts.findIndex(p=>p[0]===site.point[0]&&p[1]===site.point[1])}));
 const stamp=s=>local(s).slice(5).replace(/^(\d\d)-(\d\d)/,'$2/$1');
 let cache,signature,connected;
 function refresh(record,online,force=false){
  const {times,cells}=record,now=Date.now(),hours=+range.value;
  const key=[Math.floor(now/3600000),hours,online].join('/');
  if(!force&&cache===record&&key===signature)return;
  cache=record;signature=key;connected=online;
  const start=times.findIndex(s=>Date.parse(s+'Z')+3600000>now),end=Math.min(times.length,start+hours);
  const list=g('episodeList'),summary=g('episodeSummary'),download=g('episodeCsv');
  list.replaceChildren();download.disabled=true;download.onclick=null;
  if(start<0||Date.parse(times[start]+'Z')>now+3600000){
   summary.textContent='Ondas fora do habitual · previsão indisponível';
   g('episodePeriod').textContent='Sem janela actual. Actualize os dados para consultar os nove pontos.';return
  }
  const rows=refs.map(({site,index})=>{
   const hs=cells[index].vars[0];
   return {site,index,hs,...waveEpisodes(times,hs,site,start,end)}
  });
  const n=rows.filter(r=>r.high).length,n99=rows.filter(r=>r.events.some(e=>e.n99)).length;
  const full=rows.filter(r=>r.valid===hours).length;
  summary.textContent='Ondas fora do habitual · '+(online?'':'cópia · ')+(n?n+(n===1?' ponto':' pontos')+' ≥ P95':full===9?'sem ocorrências':'cobertura parcial')+' · '+(end-start)+' h';
  g('episodePeriod').textContent=(online?'Previsão':'Cópia de '+local(record.at.slice(0,16)))+' · '+local(times[start])+' a '+local(times[end-1])+' (UTC+2). Pontos com série completa para '+hours+' h · '+full+'/9. Pontos com Hs ≥ P99 · '+n99+'.';
  const csv=['local,recolha_utc,origem,lon_prev,lat_prev,lon_era5,lat_era5,hora_utc,hs_m,p95_m,p99_m,classe,episodio_local'];
  rows.sort((a,b)=>Number(b.events.some(e=>e.n99))-Number(a.events.some(e=>e.n99))||Number(!!b.high)-Number(!!a.high));
  for(const {site,index,hs,valid,events,high} of rows){
   const row=document.createElement('div'),title=document.createElement('strong');
   title.textContent=site.name;
   const label=document.createElement('span');
   label.textContent=(!valid?'Sem dados':high?high+' h ≥ P95':'Abaixo do P95')+' · '+valid+'/'+hours+' h válidas';
   row.append(title,label);
   if(!high&&valid){
    let peak=-1;
    for(let j=start;j<end;j++)if(Number.isFinite(hs[j])&&(peak<0||hs[j]>hs[peak]))peak=j;
    const btn=document.createElement('button');
    btn.textContent='Máx. '+num(hs[peak])+' m · '+stamp(times[peak])+' ↗';
    btn.setAttribute('aria-label',site.name+' · Ver máximo no mapa · '+btn.textContent);
    btn.onclick=()=>{if(Date.parse(times[peak]+'Z')+3600000<=Date.now())refresh(record,online,true);else jump(index,peak)};
    row.append(btn)
   }
   for(const ev of events){
    const btn=document.createElement('button'),length=ev.last-ev.first+1;
    btn.className=ev.n99?'rare':'elevated';
    const when=stamp(times[ev.first])+(length>1?' – '+stamp(times[ev.last]):'');
    btn.textContent=when+' · '+length+' h'+(ev.n99?' · '+ev.n99+' h ≥ P99':'');
    const detail=document.createElement('small');
    detail.textContent='Pico de '+num(hs[ev.peak])+' m em '+stamp(times[ev.peak])+' · Ver no mapa ↗';
    btn.append(detail);
    btn.onclick=()=>{
     if(Date.parse(times[ev.peak]+'Z')+3600000<=Date.now()){refresh(record,online,true);return}
     jump(index,ev.peak)
    };
    row.append(btn)
   }
   list.append(row);
   for(let j=start;j<end;j++){
    const ref=site.months[new Date(times[j]+'Z').getUTCMonth()],v=hs[j],id=events.findIndex(e=>j>=e.first&&j<=e.last);
    csv.push([site.name,record.at,online?'consulta':'copia',...cells[index].coords.slice(0,2),...site.grid,times[j]+'Z',v,ref.p95,ref.p99,!Number.isFinite(v)?'sem_dados':v>=ref.p99?'ge_P99':v>=ref.p95?'ge_P95':'lt_P95',id<0?'':id+1].join(','))
   }
  }
  download.disabled=false;
  download.onclick=()=>{if(key!==[Math.floor(Date.now()/3600000),hours,online].join('/')){refresh(record,online);if(!download.disabled)download.click();return}file('ondas-costa-'+hours+'h.csv',csv.join('\n'))}
 }
 range.onchange=()=>refresh(cache,connected);
 g('episodes').ontoggle=()=>{if(cache&&g('episodes').open)refresh(cache,connected)};
 setInterval(()=>{if(cache&&!g('outlook').hidden)refresh(cache,connected)},60000);
 return refresh
}
