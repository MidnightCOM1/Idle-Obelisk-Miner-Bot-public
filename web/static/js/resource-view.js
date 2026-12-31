'use strict';
const resourcePages={coalshop:'Coal upgrades',veins:'Vein zones',generator:'Fuel & generator',gild:'Gilding',tributes:'Fish tributes'};
const resourceInputs={
  veins:[['Screens cleared / h',1000],['Target units',1000,1],['Legacy unlock (0 or 1)',0],['Base units per find',1],['Zone card multiplier',1,1]],
  generator:[['Generator level',1,1],['Levels to gain',1,1],['Fuel on hand',0],['Coal on hand',0],['Gems available',0],['Gem reserve',0]],
  gild:[['Gems available',0],['Prestige points',0],['Gold available',0],['Gem reserve',0]],
  coalshop:[['Generator level',1,1],['Coal on hand',0],['Current upgrade level',0]],
  tributes:[['Dock power',100],['Eligible rolls',1000],...Array.from({length:5},()=>['On hand',0])]
};
function initResourcePlan(id,controls){
  if(id==='coalshop'){
    const pick=add(add(controls,'label','Upgrade '),'select');pick.id='coalshop-pick';
    Resources.upgrades.forEach((row,i)=>pick.add(new Option(row.name,i)));
    controls.prepend(pick.parentElement);
    pick.oninput=()=>progressFields('coalshop')[2].value=progressInventory?.coalLevels[Number(pick.value)]??0;
  }
  if(id==='tributes')controls.addEventListener('input',e=>{
    if(e.target.id==='tributes-pick')setTributeFields(true);
  });
  if(id==='gild'){
    const pick=cardPicker(controls,'gild-card',Rolls.sizes);
    controls.prepend(pick.parentElement);
  }
  if(id==='veins'||id==='tributes'){
    const veins=id==='veins';
    const pick=add(add(controls,'label',veins?'Vein zone ':'Legendary fish '),'select');
    pick.id=id+'-pick';
    const names=veins?Telescope.veins:Cards.legendary.map(row=>row[0]);
    names.forEach((name,i)=>pick.add(new Option(name,i)));
    controls.prepend(pick.parentElement);
  }
}
function drawResourcePlan(id,values,s,h,{card,n,pct,eta}){
  const inv=progressInventory;
  if(id==='veins'){
    const [rate,target,legacy,base,cardMulti]=values,i=Number($('veins-pick').value);
    if(![0,1].includes(legacy)||!(s.ores_per_screen>0)||
      ![s.vein_researched_array,s.vein_2x_spawn_array].every(Number.isInteger)||
      !Number.isFinite(s.vein_spawn_rate_multi)){
      card('Check inputs','Use a compatible stats export and enter 0 or 1 for the legacy unlock.',[]);return;
    }
    const zone=Resources.vein(s,i,legacy);
    const payout=Resources.veinYield(s,base,cardMulti);
    if(!Number.isFinite(payout.mean))return card('Vein yield','Load an export with vein income and variant multipliers.',[]);
    const perHour=rate*zone.mean,expected=h*perHour;
    const ores=Progression.materials.filter((_,k)=>Resources.zone(k)===i);
    const status=r=>r.doubled?'Double spawn':r.unlocked?'Researched':'Locked';
    const info=card(Telescope.veins[i]+' · '+status(zone),'Assumes every rock belongs to this zone. Enter measured screen throughput including speed. The legacy flag applies only below Obelisk 19.',
      [['Ores',ores.join(', ')],['Spawn per rock',pct(zone.chance)],['At least one per screen',pct(zone.perScreen)],
       ['Veins per screen',zone.mean],['Expected finds / h',perHour],
       ['Mean units per find',payout.mean],['Units / h',perHour*payout.mean],
       ['Time to target units',eta(perHour*payout.mean>0?target*3600/(perHour*payout.mean):Infinity)]]);
    if(!zone.unlocked){
      const after=Resources.vein({...s,obelisk_level:Math.max(19,s.obelisk_level),vein_researched_array:i+1},i);
      const units=rate*after.mean*payout.mean;
      card('After unlock','Uses the current bonuses and screen rate. Research time is excluded.',
        [['Units / h',units],['Time to target units',eta(units>0?target*3600/units:Infinity)]]);
    }
    add(info,'a','Compare mining yields').href='#mining';
    add(info,'br');
    add(info,'a','Check research costs').href='#research';
    const gold=expected*payout.golden,rainbow=expected*payout.rainbow;
    card('Expected finds over '+n(h)+' h','Rainbow requires Golden. Gleaming rolls independently. Counts overlap and exclude forced conversions. Enter the card multiplier for the selected zone and the base yield before bonuses.',
      [['Total inventory units',expected*payout.mean],['All finds',expected],['Golden incl. Rainbow',gold],['Rainbow',rainbow],['Gleaming',expected*payout.gleaming]]);
    card('All 21 zones','Chance per rock and expected finds per hour before income multipliers.',
      Telescope.veins.map((name,j)=>{
        const r=Resources.vein(s,j,legacy);
        return [name+' · '+status(r),r.unlocked?pct(r.chance)+' · '+n(rate*r.mean)+'/h':'Research required'];
      }));
    return;
  }
  if(id==='generator'){
    const [g,steps,fuel,coal,gems,reserve]=values;
    if(!values.every(Number.isInteger)||g+steps>200||steps>100||!(s.coal_generation_seconds>0&&s.game_speed_multi>0)){
      card('Check inputs','Use whole amounts, up to 100 steps and a target up to 200 in this simulation.',[]);return;
    }
    const r=Resources.generator(s,g,steps,fuel,coal,gems,reserve);
    const unit=Resources.price(s,g),available=Math.max(0,gems-reserve);
    const period=s.coal_generation_seconds/s.game_speed_multi;
    const capacity=Models.coalCapacity(s,g);
    card('Generator '+g+' → '+(g+steps),'Craft each shortfall just before upgrading. Costs exclude new production and drone consumption.',
      [['Fuel required',r.fuel],['Fuel to craft',r.required],['Fuel left',r.stock],['Coal required',inventoryCost(r.coalCost,coal,n)],
       ['Gems required',inventoryCost(r.gemCost,available,n)],['Affordable levels',r.rows.filter(row=>row.covered).length]]);
    const panel=card('Fuel crafting','Hephaestus reduces the coal cost at generator level 31 when owned. Saving a refill does not discount crafting.',
      [['One fuel',unit+' coal + 5 gems'],['Craftable now',Math.min(Math.floor(coal/unit),Math.floor(available/5))],
       ['Coal cap',capacity],['Production / h',g*3600/period],['Target production / h',(g+steps)*3600/period],
       ['Time to fill without use',eta(Math.ceil(Math.max(0,capacity-coal)/g)*period)]]);
    add(panel,'a','Compare coal upgrades').href='#coalshop';
    add(panel,'span',' · ');
    add(panel,'a','Plan suit XP').href='#grades';
    card('Upgrade steps','Coverage is cumulative after the gem reserve.',
      r.rows.map(row=>['Level '+row.level+' · '+n(row.cost)+' fuel','Craft '+n(row.crafts)+' · '+(row.covered?'Covered':'Short')]));
    const fraction=1-Models.prob(s.coal_fuel_save_chance);
    const suits=Models.suits.filter(name=>s['is_drone_'+name+'_equipped']);
    const rows=suits.map(name=>[name,3600*h* fraction/Models.suitSeconds(s,name)]);
    const use=rows.reduce((sum,row)=>sum+row[1],0);
    card('Equipped suits · '+n(h)+' h','Average fuel consumption if every equipped suit stays fueled. Excludes upgrades and fuel already loaded.',
      [...rows,['Expected fuel used',use],['Equivalent coal',use*unit],['Equivalent gems',use*5],
       ['Coal generated before storage cap',Math.floor(3600*h/period)*g]]);
    return;
  }
  if(id==='gild'){
    const [gems,pp,gold,reserve]=values;
    const picker=$('gild-card'),[key,index]=picker.value.split('_'),i=Number(index);
    const levels=key==='Fish'?s.fishing_regular_card_array:key==='Legendary fish'?s.fishing_legendary_card_levels_array:
      inv?.cardLevels[key];
    const l=levels?.[i],stock={gems:Math.max(0,gems-reserve),gold,pp};
    const price=Resources.gild(key,i);
    const costs=r=>[['Gems',inventoryCost(r.gems,stock.gems,n)],['Prestige points',inventoryCost(r.pp,pp,n)],
      ['Gold',inventoryCost(r.gold,gold,n)]];
    const note=l==null?'Price preview. Check that you own a regular card.':l===0?'Acquire the card first.':
      l>1?'Already upgraded. Historical price only.':'Regular card. All three costs must be covered together.';
    card(picker.selectedOptions[0].text+' · '+(Cards.tiers[l]??'Tier unknown'),note,costs(price));
    const total={gold:0,pp:0,gems:0},rows=[];
    for(const [j,level] of (levels??[]).entries()){
      if(level!==1)continue;
      const r=Resources.gild(key,j);
      for(const field of Object.keys(total))total[field]+=r[field];
      rows.push([picker.querySelector('option[value="'+key+'_'+j+'"]').text,
        n(r.gems)+' gems · '+n(r.pp)+' PP']);
    }
    if(levels?.some(Number.isInteger)){
      card('All regular cards in this group · '+rows.length,'The gem reserve is deducted once.',costs(total));
      if(rows.length)card('Available to gild','Each card also costs 25 million gold.',rows);
    }
    return;
  }
  if(id==='coalshop'){
    const [g,coal,level]=values,i=Number($('coalshop-pick').value);
    const row=Resources.upgrades[i],r=Resources.upgrade(s,row,level,coal);
    if(!values.every(Number.isInteger)||level>r.cap){
      card('Check inputs','Use whole amounts and an upgrade level up to '+r.cap+'.',[]);return;
    }
    card(row.name,'The generator requirement and available coal both limit purchases.',
      [['Generator required',row.generator],['Current level',level+' / '+r.cap],
       ['Next price',r.next?inventoryCost(r.next,coal,n):'Max'],['Affordable levels',g>=row.generator?r.steps:0],
       ['Coal to cap',inventoryCost(r.total,coal,n)]]);
    card('Coal upgrades','Each row shows the required generator level and starting price.',
      Resources.upgrades.map(u=>[u.name,'G'+u.generator+' · '+n(u.price)+' coal'+(g<u.generator?' · Locked':'')]));
    return;
  }
  const i=Number($('tributes-pick').value),level=s.fishing_legendary_tribute_levels_array?.[i];
  const [power,rolls,...manual]=values;
  if(!Number.isSafeInteger(rolls)||!Number.isInteger(level)||level<0||level>3){
    card('Check inputs','Load a full fishing export and use whole eligible rolls.',[]);return;
  }
  const rating=Models.rating(i,3,s.obelisk_level);
  const r=Resources.legend(s,i,power,rating,v=>Models.gameRound(v,s.obelisk_level));
  const panel=card(Cards.legendary[i][0]+' · '+['Not caught','Caught','First tribute','Both tributes'][level],
    'Enter total dock power and eligible rolls. Requires all four species at Polychrome or better and rounded power of at least 100%.',
    [['Dock',Tackle.docks[i]],['Polychrome or better',r.ready+' / 4'],['Fourth species rating',rating],
     ['Power coverage',r.percent+'%'],['Chance per roll',pct(r.p)],['At least one catch',pct(-Math.expm1(rolls*Math.log1p(-r.p)))]]);
  add(panel,'a','Check assigned power').href='#docks';
  const prices=Resources.tributes[i],next=prices.find(t=>t.level>level);
  for(const t of prices){
    const rows=t.costs.map(({currency,id,amount},j)=>{
      const key=tributeCurrency(currency,id);
      const stock=t===next?manual[j]:null;
      return [key,inventoryCost(Number(amount),stock,n)];
    });
    card('Tribute '+(t.level-1)+' · '+(t.level<=level?'Complete':level===0?'Catch first':t===next?'Next':'Later'),
      t.effects.join(' · '),rows);
  }
  if(next)card('Total remaining','Combined cost from your current level. The input balances apply to the next tribute only.',
    Resources.tributeCosts(level,prices).map(row=>[tributeCurrency(row.currency,row.id),n(Number(row.amount))]));
}
function tributeCurrency(currency,i){
  return {star:Milestones.stars[i]?.name+' stars',bar:Progression.materials[i]+' bars',
    vein:Telescope.veins[i]+' veins',fish:Tackle.species[i],gems:'Gems'}[currency];
}
function setTributeFields(reset){
  const i=Number($('tributes-pick').value),level=stats.fishing_legendary_tribute_levels_array?.[i]??0;
  const next=Resources.tributes[i].find(t=>t.level>level);
  const pick=$('tributes-pick');
  const current=i+'-'+(next?.level??'done');
  if(reset==='changed')reset=pick.dataset.costKey!==current;
  pick.dataset.costKey=current;
  const inputs=progressFields('tributes');
  const inv=progressInventory;
  inputs.slice(2).forEach((input,j)=>{
    input.parentElement.hidden=!next;
    input.disabled=!next;
    if(!next){input.value=0;return;}
    const {currency,id}=next.costs[j];
    input.parentElement.firstChild.textContent=tributeCurrency(currency,id)+' on hand';
    if(reset)input.value=({star:inv?.stars[id],bar:inv?.[Progression.materials[id]],vein:inv?.veins[id],
      fish:inv?.fish[id],gems:inv?.gems}[currency])??0;
  });
}
