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
  $('scenario').hidden=Object.hasOwn(worldPages,active)||Object.hasOwn(obeliskPages,active)||Object.hasOwn(arcanaPages,active)||Object.hasOwn(catalogPages,active)||Object.hasOwn(progressPages,active)||['chests','arch','event','transmute','collection','stickers','gifts','golden','economy','frogs','report','impact','pets','petquests','cardbook','rolls','gild','tributes','coalshop','digskills','digshop','blocks'].includes(active);
  $('speed').parentElement.hidden=['offline','mining','veins','sky','targets','vip'].includes(active);
  render();
}
const groups={
  'Farming':['rewards','rates','recharge','smithing','transmute','mining','veins','economy','frogs','supplies','items','offline'],
  'Upgrades':['regular','gemshop','workshop','contracts','skills','coalshop','prestige','impact'],
  'Collection':['collection','chests','stickers','gifts','golden','cardbook','rolls','gild','statues','relicplan','relicbook','idolbook','infernal'],
  'Activities':['combat',...Object.keys(worldPages),...Object.keys(obeliskPages),'docks','tributes','tackle','power','generator','grades','sky','pets','petquests'],
  'Arcanist':Object.keys(arcanaPages),
  'Archaeology':['arch','digskills','digshop','blocks'],
  'Planning':['report','vip','challenges','telescope','starlevels','fishboard','targets','event']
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
const eventRows=training.map(([key,title,base,growth,max,wave])=>{
  const row=add($('nodes'),'tr'),label=add(add(row,'td'),'label');
  const box=add(label,'input');box.type='checkbox';label.append(title);add(row,'td',wave);
  const input=add(add(row,'td'),'input');
  Object.assign(input,{type:'number',min:0,max:10000,value:0});
  input.setAttribute('aria-label',title+' current level');
  return {key,base,growth,max,wave,box,input,next:add(row,'td'),buyCell:add(row,'td'),costCell:add(row,'td')};
});
const rivals={juggernaut:'golden_touch',golden_touch:'juggernaut',berserker:'executioner',executioner:'berserker'};
function eventPlan(){
  const nodes=eventRows.map(row=>({...row,level:readNumber(row.input,10000)}));
  for(const n of nodes){
    const rival=nodes.find(x=>x.key===rivals[n.key]);
    const capped=n.level>=n.max;
    n.box.disabled=(n.wave>=26&&!$('corrupted').checked)||capped||!Number.isFinite(val('wave'))||n.wave>val('wave')||!!(rival&&(rival.level||rival.box.checked));
    if(n.box.disabled)n.box.checked=false;
    n.enabled=n.box.checked;
    n.next.textContent=capped?'Max':fmt(Math.round(n.base*n.growth**n.level));
  }
  const coins=readNumber($('coins'),1e15),result=Farm.train(nodes,coins);
  for(const n of result.picks){
    n.buyCell.textContent=n.buy?'+'+n.buy:'—';n.costCell.textContent=n.buy?fmt(n.spent):'—';
  }
  $('plan').textContent=result.count+' levels · '+fmt(coins-result.left)+' coins used · '+fmt(result.left)+' remaining';
}
const manualNote=$('event-note').textContent;
let manualTraining=null;
new MutationObserver(()=>{
  if(!$('from-save').hidden)return;
  $('event-note').textContent=manualNote;
  if(!manualTraining)return;
  $('corrupted').checked=manualTraining.corrupted;
  $('coins').value=manualTraining.coins;
  $('wave').value=manualTraining.wave;
  eventRows.forEach((row,i)=>{
    row.input.value=manualTraining.rows[i][0];
    row.box.checked=manualTraining.rows[i][1];
  });
  manualTraining=null;
  eventPlan();
}).observe($('from-save'),{attributes:true,attributeFilter:['hidden']});
$('from-save').onclick=async()=>{
  if($('from-save').hidden)return;
  try{
    const reply=await fetch('/api/save?source=phone');
    if(!reply.ok)throw Error();
    const data=await reply.json();
    if($('from-save').hidden)return;
    const event=Object.fromEntries(data.rows.filter(r=>r[0]==='event_new.data').map(([,k,v])=>[k,Number(v)]));
    if(!Number.isFinite(event.gold)||!Number.isFinite(event.highestWave)||
       !eventRows.every(r=>Number.isInteger(event['training.'+r.key])))throw Error();
    manualTraining??={corrupted:$('corrupted').checked,coins:$('coins').value,wave:$('wave').value,
      rows:eventRows.map(row=>[row.input.value,row.box.checked])};
    for(const n of eventRows){n.input.value=event['training.'+n.key];n.box.checked=false;}
    $('corrupted').checked=!!event.isCorrupted;
    $('coins').value=event.gold;$('wave').value=event.highestWave;
    $('event-note').textContent='Mounted save · '+new Date(data.modified*1000).toLocaleString()+
      (event.isCorrupted?' · Corrupted event. Only normal caps are modeled.':'');
    eventPlan();
  }catch{if(!$('from-save').hidden)$('event-note').textContent='No compatible Christmas training save on Z:. Manual values kept.';}
};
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
    const fish=clear('fishing'),stars=val('floors')*h*Math.min(1,s.star_spawn_rate/50);
    metric(fish,'Base fishing ticks',fmt(h*3600*s.game_speed_multi*60/s.fishing_tick_speed));
    metric(fish,'Star spawns',fmt(stars));metric(fish,'Super Star spawns',fmt(stars*Math.min(1,s.super_star_spawn_multi/100)));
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
  const r=Farm.reward(s,h,bank,auto),baseline=Farm.reward(stats,h,bank,auto);
  const el=clear('reward-cards');
  tile(el,'Expected gems',fmt(r.gems),fmt(r.gems/h)+' per hour incl. bank');
  tile(el,'Packs used',fmt(r.used),fmt(r.claims)+' claims incl. refresh');
  tile(el,'Stonks · gems',fmt(r.bonus),fmt(r.hits)+' expected gem hits');
  tile(el,'Lootbugs',fmt(r.looted),fmt(r.gold)+' golden, on average');
  const mix=clear('mix');
  metric(mix,'Base gems',fmt(r.base));bar(mix,r.base/r.gems);
  metric(mix,'Stonks',fmt(r.bonus));bar(mix,r.bonus/r.gems,true);
  $('compare').textContent='Compared with the exported rates: '+(r.gems>=baseline.gems?'+':'')+fmt(r.gems-baseline.gems)+' gems.';
  metric(mix,'At least one gem Stonks ('+Math.floor(r.used)+' whole packs)',fmt(100*r.hitProbability)+'%');
  const capacity=clear('bank-info');
  metric(capacity,'Pack interval',duration(r.interval));metric(capacity,'Time until full if idle',duration(r.fill));
  metric(capacity,'Capacity',fmt(s.freebie_bank_cap));bar(capacity,bank/s.freebie_bank_cap);
  metric(capacity,'Lost to cap',fmt(Math.max(0,r.incoming+bank-r.used)));
  const extra=clear('extras');
  for(const [name,value] of Object.entries({'Base loot rolls incl. jackpot':r.rolls,'Item chests incl. Stonks':r.items,
    'Relic chests from Stonks only':r.extraRelics,'Lootbug spawn events':r.lootSpawns,'Lootbug capacity':s.lootbug_bank_cap}))metric(extra,name,fmt(value));
}
function reset(){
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
window.addEventListener('hashchange',()=>{
  selectPage();
  if(matchMedia('(max-width: 850px)').matches)$('jump').scrollIntoView({block:'start'});
});
window.addEventListener('storage',e=>{
  if(measuredExport&&(e.key===null||e.key==='iom.stats.reference.v1')){
    populateTargets(measuredExport);
    if(['impact','report'].includes(active))render();
  }
});
connectProgress();selectPage();load();
