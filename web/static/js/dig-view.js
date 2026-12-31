'use strict';
const digPages={digskills:'Dig attributes',digshop:'Dig upgrades',blocks:'Dig blocks'};
const digInputs={
  digskills:[['Archaeology level',1],...Dig.skills.map(name=>[name,0]),
    ...['Strength','Agility','Perception','Intellect','Cap','Point','Strength II','Divinity','Corruption']
      .map((name,i)=>[name+' upgrade (max '+Dig.upgrades[Dig.buffs[i]].cap+')',0])],
  digshop:[['Current upgrade level',0],['Archaeology level',1],['Ascension',0],['Highest stage',1],['XP this level',0],
    ...Dig.currencies.map(name=>[name,0])],
  blocks:[['Stage',1,1],['Tier (1–4)',1,1],['Damage before armor',100,1],
    ['XP multiplier',1],['Fragment multiplier',1],['Gleaming multiplier',1,1],
    ['Polychrome bonus (0 or 1)',0],...Dig.blocks.map(r=>[r.name+' card (0–4)',0])]
};
function initDig(id,controls){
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
function drawDig(id,values,{card,n}){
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
  const [stage,tier,damage,xp,fragments,gleam,boost,...levels]=values;
  if(!Number.isSafeInteger(stage)||!Number.isInteger(tier)||tier>4||![0,1].includes(boost)||!levels.every(l=>Number.isInteger(l)&&l<=4)){
    card('Check inputs','Use whole stages, tiers 1 to 4, card levels 0 to 4 and bonus 0 or 1.',[]);return;
  }
  for(const row of Dig.blocks){
    const level=levels[row.id-1];
    const r=Dig.block(row,tier,stage,level,boost,v=>Models.gameRound(v,stats.obelisk_level??26));
    const hit=damage-r.armor;
    card(Dig.cardNames[r.card],'Includes the selected card. Hit estimates assume flat armor subtraction and no crits.',
      [['HP',r.hp],['Armor',r.armor],['Hits at entered damage',hit>0?Math.ceil(r.hp/hit):'Blocked by armor'],
       ['XP',String(Number((r.xp*xp).toPrecision(8)))],['Fragments',String(Number((r.fragments*fragments*gleam).toPrecision(8)))],
       ['Card',Cards.tiers[level]+' · '+n(100*r.bonus)+'%']]);
  }
}
