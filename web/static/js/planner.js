'use strict';
const $=id=>document.getElementById(id);
const fmt=x=>Number.isFinite(x)?x.toLocaleString('en-US',{maximumFractionDigits:2}):'—';
const val=id=>$(id).validity.valid?$(id).valueAsNumber:NaN;
const duration=t=>!Number.isFinite(t)?'—':Math.floor(t/3600)+'h '+Math.floor(t/60)%60+'m '+Math.floor(t)%60+'s';
const add=(el,tag,text='',cls='')=>{
  const child=document.createElement(tag);child.className=cls;child.textContent=text;el.append(child);return child;
};
const clear=id=>{const el=$(id);el.replaceChildren();return el;};
function tile(el,title,value,caption){
  const card=add(el,'article');add(card,'small',title);add(card,'strong',value);add(card,'small',caption);
}
function metric(el,label,value){
  const row=add(el,'div','','metric');add(row,'span',label);add(row,'b',value);
}
function bar(el,ratio,alt=false){
  const track=add(el,'div','',alt?'bar alt':'bar');
  add(track,'i').style.width=Math.min(100,Math.max(0,ratio*100||0))+'%';
}
initLabs();
const pages={rewards:'Rewards',rates:'Production',...labs,offline:'Overnight',arch:'Archaeology',event:'Event budget'};
let stats={},active='rewards';
function selectPage(){
  active=Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):'rewards';
  for(const btn of $('tabs').querySelectorAll('button[data-id]')){
    btn.setAttribute('aria-pressed',btn.dataset.id===active);
    $(btn.dataset.id).hidden=btn.dataset.id!==active;
  }
  $('progress-tools').hidden=!importPages.has(active);
  $('jump').value=active;
  for(const [title,ids] of Object.entries(groups)){
    const selected=ids.includes(active);
    const category=$('category-'+ids[0]);
    category.setAttribute('aria-pressed',selected);
    if(selected)category.dataset.last=active;
    $('group-'+ids[0]).hidden=!selected;
  }
  $('scenario').hidden=Object.hasOwn(worldPages,active)||Object.hasOwn(obeliskPages,active)||Object.hasOwn(arcanaPages,active)||Object.hasOwn(catalogPages,active)||Object.hasOwn(progressPages,active)||['chests','arch','event','transmute','collection','stickers','gifts','golden','economy','frogs','report','impact','pets','petquests','cardbook','rolls','gild','tributes','coalshop','digskills','digshop','blocks','digroute'].includes(active);
  $('speed').parentElement.hidden=['offline','mining','veins','sky','docks','fleet','targets','vip','digbank'].includes(active);
  render();
}
const groups={
  'Farming':['rewards','lootall','away','rates','recharge','smithing','transmute','mining','descent','veins','economy','frogs','supplies','items','offline'],
  'Upgrades':['regular','gemshop','workshop','contracts','skills','coalshop','prestige','artifacts','impact'],
  'Collection':['collection','chests','meters','skins','stickers','gifts','golden','cardbook','rolls','gild','statues','relicplan','relicbook','idolbook','infernal'],
  'Activities':['combat','rockhits',...Object.keys(worldPages),...Object.keys(obeliskPages),'docks','fleet','fishaway','angler','tributes','tackle','power','refuels','generator','grades','sky','pets','petquests'],
  'Arcanist':Object.keys(arcanaPages),
  'Archaeology':['arch',...Object.keys(digPages)],
  'Planning':['checkin','report','vip','challenges','telescope','starlevels','fishboard','handins','targets','event']
};
const assigned=new Set(Object.values(groups).flat());
const other=Object.keys(pages).filter(id=>!assigned.has(id));
if(other.length)groups.Other=other;
for(const [title,ids] of Object.entries(groups)){
  const category=add($('categories'),'button',title);
  category.id='category-'+ids[0];
  category.onclick=()=>location.hash=category.dataset.last??ids[0];
  const group=add($('tabs'),'div','','calculator-group');
  group.id='group-'+ids[0];
  group.setAttribute('role','group');
  group.setAttribute('aria-labelledby',category.id);
  category.setAttribute('aria-controls',group.id);
  const options=add($('jump'),'optgroup');options.label=title;
  for(const id of ids){
    const btn=add(group,'button',pages[id]);btn.dataset.id=id;btn.onclick=()=>location.hash=id;
    options.append(new Option(pages[id],id));
  }
}
$('jump').onchange=()=>location.hash=$('jump').value;
const offLabels={ore:'Ore',bars:'Transmuter bars',stars:'Stars',veins:'Veins'};
for(const [k,name] of Object.entries(offLabels)){
  const input=add(add($('off-inputs'),'label',name),'input');
  Object.assign(input,{id:'rate-'+k,type:'number',min:0,max:1e30,value:100,step:'any'});
}
function readNumber(input,limit){
  return Math.max(0,Math.min(limit,Math.trunc(input.valueAsNumber||0)));
}
function initWaveRewards(){
  const trainingTable=$('nodes').closest('.scroll');
  const panel=add(trainingTable.parentElement,'details','','panel');
  trainingTable.before(panel);
  const title=add(panel,'summary','Event wave rewards');
  const controls=add(panel,'div','','inputs');
  const track=add(add(controls,'label','Reward track '),'select');
  track.id='reward-track';
  track.add(new Option('Normal','0'));track.add(new Option('Corrupted','1'));
  const target=add(add(controls,'label','Target wave '),'input');
  Object.assign(target,{id:'reward-target',type:'number',min:0,max:100000,value:0,step:1});
  const message=add(panel,'p');
  const details=add(panel,'details');
  add(details,'summary','Reward slots already claimed');
  add(details,'p','Enter the number of rewards taken at each wave, from left to right. Manual scenarios start with no claims. Select a track independently of the training mode.');
  const fields=EventRewards.tracks.map((rows,i)=>{
    const group=add(details,'div','','inputs');
    const inputs=rows.map(([wave])=>{
      const input=add(add(group,'label','Wave '+wave),'input');
      Object.assign(input,{type:'number',min:0,max:6,value:0,step:1});
      return input;
    });
    const mark=add(group,'button','Mark available slots claimed');
    mark.type='button';
    mark.onclick=()=>{
      const world=stats.worlds_unlocked,highest=val('wave');
      if(!Number.isInteger(world)||world<1||!Number.isInteger(highest))return;
      inputs.forEach((input,j)=>{
        if(rows[j][0]<=highest)input.value=Math.max(input.valueAsNumber||0,Math.min(world+2,6));
      });
      render();
    };
    return {group,inputs};
  });
  const result=add(panel,'div','','pair lab-results');result.id='wave-results';
  const display=add(panel,'details');
  add(display,'summary','All milestones and world requirements');
  const list=add(display,'div','','pair lab-results');
  function draw(){
    const t=Number(track.value),world=stats.worlds_unlocked,highest=val('wave');
    fields.forEach(({group},i)=>group.hidden=i!==t);
    result.replaceChildren();list.replaceChildren();
    const claims=fields[t].inputs.map(el=>el.validity.valid?el.valueAsNumber:NaN);
    const goal=val('reward-target');
    const data=EventRewards.project(t,world,highest,goal===0?highest:goal,claims);
    title.textContent='Event wave rewards';
    if(!data){
      message.textContent='Load a game export and check the highest wave, target and claimed slots. Target must be 0 (current) or at least the highest wave.';
      return;
    }
    const {rows,totals,next}=data;
    title.textContent='Event wave rewards · World '+world;
    message.textContent='Highest wave '+highest+' from the training budget above. Target 0 uses this wave. '+
      (next?'Next milestone at wave '+next+' ('+(next-highest)+' to go).':'Final milestone reached.')+
      (t&&!$('corrupted').checked?' Preview only. Corrupted mode is off.':'');
    const descriptions={ready:'Reached · unclaimed',future:'Additional through wave '+(goal||highest),locked:'Higher worlds through wave '+(goal||highest)};
    for(const key of ['ready','future','locked']){
      const box=add(result,'article','','panel');
      add(box,'h2',descriptions[key]);
      if(!totals[key].size)add(box,'p','None');
      for(const [name,count] of totals[key])metric(box,name,fmt(count));
    }
    for(const {wave,slots} of rows){
      const box=add(list,'article','','panel');
      add(box,'h2','Wave '+wave);
      const state={claimed:'Taken',later:'Later',locked:'World locked',ready:'Reached',future:'Target'};
      for(const slot of slots)metric(box,'W'+slot.world+' · '+slot.name,fmt(slot.amount)+' · '+state[slot.state]);
    }
  }
  return {draw,read:()=>fields.map(f=>f.inputs.map(e=>e.value)),
    fill:counts=>fields.forEach((f,i)=>f.inputs.forEach((e,j)=>e.value=counts[i][j]??''))};
}
const waveRewards=initWaveRewards();
const trainingNote=$('nodes').closest('.scroll').nextElementSibling;
const bonusNames={
  hpMax:'Max HP',hpMaxMult:'Max HP bonus',hpRegen:'HP regen',critMult:'Critical damage',
  enemyCritMult:'Enemy critical damage',critChance:'Critical chance',goldenMultPercent:'Golden bonus',
  attackMult:'Attack bonus',tapDamageMult:'Tap damage bonus',goldFactor:'Combined gold',
  goldMultRansom:"King's Ransom",goldMult:'Gold bonus',goldMultSeparate:'Golden Touch'
};
function bonusText(key,value){
  const name=bonusNames[key]||key[0].toUpperCase()+key.slice(1).replace(/[A-Z]/g,c=>' '+c.toLowerCase());
  const unit=key.endsWith('Delay')?' s':key==='hpRegen'?'/s':
    ['goldFactor','critMult','enemyCritMult'].includes(key)?'×':
    ['hpMax','attack','enemyAttack','armor','enemyArmor','tapDamage','maxResources'].includes(key)?'':'%';
  return [name,(value>0&&key!=='goldFactor'?'+':'')+fmt(value)+unit];
}
const bonusPanel=add($('event'),'details','','panel');
$('nodes').closest('.scroll').before(bonusPanel);
add(bonusPanel,'summary','Training bonuses · current and planned');
add(bonusPanel,'p','Training contributions only, before combat caps and other upgrades. Combined gold multiplies the three training gold bonuses.');
const bonusResult=add(bonusPanel,'div','','pair lab-results');
bonusResult.id='training-bonuses';
function initEventSnow(panel){
  const area=add(panel,'details');
  area.id='event-snow';
  const heading=add(area,'summary','Snowfall');
  const budget=add(add(add(area,'div','','inputs'),'label','Snowflakes '),'input');
  Object.assign(budget,{type:'number',min:0,max:1e15,value:0});
  const message=add(area,'p');
  const table=add(add(area,'div','','scroll'),'table');
  const header=add(add(table,'thead'),'tr');
  for(const name of ['Plan','Per level','Owned','Next','Buy','Cost'])add(header,'th',name);
  const body=add(table,'tbody');
  const controls=EventSnow.catalog(true).map(({title,key,description,stat,amount})=>{
    const row=add(body,'tr'),label=add(add(row,'td'),'label');
    const box=add(label,'input');box.type='checkbox';label.append(title);
    add(row,'td',description||bonusText(stat,amount).join(' '));
    const cell=add(row,'td'),input=add(cell,'input');
    Object.assign(input,{type:'number',min:0,value:0});
    input.setAttribute('aria-label',title+' level');
    return {key,row,input,box,cap:add(cell,'small'),cells:[add(row,'td'),add(row,'td'),add(row,'td')]};
  });
  function draw(corrupt){
    const levels={},selected=new Set();
    const types=EventSnow.catalog(corrupt);
    for(const [i,c] of controls.entries()){
      const {max}=types[i];
      c.row.hidden=!max;
      c.input.max=max;
      c.cap.textContent=' / '+max;
      levels[c.key]=c.input.valueAsNumber;
      c.box.disabled=levels[c.key]>=max;
      if(c.box.checked&&!c.box.disabled)selected.add(c.key);
      for(const cell of c.cells)cell.textContent='—';
    }
    const result=EventSnow.project(corrupt,budget.validity.valid?budget.valueAsNumber:NaN,levels,selected,stats.obelisk_level,Farm.train);
    heading.textContent='Snowfall · '+(result?result.count+' levels · '+fmt(result.left)+' flakes left':'Check levels and balance');
    message.textContent=result?'Max selected · '+fmt(result.toMax)+' flakes needed · '+fmt(result.shortfall)+' short. Select available abilities and upgrades only.':'Check snowflake balance and level caps.';
    for(const r of result?.picks||[]){
      const [next,buy,cost]=controls.find(c=>c.key===r.key).cells;
      next.textContent=r.next===null?'Max':fmt(r.next);
      buy.textContent=r.buy?'+'+r.buy:'—';
      cost.textContent=r.buy?fmt(r.spent):'—';
    }
    return result;
  }
  function read(){
    return {amount:budget.value,rows:controls.map(c=>[c.input.value,c.box.checked])};
  }
  function fill({amount,rows}){
    budget.value=amount;
    controls.forEach((c,i)=>{c.input.value=rows[i][0];c.box.checked=rows[i][1];});
  }
  function importData(event){
    fill({amount:event['snowfall.amount']??0,rows:controls.map(c=>[event['snowfall.levels.'+c.key]??0,false])});
  }
  return {draw,read,fill,importData};
}
function initEventExtras(panel){
  const area=add(panel,'details');
  area.id='event-extras';
  const heading=add(area,'summary','Boons and event pets');
  add(area,'p','Enter picks and pet levels already owned. Corrupted mode adds 20% auto mine chance and enables Overflow. Pet averages assume independent rolls at the current level odds.');
  const table=add(add(area,'div','','scroll'),'table');
  const header=add(add(table,'thead'),'tr');
  for(const name of ['Boon or pet','Owned','Per pick or level'])add(header,'th',name);
  const body=add(table,'tbody');
  const fields=EventExtras.entries.map(([key,name,max,effects])=>{
    const row=add(body,'tr');
    add(row,'td',name);
    const cell=add(row,'td'),input=add(cell,'input');
    Object.assign(input,{type:'number',min:0,max,value:0});
    input.setAttribute('aria-label',name+' owned');
    if(key!=='boonsOverflow')add(cell,'small',' / '+max);
    add(row,'td',Object.entries(effects).map(([k,v])=>bonusText(k,v).join(' ')).join(' · '));
    return {key,row,input};
  });
  const result=add(area,'div');
  function draw(corrupt){
    const values={};
    for(const {row,input,key} of fields){
      row.hidden=!corrupt&&key==='boonsOverflow';
      values[key]=input.valueAsNumber;
    }
    const data=EventExtras.project(values,stats.obelisk_level,corrupt);
    result.replaceChildren();
    heading.textContent='Boons and event pets · '+(data?data.picks+' picks · '+data.remaining+' remaining':'Check levels');
    if(data)for(const pet of data.pets){
      const detail=pet.level===0?'Locked':pet.level===20?'Max level':
        'Next level · 1 in '+fmt(pet.odds)+' · Average to level 20 · '+fmt(pet.expected)+' '+pet.trigger;
      add(result,'p',pet.name+' · '+detail);
    }
    return data;
  }
  function fill(values){
    for(const {key,input} of fields)input.value=values[key]??0;
  }
  function read(){
    return Object.fromEntries(fields.map(({key,input})=>[key,input.value]));
  }
  return {draw,fill,read};
}
function initEventBars(){
  const panel=add($('event'),'details','','panel');
  bonusPanel.after(panel);
  panel.id='event-bars';
  add(panel,'summary','Refinery bars · Boons · event pets · Snowfall');
  add(panel,'p','Enter available bars and owned levels. Each material funds the cheapest selected levels first. Gem bars are an event material. Auto Refine unlocks and random Boons add no fixed stats.');
  const groups=EventBars.names.map(name=>{
    const group=add(panel,'details');
    const title=add(group,'summary',name);
    const input=add(add(add(group,'div','','inputs'),'label',name+' bars '),'input');
    Object.assign(input,{type:'number',min:0,max:1e15,value:0});
    const message=add(group,'p');
    const table=add(add(group,'div','','scroll'),'table');
    const header=add(add(table,'thead'),'tr');
    for(const text of ['Plan','Effect per level','Owned','Next','Buy','Cost'])add(header,'th',text);
    return {group,title,input,message,body:add(table,'tbody')};
  });
  const controls=new Map();
  for(const {bar,key,title} of EventBars.catalog(true)){
    const row=add(groups[bar].body,'tr');
    const label=add(add(row,'td'),'label');
    const box=add(label,'input');box.type='checkbox';label.append(title);
    const effect=add(row,'td'),cell=add(row,'td'),input=add(cell,'input');
    Object.assign(input,{type:'number',min:0,value:0});
    input.setAttribute('aria-label',EventBars.names[bar]+' · '+title+' level');
    controls.set(key,{row,box,input,effect,cap:add(cell,'small'),cells:[add(row,'td'),add(row,'td'),add(row,'td')]});
  }
  const message=add(panel,'p');
  const extras=initEventExtras(panel),snow=initEventSnow(panel);
  const output=add(panel,'div','','pair lab-results');
  output.before(message);
  output.id='combined-bonuses';
  function draw(corrupt,levels,buys){
    const types=EventBars.catalog(corrupt),owned={},selected=new Set();
    for(const c of controls.values()){
      c.row.hidden=true;
      for(const cell of c.cells)cell.textContent='—';
    }
    for(const {key,max,stat,amount} of types){
      const c=controls.get(key);
      c.row.hidden=false;
      c.input.max=max;
      c.cap.textContent=' / '+max;
      c.effect.textContent=stat?bonusText(stat,amount).join(' '):key==='boon_offering'?'One Boon':'Unlock auto refining';
      owned[key]=c.input.valueAsNumber;
      c.box.disabled=owned[key]>=max;
      if(c.box.checked&&!c.box.disabled)selected.add(key);
    }
    const result=EventBars.project(corrupt,groups.map(g=>g.input.validity.valid?g.input.valueAsNumber:NaN),owned,selected,stats.obelisk_level,Farm.train);
    groups.forEach(({group,title,message},i)=>{
      group.hidden=i===5&&!corrupt;
      const data=result?.groups[i];
      title.textContent=EventBars.names[i]+(data?' · '+data.count+' levels · '+fmt(data.left)+' bars left':'');
      message.textContent=data?'Max selected · '+fmt(data.toMax)+' bars needed · '+fmt(data.shortfall)+' short':'Check bar counts and owned levels in all groups.';
      for(const row of data?.picks||[]){
        const [next,buy,cost]=controls.get(row.key).cells;
        next.textContent=row.next===null?'Max':fmt(row.next);
        buy.textContent=row.buy?'+'+row.buy:'—';
        cost.textContent=row.buy?fmt(row.spent):'—';
      }
    });
    const extra=extras.draw(corrupt);
    const snowfall=snow.draw(corrupt);
    const combined=result&&extra&&snowfall&&EventTraining.bonuses(levels,buys,corrupt,result,extra,snowfall);
    message.textContent=combined?'Training, refinery, Boons, pets and Snowfall · before caps.':'Check all balances and levels to see combined bonuses.';
    drawBonuses(combined,output);
  }
  function read(){
    return {snow:snow.read(),extras:extras.read(),bars:groups.map(g=>g.input.value),rows:Array.from(controls,([key,c])=>[key,c.input.value,c.box.checked])};
  }
  function fill({bars,rows,extras:values,snow:flakes}){
    if(flakes)snow.fill(flakes);
    extras.fill(values);
    groups.forEach((g,i)=>g.input.value=bars[i]);
    for(const [key,value,checked] of rows){
      const c=controls.get(key);
      c.input.value=value;c.box.checked=checked;
    }
  }
  function importData(event){
    const available=EventBars.catalog(!!event.isCorrupted);
    const bars=groups.map((_,i)=>event['refinery.bars['+i+']']??0);
    if(groups.some((_,i)=>(i<5||event.isCorrupted)&&!Number.isSafeInteger(event['refinery.bars['+i+']']))||
       bars.some(n=>n<0)||available.some(({key,max})=>{
         const n=event['upgrades.'+key];
         return !Number.isInteger(n)||n<0||n>max;
       }))return false;
    snow.importData(event);
    fill({extras:event,bars,rows:Array.from(controls.keys(),key=>[key,event['upgrades.'+key]??0,false])});
    return true;
  }
  return {draw,read,fill,importData};
}
const eventBars=initEventBars();
function drawBonuses(data,output=bonusResult){
  output.replaceChildren();
  if(!data)return;
  for(const [name,values] of [['Current',data.before],['After planned levels',data.after]]){
    const box=add(output,'article','','panel');
    add(box,'h2',name);
    for(const key of Object.keys(data.after)){
      if(data.after[key])metric(box,...bonusText(key,values[key]));
    }
  }
}
const eventRows=training.map(([key,title,base,growth,max,wave],i)=>{
  const row=add($('nodes'),'tr'),label=add(add(row,'td'),'label');
  const box=add(label,'input');box.type='checkbox';label.append(title);add(row,'td',wave);
  const perLevel=Object.entries(EventTraining.effects[i]).map(([k,v])=>bonusText(k,v).join(' '));
  add(label.parentElement,'small',perLevel.join(' · ')+' per level');
  const input=add(add(row,'td'),'input');
  Object.assign(input,{type:'number',min:0,max:10000,value:0});
  input.setAttribute('aria-label',title+' current level');
  add(input.parentElement,'small');
  return {key,base,growth,max,wave,box,input,next:add(row,'td'),buyCell:add(row,'td'),costCell:add(row,'td')};
});
function eventPlan(){
  waveRewards.draw();
  trainingNote.textContent=($('corrupted').checked?'Corrupted · Vitality cap 99.':'Normal · Vitality cap 30. Waves 26 and 30 require Corrupted mode.')+
    ' Enter purchased levels to recalculate connections. '+(stats.obelisk_level==null?'No export. Assuming half-up rounding.':stats.obelisk_level<=25?'Half coins round to even.':'Half coins round up.');
  const levels=eventRows.map(row=>readNumber(row.input,10000));
  const selected=eventRows.map(row=>row.box.checked);
  const price=(row,l)=>EventTraining.price(row,l,stats.obelisk_level);
  const nodes=eventRows.map((row,i)=>{
    const {max,unmet}=EventTraining.gate(i,levels,val('wave'),$('corrupted').checked,selected);
    const level=levels[i],capped=level>=max;
    row.box.disabled=capped||unmet.length>0;
    if(row.box.disabled)row.box.checked=false;
    const hint=row.input.parentElement.querySelector('small');
    hint.textContent=' / '+max+(capped?'':unmet.length?' · Needs '+unmet.join(' · '):'');
    row.next.textContent=capped?'Max':fmt(price(row,level));
    return {...row,max,level,enabled:row.box.checked};
  });
  const coins=readNumber($('coins'),1e15),result=Farm.train(nodes,coins,price);
  const current=nodes.map(n=>n.input.valueAsNumber),planned=result.picks.map(n=>n.buy);
  const bonuses=EventTraining.bonuses(current,planned,$('corrupted').checked);
  eventBars.draw($('corrupted').checked,current,planned);
  drawBonuses(bonuses);
  if(!bonuses){
    for(const n of nodes)n.buyCell.textContent=n.costCell.textContent='—';
    $('plan').textContent='Check levels, caps, exclusive paths and Corrupted mode before planning.';
    return;
  }
  for(const n of result.picks){
    n.buyCell.textContent=n.buy?'+'+n.buy:'—';n.costCell.textContent=n.buy?fmt(n.spent):'—';
  }
  $('plan').textContent=result.count+' levels · '+fmt(coins-result.left)+' coins used · '+fmt(result.left)+' remaining';
}
const manualNote=$('event-note').textContent;
let manualTraining=null,trainingRequest=null;
const undoTraining=manualRestoreButton($('from-save'),'restore-training',restoreTraining);
function restoreTraining(){
  undoTraining.hidden=true;
  trainingRequest?.abort();
  trainingRequest=null;
  $('event-note').textContent=manualNote;
  if(!manualTraining)return;
  $('corrupted').checked=manualTraining.corrupted;
  $('coins').value=manualTraining.coins;
  $('wave').value=manualTraining.wave;
  eventRows.forEach((row,i)=>{
    row.input.value=manualTraining.rows[i][0];
    row.box.checked=manualTraining.rows[i][1];
  });
  eventBars.fill(manualTraining.bars);
  waveRewards.fill(manualTraining.claims);
  manualTraining=null;
  eventPlan();
}
$('from-save').onclick=async()=>{
  if($('from-save').hidden)return;
  trainingRequest?.abort();
  const request=trainingRequest=new AbortController();
  let applying=false;
  try{
    const reply=await fetch('/api/save?source=phone',{signal:request.signal,cache:'no-store'});
    if(!reply.ok)throw Error();
    const data=await reply.json();
    if($('from-save').hidden||request.signal.aborted)return;
    const event=Object.fromEntries(data.rows.filter(r=>r[0]==='event_new.data').map(([,k,v])=>[k,Number(v)]));
    if(!Number.isFinite(event.gold)||!Number.isFinite(event.highestWave)||
       !eventRows.every(r=>Number.isInteger(event['training.'+r.key])))throw Error();
    manualTraining??={bars:eventBars.read(),claims:waveRewards.read(),corrupted:$('corrupted').checked,coins:$('coins').value,wave:$('wave').value,
      rows:eventRows.map(row=>[row.input.value,row.box.checked])};
    applying=true;
    for(const n of eventRows){n.input.value=event['training.'+n.key];n.box.checked=false;}
    const importedBars=eventBars.importData(event);
    if(!importedBars)eventBars.fill(manualTraining.bars);
    waveRewards.fill(EventRewards.counters(event));
    $('corrupted').checked=!!event.isCorrupted;
    $('coins').value=event.gold;$('wave').value=event.highestWave;
    $('event-note').textContent='Mounted save · '+new Date(data.modified*1000).toLocaleString()+
      (event.isCorrupted?' · Corrupted event.':'')+
      (importedBars?' · Refinery, Boons, pets and Snowfall imported. Missing Boon, pet and snow values count as zero.':' · Refinery data incomplete. Using manual refinery, Boon, pet and Snowfall values.');
    eventPlan();
    undoTraining.hidden=false;
  }catch{
    if(request.signal.aborted||$('from-save').hidden)return;
    if(applying)restoreTraining();
    $('event-note').textContent='Could not import Christmas training. '+
      (manualTraining?'Previous import still active.':'Using manual inputs.');
  }
};
const packInputs=$('bank').closest('.inputs');
const nextPack=add(add(packInputs,'label','Next pack in (s)'),'input');
Object.assign(nextPack,{type:'number',id:'next-pack-seconds',min:'0',step:'1',placeholder:'Full cycle'});
const copyPack=add(packInputs,'button','Use bot reading');
const packNote=add(packInputs,'small');
packNote.setAttribute('role','status');
let readingId=0;
function forgetReading(){readingId++;packNote.textContent='';}
nextPack.oninput=forgetReading;
$('bank').oninput=forgetReading;
copyPack.onclick=async()=>{
  const id=++readingId;
  copyPack.disabled=true;
  try{
    const response=await fetch('/api/state',{cache:'no-store',signal:AbortSignal.timeout(5000)});
    if(!response.ok)throw Error();
    const {freebies}=await response.json();
    if(id!==readingId)return;
    const sample=freebies?.observation;
    if(!sample||!Number.isSafeInteger(sample.bank)||sample.bank<0||sample.bank>sample.capacity||
       !Number.isFinite(sample.remaining_s)||sample.remaining_s<=0||!Number.isFinite(sample.age_s)){
      packNote.textContent=freebies&&!Object.hasOwn(freebies,'observation')?
        'Restart the bot to enable paired readings.':'Waiting for a fresh bank and timer reading. Values kept.';
      return;
    }
    if(sample.capacity!==stats.freebie_bank_cap){
      packNote.textContent='Capacity differs. Refresh the in-game stats export first.';return;
    }
    $('bank').value=sample.bank;
    nextPack.value=Math.ceil(sample.remaining_s);
    packNote.textContent='Snapshot at '+new Date().toLocaleTimeString()+' · read '+Math.floor(sample.age_s)+'s earlier';
    render();
  }catch{if(id===readingId)packNote.textContent='Bot reading unavailable. Values kept.';}
  finally{copyPack.disabled=false;}
};
function stonksPanel(s,r,bank,auto){
  let panel=$('stonks-odds');
  if(!panel){
    panel=document.createElement('details');
    panel.id='stonks-odds';panel.className='panel';
    add(panel,'summary','Stonks odds & time to first hit');
    add(panel,'div');
    $('extras').parentElement.before(panel);
  }
  const body=panel.lastElementChild;
  body.replaceChildren();
  const packs=Math.floor(r.used),tiers=Farm.stonksOdds(s,packs);
  if(!tiers||!Number.isFinite(r.interval)||!Number.isFinite(bank)||!Number.isFinite(r.timeFor(1))){
    add(body,'p','Check the pack count, speed and chances.');return;
  }
  const percent=x=>x>0&&x<.0001?'<0.01%':x<1&&x>.9999?'>99.99%':fmt(100*x)+'%';
  add(body,'p',fmt(packs)+' whole packs including your bank. Odds apply separately to gems, item chests or relic chests. Higher tiers count toward lower tiers.');
  const target=n=>{
    if(n===null)return '—';
    const seconds=r.timeFor(n-bank);
    const when=!auto&&n>s.freebie_bank_cap?'Exceeds bank':seconds===0?'In bank':
      seconds>=86400?fmt(seconds/86400)+' days':duration(Math.ceil(seconds));
    return fmt(n)+(n===1?' pack · ':' packs · ')+when;
  };
  tiers.forEach((row,i)=>{
    add(body,'h3',['Any Stonks','Super or Ultra','Ultra'][i]);
    if(!row.chance){add(body,'p','No chance at these rates.');return;}
    metric(body,'At least one hit',percent(row.any));
    bar(body,row.any,true);
    metric(body,'No hits',percent(row.none));
    metric(body,'Exactly one',percent(row.one));
    metric(body,'Two or more',percent(row.multiple));
    metric(body,'50% chance',target(row.median));
    metric(body,'90% chance',target(row.high));
  });
  add(body,'p','Times use the selected first countdown and constant rates. Thresholds include refresh attempts. A miss does not improve the odds of the next claim.');
}
function render(){
  const h=$('scenario').hidden?1:val('hours');
  const useSpeed=!$('scenario').hidden&&!$('speed').parentElement.hidden;
  const s={...stats,game_speed_multi:useSpeed?val('speed'):(stats.game_speed_multi??1)};
  if(active==='rewards'){
    s.stonks_chance=val('stonks');
    s.freebie_refresh_chance=val('refresh');
  }
  if(Object.hasOwn(labs,active)){drawLab(active,s,h);return;}
  if(active==='event'){eventPlan();return;}
  if(active==='arch'){
    const xpBox=clear('arch-levels');
    const lvl=val('arch-level'),goal=val('arch-goal'),earned=val('arch-progress');
    if(Number.isInteger(lvl)&&Number.isInteger(goal)&&goal>lvl&&Number.isFinite(earned)){
      const xp=Models.digXP(lvl,goal,earned);
      metric(xpBox,'Next level',fmt(xp.next)+' XP');
      metric(xpBox,'Remaining to goal',fmt(xp.left)+' XP');
      metric(xpBox,'Time to goal',val('arch-rate')>0?duration(3600*xp.left/val('arch-rate')):'Enter measured XP / h');
      bar(xpBox,earned/xp.next);
    }else add(xpBox,'p','Enter valid levels with a higher target.');
    const a=Farm.dig(readNumber($('points'),175),val('damage'),val('crit'),val('armor'),$('focus').value);
    const el=clear('arch-skills');
    for(const [k,label,cap] of [['str','Strength',50],['agi','Agility',50],['per','Perception',25],['int','Intellect',25],['luck','Luck',25]])
      tile(el,label,a[k],'Base cap '+cap);
    const rows=clear('arch-results');
    metric(rows,'Weighted score / hit',fmt(a.score));metric(rows,'Non-critical hit',fmt(a.hit));
    metric(rows,'Critical chance',fmt(a.chance*100)+'%');metric(rows,'Allocations evaluated',fmt(a.checked));
    return;
  }
  if(active==='offline'){
    const placement=$('placement').value;
    $('slots-label').hidden=['match','miss'].includes(placement);
    const slots=placement==='match'?5:placement==='miss'?0:val('slots');
    const m=Farm.offline(h,$('founder').checked,placement==='match',$('keeper').checked,slots);
    const el=clear('off-table');
    for(const [k,label] of Object.entries(offLabels)){
      metric(el,label,fmt(m[k]*val('rate-'+k))+' · '+fmt(m[k]/h*100)+'% of online');
      bar(el,m[k]/h);
    }
    add(el,'a','Compare offline fishing').href='#fishaway';add(el,'br');
    add(el,'a','Check Freebie and Lootbug banks').href='#away';add(el,'br');
    add(el,'a','Plan banked Archaeology time').href='#digbank';
    $('off-note').textContent=fmt(m.h)+' effective hours · '+fmt(m.items)+' item chests · '+fmt(m.relics)+' relic chests on average. Offline cap: '+($('founder').checked?24:12)+'h.';
    return;
  }
  if(active==='rates'){
    const el=clear('bombs');
    for(const [name,time] of Object.entries(Models.bombSeconds)){
      const sec=time/s.bomb_recharge_speed/s.game_speed_multi;
      const tr=add(el,'tr');
      for(const value of [name,fmt(sec)+'s',fmt(3600/sec),fmt(Math.min(s.bomb_capacity,Math.floor(h*3600/sec))),duration(sec*s.bomb_capacity)])add(tr,'td',value);
    }
    if(!$('recharge-link')){
      const link=add(el.closest('article'),'a','Include current charges and boost expiry');
      link.href='#recharge';link.id='recharge-link';
    }
    const fish=clear('fishing'),stars=val('floors')*h*Models.starSpawn(s);
    metric(fish,'Base fishing ticks',fmt(Models.fishingTicks(s,h*3600).base));
    metric(fish,'Star spawns',fmt(stars));metric(fish,'Super Star spawns',fmt(stars*Models.superSpawn(s)));
    const craft=clear('craft'),avg=Farm.craft(s)*val('card-mult'),paid=Math.floor(val('ore')/val('cost'));
    metric(craft,'Expected bars per craft',fmt(avg));metric(craft,'Paid crafts',fmt(paid));
    metric(craft,'Expected bars incl. free crafts',fmt(avg*paid/(1-Farm.p(Math.floor(s.free_craft_chance)))));
    metric(craft,'Craft All · estimated bars',fmt(Math.floor(Farm.craft(s,true)*val('card-mult')*paid/(1-Farm.p(s.free_craft_chance)))));
    const drones=clear('drones');
    for(const key of Object.keys(s).filter(k=>/^is_drone_.*_equipped$/.test(k)&&s[k])){
      const name=key.slice(9,-9);
      metric(drones,name[0].toUpperCase()+name.slice(1)+' · Grade '+fmt(s[name+'_fuel_grade']),s[key+'_and_fueled']?'Fueled':'Check fuel');
    }
    if(!drones.childElementCount)drones.textContent='No equipped drones in this export.';
    return;
  }
  const bank=val('bank'),auto=$('continuous').checked;
  const first=nextPack.value===''&&!nextPack.validity.badInput?null:val('next-pack-seconds');
  const r=Farm.reward(s,h,bank,auto,first),baseline=Farm.reward(stats,h,bank,auto,first);
  stonksPanel(s,r,bank,auto);
  const el=clear('reward-cards');
  tile(el,'Expected gems',fmt(r.gems),fmt(r.gems/h)+' per hour incl. bank');
  tile(el,'Packs used',fmt(r.used),fmt(r.claims)+' claims incl. refresh');
  tile(el,'Stonks · gems',fmt(r.bonus),fmt(r.hits)+' expected gem hits');
  tile(el,'Lootbugs',fmt(r.looted),fmt(r.gold)+' golden, on average');
  const mix=clear('mix');
  metric(mix,'Base gems incl. jackpots',fmt(r.base));bar(mix,r.base/r.gems);
  metric(mix,'Stonks',fmt(r.bonus));bar(mix,r.bonus/r.gems,true);
  $('compare').textContent='Compared with the exported rates: '+(r.gems>=baseline.gems?'+':'')+fmt(r.gems-baseline.gems)+' gems.';
  metric(mix,'At least one gem Stonks ('+Math.floor(r.used)+' whole packs)',fmt(100*r.hitProbability)+'%');
  add(mix,'a','Stonks odds & time to first hit').href='#stonks-odds';
  const capacity=clear('bank-info');
  metric(capacity,'First pack',first===null?'Full cycle · average rates':duration(first)+' · whole packs');
  metric(capacity,'Pack interval',duration(r.interval));metric(capacity,'Time until full if idle',duration(r.fill));
  metric(capacity,'Capacity',fmt(s.freebie_bank_cap));bar(capacity,bank/s.freebie_bank_cap);
  metric(capacity,'Lost to cap',fmt(Math.max(0,r.incoming+bank-r.used)));
  add(capacity,'a','Plan next online check').href='#checkin';add(capacity,'br');
  add(capacity,'a','Check offline timers and overflow').href='#away';
  const extra=clear('extras');
  add(extra,'a','Compare Loot-All now and later').href='#lootall';
  for(const [name,value] of Object.entries({'Base loot rolls incl. jackpot':r.rolls,'Item chests incl. Stonks':r.items,
    'Relic chests from Stonks only':r.extraRelics,'Lootbug spawn events':r.lootSpawns,'Lootbug capacity':s.lootbug_bank_cap}))metric(extra,name,fmt(value));
}
function reset(){
  forgetReading();nextPack.value='';
  $('speed').value=Number((stats.game_speed_multi??1).toFixed(6));$('bank').max=stats.freebie_bank_cap??999;
  $('bank').value=0;$('stonks').value=stats.stonks_chance??0;$('refresh').value=stats.freebie_refresh_chance??0;
  render();
}
async function load(){
  try{
    const r=await fetch('/api/live-stats');if(!r.ok)throw Error();
    const {data}=await r.json();if(!data.stats)throw Error();
    const combatLevel=progressFields('combat')[3];
    if(!Object.keys(stats).length||combatLevel.valueAsNumber===stats.obelisk_level)
      combatLevel.value=data.stats.obelisk_level??0;
    resetRankProgress(stats.pet_quest_array,data.stats.pet_quest_array);
    stats=data.stats;setTributeFields('changed');populateTargets(data);loadProgressDefaults(stats);
    $('keeper').checked=!!stats.skill_tree_nodes_array?.[15];$('asof').textContent=data.version+' · Exported '+new Date(data.exported*1000).toLocaleString()+' · Scenarios stay in this tab';
    reset();
  }catch{$('asof').textContent='No current export available. Use the Stats viewer to import data.';}
}
$('reset').onclick=reset;$('reload').onclick=load;
document.querySelector('main').addEventListener('input',render);
function showStonks(){
  if(location.hash!=='#stonks-odds')return false;
  const panel=$('stonks-odds');
  panel.open=true;
  panel.scrollIntoView({block:'start'});
  return true;
}
window.addEventListener('hashchange',()=>{
  selectPage();
  if(showStonks())return;
  if(matchMedia('(max-width: 850px)').matches)$('jump').scrollIntoView({block:'start'});
});
window.addEventListener('storage',e=>{
  if(measuredExport&&(e.key===null||e.key==='iom.stats.reference.v1')){
    populateTargets(measuredExport);
    if(['impact','report'].includes(active))render();
  }
});
connectProgress();selectPage();load().then(showStonks);
