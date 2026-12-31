'use strict';
const catalogPages={telescope:'Star upgrades',starlevels:'Constellations',fishboard:'Fishing notices',tackle:'Fishing upgrades',contracts:'Contract upgrades',statues:'Statues',skills:'Skill tree',workshop:'Workshop',challenges:'Challenges',relicbook:'Relic effects',idolbook:'Idol effects'};
const catalogInputs={
  telescope:[['Levels to buy',1,1]],
  starlevels:[['Levels to buy',1,1],['Stars collected',0],['Other cap bonus',0],['Orion card level',0]],
  fishboard:[['Tier 1 tokens',0],['Tier 2 tokens',0],['Arcana cap bonus',0]],
  tackle:[['Levels to buy',1,1]],contracts:[['Unspent contract points',0]],statues:[['Miner skins owned',0],['Builds to plan',1,1],['Gems available',0],['Gems to reserve',0],['Legacy unlock (0 or 1)',0]],skills:[['Available points',0]],workshop:[],challenges:[['Objective progress',0]],relicbook:[['Completed challenges',0],['Miner skins owned',0],['Ordinary relic chests',100],['Target chance (%)',90],['Mythic chests',0],['Divine chests',0]],idolbook:[
    ['Arch ascension',0],['Arch level',1],['Aphrodite cap upgrade',0],['Summons per rarity',5,1],['Lucky Tokens',0],
    ...Catalog.rarityNames.flatMap(name=>[[name+' paid summons',0],[name+' fragments',0]]),
    ...['Completed challenges','Items used','Generator level','Pinnaclite bar','Orion','Cetus','Neon vein','FrozenAra','Void Drone'].map((name,i)=>[name+(i>=3?' card tier':''),-1,-1])]};
const catalogNotes={
  petquests:'Enter XP within rank. Leave XP / h at zero to use a linked activity estimate where available. Each pet keeps its own manual rate. Buns is Misc card 47. Use tier 0 if missing, 1 for Regular, 2 for Gilded, 3 for Polychrome or 4 for Infernal.',
  research:'Use the two export counters as the starting point. Enter your inventory under Veins and bars in stock. Opening this budget from a monument copies its gem and vein inputs.',
  worldquests:'Use -1 for unknown fields. Card tiers run from 0 (missing) to 4 (Infernal). Wonderland includes Chronite, Hattium, Pishalvite and Teatimium.',
  monuments:'Enter current stock. Obelisk victories and built monuments come from the in-game export.',
  telescope:'Combine vein and Super Star prices across levels. Prerequisite purchases are separate.',
  starlevels:'Bonuses from exported upgrades are included. Enter other cap bonuses only once. Atlas requires Orion card level 3.',
  fishboard:'Permanent notice upgrades. Enter balances by tier. The export omits the current notice and Arcana bonus.',

  tackle:'Regular upgrades consume different fish by level. Enhancements cost gems. Costs exclude existing inventory and unlocking docks.',
  contracts:'Choose an upgrade to see its next price and missing prerequisites. Prices keep the current discount fixed.',
  statues:'Choose a statue to preview its next tier and plan random builds in that set. Enter available materials below. Miner skins affect Comfort.',
  skills:'Select a target to price its missing path. Enter your unspent points manually.',
  workshop:'Prices use current caps and bonuses. Select an upgrade for its bar requirements.',
  challenges:'Current values use the export where possible. Enter progress for cumulative goals. The game decides completion.',
  relicbook:'Base bonuses from copies owned. Zeus applies after 50 completed challenges. Cthulhu and Divine challenge upgrades raise Divine caps. Do not add these bonuses to your exported totals again.',
  idolbook:'Enter Archaeology progress and prior summons. Dino skin B and quest rank come from the export. No items are consumed.'
};
const statueItems=new Map();
function statueMaterial({kind,id}){
  if(kind==='gems')return 'Gems';
  if(kind==='star')return Milestones.stars[id].name+' stars';
  if(kind==='bar')return Progression.materials[id]+' bars';
  return Telescope.veins[id]+' veins';
}
function initStatueStock(controls){
  const stock=add(controls.parentElement,'details');
  stock.id='statue-stock';
  add(stock,'summary','Materials in stock');
  const group=add(stock,'div','','inputs');
  Statues.caps.forEach((cap,set)=>{
    for(let tier=0;tier<cap;tier++)for(let j=0;j<9;j++){
      for(const item of Statues.price(set,tier,j)){
        if(item.kind==='gems'||statueItems.has(item.key))continue;
        const label=add(group,'label',statueMaterial(item));
        const input=add(label,'input');
        Object.assign(input,{type:'number',min:0,value:0,step:'any',required:true});
        statueItems.set(item.key,{...item,label,input});
      }
    }
  });
}
function importStatueStock(v){
  const fields=progressFields('statues');
  if(v.skinCount!=null)fields[0].value=v.skinCount;
  fields[2].value=v.gems;
  fields[4].value=v.legacy??0;
  for(const {kind,id,input} of statueItems.values()){
    const amount=kind==='star'?v.stars[id]:kind==='bar'?v[Progression.materials[id]]:v.veins[id];
    input.value=amount??0;
  }
}
function drawStatuePlan(s,set,i,values,tiers,card,n){
  const [,requested,gems,reserve,legacy]=values;
  const plan=Statues.plan(s,set,i,requested,legacy);
  if(!plan||![0,1].includes(legacy)){
    card('Check inputs','Choose 1 to 27 whole builds and use 0 or 1 for the legacy unlock.',[]);
    return;
  }
  const {candidates,actions,totals,nextChance,chance,guaranteed,mean}=plan;
  const keys=new Set(totals.map(item=>item.key));
  for(const [key,{label}] of statueItems)label.hidden=!keys.has(key);
  $('statue-stock').hidden=!actions.length;
  const title='World '+Statues.worlds[set]+' construction';
  if(!actions.length){
    card(title,'All statues in this set are at their maximum tier.',[]);return;
  }
  const next=actions[0],locked=actions.find(a=>a.gate);
  const target=Statues.names[set][i];
  const available=item=>item.kind==='gems'?Math.max(0,gems-reserve):statueItems.get(item.key).input.valueAsNumber;
  const coverage=Statues.affordable(plan,available);
  const info=card(title,'A build picks a lowest-tier statue. Odds assume equal rolls and all gates met. Gem estimates stop when the target upgrades, even beyond the planned count.',[
    ['Next build',tiers[next.tier+1]+' '+(next.step+1)+' / 9'],
    ['Next gate',next.gate??'Unlocked'],
    ['Affordable steps',coverage.count+' / '+actions.length],
    ['First blocker',coverage.gate??(coverage.item?statueMaterial(coverage.item):'None')],
    ['Eligible',candidates.map(j=>Statues.names[set][j]).join(', ')],
    [target+' on next build',n(100*nextChance)+'%'],
    [target+' in '+actions.length+' builds',n(100*chance)+'%'],
    ['Mean builds to upgrade',mean??'Maxed'],['Guaranteed by build',guaranteed??'Maxed'],
    ...(guaranteed?[['Mean gems until upgrade',plan.expectedGems],['Worst case gems',plan.maxGems]]:[])]);
  if(guaranteed&&guaranteed!==requested){
    const button=add(info,'button','Budget all '+guaranteed+' builds');
    button.type='button';
    button.onclick=()=>{
      const count=progressFields('statues')[1];
      count.value=guaranteed;
      count.dispatchEvent(new Event('input',{bubbles:true}));
    };
  }
  const amounts=items=>items.map(item=>[statueMaterial(item),inventoryCost(item.cost,available(item),n)]);
  card('Next build cost','Prices depend on the set, tier and number already upgraded. Gem reserves are protected in the estimate.',amounts(next.items));
  if(actions.length>1){
    const note=locked?'First locked step is build '+(actions.indexOf(locked)+1)+'. Requires '+locked.gate+'.':'All progression gates met.';
    card('Total for '+actions.length+' builds',note+' Includes the next build and stops at the set cap.',amounts(totals));
  }
}
function initCatalog(id,controls){
  if(id==='statues')initStatueStock(controls);
  if(id==='idolbook'){
    const details=add(controls.parentElement,'details');
    add(details,'summary','Edit previous summons and fragment stock');
    const inputs=add(details,'div','','inputs');
    const extra=add(controls.parentElement,'details');
    add(extra,'summary','Activation inputs outside the export');
    add(extra,'p','Leave unknown values at −1. Card tiers range from 0 (missing) to 4 (Infernal).');
    const manual=add(extra,'div','','inputs');
    const labels=[...controls.children];
    labels.slice(5,17).forEach(label=>inputs.append(label));
    labels.slice(17).forEach(label=>manual.append(label));
  }
  const tackle=[...Tackle.regular.map(r=>['Regular · '+r.name]),...Tackle.enhance.map(r=>['Enhance · '+r.name])];
  const telescope=Telescope.upgrades.map(row=>[(row.veinIds?'Regular':'Super')+' · '+row.name]);
  const options={idolbook:Catalog.idols,telescope,starlevels:Milestones.stars,fishboard:Milestones.notices,tackle,contracts:Contracts.upgrades,statues:Statues.names.flatMap((names,i)=>names.map(name=>['Set '+(i+1)+' · '+name])),skills:Catalog.skills,workshop:Catalog.workshop,challenges:Catalog.goals}[id];
  if(!options)return;
  const label=add(controls,'label',id==='challenges'?'Challenge ':'Target ');
  const select=add(label,'select');select.id=id+'-pick';
  options.forEach((row,i)=>select.add(new Option((i+1)+' · '+(row.name??row[0]),i)));
  if(id==='starlevels')select.addEventListener('input',()=>{
    const inputs=controls.querySelectorAll('input');
    inputs[1].value=0;inputs[2].value=0;
  });
  if(id==='challenges')select.addEventListener('input',()=>{
    controls.querySelector('input').value=progressInventory?.challenge===Number(select.value)?progressInventory.challengeProgress??0:0;
  });
  controls.prepend(label);
}
function drawCatalog(id,values,s,{card,n}){
  const [amount]=values;
  const {skills,workshop,goals,skillPlan,challengePlan,workshopPlan}=Catalog;
  const pick=Number($(id+'-pick')?.value??0);
  if(id==='telescope'||id==='starlevels'||id==='fishboard'){
    drawMilestone(id,pick,values,s,card,n);return;
  }
  if(id==='tackle'){
    const regular=s.fishing_upgrades_array,enhance=s.fishing_enhance_array;
    if(![[regular,Tackle.regular],[enhance,Tackle.enhance]].every(([arr,rows])=>
      Array.isArray(arr)&&rows.every((r,i)=>Number.isSafeInteger(arr[i])&&arr[i]>=0&&arr[i]<1e9))){
      card('Incomplete export','Refresh fishing upgrade levels from the game.',[]);return;
    }
    if(!Number.isInteger(amount)||amount<1||amount>10000){
      card('Check inputs','Choose 1 to 10,000 whole levels.',[]);return;
    }
    const isRegular=pick<Tackle.regular.length;
    const index=isRegular?pick:pick-Tackle.regular.length;
    const row=(isRegular?Tackle.regular:Tackle.enhance)[index];
    const level=(isRegular?regular:enhance)[index];
    const {next,costs,end}=Tackle.plan(row,level,amount);
    const targetPanel=card(row.name,row.uncapped?'Each level costs up to 99,999 gems.':'The preview stops at the upgrade cap.',[
      ['Required dock',Tackle.docks[row.dock]],['Current level',level],['Target level',end],
      ['Next purchase',next?n(next[1])+' '+next[0]:'Maxed']]);
    if(isRegular&&next){
      const button=add(targetPanel,'button','Plan dock allocation');
      button.type='button';
      button.onclick=()=>{
        $('fleet-pick').value=String(index);
        progressFields('fleet')[3].value=amount;
        location.hash='fleet';
      };
    }
    card('Shopping list','Total for the selected levels, including the first purchase.',
      costs.size?[...costs].map(([key,v])=>[key,inventoryCost(v,isRegular?
        progressInventory?.fish[Tackle.species.indexOf(key)]:progressInventory?.gems,n)]):[['Remaining levels',0]]);
    for(const [title,rows,levels] of [['Regular',Tackle.regular,regular],['Enhance',Tackle.enhance,enhance]]){
      card(title,'Level, cap and next cost.',rows.map((r,j)=>{
        const {next}=Tackle.plan(r,levels[j],1);
        return [(j+1)+' · '+r.name,levels[j]+(r.uncapped?'':' / '+r.cap)+' · '+(next?n(next[1])+' '+next[0]:'Maxed')];
      }));
    }
    return;
  }
  if(id==='statues'){
    const set=Math.floor(pick/9),i=pick%9;
    const levels=Statues.read(s,set),tiers=['Missing','Regular','Gilded','Platinum'];
    if(!levels||!Number.isSafeInteger(amount)){
      card('Check inputs','Use a full export and a whole number of skins.',[]);return;
    }
    drawStatuePlan(s,set,i,values,tiers,card,n);
    const {rows,level,next}=Statues.compare(levels,set,i,amount);
    const format=(x,unit)=>{
      if(!x)return 'None';
      if(unit==='odds')return '1 in '+n(x);
      if(unit==='unlock')return 'Unlocked';
      return (x>0&&unit!=='×'?'+':'')+String(x)+(unit==='×+'?'×':unit);
    };
    card('Statue of '+Statues.names[set][i],set===2?'Set 3 uses the same effects for all tiers above regular. Other statues can gain from higher set counts.':'Tier effects replace the previous tier.',
      [['Current tier',tiers[level]],['Preview',next===level?'No higher modeled tier':tiers[next]],
       ...rows.map(({name,label,unit,from,to})=>[(name===Statues.names[set][i]?'':name+' · ')+label,
        format(from,unit)+(from===to?'':' → '+format(to,unit))])]);
    for(let j=0;j<3;j++){
      const group=Statues.read(s,j);
      if(!group)continue;
      const [owned,gilded,platinum]=Statues.count(group);
      const c=card('Set '+(j+1),'Select a statue to inspect its bonuses.',[
        ['Owned',owned+' / 9'],['Gilded or higher',gilded+' / 9'],...(j===2?[]:[['Platinum',platinum+' / 9']])]);
      group.forEach((v,k)=>{
        const btn=add(c,'button',Statues.names[j][k]+' · '+tiers[v],'statue-choice');
        btn.setAttribute('aria-pressed',j===set&&i===k);
        btn.onclick=()=>{
          $('statues-pick').value=j*9+k;
          $('statues-pick').dispatchEvent(new Event('input',{bubbles:true}));
          $('statues-pick').focus();
          $('statues').scrollIntoView({block:'start'});
        };
      });
    }
    return;
  }
  const [key,size]={
    contracts:['contracts_array',Contracts.upgrades.length],skills:['skill_tree_nodes_array',skills.length],workshop:['workshop_array',workshop.length],
    challenges:['challenge_upgrades_array',52],relicbook:['relics_array',31],idolbook:['idols_array',37]
  }[id];
  const levels=s[key];
  if(!Array.isArray(levels)||levels.length<size||!levels.slice(0,size).every(v=>Number.isSafeInteger(v)&&v>=0)){
    card('Incomplete export','Missing or invalid '+key+'. Refresh from the game.',[]);return;
  }
  if(id==='contracts'){
    if(!Number.isSafeInteger(amount)||!Number.isInteger(s.contract_cap_increase)||s.contract_cap_increase<0||
       s.contract_cap_increase>10000||!Number.isFinite(s.contract_upgrade_cost_reduction)||
       !Number.isFinite(s.worlds_unlocked)||!Number.isFinite(s.obelisk_level)){
      card('Check inputs','Use whole points and a complete export.',[]);return;
    }
    const rows=Contracts.upgrades.map((_,i)=>Contracts.plan(s,i));
    const r=rows[pick],short=Math.max(0,r.route-amount);
    const estimate=Contracts.expected(s,short),{mean}=Contracts.rates(s);
    card(Contracts.upgrades[pick].name,'The route buys one level per missing prerequisite and one on the target.',[
      ['Level',r.level+' / '+r.cap],['Next price',r.next],['Route by row',r.path.length>3?r.path[0]+'–'+r.path.at(-1):r.path.join(' → ')||'Maxed'],
      ['Additional gates',r.gates.join(', ')||'None'],['Route cost',r.route],['Points short',short],
      ['Mean contracts needed',estimate===null?'≈ '+n(short/mean):n(estimate)],
      ['Target alone to cap',r.total]]);
    const open=rows.filter(v=>v.path.length===1&&!v.gates.length);
    card('Contract budget','Expected counts use independent bonus rolls and constant rewards. Large targets use the average rate.',[
      ['Average points per contract',mean],['Upgrade discount',n(100*(1-s.contract_upgrade_cost_reduction))+'%'],
      ['Reachable upgrades',open.length],['Affordable now',open.filter(v=>v.next<=amount).length],
      ['Points to max all rows',rows.reduce((a,v)=>a+v.total,0)]]);
    for(let i=0;i<rows.length;i+=9)card('Rows '+(i+1)+'–'+Math.min(rows.length,i+9),'Level / cap and next price in points.',
      rows.slice(i,i+9).map((v,j)=>[(i+j+1)+' · '+Contracts.upgrades[i+j].name,
        v.level+' / '+v.cap+' · '+(v.path.length?n(v.next):'Maxed')]));
  }else if(id==='skills'){
    const rows=skills.map((_,i)=>skillPlan(levels,i));
    const r=rows[pick];
    card(skills[pick][0],skills[pick][5],[
      ['Level',r.level+' / '+r.cap],['Next level path',r.path.join(' → ')||'Maxed'],
      ['Minimum Obelisk',r.needed],['Path cost',r.total],['Points short',Math.max(0,r.total-amount)],
      ['All levels left on this node',r.remaining]]);
    const open=rows.flatMap((v,i)=>v.path.length===1&&v.needed<=s.obelisk_level?[[skills[i][0],v.total]]:[]);
    card('Reachable now','Point prices for the next level. Includes nodes above your budget.',
      [['Entire tree remaining',rows.reduce((a,v)=>a+v.remaining,0)],['Affordable nodes',open.filter(r=>r[1]<=amount).length],...open]);
    for(let i=0;i<skills.length;i+=10)card('Nodes '+(i+1)+'–'+(i+10),'Current level / cap and next level cost.',
      skills.slice(i,i+10).map(([name,price,,,cap],j)=>{
        const level=levels[i+j];
        return [name,level+' / '+cap+(level>=cap?' · Maxed':' · '+n(Math.round(price*1.25**level))+' pts')];
      }));
  }else if(id==='workshop'){
    if(![s.obelisk_level,s.worlds_unlocked,s.bomb_workshop_cap_increase].every(v=>Number.isInteger(v)&&v>=0&&v<=10000)){
      card('Incomplete export','Check Obelisk, world and workshop cap values.',[]);return;
    }
    const rows=workshop.map(row=>workshopPlan(s,row));
    const {level,cap,costs,missing}=rows[pick],item=workshop[pick];
    const effect=i=>item.step===null?(i?'Unlocked':'Locked'):Number((item.base+item.step*i).toFixed(6))+item.unit;
    card(item.name,'Menu values at your current level and the next level.',[
      ['Level',level+' / '+cap],['Requires',missing.join(' · ')||'Gates met'],
      ['Effect',effect(level)+(level<cap?' → '+effect(level+1):'')] ]);
    card('Bar costs','Next level / total to the current cap. Excludes prerequisites.',
      costs.map(([i,next,total])=>[Progression.materials[i],n(next)+' / '+inventoryCost(total,progressInventory?.[Progression.materials[i]],n)]));
    for(let i=0;i<rows.length;i+=10)card('Workshop '+(i+1)+'–'+Math.min(i+10,rows.length),'',
      rows.slice(i,i+10).map(({level,cap,missing},j)=>[workshop[i+j].name,level+' / '+cap+' · '+(missing.join(', ')||(level>=cap?'Maxed':'Available'))]));
  }else if(id==='challenges'){
    const [label,target]=goals[pick];
    const states={
      10:[s.gem_upgrades_array?.[0],5],13:[s.pickaxe_damage,target],21:[s.pet_array?.[0],3],
      29:[s.bomb_transmuter_multi,target],39:[s.pet_array?.[1],4],40:[s.chain_fuel_grade,5],
      59:[s.starburst_fuel_grade,10],66:[s.bomb_capacity,target],80:[progressInventory?.fuel[6],8640000],
      93:[s.fishing_enhance_array?.[0],255]
    };
    for(const id of [11,18,27,53])states[id]=[progressInventory?.Gold,target];
    const [current,goal]=states[pick+1]??[];
    const known=Number.isFinite(current);
    const objective=known?goal:target,have=known?current:amount;
    const details=objective===null?[['Condition','Check in game']]:[
      [known?'Observed amount':'Entered progress',have],['Target',objective.toLocaleString('en-US')],
      ['Remaining',Math.max(0,objective-have).toLocaleString('en-US')]];
    if(pick===57&&s.stars_star_level_array?.length>=3){
      details.length=0;
      for(const i of [1,2]){
        const row=Milestones.stars[i],level=s.stars_star_level_array[i];
        const plan=Milestones.starPlan(row,level,Math.max(0,15-level),0,0);
        details.push([row.name+' level',level+' / 15'],[row.name+' stars needed',
          level?inventoryCost(plan.cost,progressInventory?.stars[i],n):'Discover first']);
      }
    }
    const summary=card('Challenge '+(pick+1)+' · '+(pick<49?'Normal':pick<75?'Extreme':'Divine'),label,details);
    if(pick===57)add(summary,'a','Check constellation prices').href='#starlevels';
    const manual=$(id).querySelector('input');
    manual.parentElement.hidden=known||target===null;
    manual.disabled=manual.parentElement.hidden;
    for(const [code,name] of [['c','Normal'],['ec','Extreme'],['dc','Divine']]){
      const {rows,invested,remaining}=challengePlan(levels,code);
      const balance=progressInventory?.coins[['c','ec','dc'].indexOf(code)];
      card(name+' upgrades','Levels and price per level in '+name+' currency. Spent is calculated from current levels.',
        [['Spent',invested],['To finish',remaining],
          ...(balance==null?[]:[['On hand',balance],['Shortfall',Math.max(0,remaining-balance)]]),...rows.map(r=>[r.effect,r.level+' / '+r.cap+(r.cost?' · '+r.price+' each':' · Maxed')])]);
    }
  }else if(id==='relicbook'){
    const [,skins,chests,confidence,mythic,divine]=values;
    if(!(confidence>0&&confidence<100))return card('Check inputs','Choose a probability above 0% and below 100%.',[]);
    const level=s.fishing_legendary_card_levels_array?.[5];
    const scale=level===4?cardScenario(s)?.scales['Legendary fish']:1;
    const extra=Number.isInteger(level)&&Cards.tiers[level]&&Number.isFinite(scale)?Cards.lego(5,level,scale):null;
    const result=Catalog.relicDrops(s,amount,skins,chests,extra,mythic,divine);
    if(!result)return card('Check inputs','Use whole counts, a complete export with card and challenge levels, and valid Infernal counts.',[]);
    const odds=p=>p>=.99995?'>99.99%':p>0&&p<1e-7?'<0.00001%':(100*p).toLocaleString('en-US',{maximumFractionDigits:5})+'%';
    const overview=card('Ordinary relic chests / '+n(chests),'Each line shows the chance per roll and the expected count in the batch. Each of the first seven skins shifts 0.01 percentage points from Legendary to Mythic.',result.tiers.map(t=>[t.name,odds(t.p)+' · '+n(t.expected)]));
    add(overview,'a','Check the relic chest meter').href='#relicplan';
    card('All chests / '+n(chests+mythic+divine),'Expected copies and chance of at least one per rarity. Each special chest guarantees its own rarity. Ordinary rolls are independent. Preset rewards are excluded.',result.tiers.map(t=>[t.name,n(t.combined)+' · '+(t.dedicated?'100%':odds(t.atLeastOne))]));
    for(const t of result.tiers.slice(4)){
      const describe=({chance,lower},certain=false)=>{
        if(!lower)return certain?'100%':odds(chance);
        const floor=Math.min(99.99,Math.floor(chance*1e6)/1e4);
        return 'At least '+floor+'%';
      };
      const rows=t.rows.map(row=>{
        if(row.capped)return [row.label,'Max'];
        if(row.ob>s.obelisk_level)return [row.label,'Obelisk '+row.ob];
        if(!t.dedicated)return [row.label,row.eligible?(t.pool===1?'100%':odds(1/t.pool)):'Needs '+n(row.missing)+' more'];
        if(row.remaining)return [row.label,'Still needs '+n(row.remaining)];
        if(row.missing===t.dedicated)return [row.label,'Unlocks on last draw'];
        return [row.label,describe(row.specialHit,t.pool===1&&row.eligible)];
      });
      const heading=t.name+(t.dedicated?' only / '+n(t.dedicated):' / next special chest');
      if(t.dedicated)rows.unshift(['Any new relic',describe(t.discovery,t.rows.every(row=>!row.eligible||!row.owned))]);
      const note=t.discovery.lower||t.rows.some(row=>row.specialHit.lower)?
        ' For large batches, lower bounds keep competitors in the pool after caps.':' The pool updates after unlocks and caps.';
      card(heading,t.dedicated?'Chance of at least one copy if these special chests are opened first.'+note:
        'Chance per eligible relic in one dedicated chest at current levels. Enter a count above to preview a batch.',rows);
    }
    const caps=card('Relic capacity','Zeus raises the limits for Vein income, Star spawn rate, Pet level up chance and Star supernova chance. Rainbow floor chance remains uncapped.',[
      ['Zeus bonus',amount>=50?'+'+n(s.idols_array[16]):'Needs 50 challenges'],
      ['Cthulhu · '+Cards.tiers[level],'+'+n(extra)],['Divine challenge upgrade','+'+n(result.divineExtra-extra)],
      ['Capped Divine relics','Limit '+n(5+result.divineExtra)],
      ...result.tiers.flatMap(t=>t.rows.filter(r=>[22,23,24,25].includes(r.id)).map(r=>[r.label+' remaining',n(Math.max(0,r.cap-r.owned))]))
    ]);
    if(level===4)add(caps,'a','Check Infernal counts').href='#infernal';
    const locked=result.tiers.flatMap(t=>t.rows.filter(r=>!r.eligible&&!r.capped).map(r=>[
      t.name+' · '+r.label,[r.ob>s.obelisk_level?'Obelisk '+r.ob:'',r.missing?n(r.missing)+' more '+t.name+(r.missing===1?' copy':' copies'):''].filter(Boolean).join(' · ')
    ]));
    card('Next ordinary roll / '+odds(result.newChance)+' for a new relic','Remaining unlock requirements use total copies of the same rarity. The pool changes as you reach caps or unlock relics.',locked.length?locked:[['Locked relics','None']]);
    const goals=result.tiers.flatMap(t=>t.rows.filter(r=>r.missing>0).map(r=>{
      if(!r.remaining)return [t.name+' · '+r.label,'Covered by special chests'];
      const budget=Rolls.requiredChests(r.remaining,t.p,confidence/100);
      return [t.name+' · '+r.label,n(budget)+' chests · '+(chests<r.remaining?'0%':odds(Math.max(Number.MIN_VALUE,Rolls.atLeast(r.remaining,t.p,chests))))];
    }));
    if(goals.length)card('Copy requirements / '+n(confidence)+'%','Minimum ordinary chests after counting special chests, and the chance with your full batch. The Obelisk gate still applies. Unlocking a relic only adds it to the pool.',goals);
    for(const t of result.tiers){
      card(t.name+' · '+n(t.total)+' owned',t.pool+' eligible. Copies / cap, listed bonus and next ordinary roll chance per relic.',t.rows.map(r=>{
        const suffix=r.id===20?'':[13,26].includes(r.id)?'×':'%';
        return [r.label,n(r.owned)+(r.cap?' / '+n(r.cap):'')+' · +'+n(r.unit*r.owned)+suffix+' · '+(r.capped?'Max':r.eligible?odds(t.perItem):'Locked')];
      }));
    }
  }else{
    const [asc,lvl,exchange,requested,tokens,...resources]=values;
    const model=Catalog.idolPools(s,asc,lvl,exchange);
    if(!model||!Number.isSafeInteger(tokens))return card('Check inputs','Use whole counts and an export with Dino quest, skin B and Obelisk levels.',[]);
    const manual=resources.slice(12);
    if(manual.some((x,i)=>!Number.isSafeInteger(x)||x< -1||(i>=3&&x>4)))return card('Check inputs','Check activation inputs. Use −1 for unknown values and 0 to 4 for card tiers.',[]);
    const activation=Catalog.idolActivation(s,manual);
    const odds=p=>(100*p).toLocaleString('en-US',{maximumFractionDigits:3})+'%';
    const budgets=model.tiers.map((t,i)=>Progression.idolBudget(resources[2*i],i,resources[2*i+1],requested,t.room));
    if(budgets.some(b=>!b))return card('Check inputs','Enter whole past summons, nonnegative fragments and 1 to 1,000,000 planned summons.',[]);
    const selected=model.rows[pick],tier=model.tiers[selected.tier],b=budgets[selected.tier];
    const reason=row=>{
      if(row.owned>=row.cap)return 'Max';
      const gates=[...row.gates];
      if(row.missing)gates.push(n(row.missing)+' more '+model.tiers[row.tier].name+' copies');
      return gates.join(' · ')||'Available';
    };
    const gate=activation[pick];
    const state=g=>g.active===null?'Unknown':g.active?'Active':'Inactive';
    const progress=g=>g.label+' · '+(g.value===null?'?':n(g.value))+' / '+n(g.goal);
    const summary=card(selected.name+' / '+tier.name,selected.effect+'. Eligibility to summon is separate from activating an idol effect.',[
      ['Effect',state(gate)],['Activation',progress(gate)],
      ['Owned / cap',n(selected.owned)+' / '+n(selected.cap)],['Summon status',reason(selected)],
      ['With '+tier.name+' fragments',odds(selected.available?1/tier.pool.length:0)],
      ['With a Lucky Token',odds(selected.available?tier.chance/tier.pool.length:0)],
      ['Available types',tier.pool.length],['Copies in rarity',tier.total]]);
    bar(summary,selected.owned/selected.cap);
    const effect=Catalog.idolEffects(selected,gate);
    const bonusRows=[['Copies to cap',n(effect.remaining)]];
    if(effect.unlock)bonusRows.push(['One-time bonus',state(gate)+' · '+effect.unlock]);
    for(const {label,unit,suffix,current,potential,next,max} of effect.bonuses){
      const fmt=x=>x===null?'Unknown':'+'+x.toLocaleString('en-US',{maximumFractionDigits:4})+suffix;
      bonusRows.push([label+' · now',fmt(current)],[label+' · per copy',fmt(unit)]);
      if(!effect.unlocked&&selected.owned)bonusRows.push(['If activated',fmt(potential)]);
      bonusRows.push(['With one more copy',next===null?'At cap':fmt(next)],['At '+n(selected.cap)+' copies',fmt(max)]);
    }
    card('Bonuses / '+selected.name,'Next and maximum values assume activation. Item bonuses apply while using the item. These are individual contributions, already included where applicable in exported stats.',bonusRows);
    const target=Catalog.idolTarget(tier,pick);
    if(target){
      const costAt=count=>Progression.idolBudget(resources[2*selected.tier],selected.tier,
        resources[2*selected.tier+1],count,tier.room);
      const first=costAt(target.first),last=costAt(target.last);
      const bound=count=>{
        const p=target.chance(count);
        if(p===1)return 'Guaranteed';
        if(!p)return 'Out of reach';
        return 'At least '+(Math.floor(p*10000)/100).toFixed(2)+'%';
      };
      const planned=Math.min(requested,tier.room);
      card('Next '+selected.name+' / '+tier.name,'Fragment summons only, assuming unchanged requirements and caps. The lower bound includes newly eligible rivals and ignores any that may reach their cap early.',[
        ['First possible draw',n(target.first)],['Fragments to first chance',price(first.cost)],
        ['With '+n(planned)+' planned draws',bound(planned)],
        ['With '+n(b.affordable)+' affordable draws',bound(b.affordable)],
        ['Guaranteed by draw',n(target.last)],['Fragments to guarantee',price(last.cost)],
        ['Still needed for guarantee',price(last.shortage)]]);
    }else if(selected.owned<selected.cap){
      card('Next '+selected.name,'No sequence of fragment summons can reach this idol under the current requirements.',
        [['Requirement',reason(selected)]]);
    }
    const cost=card(tier.name+' fragments','Prices use prior paid summons in this rarity. The total stops when the eligible pool runs out. Costs shown to six decimal places.',[
      ['Next summon',b.next===null?'Unavailable':price(b.next)],
      ['Cost for '+n(Math.min(requested,tier.room)),price(b.cost)],
      ['Missing fragments',price(b.shortage)],['Affordable now',b.affordable],
      ['Left after affordable summons',price(b.left)],['Summons before pool runs out',tier.room]]);
    if(!b.possible)add(cost,'p','The current gates prevent the full batch. Check the locked idols below.');
    add(cost,'a','Plan dig upgrades').href='#digshop';
    function price(x){return x.toLocaleString('en-US',{maximumFractionDigits:6});}
    card('Fragment budgets','Next price · total for planned or possible summons · affordable with entered stock. Each rarity uses its own fragments.',model.tiers.map((t,i)=>{
      const r=budgets[i];
      return [t.name,t.room?price(r.next)+' · '+price(r.cost)+' · '+n(r.affordable):'No eligible idol'];
    }));
    card('Lucky Tokens / '+n(tokens)+' held','Next token only. Rarities without eligible idols are skipped. The roll selects among the remaining types within the rarity.',model.tiers.map(t=>[t.name,odds(t.chance)+' · '+t.pool.length+' eligible']));
    const waiting=model.rows.filter(r=>r.owned&&!activation[r.id].active);
    card('Owned idols / '+activation.filter(g=>g.active).length+' active','Owned idols with unmet or unknown requirements. A question mark means the current value is missing.',waiting.length?
      waiting.map(r=>[r.name,progress(activation[r.id])]):[['Pending effects','None']]);
    for(const t of model.tiers){
      card(t.name+' / '+n(t.total)+' copies','Owned / cap and next summon requirements.',t.members.map(row=>[
        row.name+' · '+row.effect+(row.owned?' · '+state(activation[row.id]):''),n(row.owned)+' / '+n(row.cap)+' · '+reason(row)]));
    }
  }
}
