'use strict';
const progressPages={smithing:'Bar crafting',prestige:'Prestige',regular:'Upgrades',gemshop:'Gem shop',relicplan:'Relics & idols',infernal:'Infernal cards'};
const progressInputs={
  smithing:[['Ore available',10000],['Bars owned',0],['Target bars',100000],['Card multiplier',1,1],['Ore per hour',0]],
  regular:[['Mining level',1,1],['World reached',1,1]],
  prestige:[['Mining level',1,1],['XP since prestige',0],['Target level',20,1],['Measured XP / hour',0]],
  gemshop:[['Gems available',0],['Keep in reserve',0]],
  relicplan:[['Relic chests earned',0],['Meter progress',0],['Meter gain / hour',0],['Tier 1 levels above first',0],
    ...['Common','Rare','Epic','Legendary','Mythic','Divine'].map(name=>[name+' crafts',0])],
  infernal:Progression.categories.map(name=>[name,0])
};
const importPages=new Set(['chests','vip','recharge','items','petquests','statues',...Object.keys(worldPages),...Object.keys(obeliskPages),'stickers','gifts','golden','arch',...Object.keys(arcanaPages),...Object.keys(digPages),...Object.keys(resourcePages),...Object.keys(progressPages),'cardbook','rolls','docks','power','grades','relicbook','challenges','starlevels','fishboard','telescope','tackle','skills','contracts','workshop']);
function inventoryCost(total,stock,n){
  if(stock==null)return n(total);
  return n(total)+(stock>=total?' · Covered':' · Short '+n(total-stock));
}
const progressFields=id=>Array.from(document.querySelectorAll('#'+id+' input'));
let loadedFish=false,progressInventory=null;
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
let resetRankProgress=()=>{};
function connectProgress(){
  const button=$('progress-import'),status=$('progress-status');
  let saved=null,controller=null;
  const all=()=>[...importPages].flatMap(progressFields);
  const picks=['chest-item','petquests-pick','statues-pick','research-zone','research-double','research-world','bh-slot-0','bh-slot-1','bh-slot-2','stickers-pick',...Object.keys(arcanaPages).map(id=>id+'-pick'),'digshop-pick','veins-pick','tributes-pick','coalshop-pick','gild-card','roll-card','roll-stage','challenges-pick','grade-suit','bar-material','starlevels-pick','contracts-pick','skills-pick','fishboard-pick','tackle-pick','telescope-pick','workshop-pick'];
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
  function fillMaterial(){
    const name=Progression.materials[Number($('bar-material').value)];
    const inputs=progressFields('smithing');
    inputs[0].value=progressInventory?.ores[name]??0;
    inputs[1].value=progressInventory?.[name]??0;
  }
  let selections=null;
  $('bar-material').addEventListener('input',()=>{
    if(progressInventory)fillMaterial();
  });
  resetRankProgress=(previous,next)=>{
    if(!previous)return;
    const fields=saved?all():[];
    progressFields('petquests').slice(6).forEach((input,i)=>{
      if(previous[i]===next?.[i])return;
      input.value=0;
      if(saved)saved[fields.indexOf(input)]='0';
    });
  };
  function restore(){
    controller?.abort();
    if(saved)all().forEach((input,i)=>input.value=saved[i]);
    if(selections)picks.forEach((id,i)=>$(id).value=selections[i]);
    if(progressInventory){
      for(const id of importPages)clear(id+'-results');
      clear('arch-skills');clear('arch-levels');
    }
    selections=null;saved=null;progressInventory=null;
    setTributeFields(false);
    status.textContent='';
    if(importPages.has(active))render();
  }
  new MutationObserver(()=>{if(button.hidden)restore();}).observe(button,{attributeFilter:['hidden']});
  button.onclick=async()=>{
    if(button.hidden||button.disabled)return;
    button.disabled=true;
    controller=new AbortController();
    try{
      const response=await fetch('/api/save?source=phone',{signal:controller.signal,cache:'no-store'});
      if(!response.ok)throw Error();
      const data=await response.json();
      const v=Progression.readProgress(data.rows);
      if(button.hidden||controller.signal.aborted)return;
      progressInventory=v.inventory;
      saved??=all().map(input=>input.value);
      selections??=picks.map(id=>$(id).value);
      for(const id of Object.keys(arcanaPages))fillArcana(id,true);
      fill('petquests',[null,null,null,v.inventory.cardLevels.Misc[46]??0,v.gems,null,
        ...v.inventory.petXP.map((xp,i)=>v.inventory.petRanks[i]===stats.pet_quest_array?.[i]?xp??0:0)]);
      importStatueStock(v.inventory);
      importWorlds(v.inventory,fill);
      importObelisk(v.inventory);
      fillStars();
      fillMaterial();
      fillGrade();
      fill('starlevels',[null,null,null,v.inventory.orionCard]);
      const unit=Resources.price(stats,v.inventory.generator);
      fill('power',[v.inventory.generator,null,unit,null,v.inventory.coal]);
      fill('grades',[null,null,null,unit]);
      fill('veins',[null,null,v.inventory.legacy]);
      const arch=v.inventory.arch;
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
      fill('coalshop',[v.inventory.generator,v.inventory.coal,v.inventory.coalLevels[Number($('coalshop-pick').value)]]);
      setTributeFields(true);
      function fill(id,items){
        const inputs=progressFields(id);
        items.forEach((value,i)=>{if(value!=null)inputs[i].value=value;});
      }
      fill('prestige',[v.level,v.xp,Math.min(stats.xp_level_cap??v.level+1,v.level+1)]);
      fill('gemshop',[v.gems]);
      fill('skills',[v.inventory.skills]);
      fill('relicbook',[v.inventory.challenge,v.inventory.skinCount,v.inventory.arcana.chests[0],null,
        v.inventory.arcana.chests[1],v.inventory.arcana.chests[2]]);
      if(Number.isInteger(v.inventory.challenge)&&v.inventory.challenge<Catalog.goals.length){
        $('challenges-pick').value=v.inventory.challenge;
        fill('challenges',[v.inventory.challengeProgress??0]);
      }
      fill('contracts',[v.inventory.contracts]);
      fill('fishboard',v.inventory.tokens);
      fill('regular',[v.level]);
      fill('relicplan',[v.earned,v.meter,null,v.upgrades,...v.crafts]);
      fill('cardbook',[v.inventory.pack35,v.inventory.cardLevels.Bar[45]]);
      fill('infernal',v.counts);
      status.textContent='Imported '+new Date(data.modified*1000).toLocaleString()+' · Rates and reserves remain manual.';
      render();
    }catch{
      if(!button.hidden)status.textContent='Could not read compatible progress. Existing values kept.';
    }finally{button.disabled=false;}
  };
}
function drawProgress(id,values,s,{card,n,pct,eta}){
  const P=Progression;
  if(id==='smithing'){
    const [ore,bars,target,mult,rate]=values;
    const index=Number($('bar-material').value),name=P.materials[index];
    const cost=P.oreCost(index,s.bar_craft_cost_multi);
    const paid=Math.floor(ore/cost),free=Farm.p(Math.floor(s.free_craft_chance));
    const perPaid=Farm.craft(s)*mult/(1-free);
    const bulk=Farm.craft(s,true)*mult/(1-Farm.p(s.free_craft_chance));
    if(!(cost>=1&&perPaid>0&&bulk>0&&Number.isFinite(perPaid+bulk))){
      card('Check crafting stats','A positive ore cost and a free craft chance below 100% are required.',[]);return;
    }
    const missing=Math.max(0,target-bars);
    const needed=cost*Math.ceil(missing/bulk),short=Math.max(0,needed-ore);
    card(name+' bars','Ore costs use the exported craft factor. Single crafts include extra attempts from free rolls.',[
      ['Base ore per craft',P.oreCost(index,1)],['Discounted ore per craft',cost],
      ['Paid crafts',paid],['Ore left',ore%cost],['Mean bars per paid craft',perPaid],
      ['Expected single-craft output',paid*perPaid],['Estimated Craft All output',Math.floor(paid*bulk)]]);
    card('Target budget','Estimates use average Craft All output. Enter an ore rate to estimate gathering time.',[
      ['Remaining bars',missing],['Ore needed',needed],['Additional ore',short],
      ['Time to gather',short===0?'Ready':rate>0?eta(short*3600/rate):'Enter rate']]);
    for(const [j,start] of [0,26,46,66].entries()){
      card('World '+(j+1),'Ore per craft at your current discount.',
        P.materials.slice(start,[26,46,66,86][j]).map((key,i)=>[key,P.oreCost(start+i,s.bar_craft_cost_multi)]));
    }
    return;
  }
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
    card('Prestige now or later','Requires level 20. Each level above 200 adds another 5% to the base multiplier.',
      [['Now',pp(level)],['At target',pp(goal)],['Additional points',pp(goal)-pp(level)],['Extra points / h of waiting',rate>0&&delta>0?(pp(goal)-pp(level))*rate/delta:'—']]);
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
    const [balance,reserve]=values,spend=Math.max(0,balance-reserve);
    const shop=P.gemShop(s);
    const total=shop.reduce((v,row)=>v+row.cost,0);
    card('Gem budget','Each row below uses the same budget independently. No purchases are made.',
      [['Spendable',spend],['All remaining levels',total],['Missing after reserve',Math.max(0,total-spend)],['Balance after maxing',balance>=total?balance-total:'Insufficient gems']]);
    for(const {id,name,level,price,left,cap,cost} of shop){
      const qty=Math.min(left,Math.floor(spend/price)),after=level+qty;
      const effect=l=>[n(1+l*.2)+'×',n(5**l)+'×',n(l+1)+' rolls',n(1+l)+'×',n(1+l*.2)+'× / +'+n(l*10)+' capacity','+'+l+' slots'][id];
      card(name+' · '+level+' / '+cap,left?'Isolated upgrade effect, before other bonuses.':'At cap.',
        [['Gems / level',price],['To max',cost],['Affordable levels',qty],['Current effect',effect(level)],['After purchase',effect(after)]]);
    }
  }
  if(id==='relicplan'){
    const [earned,meter,rate,upgrades,...crafts]=values;
    if(![earned,upgrades,...crafts].every(Number.isSafeInteger)||earned>6000){
      card('Check inputs','Use whole counts and at most 6,000 earned chests.',[]);return;
    }
    const req=P.relicRequirement(earned),left=Math.max(0,req-meter);
    const meterPanel=card('Relic chest meter','Use your measured meter gain per real hour, including current multipliers.',
      [['Required',req],['Filled',pct(meter/req)],['Remaining',left],['Time to next',rate>0?eta(left/rate*3600):'Enter meter rate'],['Following threshold',P.relicRequirement(earned+1)]]);
    add(meterPanel,'a','Check relic odds and unlocks').href='#relicbook';
    card('Tier 1 artifacts','Sum each owned artifact’s levels beyond its first level. This cost grows by one with each further upgrade.',
      [['Next level',10+upgrades],['Next 5 levels',5*(10+upgrades)+10],['Next 10 levels',10*(10+upgrades)+45]]);
    card('Idol summons','Enter prior crafts per rarity. These are raw price factors before any UI rounding. Each is capped at 999.',
      crafts.map((count,i)=>[progressInputs.relicplan[i+4][0].replace(' crafts',''),n(P.idolCost(count,i))]));
  }
  if(id==='infernal'){
    const caps=P.cardCaps;
    if(values.some((v,i)=>v>caps[i])){
      card('Check counts','Entered counts exceed the available cards.',caps.map((cap,i)=>[P.categories[i],cap]));return;
    }
    if(!values.every(Number.isSafeInteger)){card('Card counts','Use non-negative whole numbers.',[]);return;}
    const factors=P.infernal(s,values);
    card('Card gates','General rolls start at Obelisk 15. Polychrome requires skill node 39. Bomb cards end at Polychrome.',[
      ['Card rolls',s.obelisk_level>=15?'Unlocked':'Locked'],
      ['Polychrome',s.skill_tree_nodes_array?.[39]>=1?'Unlocked':'Locked'],
      ['Infernal count',values.reduce((sum,c)=>sum+c,0)+' / '+caps.reduce((sum,c)=>sum+c,0)]]);

    const available=P.categories.map(key=>P.gate(s,key,progressInventory)[0]);
    card('Infernal scaling · '+values.reduce((a,b)=>a+b,0)+' cards','Enter card counts at level 4 or higher. Fish and legendary fish start from the export. Remaining counts default to zero.',
      factors.map(({name,value},i)=>[name,n(value)+'×'+(available[i]?'':available[i]===null?' · Check unlock':' · Locked')]));
    card('One more card','Relative scaling gain in the same category, assuming it is unlocked. Check coal upgrade 11 for drones and active idols for archaeology and misc.',
      factors.map(({name,gain},i)=>[name,values[i]>=caps[i]?'Max':pct(gain)]));
  }
}
