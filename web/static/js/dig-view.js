'use strict';
const digPages={digskills:'Dig attributes',digshop:'Dig upgrades',blocks:'Dig blocks',digroute:'Dig stamina',digbank:'Dig time bank'};
const digInputs={
  digskills:[['Archaeology level',1],...Dig.skills.map(name=>[name,0]),
    ...['Strength','Agility','Perception','Intellect','Cap','Point','Strength II','Divinity','Corruption']
      .map((name,i)=>[name+' upgrade (max '+Dig.upgrades[Dig.buffs[i]].cap+')',0])],
  digshop:[['Current upgrade level',0],['Archaeology level',1],['Ascension',0],['Highest stage',1],['XP this level',0],
    ...Dig.currencies.map(name=>[name,0])],
  digbank:[['Banked seconds',0],['Target seconds',43200],['Archaeology started (0 or 1)',1],
    ['Founder (-1 uses Overnight)',-1,-1],['Seconds per update (1 or 60)',60,1],['Active updates / second',60,1]],
  digroute:[['Stamina remaining',100],['Armor penetration',0],
    ...['Crit','Super crit','Ultra crit'].flatMap(name=>[[name+' chance (%)',0],[name+' multiplier',2,1]]),
    ...Dig.blocks.map(row=>[row.name+' blocks',1])],
  blocks:[['Stage',1,1],['Tier (1–4)',1,1],['Damage before armor',100,1],
    ['XP multiplier',1],['Fragment multiplier',1],['Gleaming multiplier',1,1],
    ['Polychrome bonus (0 or 1)',0],...Dig.blocks.map(r=>[r.name+' card (0–4)',0]),
    ['Consecutive stage clears',10]]
};
function initDig(id,controls){
  if(id==='digbank'){
    controls.parentElement.querySelector('p').textContent='Compare time away and online supply drops over the same real hours. Both start with your current bank. Set the highest dig stage and VIP timer in Founder Lounge.';
    return;
  }
  if(id==='digroute'){
    controls.parentElement.querySelector('p').textContent='Use your remaining stamina and final combat stats. Count full blocks in reach at the same tier. Stage, damage, cards and reward multipliers come from Dig blocks.';
    const label=add(controls,'label','Prioritize');
    const pick=add(label,'select');pick.id='dig-priority';
    pick.add(new Option('Most XP','0'));
    for(const row of Dig.blocks.slice(1))pick.add(new Option(row.name+' fragments',row.id));
    controls.prepend(label);
    add(controls.parentElement,'a','Edit Dig blocks').href='#blocks';
    return;
  }
  if(id==='blocks'){
    add(controls.parentElement,'p','Changing tier loads the corresponding cards or resets them to missing. Use the combined XP and fragment multipliers for active effects.');
    controls.addEventListener('input',e=>{
      if(e.target===progressFields('blocks')[1])fillBlockCards();
    });
  }
  if(id!=='digshop')return;
  const pick=add(add(controls,'label','Upgrade '),'select');
  pick.id='digshop-pick';
  for(const row of Dig.upgrades)pick.add(new Option((row.id+1)+' · '+row.name,row.id));
  controls.prepend(pick.parentElement);
  pick.oninput=()=>progressFields(id)[0].value=progressInventory?.arch.upgrades[Number(pick.value)]??0;
}
function fillBlockCards(){
  const inputs=progressFields('blocks');
  const tier=inputs[1].valueAsNumber;
  Dig.blocks.forEach((row,i)=>{
    const card=row.cardIds[tier-1];
    inputs[i+7].value=progressInventory?.cardLevels.Arch[card]??0;
  });
}
function drawDig(id,values,{card,n,h,pct,eta}){
  if(id==='digbank')return drawDigBank(values,h,{card,n,pct,eta});
  if(id==='digroute')return drawDigRoute(values,card,n);
  const inv=progressInventory?.arch;
  if(id==='digskills'){
    const level=values[0],points=values.slice(1,8);
    const u=Object.fromEntries(Dig.buffs.map((key,i)=>[key,values[i+8]]));
    const a=Dig.attributes(level,points,u);
    if(!values.every(Number.isSafeInteger)||Dig.buffs.some(key=>u[key]>Dig.upgrades[key].cap)){
      card('Check inputs','Use whole levels and respect the listed upgrade caps.',[]);return;
    }
    const over=points.filter((v,j)=>v>a.cap[j]).length;
    const panel=card('Allocation · '+(over||a.spent>a.available?'Over budget':'Within budget'),
      'Attribute contributions only. Check the Divinity and Corruption unlocks in game. Changes are local previews.',
      [['Points available',a.available],['Allocated',a.spent],['Unassigned',a.available-a.spent],['Above individual cap',over]]);
    add(panel,'a','Compare base allocations').href='#arch';
    card('Combined bonuses','Flat and percentage changes are listed separately. Your base stats and equipment are excluded.',a.totals);
    a.rows.forEach((list,i)=>card(Dig.skills[i]+' · '+points[i]+' / '+a.cap[i],
      points[i]>a.cap[i]?'Exceeds cap.':'Current bonus · change per point',
      list.map(([name,value,unit=''])=>[name,n(points[i]*value)+unit+' · '+(value>0?'+':'')+n(value)+unit])));
    return;
  }
  if(id==='digshop'){
    const [l,level,asc,stage,earned,...stock]=values;
    const row=Dig.upgrades[Number($('digshop-pick').value)];
    const cap=Dig.limit(row,level);
    if(!values.slice(0,4).every(Number.isSafeInteger)||asc>2||l>cap){
      card('Check inputs','Use ascension 0 to 2, whole levels and enter a current upgrade level up to '+cap+'.',[]);return;
    }
    const plan=Dig.plan(row,l,level,asc,stage,stock);
    const format=v=>v.toLocaleString('en-US',{maximumSignificantDigits:9});
    const cost=(amount,j)=>[Dig.currencies[j],format(amount)+(amount>stock[j]?' · Short '+format(amount-stock[j]):' · Covered')];
    card(row.name,'Assumes fixed ascension and current archaeology level. Fragment prices retain fractions.',
      [['Requirements','Ascension '+row.ascension+' · Stage '+row.stage],['Level',l+' / '+cap],
       ['Status',l===cap?'Max':plan.unlocked?'Unlocked':'Locked'],
       ...(plan.next?[cost(plan.next[1],plan.next[0])]:[]),['Affordable levels',plan.affordable]]);
    card('Remaining to cap','The ability upgrade uses a different fragment currency at each step.',
      plan.totals.flatMap((amount,j)=>amount?[cost(amount,j)]:[]));
    const gate=Dig.ascension(asc,level,stage);
    if(gate){
      const xp=gate.levels?Models.digXP(level,gate.requiredLevel,earned).left:0;
      const panel=card('Ascension '+(asc+1)+' · '+(gate.ready?'Ready':'In progress'),
        'Both requirements must be met. XP alone does not guarantee stage progress.',
        [['Level',level+' / '+gate.requiredLevel],['XP remaining',xp],
         ['Highest stage',stage+' / '+gate.requiredStage],['Stages remaining',gate.stages]]);
      add(panel,'a','Estimate time to level').href='#arch';
    }else card('Ascension 2','Maximum ascension reached in this version.',[]);
    const options=[];
    for(const item of Dig.upgrades){
      const current=item===row?l:inv?.upgrades[item.id];
      if(current==null)continue;
      const offer=Dig.plan(item,current,level,asc,stage,stock);
      if(offer.affordable>0){
        const [currency,price]=offer.next;
        options.push([(item.id+1)+' · '+item.name,format(price)+' '+Dig.currencies[currency]+' · Up to '+offer.affordable]);
      }
    }
    if(inv)card('Affordable now · '+options.length,'Each upgrade is considered separately against the same balances.',options);
    for(const a of [0,1,2]){
      card('Ascension '+a,'Stage requirement and level cap at your archaeology level.',
        Dig.upgrades.filter(r=>r.ascension===a).map(r=>[(r.id+1)+' · '+r.name,
          'Stage '+r.stage+' · '+(r.id===row.id?l+' / ':inv?.upgrades[r.id]!=null?inv.upgrades[r.id]+' / ':'Cap ')+Dig.limit(r,level)]));
    }
    return;
  }
  const [stage,tier,damage,xp,fragments,gleam,boost,...levels]=values.slice(0,-1);
  const run=PetQuests.sequence(11,stage,values.at(-1),0);
  if(!run)return card('Check stage range','Enter a whole stage and a whole number of clears.',[]);
  const quest=card('Dino / skin B','Assumes consecutive full clears from the selected stage before a reset.',[
    ['Stages cleared',values.at(-1)],['Quest XP before cap',run.earned]]);
  petLink(quest,11);
  add(quest,'br');add(quest,'a','Plan stamina and critical hits').href='#digroute';
  if(!Number.isSafeInteger(stage)||!Number.isInteger(tier)||tier>4||![0,1].includes(boost)||!levels.every(l=>Number.isInteger(l)&&l<=4)){
    card('Check inputs','Use whole stages, tiers 1 to 4, card levels 0 to 4 and bonus 0 or 1.',[]);return;
  }
  for(const row of Dig.blocks){
    const level=levels[row.id-1];
    const r=Dig.block(row,tier,stage,level,boost,v=>Models.gameRound(v,stats.obelisk_level??26));
    const hit=Models.gameRound(Math.max(0,damage-r.armor),stats.obelisk_level??26);
    card(Dig.cardNames[r.card],'Includes the selected card. Rounded damage after armor. Use Dig stamina for penetration and critical hits.',
      [['HP',r.hp],['Armor',r.armor],['Hits at entered damage',hit>0?Math.ceil(r.hp/hit):'Blocked by armor'],
       ['XP',String(Number((r.xp*xp).toPrecision(8)))],['Fragments',String(Number((r.fragments*fragments*gleam).toPrecision(8)))],
       ['Card',Cards.tiers[level]+' · '+n(100*r.bonus)+'%']]);
  }
}

function drawDigRoute(values,card,n){
  const [stage,tier,damage,xp,fragments,gleam,boost,...levels]=progressFields('blocks').slice(0,-1)
    .map(el=>el.validity.valid?el.valueAsNumber:NaN);
  if(![stage,tier,...levels].every(Number.isSafeInteger)||tier>4||levels.some(l=>l>4)||
     ![0,1].includes(boost)||![damage,xp,fragments,gleam].every(Number.isFinite))
    return card('Check Dig blocks','Review stage, tier, multipliers and card levels.',[]);
  const [stamina,pen]=values,crit=values.slice(2,8),stock=values.slice(8);
  const priority=Number($('dig-priority').value);
  if((priority&&!(fragments>0))||!priority&&!(xp>0))
    return card('Check rewards','Set a positive multiplier for the chosen reward in Dig blocks.',[]);
  const round=v=>Models.gameRound(v,stats.obelisk_level??26);
  const rows=Dig.blocks.map((row,i)=>{
    const data=Dig.block(row,tier,stage,levels[i],boost,round);
    const strike=Dig.strike(data.hp,data.armor,damage,pen,crit,round);
    return strike?{...data,...strike,name:row.name}:null;
  });
  const plan=rows.every(Boolean)&&Dig.route(rows,stock,stamina,priority);
  if(!plan||!Number.isFinite(plan.xp*xp+fragments*gleam*4))
    return card('Check stamina plan','Use whole stamina and up to 40 blocks in total. Check damage and multipliers.',[]);
  const target=priority?rows[priority-1].name+' fragments':'XP';
  const total=stock.reduce((a,b)=>a+b,0),taken=plan.picks.reduce((a,b)=>a+b,0);
  const summary=card('Stage '+stage+' / Tier '+tier+' · '+target,
    'One stamina per ordinary attack. Plans use the weakest possible hit. Fragment priority breaks ties by XP. Terrain, temporary effects, instant kills, extra attacks and stamina recovery are excluded.',[
      ['Damage before armor',damage],['Blocks cleared',taken+' / '+total],
      ['Stamina spent',plan.spent],['Stamina left',stamina-plan.spent],
      ['Extra stamina for all',Number.isFinite(plan.all)?Math.max(0,plan.all-stamina):'No guaranteed clear'],
      ['XP gained',plan.xp*xp],
      ...rows.flatMap((r,i)=>plan.picks[i]?[[r.name+' blocks',plan.picks[i]+' / '+stock[i]]]:[]),
      ...rows.flatMap((r,i)=>plan.picks[i]&&r.fragments?[[r.name+' fragments',plan.picks[i]*r.fragments*fragments*gleam]]:[])]);
  add(summary,'a','Review Dig upgrades').href='#digshop';
  add(summary,'br');add(summary,'a','Plan banked time').href='#digbank';
  const fmt=v=>v===null?'Large HP range':v===Infinity?'No clear':n(v);
  const pct=v=>n(Math.min(1,v)*100)+'%';
  rows.forEach((r,i)=>{
    if(!stock[i])return;
    card(r.name+' · take '+plan.picks[i]+' of '+stock[i],
      'Nested critical rolls. Mean includes excess damage on the final hit. Each estimate starts at full HP.',[
        ['HP',r.hp],['Armor after penetration',r.defense],['Normal damage',r.normal],
        ['Fastest clear',fmt(r.fastest)],['Mean attacks',fmt(r.mean)],['Attacks for guaranteed clear',Number.isFinite(r.hits)?n(r.hits):'Not guaranteed'],
        ['Clear in one hit',pct(r.one)],['Clear within two hits',pct(r.two)],
        ['XP per stamina at mean',r.mean===null?'Large HP range':r.xp*xp/r.mean],
        ...(r.fragments?[['Fragments per block',r.fragments*fragments*gleam]]:[])]);
  });
}

function drawDigBank(values,h,{card,n,pct,eta}){
  const [start,target,active,flag,batch,updates]=values;
  const founder=flag===-1?$('founder').checked:flag===1;
  const cap=founder?24:12;
  const r=Dig.bank(start,target,h,cap,active,batch,updates);
  if(!r||![-1,0,1].includes(flag))return card('Check bank inputs',
    'Use 0 or 1 for unlocks, -1 to follow Overnight, batches of 1 or 60 and up to 240 active updates per second.',[]);
  const time=t=>t>36000000?n(t/3600)+' h':eta(Math.ceil(t));
  const away=card('Offline / '+n(h)+' h',active?
    'One banked second per credited offline second. Assumes no time is spent before checking the new balance.':
    'Start Archaeology to receive offline credit.',[
    ['Offline cap',cap+' h'],['Starting bank',time(start)],['Seconds credited',r.credit],
    ['After returning',time(r.total)],['Seconds short',r.short],
    ['Minimum offline sessions to goal',r.sessions===Infinity?'Locked':r.sessions],
    ['Time away needed this session',!active&&r.needed?'Locked':r.sessions>1?'Beyond cap':time(r.needed)]]);
  add(away,'a','Review Overnight settings').href='#offline';
  const spend=card('Processing after return',
    'Each processed second adds 60 frames to the attack counter. Estimates count active updates only. Excludes startup delay, pauses and time to resolve attacks. Banked time grants no stamina.',[
    ['Seconds per active update',batch],['Active updates needed',r.steps],
    ['Processing time at entered rate',time(r.seconds)],['Attack counter frames added',r.total*60]]);
  add(spend,'a','Plan stamina separately').href='#digroute';
  const [points,,elapsed,stage]=progressFields('vip').map(el=>el.validity.valid?el.valueAsNumber:NaN);
  const plan=Models.founderPlan(points,0,elapsed,h);
  const unit=active&&Number.isSafeInteger(stage)?Models.digDrop(stage):active?NaN:0;
  const supply=Dig.supplyBank(plan,unit,Math.ceil(r.needed));
  const note=!supply?'Check the stage, points and elapsed timer in Founder Lounge. The limit is 300 cycles.':
    !active?'Archaeology is inactive.':!plan.tier?'Enter eligible points in Founder Lounge.':
    !stage?'Set your highest dig stage in Founder Lounge.':
    'Separate online scenario using Founder Lounge eligibility and prompt collection. Shows total credits before processing. Golden drops pay five times the normal amount.';
  const odds=()=>{
    if(Math.ceil(r.needed)<=supply.min)return '100%';
    if(Math.ceil(r.needed)>supply.max)return '0%';
    if(supply.chance>.99995)return '>99.99%';
    if(supply.chance<.00005)return '<0.01%';
    return pct(supply.chance);
  };
  const panel=card('Online supply drops / '+n(h)+' h',note,supply?[
    ['VIP tier',plan.tier],['Cycles',supply.cycles],['Seconds per ordinary drop',unit],
    ['Minimum added',supply.min],['Expected seconds added',supply.mean],['Maximum added',supply.max],
    ['Expected bank before use',time(start+supply.mean)],
    ['Median seconds added',supply.median],['Seconds added with ≥90% chance',supply.reliable],
    ['Chance to reach target',odds()]]:[]);
  add(panel,'a','Edit Founder Lounge scenario').href='#vip';
}
