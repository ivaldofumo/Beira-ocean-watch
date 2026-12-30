function modules(){
 const g=id=>document.getElementById(id),view=g('eventView');
 const dispatch=(id)=>g(id).dispatchEvent(new Event('change'));
 const all=[...document.querySelectorAll('.tabs button')];
 let routed=false;
 function sync(tab,kind){
  const events=tab==='channelTab';
  g('reports').hidden=tab!=='reportsTab';g('methods').hidden=tab!=='methodsTab';
  if(tab==='reportsTab'||tab==='methodsTab'){
   for(const id of ['ocean','history','regional','idaiPanel'])g(id).hidden=true;
   document.body.classList.remove('region');window.casePauseOcean?.();
   if(g('casePlay').textContent==='Ⅱ')g('casePlay').click();
   if(g('rPlay').textContent==='Ⅱ')g('rPlay').click();
   if(tab==='reportsTab')window.reportDesk.show()
  }
  for(const b of all)b.setAttribute('aria-pressed',b.id===tab);
  g('eventsHub').hidden=!events;g('climatePanel').hidden=!events||kind!=='climate';
  g('oceanHeading').hidden=tab!=='oceanTab';
  g('catalogControls').hidden=!events||kind!=='catalog';
  g('analysisSea').hidden=!events||kind!=='waves';
  g('activePanel').hidden=!events||kind!=='active';
  if(events&&kind!=='catalog')g('regional').hidden=true;
  if(events&&kind==='waves')dispatch('compareSea');
 }
 function open(kind){
  routed=true;view.value=kind;
  const target=kind==='idai'?'idaiTab':kind==='beira'?'stormTab':'channelTab';
  if(target==='channelTab'&&g('rPlay').textContent==='Ⅱ')g('rPlay').click();
  g(target).click();routed=false;sync('channelTab',kind)
 }
 for(const b of all)b.addEventListener('click',()=>{
  if(routed)return;
  if(b.id==='channelTab')view.value='catalog';
  sync(b.id,view.value)
 });
 view.onchange=()=>open(view.value);
 window.showClimate=(site,month=12)=>{
  open('climate');g('refSite').value=site.name;g('refMonth').value=month;dispatch('refSite');
  g('eventsHub').scrollIntoView({block:'start'})
 };
 g('fromCases').onclick=()=>window.showClimate(referenceSites.find(s=>s.name==='Beira'));
 const recent=()=>g('activeText').textContent=g('liveTC').textContent;
 recent();new MutationObserver(recent).observe(g('liveTC'),{childList:true});
 g('showPositions').onclick=()=>{g('fieldTab').click();g('fieldLayer').selectedIndex=6;dispatch('fieldLayer')};
 const cards=g('waveCases');
 for(const [id,sid] of Object.entries({idai:'2019063S18038',desmond:'2019018S24033',favio:'2007043S11071'})){
  const peak=comparison[id].series.reduce((p,v)=>v[1]>p[1]?v:p);
  const btn=document.createElement('button');btn.textContent=canalCatalog.find(a=>a.sid===sid).name+' · '+num(peak[1])+' m ↗';
  btn.onclick=()=>{open('catalog');window.openStorm(sid);g('rHome').click()};
  cards.append(btn)
 }
 const hint=document.createElement('p');hint.textContent='Máximos de altura significativa no modelo WAVEWATCH III junto à Beira, nas janelas dos três eventos. Escolha um caso para abrir o mapa. Estes valores não definem um limiar climatológico de extremos.';
 cards.before(hint);
 window.addEventListener('resize',()=>{if(!g('analysisSea').hidden)dispatch('compareSea')});
}
