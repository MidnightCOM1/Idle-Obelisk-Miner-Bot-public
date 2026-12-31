'use strict';
const resourcePages={checkin:'Next check',away:'Offline banks',refuels:'Fuel coverage',coalshop:'Coal upgrades',veins:'Vein zones',generator:'Fuel & generator',gild:'Gilding',tributes:'Fish tributes'};
const resourceInputs={
  checkin:[['Lead time (real min)',5]],
  away:[['Banked Freebies',0],['Pack countdown (game s, -1 = fresh)',-1,-1],
    ['Banked Lootbug events',0],['Lootbug elapsed (game s)',0],
    ['Lootbug already visible (0 or 1)',1],['Founder (-1 uses Overnight)',-1,-1],['Freebie tick multiplier',1]],
  refuels:[['Generator level',1,1],['Coal on hand',0],['Fuel on hand',0],['Gems on hand',0],['Gem reserve',0],
    ['Cycle elapsed (game s)',0],['Coverage target (%)',95],
    ...Models.suits.map(name=>[name+' loaded (game s)',0])],
  veins:[['Screens cleared / h',1000],['Target units',1000,1],['Legacy unlock (0 or 1)',0],['Base units per find',1],['Zone card multiplier',1,1],['Void fueled % (-1 = export)',-1,-1]],
  generator:[['Generator level',1,1],['Levels to gain',1,1],['Fuel on hand',0],['Coal on hand',0],['Gems available',0],['Gem reserve',0]],
  gild:[['Gems available',0],['Prestige points',0],['Gold available',0],['Gem reserve',0]],
  coalshop:[['Generator level',1,1],['Coal on hand',0],['Current upgrade level',0]],
  tributes:[['Dock power',100],['Eligible rolls',1000],...Array.from({length:5},()=>['On hand',0])]
};
function initRefuels(controls){
  const pane=controls.parentElement;
  pane.querySelector('p').textContent='Use the equipped suits from the export or change the loadout below. Loaded time is in game seconds. Enter 0 for an empty tank.';
  const group=add(pane,'details');
  add(group,'summary','Suit selection and loaded fuel');
  const grid=add(group,'div','','inputs');
  for(const [i,label] of Array.from(controls.children).slice(7).entries()){
    const name=Models.suits[i];
    const field=add(grid,'label',name[0].toUpperCase()+name.slice(1)+' ');
    const select=add(field,'select');
    select.id='refuel-'+name;
    for(const [id,title] of [['auto','Use export'],['yes','Include'],['no','Exclude']]){
      select.add(new Option(title,id));
    }
    grid.append(label);
  }
  const reset=add(group,'button','Follow equipped suits');
  reset.type='button';
  reset.onclick=()=>{
    for(const name of Models.suits)$('refuel-'+name).value='auto';
    render();
  };
}
function refillScenario(s,values,h){
  const [generator,coal,fuel,gems,reserve,elapsed,confidence,...bank]=values;
  const unit=Resources.price(s,generator);
  const active=Models.suits.map(name=>{
    const choice=$('refuel-'+name).value;
    return choice==='auto'?!!s['is_drone_'+name+'_equipped']:choice==='yes';
  });
  const selected=active.filter(Boolean).length;
  return {selected,r:selected?Models.refuels(s,h,{generator,coal,fuel,gems,reserve,elapsed,confidence:confidence/100,unit,bank,active},Rolls.atLeast):null};
}
function drawRefuels(s,values,h,{card,n,pct,eta}){
  const [,coal,fuel,gems,,,confidence]=values;
  const {selected,r}=refillScenario(s,values,h);
  if(s.obelisk_level<18)return card('Generator locked','Coal generation starts at Obelisk 18.',[]);
  if(!selected||selected>s.drone_count)return card('Check suits','Choose one to '+s.drone_count+' suits in the loadout.',[['Selected',selected]]);
  const unit=r?.unit;
  if(!r)return card('Check inputs','Use whole inventory counts, a positive generator level, confidence between 0 and 100% exclusive and elapsed seconds below '+n(s.coal_generation_seconds)+'. Check your export and keep the forecast within one million refills.',[]);
  const time=t=>t<=0?'Now':eta(Math.ceil(t));
  const speed=s.game_speed_multi;
  const first=Math.min(...r.rows.map(row=>row.loaded/speed));
  const run=card('Selected suits · '+n(h)+' h','Current fuel grades and speed stay fixed. Only equipped or explicitly included suits use fuel. Plan assumes single refills and continuous play.',[
    ['Suits included',selected+' / '+s.drone_count],['Next tank empty',time(first)],
    ['Refills needed',r.count],['Fuel save chance',pct(r.save)],
    ['Mean fuel consumed',r.odds.expected],['Fuel if none saved',r.count]]);
  add(run,'a','Check drone grades').href='#grades';
  const quest=card('Totem / skin B','Each refill counts even if fuel is saved. The no-save plan stops at the first shortage. XP shown before the rank cap.',[
    ['XP with continuous supply',r.count],['XP with no saves',r.funded],['Refills missing without saves',r.count-r.funded]]);
  petLink(quest,7);
  const chance=r.odds.coverage;
  const available=card('Prepare before leaving','Each refill needs fuel on hand before the save roll. The probability assumes independent rolls and includes all fuel craftable now after the gem reserve.',[
    ['Fuel on hand',fuel],['Craftable now',r.craftable],
    ['Coverage chance',chance>0&&chance<.00005?'<0.01%':chance<1&&chance>.99995?'>99.99%':pct(chance)],
    ['Fuel for '+n(confidence)+'% coverage',r.odds.target],['Craft for target',r.craft],
    ['Coal required',inventoryCost(r.craft*unit,coal,n)],['Gems required',inventoryCost(r.craft*5,r.usable,n)],
    ['Craft if none saved',r.short]]);
  bar(available,chance);
  const stop=r.stop;
  const supply=card('Craft as needed · no saves','Separate scenario starting with current balances. Uses stored fuel first, then crafts on demand. Generator cycles are credited before simultaneous refills. Totals stop at the first missed refill.',[
    ['First shortage',stop?stop.name+' · '+time(stop.at):'Covered'],
    ...(stop?[['Coal missing then',stop.coal],['Gems missing then',stop.gems]]:[]),
    ['Coal cap',r.cap],['Coal generated',r.produced],['Lost at cap',r.overflow],
    ['Fuel crafted',r.crafted],['Coal remaining',r.balance],['Gems remaining',gems-5*r.crafted]]);
  add(supply,'a','Plan generator upgrades').href='#generator';
  for(const row of r.rows){
    card(row.name[0].toUpperCase()+row.name.slice(1)+' · Grade '+s[row.name+'_fuel_grade'],
      'Real time at selected speed, assuming every refill is available.',[
        ['Loaded time',eta(row.loaded/speed)],['One refill',eta(row.duration/speed)],
        ['Refills',row.refills],['Time left after forecast',eta(row.remaining/speed)]]);
  }
}
function initResourcePlan(id,controls){
  if(id==='checkin'){
    controls.parentElement.querySelector('p').textContent='Plan a stretch of online play without collecting, firing or refueling. Times start at your scenario snapshot. This does not schedule actions or send notifications.';
    const source=add(add(controls,'label','Starting banks '),'select');
    source.id='check-source';
    source.add(new Option('Rewards and Loot-All','online'));
    source.add(new Option('Offline banks inputs','away'));
    const limit=add(add(controls,'label','Check before '),'select');
    limit.id='check-limit';
    limit.add(new Option('First loss or expiry','all'));
    limit.add(new Option('First bank loss only','banks'));
    const pick=add(add(controls,'label','Watch bomb banks '),'select');
    pick.id='check-bombs';
    for(const [key,name] of [['rotation','Gem, Cherry, Battery and D20'],['selected','Selected in Bomb banks'],['all','All 13 banks'],['none','None']])
      pick.add(new Option(name,key));
    return;
  }
  if(id==='away'){
    controls.parentElement.querySelector('p').textContent='Enter balances before closing the game. Use real hours above. Timer inputs use game seconds. Keep the tick multiplier at 1 unless a separate Freebie speed bonus applies.';
    return;
  }
  if(id==='refuels'){initRefuels(controls);return;}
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
function drawCheckIn(s,h,lead,{card,n,eta}){
  const read=id=>progressFields(id).map(el=>el.validity.valid?el.valueAsNumber:NaN);
  const mode=$('check-bombs').value;
  const watch=mode==='all'?Models.bombNames.map((_,i)=>i):mode==='selected'?[Number($('bomb-pick').value)]:
    mode==='none'?[]:[7,8,9,10];
  const [bugs,,,elapsed]=read('lootall'),loaded=read('refuels').slice(7);
  const fuel=Models.suits.map((name,i)=>{
    const choice=$('refuel-'+name).value;
    return {active:choice==='auto'?!!s['is_drone_'+name+'_equipped']:choice==='yes',seconds:loaded[i]};
  });
  const fromAway=$('check-source').value==='away';
  const [stored,countdown,events,counter]=read('away');
  const packDelay=nextPack.value===''&&!nextPack.validity.badInput?null:val('next-pack-seconds');
  const banksOnly=$('check-limit').value==='banks';
  const result=Farm.checkIn(Models,s,h,{packs:fromAway?stored:val('bank'),
    next:fromAway?(countdown===-1?null:countdown/s.game_speed_multi):packDelay,
    bugs:fromAway?events:bugs,elapsed:fromAway?counter:elapsed,
    bombs:read('recharge'),watch,tick:read('items')[0],fuel,lead,banksOnly,fromAway});
  if(!result)return card('Check inputs','Use positive hours and game speed and a nonnegative lead time.',[]);
  const {banks,timers,missing,unknownTanks,check,horizon}=result;
  const name=row=>({packs:'Freebie packs',bugs:'Lootbug events',bomb:Models.bombNames[row.id],
    item:consumables[row.id],buff:Models.timedBoosts[row.id],fuel:Models.suits[row.id]+' fuel'})[row.type];
  const time=t=>t==null?'Unknown':t===0?'Now':eta(Math.ceil(t));
  const deadline=result.deadline;
  const first=[...banks.filter(r=>r.loss===deadline),...timers.filter(r=>!banksOnly&&r.end===deadline)].map(name);
  const panel=card('Next check · '+(check!==null&&check>horizon?'Beyond planned hours':time(check)),
    (banksOnly?'Uses bank losses only. ':'Uses the earliest known loss or expiry. ')+
    'The check leaves the requested lead time where possible. Update example values in the linked calculators.',[
      ['First affected',first.join(', ')||'Unknown'],[banksOnly?'First loss':'First loss or expiry',time(Number.isFinite(deadline)?deadline:null)],
      ['Banks losing rewards in '+n(h)+'h',banks.filter(r=>r.lost).length],
      ['Timers ending in '+n(h)+'h',timers.filter(r=>r.end<=horizon).length]]);
  if(unknownTanks)add(panel,'p',unknownTanks+' selected suits have no positive fuel time entered and are excluded.');
  if(missing.length)add(panel,'p','Incomplete inputs · '+missing.map(id=>pages[id]).join(', ')+'. Some deadlines are missing.');
  const sources=card('Adjust starting values',(fromAway?'Uses counts and game timers from Offline banks with online rates. ':'Uses Rewards and Loot-All for starting counts and timers. ')+
    'Export timers start at export time. No adjustment for time since export. Game speed stays constant.',[]);
  for(const id of ['rewards','lootall','recharge','items','supplies','refuels','away']){
    add(sources,'a',pages[id]).href='#'+id;add(sources,'br');
  }
  card('Bank deadlines','Ordered by first lost pack, spawn event or charge. Assumes occupied Lootbug slots and fresh bomb cooldowns. Check that the watched bombs are unlocked.',
    banks.map(row=>[name(row)+' · '+n(row.stock)+' / '+n(row.cap),'Full '+time(row.full)+' · loss '+time(row.loss)]));
  card('Lost during '+n(h)+'h','Whole units blocked by capacity. Bomb recharge accounts for Chaos Totem and Lootbug recharge expiry.',
    banks.map(row=>[name(row),row.lost]));
  for(const [label,group] of [['Ending during plan',timers.filter(r=>r.end<=horizon)],['Lasting beyond plan',timers.filter(r=>r.end>horizon)]]){
    if(group.length)card(label,'Active items, buffs and loaded fuel only. Spare stock is excluded.',group.map(row=>[name(row),time(row.end)]));
  }
}
function drawResourcePlan(id,values,s,h,{card,n,pct,eta}){
  if(id==='checkin')return drawCheckIn(s,h,values[0],{card,n,eta});
  if(id==='away')return drawAway(values,s,h,{card,n,pct,eta});
  if(id==='refuels')return drawRefuels(s,values,h,{card,n,pct,eta});
  const inv=progressInventory;
  if(id==='veins'){
    const [rate,target,legacy,base,cardMulti]=values,i=Number($('veins-pick').value);
    if(![0,1].includes(legacy)||!(s.ores_per_screen>0)||
      ![s.vein_researched_array,s.vein_2x_spawn_array].every(Number.isInteger)||
      !Number.isFinite(s.vein_spawn_rate_multi)){
      card('Check inputs','Use a compatible stats export and enter 0 or 1 for the legacy unlock.',[]);return;
    }
    const zone=Resources.vein(s,i,legacy);
    const portal=Resources.portals(s,values[5]);
    if(!portal)return card('Check Void settings','Use -1 for the exported fuel state or 0 to 100 for the share of portal finds while fueled. Check exported portal stats.',[]);
    const payout=Resources.veinYield(s,base,cardMulti,portal);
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
    const units=coverage=>perHour*Resources.veinYield(s,base,cardMulti,Resources.portals(s,coverage)).mean;
    const panel=card('Void portal veins','Assumes independent vein and portal rolls. Higher portal tiers count toward lower ones. The comparison holds all other stats fixed.',[
      ['Portal finds',expected*portal.chance],['Rainbow veins in portals',rainbow*portal.chance],
      ['Rainbow veins in Rainbow portals',rainbow*portal.tiers[2].p],
      ['Fueled share',pct(portal.fueled)],['Units / h without fuel',units(0)],['Units / h fully fueled',units(100)]]);
    add(panel,'a','Check fuel coverage').href='#refuels';
    add(panel,'br');petLink(panel,2);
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
    add(panel,'span',' · ');
    add(panel,'a','Check fuel coverage').href='#refuels';
    card('Upgrade steps','Coverage is cumulative after the gem reserve.',
      r.rows.map(row=>['Level '+row.level+' · '+n(row.cost)+' fuel','Craft '+n(row.crafts)+' · '+(row.covered?'Covered':'Short')]));
    const fraction=1-Models.fuelSave(s);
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
     ['Power coverage',r.percent+'%'],['Chance per roll',r.p>0?'1 in '+n(1/r.p):'0%'],['At least one catch',pct(-Math.expm1(rolls*Math.log1p(-r.p)))]]);
  add(panel,'a','Check assigned power').href='#docks';
  const steps=Resources.legendSteps(s,i,rating,Models);
  if(steps){
    const costs=card('Drones for each odds tier','Minimum assigned drones at current export power. A dash means the drone pool cannot reach this tier. Four Polychrome cards are still required.',
      steps.map(row=>[row.tier+' / '+n(r.d),'Fisher '+(row.with??'—')+' · Drones only '+(row.without??'—')]));
    add(costs,'a','Plan shared drones').href='#fleet';
  }
  if(r.p>0){
    const perHour=Models.fishingTicks(s,3600).ticks/Models.dockTicks(s,i);
    card('Legendary catch targets','Independent rolls at the entered power. Times use average natural fills on this dock while eligible. No banked or item ticks.',
      [.5,.9,.95,.99].map(q=>{
        const trials=Resources.legendTrials(r.p,q);
        return [pct(q)+' chance',n(trials)+' fills · '+n(trials/perHour)+' h'];
      }));
  }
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

function drawAway(values,s,h,{card,n,pct,eta}){
  const [packs,timer,bugs,counter,visible,flag,tick]=values;
  const founder=flag===-1?$('founder').checked:flag===1,limit=(founder?24:12)*3600;
  const r=Farm.away(s,h,packs,timer,bugs,counter,visible,founder,tick);
  if(!r||![-1,0,1].includes(flag))return card('Check offline inputs',
    'Use whole balances within capacity and a positive tick multiplier. Check the export, game speed and timers.',[
      ['Freebie cap',s.freebie_bank_cap],['Countdown limit (game s)',s.freebie_cooldown_seconds],
      ['Lootbug cap',s.lootbug_bank_cap],['Elapsed must be below (game s)',1200/s.lootbug_spawn_rate]]);
  const {pack,bug}=r;
  const when=t=>t>limit?'Beyond offline cap':t<=0?'Now':eta(Math.ceil(t));
  const deadline=Math.min(pack.firstLoss,bug.earlyLoss??bug.firstLoss);
  const lost=pack.lost+bug.lost;
  const firstBank=deadline===pack.firstLoss&&deadline===(bug.earlyLoss??bug.firstLoss)?'Both':
    deadline===pack.firstLoss?'Freebies':'Lootbugs';
  const safe=Math.max(0,Math.ceil(Math.min(deadline,limit+1))-1);
  const overview=card(lost?'Overflow on return':'No overflow on return',
    'One absence at constant speed. The return estimate excludes new online ticks and manual claims. Timers may shift when boosts expire.',[
    ['Credited time',eta(r.credited)],['Offline cap',limit/3600+' h'],
    ['First bank at risk',deadline>limit?'Neither':firstBank],
    ['First possible overflow',when(deadline)],['Safe absence (whole seconds)',eta(safe)],
    ['Freebies lost',pack.lost],['Lootbug events lost',bug.lost]]);
  add(overview,'a','Review Overnight settings').href='#offline';
  const rewards=Farm.reward(s,0,pack.total);
  const free=card('Freebie packs','Only whole offline intervals grant packs. The remainder reduces the previous countdown unless the bank fills. Gem estimates include refresh and Stonks.',[
    ['Bank on return',pack.total+' / '+s.freebie_bank_cap],['Added',pack.added],
    ['Full after',when(pack.full)],['First missed pack',when(pack.firstLoss)],
    ['Next pack after return',pack.total===s.freebie_bank_cap?'Full':pack.left===0?'Ready on resume':eta(Math.ceil(pack.left/(s.game_speed_multi*tick)))],
    ['Expected gems from bank',Number.isFinite(rewards.gems)?rewards.gems:'Check refresh chance'],
    ['Expected gems lost to cap',Number.isFinite(rewards.gems)?Farm.reward(s,0,pack.lost).gems:'Check refresh chance']]);
  bar(free,s.freebie_bank_cap?pack.total/s.freebie_bank_cap:0);
  add(free,'a','Review Freebie rewards').href='#rewards';
  const panel=card('Lootbug events','An empty screen can receive one direct spawn from a full interval. Progress carried from before the absence can add a bank event. Triple rolls happen on release.',[
    ['Bank on return',bug.total+' / '+s.lootbug_bank_cap],['Added to bank',bug.added],
    ['Direct spawn events',bug.direct],['Extra from prior timer',bug.carry],
    ['Stays full from',when(bug.full)],['Sustained overflow from',when(bug.firstLoss)],
    ['Elapsed on return (game s)',bug.counter],
    ['Expected bugs from bank',bug.total*Farm.factor(s.lootbug_triple_chance,3)]]);
  bar(panel,s.lootbug_bank_cap?bug.total/s.lootbug_bank_cap:0);
  add(panel,'a','Plan a Loot-All batch').href='#lootall';
  if(bug.earlyLoss!==null&&bug.earlyLoss<=limit)
    add(panel,'p','A full bank can also overflow on return between '+when(bug.earlyLoss)+' and the first direct spawn at '+when(bug.directAt)+'.');
  add(panel,'a','Compare online collection').href='#supplies';
}
