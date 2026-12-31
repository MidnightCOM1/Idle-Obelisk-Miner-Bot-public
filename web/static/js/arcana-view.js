'use strict';
const arcanaPages={spells:'Spell casting',mana:'Mana recovery',wizards:'Wizard exchange',exchange:'Exchange upgrades',essence:'Essence mines',essenceshop:'Essence upgrades',altars:'Rune production',altarshop:'Altar upgrades'};
const altarLevels=[['Capacity (0–25)',0],['Travel (0–10)',0],['Craft (0–10)',0]];
const runeStock=Arcana.altars.slice(0,5).map(r=>[r.name+' runes',0]);
const arcanaShops={
  exchange:{rows:Arcana.exchange,currencies:Arcana.currencies,source:'exchange'},
  essenceshop:{rows:Arcana.mining,currencies:Arcana.mineCurrencies,source:'mining'}
};
const arcanaInputs={
  essence:[['Measured seconds / block (0 = model)',0],['Essence card (0-3)',0],
    ['Card damage from Exchange #13',0],['Pack #45 (0/1)',0],['Runic Surge passive (%)',1],
    ['Extra shiny (%)',0],['Extra super shiny (%)',0],['Extra ultra shiny (%)',0],
    ['Natural spawns to simulate',1000]],
  ...Object.fromEntries(Object.entries(arcanaShops).map(([id,{rows,currencies}])=>[id,[
    ['Target level (0 = max)',0],
    ...rows.map(r=>['#'+(r.id+1)+' · '+r.name+' (max '+r.cap+')',0]),
    ...currencies.map(()=>['Stock',0])]])),
  mana:[['Mana now',100],['Manaflow seconds left',0],['Real hours',2],['Paid casts',10,1],
    ['Exchange #19',0],['Misc card #48 (0–4)',0],['Infernal Misc multiplier',1,1],
    ['Manaflow level (0–50)',0],['Manaflow upgrade (0–10)',0],['Manaflow card (0–3)',0],
    ['Pack #49 (0/1)',0],['Exchange #28',0],['Obelisk rewards claimed',0]],
  wizards:[['Banked resets (0–15)',0],['Timer elapsed (seconds)',0],['Real hours',8],
    ['Exchange #1 (0–3)',0],['Exchange #2 (0–30)',0],['Orbs per target trade',1,1],
    ...Arcana.orbs.map(name=>[name+' lifetime orbs',0])],
  spells:[['Spell level (0–50)',0],['Upgrade (0–10)',0],['Spell card (0–3)',0],['Active seconds',0],
    ['Planned casts',10,1],['Mana',100],['Free casts',0],...runeStock,
    ['Pack #49 (0/1)',0],['Exchange #28',0],['Obelisk rewards claimed',0]],
  altars:[...altarLevels,['Rune card (0–3)',0],['Essence in stock',0],['Pack #45 (0/1)',0],
    ['Exchange #10',0],['Exchange #36',0],['Prismism passive (%)',0],...runeStock],
  altarshop:[...altarLevels,...Arcana.orbs.map(name=>[name+' orbs',0])]
};
function initArcana(id,controls){
  if(id==='essence')return initEssence(controls);
  if(arcanaShops[id])return initArcanaShop(id,controls);
  if(id==='mana'||id==='wizards'){
    const mana=id==='mana';
    const pick=add(add(controls,'label',mana?'Target spell ':'Target orb '),'select');
    pick.id=id+'-pick';
    const names=mana?Arcana.spells.map(r=>r.name):Arcana.orbs.slice(0,5);
    names.forEach((name,i)=>pick.add(new Option(name,i)));
    controls.prepend(pick.parentElement);
    add(controls.parentElement,'p','Arcana uses real time. Progress is absent from the stats export. Enter values manually. Upgrade numbers start at 1.');
    return;
  }
  const isSpell=id==='spells';
  const pick=add(add(controls,'label',isSpell?'Spell ':'Altar '),'select');
  pick.id=id+'-pick';
  (isSpell?Arcana.spells:Arcana.altars).forEach((r,i)=>pick.add(new Option(r.name+(!isSpell&&i>=5?' (locked)':''),i)));
  controls.prepend(pick.parentElement);
  pick.oninput=()=>fillArcana(id,false);
  add(controls.parentElement,'p','Preview only. The stats export omits Arcana progress. Changing selection reloads its levels from imported progress or resets them to zero. Pack and exchange numbers start at 1.');
}
function fillArcana(id,all){
  if(id==='essence')return fillEssence(all);
  const i=Number($(id+'-pick').value),v=progressInventory,a=v?.arcana;
  const inputs=progressFields(id);
  const set=(index,value)=>inputs[index].value=value??0;
  if(arcanaShops[id]){
    const {rows,source}=arcanaShops[id];
    rows.forEach((r,j)=>set(1+j,a[source][r.id]));
    shopCosts(id,v).forEach((item,j)=>set(1+rows.length+j,item.stock));
    return;
  }
  if(id==='mana'){
    [a.mana,a.active[2],null,null,a.exchange[18],v.cardLevels.Misc[47],null,a.level[2],
      a.spell[2],v.cardLevels.Spell[2],a.pack48,a.exchange[27],a.claimed]
      .forEach((value,j)=>{if(value!=null)set(j,value);});
    return;
  }
  if(id==='wizards'){
    [a.bank,a.timer,null,a.exchange[0],a.exchange[1],null,...a.tally]
      .forEach((value,j)=>{if(value!=null)set(j,value);});
    return;
  }
  if(id==='spells'){
    [a?.level[i],a?.spell[i],v?.cardLevels.Spell[i],a?.active[i]].forEach((x,j)=>set(j,x));
    if(all)[a.mana,a.free,...a.runes.slice(0,5),a.pack48,a.exchange[27],a.claimed].forEach((x,j)=>set(5+j,x));
  }else{
    for(let j=0;j<3;j++)set(j,a?.altar[i*3+j]);
    if(id==='altarshop'){
      if(all)a.orbs.forEach((x,j)=>set(3+j,x));
      return;
    }
    set(3,v?.cardLevels.Rune[i]);
    set(4,a?.essence[[0,0,1,1,2,3,4][i]]);
    if(all){
      const prism=a.started&&stats.black_hole_level>=22?
        Arcana.spell(4,stats,a.level[4]??0,a.spell[4]??0,v.cardLevels.Spell[4]??0,
          a.pack48??0,a.exchange[27]??0,a.claimed??0).passive:0;
      [a.pack44,a.exchange[9],a.exchange[35],prism,...a.runes.slice(0,5)].forEach((x,j)=>set(5+j,x));
    }
  }
}
function drawArcana(id,x,s,{card,n,pct,eta}){
  const i=Number($(id+'-pick').value),a=progressInventory?.arcana;
  if(id==='essence')return drawEssence(i,x,s,{card,n,pct,eta});
  if(arcanaShops[id])return drawArcanaShop(id,i,x,s,{card,n});
  if(id==='mana')return drawMana(i,x,s,{card,n,eta});
  if(id==='wizards')return drawWizards(i,x,{card,n,eta});
  const warning=()=>add($(id+'-results'),'p','Check level caps, card tiers and whole-number counts.');
  if(x.some((v,j)=>!(id==='spells'&&[3,5].includes(j)||id==='altars'&&j===8)&&!Number.isSafeInteger(v)))return warning();
  const status=a?.started===0?'Arcana not started · preview':a?.started?'Arcana started':'Unlock not verified';
  if(id==='spells'){
    const [level,u,tier,active,count,mana,free]=x;
    if(level>50||u>10||tier>3||x[12]>1)return warning();
    const r=Arcana.spells[i],args=x.slice(12);
    const calc=upgrade=>Arcana.spell(i,s,level,upgrade,tier,...args);
    const b=calc(u),next=u<10?calc(u+1):null;
    const plan=Arcana.budget(i,mana,free,x.slice(7,12),count);
    const bonus=k=>'+'+n(b[k])+'%'+(next?' → +'+n(next[k])+'%':'');
    card(r.name,status+'. Effects show current → next paid upgrade. Passive bonuses require an unlocked spell.',[
      ['Unlock condition',Arcana.gate(i,s,progressInventory)],['Auto-cast skill',s.skill_tree_nodes_array?.[69]?'Learned':'Check node 70'],
      [r.activeLabel,bonus('active')],[r.passiveLabel+' (passive)',bonus('passive')],
      ['Seconds / cast',n(b.duration)+(next?' → '+n(next.duration):'')],
      ['Active time left (real)',eta(active)]]);
    card('Manual casts','No regeneration or auto-cast scheduling. Costs show per cast, planned total and shortfall.',[
      ['Casts covered by stock',plan.available],['Planned',count],
      ...plan.costs.map(c=>[c.name,[c.cost,c.total,c.missing].map(n).join(' / ')]),
      ['Coverage with affordable casts',eta((active+Math.min(count,plan.available)*b.duration))]]);
    const currency=Arcana.altars[r.currency].name;
    const total=b.prices.reduce((v,k)=>v+k,0);
    card('Upgrade · '+currency+' runes','Separate budget from casts. Prices rounded per level.',[
      ['Next level',b.prices[0]??'Max'],['To upgrade 10',total],['Missing to max',Math.max(0,total-x[7+r.currency])]]);
    const chance=1/b.mean;
    card('Spell experience','Estimates assume independent rolls with unchanged bonuses. The mean to cap accounts for each level.',level===50?[['Level','Max']]:[
      ['Per cast',pct(chance)],['At least one level in planned casts',pct(-Math.expm1(count*Math.log1p(-chance)))],
      ['Mean casts to next',b.mean],['Casts for 95%',Math.max(1,Math.ceil(Math.log(.05)/Math.log1p(-chance)))],
      ['Mean casts to level 50',b.toCap]]);
    return;
  }
  const r=Arcana.altars[i],levels=x.slice(0,3);
  if(levels.some((v,j)=>v>Arcana.caps[j]))return warning();
  const state=!r.unlockRunes?'Locked in this build':a?.unlocked>i?'Unlocked':status;
  if(id==='altarshop'){
    const shop=Arcana.shop(i,levels);
    shop.rows.forEach(({orb,price,total},j)=>card(['Capacity','Travel','Craft'][j]+' · '+Arcana.orbs[orb],state,[
      ['Level',levels[j]+' / '+Arcana.caps[j]],['Next cost',price||'Max'],['To cap',total]]));
    card('Combined orb budget','Total / shortfall across all three upgrades for '+r.name+'.',
      shop.totals.flatMap((v,j)=>v?[[Arcana.orbs[j],n(v)+' / '+n(Math.max(0,v-x[j+3]))]]:[]));
    return;
  }
  if(x[3]>3||x[5]>1)return warning();
  const calc=l=>Arcana.altar(i,s,l,x[3],...x.slice(5,9));
  const b=calc(levels),cycles=Math.floor(x[4]/b.load);
  card(r.name+' · '+r.essence+' essence',state+'. Assumes a fresh, unpaused cycle. Tick boundaries may change timing.',[
    ['Essence / load',b.load],['Runes / reward',b.reward],['Round trip (seconds)',b.cycle],
    ['Runes / real hour',b.hour],['Essence / real hour',b.consumption],
    ['Full loads in stock',cycles],['Runes from stock',cycles*b.reward],
    ['Time to last reward',eta(cycles*b.cycle)]]);
  card('Next upgrade','Change in runes per real hour with continuous supply. Capacity increases essence use.',
    ['Capacity','Travel','Craft'].map((name,j)=>[name,levels[j]===Arcana.caps[j]?'Max':
      calc(levels.map((v,k)=>v+Number(j===k))).hour-b.hour]));
  card('Unlock cost',state+'. Required / missing runes for this step only.',
    !r.unlockRunes?[['Availability','Locked']]:!r.unlockRunes.length?[['First altar','No rune cost']]:
    r.unlockRunes.flatMap((v,j)=>v?[[Arcana.altars[j].name,n(v)+' / '+n(Math.max(0,v-x[j+9]))]]:[]));
}
function arcanaChallenge(id,need,s,card,n){
  const read=page=>progressFields(page).map(el=>el.valueAsNumber);
  const preview=progressInventory?.arcana.started?'':'Preview assuming Arcana unlocked. ';
  if(id===96){
    const x=read('wizards'),r=Arcana.orbGoal(need,x[5],x[3]);
    const panel=card('Wizard trades',preview+'Enter orbs earned during the challenge. Assumes every trade pays the selected amount and every slot is usable. Actual offers vary.',
      r?[['Orbs per trade',x[5]],['Trades needed',r.trades],['Orbs from those trades',r.total],
        ['Boards at full use',r.boards]]:[['Check inputs','Use whole progress, slots and orbs per trade']]);
    add(panel,'a','Edit Wizard exchange').href='#wizards';
    return;
  }
  if(id===99){
    const i=Number($('mana-pick').value);
    const r=Arcana.spend(s,i,need,read('mana'),read('spells').slice(7,12));
    const panel=card('Paid casts · '+Arcana.spells[i].name,preview+'Free casts give no progress. Minimum time assumes immediate spending, sufficient runes and no Manaflow renewal.',
      r?[['Unlock',Arcana.gate(i,s,progressInventory)],['Mana per cast',r.cost],['Paid casts left',r.casts],
        ['Mana to spend',r.total],['Recovery time',Number.isFinite(r.wait)?duration(Math.ceil(r.wait)):'Above capacity'],
        ['Possible in '+n(r.hours)+' h (mana only)',r.possible],
        ...r.runes.map(row=>[row.name+' required / missing',n(row.total)+' / '+n(row.missing)])]:
        [['Check inputs','Check progress, mana settings and rune counts']]);
    add(panel,'a','Choose spell in Mana recovery').href='#mana';
    panel.append(' · ');
    add(panel,'a','Edit rune stock').href='#spells';
    return;
  }
  const pick=$('essence-pick'),i=Number(pick.value),ultra=id===100;
  const x=read('essence'),previewMine=ultra&&i!==3;
  if(previewMine){
    x[0]=0;
    x[1]=progressInventory?.cardLevels.Essence[3]??0;
  }
  const mine=essenceScenario(ultra?3:i,x,s),rows=[];
  let note=mine.error;
  if(!note){
    const p=ultra?mine.loot.ultra:mine.loot.shiny,rate=3600/(mine.measured||mine.b.clear+mine.b.respawn);
    const plan=Rolls.trialPlan(p,need,x[8],rate);
    note=mine.status+'. '+(ultra?'Requires all three shiny rolls.':'Higher shiny tiers also count.')+
      (mine.measured?' Uses measured time.':' Uses modeled normal health and respawn.');
    if(previewMine)note+=' Select Necrotic in Essence mines to enter a measured cycle.';
    rows.push(['Mine',mine.block.name],['Chance per block',n(p*100)+'%'],['Blocks per hour',rate]);
    if(plan){
      rows.push(['Planned blocks',x[8]],['Chance to finish',plan.hit>.99995&&need&&p<1?'>99.99%':n(plan.hit*100)+'%'],
        ...trialBudgetRows(plan,n,'Blocks','No clear'));
    }else rows.push(['Check inputs','Use whole progress and block counts']);
  }
  const panel=card(ultra?'Ultra shiny Necrotic':'Shiny blocks',note,rows);
  add(panel,'a','Edit Essence mines').href='#essence';
  panel.append(' · ');
  add(panel,'a','Plan mine upgrades').href='#essenceshop';
}
function drawMana(i,x,s,{card,n,eta}){
  const [stock,seconds,hours,count,exchange,tier,infernal,level,upgrade,spellCard,pack,power,claimed]=x;
  if(!x.every((v,j)=>[0,1,2,6].includes(j)||Number.isSafeInteger(v))||
      tier>4||level>50||upgrade>10||spellCard>3||pack>1)
    return add($('mana-results'),'p','Check card tiers, levels and counts.');
  const flow=Arcana.spell(2,s,level,upgrade,spellCard,pack,power,claimed);
  const spell=Arcana.spells[i],target=count*spell.mana;
  const r=Arcana.mana(s,{stock,seconds,exchange,card:[1,1.02,1.04,1.07,1+.07*infernal][tier],flow,target,hours});
  card('Mana pool','Preview with Manaflow unlocked. Its passive raises capacity even when the timer is zero.',[
    ['Capacity',r.cap],['Manaflow passive',n(flow.passive)+'%'],['Manaflow active bonus',n(flow.active)+'%'],
    ['Bonus expires in',seconds?eta(seconds):'Inactive'],
    ['Mana / real hour now',r.nowHour],['After expiry',r.baseHour]]);
  card('Idle forecast','No further spells or refills. The forecast switches to base regeneration when Manaflow ends.',[
    ['Full in',eta(r.full)],['Mana after '+n(hours)+' h',r.end],['Lost at cap',r.waste],
    ['Potential gain without cap',r.potential]]);
  card(spell.name+' · paid casts','Mana only. Check runes separately in Spell casting. Assumes all casts happen at once.',[
    ['Mana required',target],['Casts at full capacity',Math.floor(r.cap/spell.mana)],
    ['Ready in',r.ready===Infinity?'Above capacity':eta(r.ready)]]);
}
function wizardCost({type,index,amount},v={stars:[],veins:[],arch:{fragments:[]},fish:[],ores:{},tokens:[],
    arcana:{essence:[],runes:[],items:[],orbs:[],stickers:[],chests:[]}}){
  const a=v.arcana;
  const [kind,stock,names]=[
    ['Star',v.stars,Milestones.stars.map(r=>r.name)],['Bar',Progression.materials.map(k=>v[k]),Progression.materials],
    ['Vein',v.veins,Telescope.veins],['Fragment',v.arch.fragments,Dig.currencies],['Fish',v.fish,Tackle.species],
    ['Gems',v.gems],['Prestige points',v.pp],['Essence',a.essence,['Soft','Dense','Jagged','Necrotic','Chromatic']],
    ['Rune',a.runes,Arcana.altars.map(r=>r.name)],['Item',a.items,consumables],['Orb',a.orbs,Arcana.orbs],
    ['Super stars',v.superStars],['Relic chests',a.chests[0]],['Mythic chests',a.chests[1]],
    ['Divine chests',a.chests[2]],['Chests',a.chests[3]],['Crackers',a.chests[4]],['Sticker',a.stickers],
    ['Ore',Progression.materials.map(k=>v.ores[k]),Progression.materials],
    ['Fish tokens',v.tokens[0]],['Tier 2 tokens',v.tokens[1]],['Skill points',v.skills],
    ['Drone points',a.dronePoints],['Fuel',v.fuelStock],['Lucky tokens',a.lucky]
  ][type]??[];
  if(!kind||Array.isArray(stock)&&index==null)return {amount};
  return Array.isArray(stock)?{key:type+'-'+index,name:kind+' · '+(names?.[index]??'#'+(index+1)),stock:stock[index],amount}:
    {key:type,name:kind,stock,amount};
}
function drawWizards(i,x,{card,n,eta}){
  const [bank,elapsed,hours,slots,timer,reward,...tally]=x;
  if(!x.every((v,j)=>j===1||j===2||Number.isSafeInteger(v))||slots>3||timer>30||bank>15)
    return add($('wizards-results'),'p','Check bank, upgrade limits and whole orb counts.');
  const r=Arcana.wizard(slots,timer,bank,elapsed,hours,tally);
  card('Wizard resets',(progressInventory?.arcana.started?'':'Preview assuming Arcana unlocked. ')+
    'Assumes no resets spent. The timer continues at the bank limit.',[
    ['Wizard slots',r.count],['Reset interval',eta(r.interval)],['Next tick',eta(r.next)],
    ['Bank full in',eta(r.full)],['Bank after '+n(hours)+' h',r.bank+' / 15'],
    ['Wasted resets',r.lost],['Next tick after forecast',eta(r.after)]]);
  card('Orb unlocks','Lifetime orbs earned from trades count even after spending them. Each row shows the previous color still needed.',[
    ...Arcana.orbs.map((name,j)=>[name,r.unlocked[j]?'Unlocked':n(r.gaps[j-1])+' '+Arcana.orbs[j-1]])]);
  card(Arcana.orbs[i]+' orb target','Assumes the same reward per trade of this color.',[
    ['Available to roll',r.unlocked[i]?'Yes':'Locked'],['Lifetime tally',tally[i]],
    ['Trades to unlock '+Arcana.orbs[i+1],Math.ceil(r.gaps[i]/reward)]]);
  const v=progressInventory;
  if(!v?.arcana.started)return;
  v.arcana.offers.slice(0,r.count).forEach((offer,j)=>{
    if(!offer.reward||offer.cooldown!==0)return;
    const cost=Arcana.offer(offer.costs.map(c=>wizardCost(c,v)));
    card('Wizard '+(j+1)+' · '+cost.state,'Imported offer. Required / available. Each offer is checked independently.',[
      ['Orb reward',n(offer.reward)+' '+(Arcana.orbs[offer.rarity]??'unknown')],...cost.rows.map(c=>[c.name,n(c.amount)+' / '+(c.stock==null?'Unknown':n(c.stock))])]);
  });
}
function shopCosts(id,v){
  return arcanaShops[id].currencies.map(item=>wizardCost(item,v));
}
function initArcanaShop(id,controls){
  const {rows}=arcanaShops[id];
  const labels=Array.from(controls.children);
  const pick=add(add(controls,'label','Upgrade '),'select');
  pick.id=id+'-pick';
  rows.forEach((r,i)=>pick.add(new Option('#'+(r.id+1)+' · '+r.name,i)));
  controls.prepend(pick.parentElement);
  const pane=controls.parentElement;
  add(pane,'p','Choose a goal, then enter your current levels and inventory below. The list follows the game menu. Numbers use the same IDs as the other Arcanist pages.');
  function group(title,items){
    const details=add(pane,'details');
    add(details,'summary',title);
    const grid=add(details,'div','','inputs');
    grid.append(...items);
  }
  if(id==='essenceshop')add(pane,'p','Mine unlocks stop at Necrotic. The fifth mine is a placeholder in this game version.');
  const split=1+rows.length;
  group('Current upgrade levels',labels.slice(1,split));
  group('Resources in stock',labels.slice(split));
  pick.oninput=()=>{labels[0].querySelector('input').value=0;};
}
function drawArcanaShop(id,order,x,s,{card,n}){
  const {rows,currencies}=arcanaShops[id],row=rows[order],levels=[],stock={},names={};
  rows.forEach((r,j)=>levels[r.id]=x[1+j]);
  shopCosts(id).forEach((item,j)=>{
    const key=currencies[j].key;
    stock[key]=x[1+rows.length+j];
    names[key]=item.name;
  });
  const result=Arcana.route(order,x[0],levels,stock,v=>Models.gameRound(v,s.obelisk_level??26),rows);
  if(!result){
    const bad=rows.find(r=>!Number.isInteger(levels[r.id])||levels[r.id]>r.cap);
    return add($(id+'-results'),'p',bad?'Check the current level of '+bad.name+' (max '+bad.cap+').':
      'Enter a whole target level from 1 to '+row.cap+' or zero for maximum.');
  }
  const {next,count,affordable,steps,budget}=result;
  const prev=rows[order-1];
  card(row.name,'Assumes Arcana unlocked. The target price excludes any prerequisite purchases.',[
    ['Current / cap',levels[row.id]+' / '+row.cap],
    ['Previous upgrade needed',row.previous?'#'+(prev.id+1)+' at level '+row.previous:'None'],
    ['Next target price',next?n(next.amount)+' '+names[next.key]:'Max'],
    ['Target level',x[0]||row.cap],['Affordable steps in order',affordable+' / '+count]]);
  if(!count)return card('Goal reached','No additional purchases needed.',[]);
  card('Combined cost','Required / missing for the complete route. Unspecified balances count as zero. Large amounts are approximate.',
    budget.map(b=>[names[b.key],n(b.total)+' / '+n(b.missing)]));
  card('Purchase order','Current → required level. Shared resources are counted across all steps.',
    steps.map(({row:r,from,to})=>['#'+(r.id+1)+' · '+r.name,from+' → '+to]));
}
function initEssence(controls){
  const pick=add(add(controls,'label','Essence mine '),'select');
  pick.id='essence-pick';
  Arcana.blocks.forEach((b,i)=>pick.add(new Option(b.name,i)));
  controls.prepend(pick.parentElement);
  const note=add(controls.parentElement,'p','Uses the current levels entered under ');
  add(note,'a','Essence upgrades').href='#essenceshop';
  note.append('. Changing the mine loads its card tier and clears measured seconds. Extra chances are percentage points from quests, cards or statues.');
  pick.oninput=()=>fillEssence(false);
}
function fillEssence(all){
  const inputs=progressFields('essence'),v=progressInventory,a=v?.arcana;
  const i=Number($('essence-pick').value);
  inputs[0].value=0;
  inputs[1].value=v?.cardLevels.Essence[i]??0;
  if(!all)return;
  const tiers=['Essence','Spell','Orb','Rune'].flatMap(k=>v.cardLevels[k]).reduce((sum,t)=>sum+(t??0),0);
  inputs[2].value=a.exchange[12]?tiers:0;
  inputs[3].value=a.pack44??0;
  inputs[4].value=a.started?Arcana.spell(0,stats,a.level[0]??0,a.spell[0]??0,
    v.cardLevels.Spell[0]??0,a.pack48??0,a.exchange[27]??0,a.claimed??0).passive:0;
}
function essenceScenario(i,x,s){
  const [measured,tier,cardDamage,pack,runic,extra,superExtra,ultraExtra]=x;
  const levels=[],inputs=progressFields('essenceshop');
  Arcana.mining.forEach((r,j)=>levels[r.id]=inputs[j+1].valueAsNumber);
  const bad=Arcana.mining.find(r=>!Number.isInteger(levels[r.id])||levels[r.id]<0||levels[r.id]>r.cap);
  if(bad)return {error:'Check Essence upgrades #'+(bad.id+1)+' (max '+bad.cap+').'};
  if(!x.every(v=>Number.isFinite(v)&&v>=0)||![tier,cardDamage,pack,x[8]].every(Number.isSafeInteger)||
     tier>3||pack>1||x.slice(4,8).some(v=>v>100)||x[8]>1000000)
    return {error:'Check card tier, damage, pack ownership, percentages and up to one million spawns.'};
  const block=Arcana.blocks[i],b=Arcana.mineCombat(i,levels,cardDamage);
  const loot=Arcana.mineLoot(i,levels,s,{pack,runic,extra,superExtra,ultraExtra,card:[0,1,2,4][tier]});
  const status=progressInventory?.arcana.started===0?'Arcana not started':i>levels[0]?'Needs mine unlock '+i:'Assumes Arcana unlocked';
  return {levels,block,b,loot,measured,status};
}
function drawEssence(i,x,s,{card,n,pct,eta}){
  const {error,status,block,b,loot,measured}=essenceScenario(i,x,s);
  if(error)return add($('essence-results'),'p',error);
  const cycle=measured||b.clear+b.respawn;
  card(block.name,status+'. Preview uses real time. Brittle blocks start at one fifth of normal health.',[
    ['Health',block.maxHp],['Armor after penetration',b.armor],['Regen every '+block.regenTime+' s',b.regen],
    ['Respawn seconds',b.respawn],['Brittle chance',pct(loot.brittle)]]);
  card('Production',measured?'Uses the measured full cycle including respawn.':
    'Model for normal health, continuous attacks and averaged regeneration. Excludes debuffs, brittle starts and tick rounding.',[
    ['Normal clear estimate',b.clear===Infinity?'Insufficient damage':eta(b.clear)],
    ['Cycle seconds',Number.isFinite(cycle)?n(cycle):'No clear'],
    ['Blocks / real hour',3600/cycle],['Mean essence / block',loot.mean],
    ['Essence / real hour',loot.mean*3600/cycle]]);
  card('Combat','Critical rolls are nested. Each rate is per attack, including higher tiers.',[
    ['Attack',b.atk],['Attacks / second',b.speed],['Armor penetration',b.pen],
    ['Base hit after armor',b.hit],['Critical',pct(b.crit)],['Super critical',pct(b.superCrit)],
    ['Ultra critical',pct(b.ultraCrit)],['Mean damage / second',b.dps]]);
  card('Shiny rolls','Higher tiers add their loot to the preceding bonuses. Chances are per block.',[
    ['Normal yield',loot.min+'–'+loot.max],...['Shiny','Super shiny','Ultra shiny'].map((name,j)=>
      [name,pct([loot.shiny,loot.superShiny,loot.ultra][j])+' / +'+n(loot.bonuses[j])])]);
  const joint=loot.brittle*loot.shiny;
  const quest=card('Rhino / skin B',status+'. Assumes independent natural rolls on the selected mine. Higher shiny tiers count once.',[
    ['Shiny and brittle',pct(joint)],['Expected XP before cap',x[8]*joint],
    ['At least one match',pct(Rolls.atLeast(1,joint,x[8]))]]);
  petLink(quest,15);
  const effects=['stun','weaken','daze'].filter(k=>block[k+'Chance']);
  card('Status effects','Base chance / negate bonus / seconds. Damage rates show each effect in isolation.',
    effects.length?effects.flatMap(k=>[[k,block[k+'Chance']+'% / '+n(b[k+'Block'])+'% / '+block[k+'Duration']+' s'],
      ['DPS during '+k,k==='stun'?0:k==='weaken'?b.weakened:b.dazed]]):[['Debuffs','None']]);
}
