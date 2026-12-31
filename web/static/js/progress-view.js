'use strict';
const progressPages={handins:'Notice hand-ins',skins:'Miner skins',meters:'Chest meters',descent:'Floor progress',smithing:'Bar crafting',prestige:'Prestige',artifacts:'Artifacts',regular:'Upgrades',gemshop:'Gem shop',relicplan:'Relics & idols',infernal:'Infernal cards'};
const progressInputs={
  handins:[],
  skins:[['Miner skins owned',0],['Target total (0 = next bonus)',0],['Ordinary relic chests',100]],
  meters:[['Item fills this run',0],['Item meter',0],['Lifetime relic fills',0],['Relic meter',0],
    ['Measured meter gain / hour',0],['Forecast hours',1],['Eligible damage / hit (0 = measured)',0],
    ['Hits per real hour',3600],['Target fills per meter',5,1]],
  descent:[['Highest floor (0 = current)',0],['Target floor (0 = world cap)',0],['Clears credited',0],
    ['Clears per real hour',1000],['Time budget (h)',1],['Tutorial active (0 or 1)',0]],
  smithing:[['Ore available',10000],['Bars owned',0],['Target bars',100000],['Card multiplier',1,1],['Ore per hour',0]],
  artifacts:[['Prestige points',0],['Keep in reserve',0],
    ...Progression.artifacts.flatMap(t=>t.map(([name])=>[name,-1,-1]))],
  regular:[['Mining level',1,1],['World reached',1,1]],
  prestige:[['Mining level',1,1],['XP since prestige',0],['Target level',20,1],['Measured XP / hour',0]],
  gemshop:[['Gems available',0],['Keep in reserve',0],['Net gems / hour',0],
    ...Progression.gemOrder.map(i=>[Progression.gemUpgrades[i][0]+' (+levels)',0])],
  relicplan:[['Relic chests earned',0],['Meter progress',0],['Meter gain / hour',0],
    ...['Common','Rare','Epic','Legendary','Mythic','Divine'].map(name=>[name+' crafts',0])],
  infernal:[...Progression.categories.map(name=>[name,0]),['Unlock Drone Infernal Cards (0 / 1, -1 unknown)',-1,-1]]
};
function initArtifacts(controls){
  const pane=controls.parentElement;
  pane.querySelector('p').textContent='Enter current levels in any tier. Use 0 for missing and -1 for unknown. Caps come from the game export. No points are spent.';
  const labels=Array.from(controls.children).slice(2);
  for(const [i,tier] of Progression.artifacts.entries()){
    const section=add(pane,'details');
    section.open=i===0;
    add(section,'summary','Tier '+(i+1)+' · '+tier.length+' artifacts');
    const group=add(section,'div','','inputs');
    group.append(...labels.splice(0,tier.length));
    const zero=add(section,'button','Set unknown levels to 0');
    zero.type='button';
    zero.onclick=()=>{
      for(const field of group.querySelectorAll('input')){
        if(field.valueAsNumber===-1)field.value=0;
      }
      render();
    };
  }
}
function drawArtifacts(values,s,{card,n}){
  const [balance,reserve,...levels]=values;
  const plan=Progression.artifactPlan(s,levels,balance,reserve);
  if(plan.error)return card('Check artifacts',plan.error,[]);
  const pp=x=>x===null?'Incomplete':x.toLocaleString('en-US')+' PP';
  const unknown=plan.tiers.reduce((sum,t)=>sum+t.unknown,0);
  const overview=card('Prestige point budget','Full cost assumes access to each tier, one new artifact per summon and unchanged caps. Enter every level to calculate a complete budget.',[
    ['Spendable',pp(plan.spend)],['Known artifacts',n(25-unknown)+' / 25'],
    ['Max known owned artifacts',pp(plan.upgrade)],['Summon and max all tiers',pp(plan.total)],
    ['Needed including reserve',pp(plan.shortage)]]);
  add(overview,'a','Estimate your next prestige').href='#prestige';
  const future=card('Budget for the next cap increase','Extra PP after reaching all current caps. A general +1 raises 25 caps. A Tier 4-only +1 raises five. These are separate scenarios.',[
    ['Current general bonus','+'+s.artifact_cap_increase],['Current Tier 4 bonus','+'+s.artifact_tier4_cap_increase],
    ...plan.tiers.map((t,i)=>['Tier '+(i+1)+' · one more level each',pp(t.raise)]),
    ['General +1 · all tiers',pp(plan.raise)],['Tier 4-only +1',pp(plan.tiers[3].raise)]]);
  add(future,'a','Check statue progress').href='#statues';
  if(plan.steps.length)card('Cheapest next levels','One next level per owned artifact. Each price is compared with the same spendable balance.',plan.steps.slice(0,6).map(r=>[
    'T'+r.tier+' · '+r.name,pp(r.cost)+(r.cost>plan.spend?' · Short '+pp(r.cost-plan.spend):' · Covered')]));
  for(const [i,t] of plan.tiers.entries()){
    card('Tier '+(i+1)+' · '+t.owned+' owned'+(t.unknown?' · '+t.unknown+' unknown':''),
      'Each discovery doubles the next summon price in this tier. Upgrade prices depend on the artifact level. The shown bonus is the individual contribution.',[
        ['Next summon',t.unknown?'Incomplete':t.next===null?'All owned':pp(t.next)],
        ['Remaining summons',pp(t.summons)],['Max known owned',pp(t.upgrade)],['Full tier',pp(t.total)],
        ...t.rows.map(r=>{
          const effect=l=>(r.step>0?'+':'')+n(l*r.step)+r.unit;
          const name=r.name+' · '+(r.level<0?'?':r.level)+' / '+r.cap;
          if(r.level===-1)return [name,'Per level '+effect(1)];
          if(!r.level)return [name,'Summon first · '+effect(1)];
          if(r.level===r.cap)return [name,effect(r.level)+' · Max'];
          return [name,effect(r.level)+' → '+effect(r.level+1)+' · Next '+pp(r.next)+' · To cap '+pp(r.cost)+' · Can buy '+r.affordable];
        })
      ]);
  }
}
const gemSelects=Progression.gemUnlocks.map((_,i)=>'gem-unlock-'+i);
function initGemPlan(controls){
  const pane=controls.parentElement;
  pane.querySelector('p').textContent='Enter additional levels for one shared budget. Net income is optional. No purchases are made.';
  const group=add(pane,'details');
  add(group,'summary','One-time unlocks · ownership and planned purchases');
  add(group,'p','The game export omits ownership. Choose Plan to include a missing unlock in the budget.');
  const fields=add(group,'div','','inputs');
  Progression.gemUnlocks.forEach(([name,price],i)=>{
    const select=add(add(fields,'label',name+' · '+price+' gems '),'select');
    select.id=gemSelects[i];
    for(const choice of ['Unknown','Owned','Missing','Plan'])select.add(new Option(choice,choice.toLowerCase()));
  });
}
const importPages=new Set(['economy','idolbook','chests','vip','recharge','items','petquests','statues',...Object.keys(worldPages),...Object.keys(obeliskPages),'stickers','gifts','golden','arch',...Object.keys(arcanaPages),...Object.keys(digPages),...Object.keys(resourcePages),...Object.keys(progressPages),'cardbook','rolls','docks','fleet','fishaway','power','grades','relicbook','challenges','starlevels','fishboard','telescope','tackle','skills','contracts','workshop']);
function inventoryCost(total,stock,n){
  if(stock==null)return n(total);
  return n(total)+(stock>=total?' · Covered':' · Short '+n(total-stock));
}
const progressFields=id=>Array.from(document.querySelectorAll('#'+id+' input'));
let loadedFish=false,progressInventory=null;
function cardUnlockInputs(){
  return {generator:progressFields('idolbook')[19].valueAsNumber,
    coalGate:progressFields('infernal')[Progression.categories.length].valueAsNumber};
}
function loadProgressDefaults(stats){
  if(loadedFish)return;
  loadedFish=true;
  const vip=progressFields('vip');
  vip[4].value=Number(stats.fishing_rod_power>0&&stats.obelisk_level>=37);
  vip[5].value=stats.star_auto_catch_chance??0;
  progressFields('gifts')[2].value=Number(stats.fishing_rod_power>0&&stats.obelisk_level>=37);
  progressFields('regular')[1].value=stats.worlds_unlocked??1;
  const inputs=progressFields('infernal');
  for(const [i,array] of [[5,stats.fishing_regular_card_array],[7,stats.fishing_legendary_card_levels_array]]){
    if(Array.isArray(array))inputs[i].value=array.filter(level=>level>=4).length;
  }
}
// Per-tab drafts. Imported edits must never enter the manual scenarios.
const manualBars=new Map(),importedBars=new Map();
function materialDefaults(index){
  const name=Progression.materials[index],tier=progressInventory?.cardLevels.Bar[index];
  return [progressInventory?.ores[name],progressInventory?.[name],100000,barFactors(stats)[tier]??1,0];
}
function materialInputs(index){
  if(Number($('bar-material').value)===index)
    return progressFields('smithing').map(el=>el.validity.valid?el.valueAsNumber:NaN);
  const draft=(progressInventory?importedBars:manualBars).get(index);
  return draft?draft.map(v=>v===''?NaN:Number(v)):materialDefaults(index);
}
let resetRankProgress=()=>{};
function manualRestoreButton(source,id,restore){
  const button=document.createElement('button');
  button.type='button';
  button.id=id;
  button.textContent='Restore manual inputs';
  button.hidden=true;
  button.onclick=restore;
  source.after(button);
  new MutationObserver(()=>{if(source.hidden)restore();}).observe(source,{attributeFilter:['hidden']});
  return button;
}
function connectProgress(){
  const button=$('progress-import'),status=$('progress-status');
  let saved=null,controller=null;
  const all=()=>[...importPages].flatMap(progressFields);
  const picks=[...noticeSelects,...gemSelects,'fleet-pick','chest-item','gift-target','petquests-pick','statues-pick','research-zone','research-double','research-world','bh-slot-0','bh-slot-1','bh-slot-2','stickers-pick',...Object.keys(arcanaPages).map(id=>id+'-pick'),'digshop-pick','dig-priority','veins-pick','tributes-pick','coalshop-pick','gild-card','roll-card','roll-stage','challenges-pick','grade-suit','bar-material','starlevels-pick','contracts-pick','skills-pick','fishboard-pick','tackle-pick','telescope-pick','workshop-pick'];
  function fillGrade(){
    const i=Number($('grade-suit').value),inputs=progressFields('grades');
    inputs[4].value=progressInventory?.cardLevels.Drone[i]??0;
    inputs[5].value=0;
    inputs[1].value=progressInventory?.droneXP[i]??0;
    inputs[2].value=progressInventory?.fuel[i]??0;
  }
  $('grade-suit').addEventListener('input',fillGrade);
  function fillStars(){
    if(!progressInventory)return;
    const value=progressInventory.stars[Number($('starlevels-pick').value)];
    progressFields('starlevels')[1].value=value??0;
  }
  $('starlevels-pick').addEventListener('input',fillStars);
  const material=$('bar-material');
  let lastMaterial=Number(material.value);
  function fillMaterial(){
    importedBars.clear();
    const inputs=progressFields('smithing'),initial=materialDefaults(lastMaterial);
    for(const i of [0,1,3])inputs[i].value=initial[i]??0;
  }
  let selections=null;
  material.addEventListener('input',()=>{
    const drafts=progressInventory?importedBars:manualBars;
    const inputs=progressFields('smithing');
    drafts.set(lastMaterial,inputs.map(el=>el.value));
    lastMaterial=Number(material.value);
    const values=drafts.get(lastMaterial)??materialDefaults(lastMaterial);
    inputs.forEach((el,i)=>el.value=values[i]??0);
  });
  resetRankProgress=(previous,next)=>{
    if(!previous)return;

    progressFields('petquests').slice(5,5+PetQuests.pets.length).forEach((input,i)=>{
      if(previous[i]===next?.[i])return;
      input.value=0;
      if(saved)saved.get(input).value='0';
    });
  };
  function restore(){
    controller?.abort();
    undo.hidden=true;
    if(saved)for(const [input,state] of saved)Object.assign(input,state);
    if(selections)picks.forEach((id,i)=>$(id).value=selections[i]);
    if(progressInventory){
      for(const id of importPages)clear(id+'-results');
      clear('arch-skills');clear('arch-levels');
    }
    selections=null;saved=null;progressInventory=null;
    importedBars.clear();
    lastMaterial=Number(material.value);
    syncNoticeFish();
    setTributeFields(false);
    status.textContent='';
    if(importPages.has(active))render();
  }
  const undo=manualRestoreButton(button,'restore-progress',restore);
  button.onclick=async()=>{
    if(button.hidden||button.disabled)return;
    button.disabled=true;
    const request=controller=new AbortController();
    let applying=false;
    try{
      const response=await fetch('/api/save?source=phone',{signal:request.signal,cache:'no-store'});
      if(!response.ok)throw Error();
      const data=await response.json();
      const v=Progression.readProgress(data.rows);
      if(button.hidden||request.signal.aborted)return;
      saved??=new Map(all().map(input=>[input,{value:input.value,checked:input.checked}]));
      selections??=picks.map(id=>$(id).value);
      applying=true;
      progressInventory=v.inventory;
      for(const id of Object.keys(arcanaPages))fillArcana(id,true);
      fill('petquests',[null,null,v.inventory.cardLevels.Misc[46]??0,v.gems,null,
        ...v.inventory.petXP.map((xp,i)=>v.inventory.petRanks[i]===stats.pet_quest_array?.[i]?xp??0:0)]);
      importStatueStock(v.inventory);
      importWorlds(v.inventory,fill);
      importObelisk(v.inventory);
      fillStars();
      fillGrade();
      fill('starlevels',[null,null,null,v.inventory.orionCard]);
      const unit=Resources.price(stats,v.inventory.generator);
      fill('power',[v.inventory.generator,null,unit,null,v.inventory.coal]);
      fill('grades',[null,null,null,unit]);
      fill('veins',[null,null,v.inventory.legacy]);
      const arch=v.inventory.arch;
      fill('fishaway',[v.inventory.fishingStarted,arch.founder,v.inventory.fuel[8],null,null,
        ...v.inventory.dockMeters.flatMap((meter,i)=>[meter,v.inventory.dockPowers[i]])]);
      fill('away',[...v.inventory.away,null,arch.founder]);
      fill('digbank',[arch.bank,null,arch.started,arch.founder,arch.process==null?null:arch.process===1?1:60]);
      if(arch.level!=null){
        fill('arch',[arch.level,arch.xp,Math.min(1000,arch.level+1),null,Math.min(175,arch.level+(arch.upgrades[33]??0))]);
        fill('digskills',[arch.level,...arch.points,...Dig.buffs.map(i=>arch.upgrades[i])]);
        fill('digshop',[arch.upgrades[Number($('digshop-pick').value)],arch.level,arch.ascension,arch.highest,arch.xp,...arch.fragments,v.gems]);
        fill('blocks',[arch.stage,null,null,null,null,null,arch.upgrades[28]]);
        fillBlockCards();
      }
      fill('gild',[v.gems,v.inventory.pp,v.inventory.Gold]);
      fill('chests',[v.inventory.arcana.chests[3]]);
      fill('stickers',[v.inventory.arcana.items[29]]);
      fill('vip',[null,null,v.inventory.founderFrames==null?null:v.inventory.founderFrames/3600,
        arch.started===0?0:arch.highest,v.inventory.fishingStarted]);
      fill('recharge',[null,null,null,...v.inventory.bombCharges.map(v=>v??0),v.inventory.cherryPool??0,null,null,...v.inventory.bombUnlocks,v.inventory.skinCount]);
      fill('items',[null,...Models.timedItems.map(i=>v.inventory.arcana.items[i]??0)]);
      const skins=v.inventory.minerSkins;
      fill('gifts',[v.inventory.arcana.chests[4],v.inventory.arch.ascension,v.inventory.fishingStarted,
        skins.length?Number(skins.includes(0)):null,skins.length?Number(skins.includes(1)):null]);
      fill('golden',[v.inventory.goldenGifts]);
      fill('generator',[v.inventory.generator,null,v.inventory.fuelStock,v.inventory.coal,v.gems]);
      fill('refuels',[v.inventory.generator??1,v.inventory.coal??0,v.inventory.fuelStock??0,v.gems,null,
        v.inventory.coalElapsed??0,null,...v.inventory.fuel.map(t=>t??0)]);
      fill('coalshop',[v.inventory.generator,v.inventory.coal,v.inventory.coalLevels[Number($('coalshop-pick').value)]]);
      setTributeFields(true);
      function fill(id,items){
        const inputs=progressFields(id);
        items.forEach((value,i)=>{if(value!=null)inputs[i].value=value;});
      }
      fill('descent',[v.inventory.unlockedFloor??0,null,v.inventory.floorProgress??0]);
      fill('prestige',[v.level,v.xp,Math.min(stats.xp_level_cap??v.level+1,v.level+1)]);
      fill('gemshop',[v.gems]);
      v.inventory.gemUnlocks.forEach((value,i)=>{
        const select=$(gemSelects[i]);
        select.value=value===1?'owned':value===0?(select.value==='plan'?'plan':'missing'):'unknown';
      });
      fill('skills',[v.inventory.skills]);
      fill('relicbook',[v.inventory.challenge,v.inventory.skinCount,v.inventory.arcana.chests[0],null,
        v.inventory.arcana.chests[1],v.inventory.arcana.chests[2]]);
      if(Number.isInteger(v.inventory.challenge)&&v.inventory.challenge<Catalog.goals.length){
        $('challenges-pick').value=v.inventory.challenge;
        fill('challenges',[v.inventory.challenge===53?0:v.inventory.challengeProgress??0,0,100]);
      }
      fill('contracts',[v.inventory.contracts]);
      fill('economy',[null,null,null,null,v.inventory.contractCount]);
      fill('fishboard',v.inventory.tokens);
      importNotices(v.inventory);
      fill('fleet',[null,null,null,null,...v.inventory.fish.map(n=>n??0)]);
      fill('regular',[v.level]);
      fill('idolbook',[arch.ascension,arch.level,v.inventory.arcana.exchange[14],null,v.inventory.arcana.lucky,
        ...v.crafts.flatMap((crafts,i)=>[crafts,arch.fragments[i]]),
        v.inventory.challenge,v.inventory.itemsUsed,v.inventory.generator,
        ...[['Bar',45],['Star',13],['Star',16],['Vein',15],['Misc',21],['Drone',7]].map(([key,i])=>v.inventory.cardLevels[key][i])]);
      fill('artifacts',[v.inventory.pp,null,...v.inventory.artifacts.map(level=>level??-1)]);
      fill('skins',[v.inventory.skinCount]);
      fill('meters',[v.itemEarned??0,v.itemMeter??0,v.earned,v.meter]);
      fill('relicplan',[v.earned,v.meter,null,...v.crafts]);
      fill('cardbook',[v.inventory.pack35,v.inventory.cardLevels.Bar[45]]);
      fill('infernal',[...v.counts,v.inventory.coalGate??-1]);
      fillMaterial();
      status.textContent='Imported '+new Date(data.modified*1000).toLocaleString()+' · Rates and reserves remain manual.';
      render();
      undo.hidden=false;
    }catch{
      if(button.hidden||request.signal.aborted)return;
      if(applying)restore();
      status.textContent=applying?'Incomplete import. Manual inputs restored.':
        'Could not read compatible progress. '+(saved?'Previous import still active.':'Existing values kept.');
    }finally{button.disabled=false;}
  };
}
const craftedGoals={4:0,9:1,30:9,36:25,48:29};
function barFactors(s){
  const scenario=cardScenario(s);
  return scenario?Cards.tiers.map((_,level)=>Cards.effect(level,scenario.poly.Bar,scenario.scales.Bar)):[1,1.5,2];
}
function compareBarTiers(s,index,need,ore,card,n){
  const cost=Progression.oreCost(index,s.bar_craft_cost_multi);
  const known=progressInventory?.cardLevels.Bar[index];
  const rows=barFactors(s).map((mult,i)=>{
    const budget=Farm.craftBudget(s,cost,ore??0,need,mult,0);
    return [Cards.tiers[i]+(known===i?' · current':'')+' ×'+n(mult),
      !budget?'Check inputs':n(budget.needed)+' ore'+(ore==null?'':budget.short?' · short '+n(budget.short):' · covered')];
  });
  const panel=card('Craft All by card tier','Compares the same target at each tier. Polychrome and Infernal use the current Card effects and Infernal cards settings. Other bonuses stay fixed.',rows);
  add(panel,'a','Check card effects').href='#cardbook';
}
function barObjective(id,need,s,card,n){
  if(!Number.isSafeInteger(need))return card('Check progress','Enter whole bars.',[]);
  if(id===15||id===57){
    const material=id===15?'Mithril':'Tin';
    const inputs=progressFields('transmute').map(el=>el.validity.valid?el.valueAsNumber:NaN);
    const plan=Models.transmuteGoal(s,need,inputs);
    const count=x=>Number.isFinite(x)?n(x):'No yield';
    const panel=card(material+' · Transmuter','Only bars from target rocks count. Use matching rocks, card factors and screen rate in Transmuter. The average yield gives a planning estimate.',plan?[
      ['Matching rocks per screen',inputs[1]],['Mean bars per screen',plan.mean],
      ['Chance to finish on one screen',n(100*plan.chance)+'%'],
      ['Screens at mean yield',count(plan.average)],
      ['Screens · best / worst rolls',count(plan.best)+' / '+count(plan.worst)],
      ['Time at mean yield',!need?'Target met':!plan.mean?'No yield':!inputs[6]?'Enter matching screens / h':duration(plan.seconds)]
    ]:[['Forecast','Check Transmuter settings']]);
    add(panel,'a','Edit Transmuter scenario').href='#transmute';
    return;
  }
  const index=craftedGoals[id],name=Progression.materials[index];
  const [ore,,,mult,rate]=materialInputs(index);
  const cost=Progression.oreCost(index,s.bar_craft_cost_multi);
  const budget=Farm.craftBudget(s,cost,ore??0,need,mult,rate);
  const panel=card(name+' · Craft All','Counts newly crafted bars only. '+(ore!=null?'Uses your Bar crafting scenario.':
    'Select '+name+' in Bar crafting to set stock, card multiplier and gathering rate.'),budget?[
    ['Card factor',n(mult)+'×'],['Ore per craft',cost],['Paid crafts needed',budget.crafts],
    ['Ore required',budget.needed],['Surplus at minimum',budget.over],
    ...(ore==null?[]:[['Current ore',ore],['Shortfall',budget.short],['Bars from available ore',budget.output],
      ['Time to gather',!budget.short?'Ready':Number.isFinite(budget.seconds)?duration(budget.seconds):'Enter ore / h']])
  ]:[['Forecast','Check crafting inputs']]);
  const link=add(panel,'a','Edit '+name+' crafting scenario');
  link.href='#smithing';
  link.onclick=()=>{
    const select=$('bar-material');
    select.value=index;
    select.dispatchEvent(new Event('input'));
  };
  compareBarTiers(s,index,need,ore,card,n);
}
function drawProgress(id,values,s,{card,n,pct,eta}){
  const P=Progression;
  if(id==='handins')return drawHandIns(s,card,n);
  if(id==='skins'){
    const [owned,target,chests]=values;
    const plan=Catalog.skinPlan(owned,target,chests);
    if(!plan)return card('Check skin totals','Use whole counts and a target at least as high as your current total, or 0 for the next bonus.',[]);
    const {rows,goal,next,now,then,gained,extra}=plan;
    const overview=card(next?'Next bonus at '+next.count+' skins':'All skin bonuses reached',
      'The export omits the miner skin count. Enter the total from the skin menu. Existing bonuses are already included in exported stats.',[
        ['Active milestones',Math.min(owned,rows.length)+' / '+rows.length],
        ['Next bonus',next?.effect??'None'],['Skins to target',goal-owned],['New bonuses',gained.length]]);
    add(overview,'a','Check Gem Bomb yield').href='#recharge';
    const odds=x=>x===1||x>.99995?'>99.99%':(x*100).toFixed(2)+'%';
    const relic=card('Mythic rolls in '+n(chests)+' chests',
      'Each of the first seven skins moves 0.01 percentage points from Legendary to Mythic. Uses ordinary roll weights even where menu odds differ.',[
        ['Chance per chest',odds(now.p)+' to '+odds(then.p)],
        ['At least one',odds(now.any)+' to '+odds(then.any)],
        ['Expected Mythics now',now.expected],['At target',then.expected],['Extra expected',extra]]);
    add(relic,'a','Inspect the relic pool').href='#relicbook';
    for(const [name,list] of [['New at target',gained],['Beyond target',rows.filter(r=>r.count>goal)],
      ['Already reached',rows.filter(r=>!r.left)]]){
      if(list.length)card(name,'',list.map(r=>[r.count+(r.left?' (+'+r.left+')':''),r.effect]));
    }
    return;
  }
  if(id==='meters'){
    const plan=P.chestMeters(s,...values);
    if(!plan)return card('Check chest inputs','Use whole counts up to 6,000, nonnegative readings and a valid chest meter multiplier.',[]);
    const time=t=>t===null?'Outside numeric range':t===Infinity?'Enter a rate':
      t>=3600*1e6?n(t/3600)+' h':eta(Math.ceil(t));
    const [itemCount,itemProgress,relicCount,relicProgress,,hours,,,target]=values;
    const mode=plan.perHit?'Fixed damage per hit':'Measured meter gain';
    const shared=card(mode,plan.perHit?'Uses eligible damage before the meter multiplier. Each hit can fill each meter once. Assumes identical hits and immediate collection.':'Enter a measured gain per hour including boosts. Smooth flow ignores overfill, so this is an optimistic estimate.',[
      ['Exported meter multiplier',n(plan.multi)+'×'],['Meter per real hour',plan.rate],
      ['Double reward chance',pct(plan.double)],['Forecast duration',n(hours)+' h']]);
    petLink(shared,5);
    if(plan.perHit)metric(shared,'Meter per hit',n(plan.perHit));
    add(shared,'p','Assumes active meters with no freeze or prestige. A double reward counts as one fill.');
    for(const [name,row,earned,progress,link] of [
      ['Item',plan.item,itemCount,itemProgress,'chests'],['Relic',plan.relic,relicCount,relicProgress,'relicbook']
    ]){
      const panel=card(name+' chest meter',name==='Item'?'Count fills this run.':'Count lifetime fills.',[
        ['Prior fills',earned],['Next threshold',row.next],['Current progress',pct(progress/row.next)],
        ['Meter missing',row.left],['Eligible damage missing',row.left/plan.multi],
        ...(plan.perHit?[['Hits needed',row.first]]:[]),
        ['Next fill',time(row.firstSeconds)],['Time for '+n(target)+' fills',time(row.atGoal)],
        ['Fills in forecast',row.fills],['Expected chests',row.expected],
        ...(plan.perHit?[['Meter lost to overfill',row.waste]]:[]),
        ['End progress',pct(row.balance/row.following)]]);
      bar(panel,Math.min(1,row.balance/row.following));
      add(panel,'a','Check '+name.toLowerCase()+' chest rewards').href='#'+link;
    }
    return;
  }
  if(id==='descent'){
    const [highest,target,progress,,hours,tutorial]=values;
    const plan=Models.descent(s,...values);
    if(!plan)return card('Check floor progress','Use whole floors within the unlocked world, a target from the start through 132, whole progress and tutorial mode 0 or 1. Check the floor multiplier and world in your export.',[]);
    const {start,goal,cap,blocked,steps,total,reached,seconds,needed}=plan;
    const finish=t=>t===Infinity?'No clears':eta(Math.ceil(t));
    const startNote=highest?'The entered highest floor determines each requirement.':'Assumes the current export floor is the highest unlocked. Change it if you are farming earlier floors.';
    const overview=card('Floor '+start+' → '+goal,startNote,[
      ['Current in export',s.current_floor??'Unknown'],['World '+s.worlds_unlocked+' cap',cap],
      ['Requirement factor',pct(s.floor_clear_requirement_multi)],
      ['Clears to goal',total],['Time at entered rate',finish(seconds)],
      ['Floor after '+n(hours)+' h',reached],['Clears / h needed by then',needed===Infinity?'No time available':n(needed)]]);
    if(blocked)add(overview,'p','Target '+target+' requires a later world. Estimates stop at '+cap+'.');
    if(start===cap)add(overview,'p',cap===132?'Final floor reached.':'Unlock the next world to continue.');
    else if(s.current_floor!==start)add(overview,'p','Only clears on the highest unlocked floor advance it. The estimate assumes you move there and follow each unlock.');
    if(!steps.length)return;
    const next=steps[0];
    const panel=card('Next unlock · '+(start+1),'Uses credited clears per real hour, including any speed boosts. Excess progress does not carry over.',[
      ['Clears required',next.required],['Already credited',progress],['Still needed',next.left],['Time remaining',finish(next.seconds)]]);
    bar(panel,next.required?Math.min(1,progress/next.required):1);
    if(next.credited>=next.required)add(panel,'p','Threshold met. Check that the progress belongs to this floor.');
    if(tutorial)add(panel,'p','Tutorial requirement applied throughout this scenario. Recalculate after finishing the tutorial.');
    const table=add(add($(id+'-results'),'div','','scroll'),'table');
    const header=add(add(table,'thead'),'tr');
    for(const title of ['Unlock','Base','Clears left','Total','Time from start'])add(header,'th',title);
    const body=add(table,'tbody');
    for(const step of steps){
      const row=add(body,'tr');
      for(const value of [step.floor+1,step.base,n(step.left),n(step.total),finish(step.seconds)])add(row,'td',value);
    }
    return;
  }
  if(id==='smithing'){
    const [ore,bars,target,mult,rate]=values;
    const index=Number($('bar-material').value),name=P.materials[index];
    const cost=P.oreCost(index,s.bar_craft_cost_multi);
    const missing=Math.max(0,target-bars);
    const budget=Farm.craftBudget(s,cost,ore,missing,mult,rate);
    if(!budget)return card('Check crafting stats','Use a positive ore price, a free craft chance below 100% and a target within the whole ore counting range.',[]);
    const {paid,perPaid,output,needed,short,seconds,crafts,over}=budget;
    card(name+' bars','Ore costs use the exported craft factor. Single crafts include extra attempts from free rolls.',[
      ['Base ore per craft',P.oreCost(index,1)],['Discounted ore per craft',cost],
      ['Paid crafts',paid],['Ore left',ore%cost],['Mean bars per paid craft',perPaid],
      ['Expected single-craft output',paid*perPaid],['Estimated Craft All output',output]]);
    card('Target budget','Estimates use average Craft All output. Enter an ore rate to estimate gathering time.',[
      ['Remaining bars',missing],['Minimum paid crafts',crafts],['Surplus at minimum',over],
      ['Ore needed',needed],['Additional ore',short],
      ['Time to gather',seconds===0?'Ready':rate>0?eta(seconds):'Enter rate']]);
    compareBarTiers(s,index,missing,ore,card,n);
    for(const [j,start] of [0,26,46,66].entries()){
      card('World '+(j+1),'Ore per craft at your current discount.',
        P.materials.slice(start,[26,46,66,86][j]).map((key,i)=>[key,P.oreCost(start+i,s.bar_craft_cost_multi)]));
    }
    return;
  }
  if(id==='artifacts')return drawArtifacts(values,s,{card,n});
  if(id==='prestige'){
    const [level,xp,goal,rate]=values,cap=s.xp_level_cap;
    if(!Number.isInteger(level)||!Number.isInteger(goal)||level>cap||goal<level||goal>cap||goal>1000){
      card('Level range','Choose a whole current and target level up to the exported cap of '+cap+'.',[]);return;
    }
    const threshold=l=>P.xpThreshold(l,s.obelisk_level);
    const pp=l=>P.prestige(l,s.prestige_point_multi,s.obelisk_level);
    const delta=Math.max(0,threshold(goal)-xp);
    const mismatch=xp<threshold(level)||(level<cap&&xp>=threshold(level+1));
    card('Mining XP',mismatch?'XP does not match the entered level. Use total XP for this prestige.':'XP thresholds accumulate rounded level costs.',
      [['Level cap',cap],['XP at current level',threshold(level)],['Next threshold',level===cap?'Cap reached':threshold(level+1)],['Target threshold',threshold(goal)],['XP remaining',delta],['Time to target',rate>0?eta(delta/rate*3600):'Enter XP / hour']]);
    const prestigePanel=card('Prestige now or later','Requires level 20. Each level above 200 adds another 5% to the base multiplier.',
      [['Now',pp(level)],['At target',pp(goal)],['Additional points',pp(goal)-pp(level)],['Extra points / h of waiting',rate>0&&delta>0?(pp(goal)-pp(level))*rate/delta:'—']]);
    add(prestigePanel,'a','Plan artifact costs').href='#artifacts';
    add(prestigePanel,'br');petLink(prestigePanel,8);
    const milestones=[level+1,level+5,level+10,20,100,200,201,goal,cap];
    card('Milestones','Total XP required · prestige points at current multiplier',
      [...new Set(milestones)].filter(x=>x>=level&&x<=cap).sort((a,b)=>a-b).map(x=>['Level '+x,n(threshold(x))+' · '+n(pp(x))+' PP']));
  }
  if(id==='regular'){
    const [level,world]=values;
    if(!Number.isInteger(level)||!Number.isInteger(world)||world>4||level>400){
      card('Upgrade gates','Use whole levels from 1 to 400 and worlds from 1 to 4.',[]);return;
    }
    const rows=P.upgradeList(s,level,world);
    if(rows.some(r=>!Number.isFinite(r.owned))){
      card('Incomplete upgrade export','This version expects all 92 regular upgrade levels.',[]);return;
    }
    const open=rows.filter(r=>r.ready&&r.remaining);
    const upcoming=rows.filter(r=>r.zone<=world&&r.gate>level);
    const title=r=>'#'+r.id+' '+r.name;
    const overview=card('Regular upgrades','XP and world gates only. Grade and stock requirements can limit purchases. Enter your current level to check availability.',
      [['Pickaxe level',s.regular_upgrades_array[0]],['At modeled cap',rows.filter(r=>!r.remaining).length],['Eligible with levels left',open.length],
       ['Next XP gate',upcoming.length?'Lv '+upcoming[0].gate+' · '+upcoming[0].name:'None in selected worlds']]);
    add(overview,'a','Check bar crafting costs').href='#smithing';
    add(overview,'br');petLink(overview,1);
    card('Available by level','Current level / modeled cap · listed step size per upgrade.',
      open.length?open.map(r=>[title(r),r.owned+' / '+r.cap+' · '+r.step+r.unit]):[['Remaining upgrades','None']]);
    const totals={};
    const amount=(key,v)=>{
      const stock=progressInventory?.[key];
      const need=stock==null?'':stock>=v?' · Covered':' · Short '+n(v-stock);
      return n(v)+' '+key+(key==='Gold'?'':' bars')+need;
    };
    const next=[];
    for(const r of open){
      if(!r.owned){next.push([title(r),'Unlock first']);continue;}
      const costs=P.upgradeCost(s,r.id,r.owned);
      next.push([title(r),Object.entries(costs).map(([k,v])=>amount(k,v)).join(' + ')]);
      for(let lvl=r.owned;lvl<r.cap;lvl++){
        for(const [k,v] of Object.entries(P.upgradeCost(s,r.id,lvl)))totals[k]=(totals[k]??0)+v;
      }
    }
    if(next.length)card('Next level costs','Estimates at current discounts. Each row is evaluated separately.',next);
    if(Object.keys(totals).length)card('Materials to cap open upgrades','Currently owned upgrades only. Assumes fixed discounts and caps throughout the plan.',
      Object.entries(totals).map(([k,v])=>[k,amount(k,v)]));
    for(const zone of [1,2,3,4]){
      const group=rows.filter(r=>r.zone===zone);
      card('World '+zone+' · '+group.length+' upgrades','Caps include the exported levels of upgrades 21 and 44, except on the cap upgrades themselves.',
        group.map(r=>[title(r)+' · Lv '+r.gate,r.owned+' / '+r.cap+(r.remaining?r.ready?' · Open':' · Locked':' · Max')]));
    }
  }
  if(id==='gemshop'){
    const [balance,reserve,rate,...qty]=values;
    const status=gemSelects.map(id=>$(id).value);
    const plan=P.gemPlan(s,balance,reserve,qty,status);
    if(plan.error)return card('Check Gem shop',plan.error,[]);
    const {spend,upgradeCost,unlockCost,total,all,remaining,shortage,balanceAfter,rows}=plan;
    const wait=missing=>!missing?'Ready':rate>0?eta(Math.ceil(missing/rate*3600)):'Enter net income';
    const gap=Math.max(0,all+unlockCost+reserve-balance);
    card('Shared budget · '+(shortage?'Short '+n(shortage):'Covered'),'Includes all requested levels, selected unlocks and your reserve. Time assumes constant net gem income.',[
      ['Spendable now',spend],['Planned upgrades',upgradeCost],['Planned unlocks',unlockCost],
      ['Total purchases',total],['Balance after purchases',balanceAfter<0?'Insufficient gems':balanceAfter],
      ['Reserve',reserve],['Still needed',shortage],['Time to afford plan',wait(shortage)],['Unallocated after reserve',remaining]]);
    card('Max all six upgrades','Includes selected one-time unlocks only. The chest meter base cap rises from 2 to 5 in World 2.',[
      ['Exported cap increase',s.gem_upgrade_cap_increase],['All remaining upgrade levels',all],
      ['Total with selected unlocks',all+unlockCost],['Missing including reserve',gap],['Time to afford all',wait(gap)]]);
    const labels={unknown:'Unknown',owned:'Owned',missing:'Missing',plan:'Planned'};
    const unlocks=card('One-time unlocks','Use the ownership menu above to include an unlock. Only entries marked Planned count toward costs.',
      P.gemUnlocks.map(([name,price,effect],i)=>[name+' · '+effect,labels[status[i]]+' · '+n(price)+' gems']));
    add(unlocks,'a','Compare bomb refills').href='#recharge';
    for(const {id,name,level,price,left,cost,cap,add:count,after,extra} of rows){
      const effect=l=>[n(1+l*.2)+'×',n(5**l)+'×',n(l+1)+' rolls',n(1+l)+'×',n(1+l*.2)+'× / +'+n(l*10)+' capacity','+'+l+' slots'][id];
      card(name+' · '+level+' / '+cap,left?'Isolated upgrade effect. Extra levels use the unallocated budget independently.':'At cap.',
        [['Gems / level',price],['To max from now',cost],['Planned levels',count],['Planned cost',price*count],
         ['Current effect',effect(level)],['At level '+after,effect(after)],['Extra levels affordable',extra]]);
    }
  }
  if(id==='relicplan'){
    const [earned,meter,rate,...crafts]=values;
    if(![earned,...crafts].every(Number.isSafeInteger)||earned>6000){
      card('Check inputs','Use whole counts and at most 6,000 earned chests.',[]);return;
    }
    const req=P.relicRequirement(earned),left=Math.max(0,req-meter);
    const meterPanel=card('Relic chest meter','Use your measured meter gain per real hour, including current multipliers.',
      [['Required',req],['Filled',pct(meter/req)],['Remaining',left],['Time to next',rate>0?eta(left/rate*3600):'Enter meter rate'],['Following threshold',P.relicRequirement(earned+1)]]);
    add(add(meterPanel,'p'),'a','Forecast both chest meters').href='#meters';
    add(meterPanel,'a','Check relic odds and unlocks').href='#relicbook';
    add(add(meterPanel,'p'),'a','Plan artifact upgrades').href='#artifacts';
    const idolPanel=card('Idol summons','Enter prior paid summons per rarity. Each price is capped at 999 fragments.',
      crafts.map((count,i)=>[progressInputs.relicplan[i+3][0].replace(' crafts',''),n(P.idolCost(count,i))]));
    const plan=add(idolPanel,'button','Use these counts in Idol effects');
    plan.onclick=()=>{
      const inputs=progressFields('idolbook');
      crafts.forEach((value,i)=>inputs[5+i*2].value=value);
      location.hash='idolbook';
    };
  }
  if(id==='infernal'){
    const caps=P.cardCaps;
    const inputs=cardUnlockInputs();
    values=values.slice(0,caps.length);
    if(![-1,0,1].includes(inputs.coalGate)){card('Coal upgrade 11','Use 0 for locked, 1 for unlocked or -1 if unknown.',[]);return;}
    if(values.some((v,i)=>v>caps[i])){
      card('Check counts','Entered counts exceed the available cards.',caps.map((cap,i)=>[P.categories[i],cap]));return;
    }
    if(!values.every(Number.isSafeInteger)){card('Card counts','Use non-negative whole numbers.',[]);return;}
    const factors=P.infernal(s,values);
    card('Card gates','General rolls start at Obelisk 15. Polychrome requires skill node 39. Bomb cards end at Polychrome.',[
      ['Card rolls',s.obelisk_level>=15?'Unlocked':'Locked'],
      ['Polychrome',s.skill_tree_nodes_array?.[39]>=1?'Unlocked':'Locked'],
      ['Infernal count',values.reduce((sum,c)=>sum+c,0)+' / '+caps.reduce((sum,c)=>sum+c,0)]]);

    const gates=P.categories.map(key=>P.gate(s,key,inputs));
    const available=gates.map(([ok])=>ok);
    card('Category requirements','Enter generator level under Idol effects. Use -1 for unknown levels. The coal upgrade level is separate from the Drone card count.',
      gates.map(([ok,rule],i)=>[P.categories[i],(ok===null?'Unknown':ok?'Met':'Locked')+' · '+rule]));
    card('Infernal scaling · '+values.reduce((a,b)=>a+b,0)+' cards','Enter card counts at level 4 or higher. Fish and legendary fish start from the export. Remaining counts default to zero.',
      factors.map(({name,value},i)=>[name,n(value)+'×'+(available[i]?'':available[i]===null?' · Check unlock':' · Locked')]));
    card('One more card','Relative scaling gain in the same category, assuming it is unlocked. General card gates also apply.',
      factors.map(({name,gain},i)=>[name,values[i]>=caps[i]?'Max':available[i]===null?'Check unlock':!available[i]?'Locked':pct(gain)]));
  }
}
