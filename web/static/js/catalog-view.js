'use strict';
const catalogPages={telescope:'Star upgrades',starlevels:'Constellations',fishboard:'Fishing notices',tackle:'Fishing upgrades',contracts:'Contract upgrades',statues:'Statues',skills:'Skill tree',workshop:'Workshop',challenges:'Challenges',relicbook:'Relic effects',idolbook:'Idol effects'};
const catalogInputs={
  telescope:[['Levels to buy',1,1]],
  starlevels:[['Levels to buy',1,1],['Stars collected',0],['Other cap bonus',0],['Orion card level',0]],
  fishboard:[['Tier 1 tokens',0],['Tier 2 tokens',0],['Arcana cap bonus',0]],
  tackle:[['Levels to buy',1,1]],contracts:[['Unspent contract points',0]],statues:[['Miner skins owned',0],['Builds to plan',1,1],['Gems available',0],['Gems to reserve',0],['Legacy unlock (0 or 1)',0]],skills:[['Available points',0]],workshop:[],challenges:[['Objective progress',0],['Bar cards',0],['Matching zone rocks (%)',100]],relicbook:[['Completed challenges',0],['Miner skins owned',0],['Ordinary relic chests',100],['Target chance (%)',90],['Mythic chests',0],['Divine chests',0]],idolbook:[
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
function challengeAmount(pick,inventory){
  if([0,16,25].includes(pick))return inventory?.chainStack??0;
  return pick!==53&&inventory?.challenge===pick?inventory.challengeProgress??0:0;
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
    const [main,second,share]=controls.querySelectorAll('input');
    const pick=Number(select.value);
    main.value=challengeAmount(pick,progressInventory);
    second.value=0;share.value=100;
  });
  controls.prepend(label);
}
function floorChallenge(id,s,card){
  const [highest,,credited,rate,hours,tutorial]=progressFields('descent').map(el=>el.valueAsNumber);
  const target=id===43?40:46;
  const gate=Contracts.regularGate(s),fresh=gate==='upgrades';
  const start=fresh?1:highest||s.current_floor;
  const route=Models.descent(s,start,Math.max(start,target),fresh?0:credited,rate,hours,tutorial);
  const rows=[['Current floor in export',s.current_floor??'Unknown'],['Required floor',target],
    ['Regular upgrades',fresh?'Purchased':gate==='open'?'None':'Check in game']];
  if(!route)rows.push(['Route','Check Floor progress inputs']);
  else if(route.blocked)rows.push(['World cap',route.cap+' · unlock World 2']);
  else if(start>=target)rows.push(['Next step',s.current_floor>=target?'Check challenge progress':'Move down to the target floor']);
  else rows.push(['Starting floor',start],['Clears remaining',route.total],
    ['Estimated time',!route.total?'Check unlock':rate>0?duration(Math.ceil(route.seconds)):'Enter clears / hour'],
    ['Floor after '+hours+' h',route.reached]);
  const panel=card(fresh?'Fresh prestige route':'Floor route',
    'Checked when moving down. Contract upgrades are allowed. '+
    (fresh?'Starts at floor 1 with the exported requirement factor. Set a clear rate without regular upgrades.':
    'Assumes the current floor is your highest unless you enter a different one.'),rows);
  add(panel,'a','Edit Floor progress').href='#descent';
}
function droneChallenge(id,s,done,card,n){
  const settings=progressFields('refuels').map(el=>el.valueAsNumber);
  const suit=$('grade-suit'),i=id===40?1:5,selected=Number(suit.value)===i;
  const xp=selected?progressFields('grades')[1].valueAsNumber:progressInventory?.droneXP[i]??0;
  const useGradeTank=selected&&(id===40||id===59);
  if(useGradeTank)settings[7+i]=progressFields('grades')[2].valueAsNumber;
  const r=Models.droneGoal(s,id,done,xp,settings,Resources.price(s,settings[0]),Rolls.atLeast);
  const rows=[];
  let note='Check Fuel coverage inputs and the drone export.';
  if(r){
    const equipped=s['is_drone_'+r.name+'_equipped'];
    rows.push(['Suit',s.drones_suit_owned_array?.[r.index]===0?'Locked':equipped?'Equipped':'Check equipment'],
      ['Grade',r.grade],['Game seconds per refill',r.seconds]);
    if(r.plan){
      note='Continuous fueled runtime. '+(selected?'XP and tank from Drone grades.':'XP from '+(progressInventory?'import':'a fresh grade')+'. Tank from Fuel coverage.')+' Budget assumes immediate refills.';
      rows.push(['Loaded game seconds',r.stored],['XP toward next grade',xp],['XP remaining',r.plan.needed],
        ['Real time',r.plan.seconds?duration(Math.ceil(r.plan.seconds)):r.steps?'Check grade update':'Target met'],
        ['Refills if added as needed',r.plan.later]);
    }else note=id===23?'Enter refills since the challenge started. Each refill counts even if fuel is saved.':
      '100 game days in the Elixir tank at once. Set loaded seconds in Fuel coverage. Assumes immediate refills.';
    rows.push(['Refills at current grade',r.count],['Expected fuel spent',r.odds.expected],
      ['Fuel stock for '+n(r.confidence)+'% coverage',r.odds.target],
      ['Craft after existing stock',r.craft],['Craft cost',n(r.coal)+' coal / '+n(r.gems)+' gems'],
      ['Short after reserve',n(r.missing)+' fuel']);
  }else if(id===23)note+=' Enter a whole refill count.';
  const panel=card('Single drone fuel budget',note,rows);
  add(panel,'a','Edit fuel coverage').href='#refuels';
  if(id===40||id===59){
    panel.append(' · ');
    const link=add(panel,'a','Open Drone grades');
    link.href='#grades';
    link.onclick=()=>{
      if(!selected){
        suit.value=i;
        suit.dispatchEvent(new Event('input'));
      }
      const inputs=progressFields('grades');
      if(r?.steps)inputs[0].value=r.steps;
      if(!selected)inputs[2].value=settings[7+i];
      inputs[2].dispatchEvent(new Event('input'));
    };
  }
}
function goldChallenge(id,need,s,card,n){
  const settings=progressFields('mining').map(el=>el.validity.valid?el.valueAsNumber:NaN);
  const gold=Models.goldPlan(s,settings,Resources.portals(s,settings[4]),need);
  const eta=t=>t===0?'Target met':!Number.isFinite(t)?'No gain':t>=86400?n(t/86400)+' days':duration(Math.ceil(t));
  const rows=[];
  if(gold){
    const select=$('mining-ore');
    rows.push(['Sell price source',select.selectedOptions[0].textContent],
      ['Gold per ore sold',gold.unit],['Active Midas ratio',n(100*gold.drone.ratio)+'%'],
      ['Automatic gold / h',gold.automatic],['Midas alone',eta(gold.autoSeconds)]);
    if(id!==56)rows.push(['Potential sales / h',gold.sales],['With all new ore sold',eta(gold.combinedSeconds)]);
  }else rows.push(['Check inputs','Check Mining settings and the drone export']);
  const panel=card(id===56?'Midas earnings':'Gold balance forecast',id===56?
    'Only Midas earnings count. Enter progress since the challenge started.':
    'Assumes no spending. Use your current gold as progress. Sales are optional and exclude existing ore stock.',rows);
  add(panel,'a','Edit ore price and Midas coverage').href='#mining';
}
function oreChallenge(id,need,share,s,card,n){
  const settings=progressFields('mining').map(el=>el.validity.valid?el.valueAsNumber:NaN);
  const h=val('hours'),portal=Resources.portals(s,settings[4]);
  const plan=Models.oreObjective(s,id,need,h,settings,share,portal);
  const gate={61:'Use Jungle floors 61–66. ',78:'Requires Galactic Rainbow floors. ',
    97:'Prismatic floors only. The Rainbow flag counts even without Golden. '}[id]??'';
  const percent=p=>p>0&&p<.00005?'<0.01%':n(100*p)+'%';
  const rows=[];
  if(plan){
    if(id===61||id===46||id===78){
      if(s.worlds_unlocked<2)rows.push(['World needed',2]);
      else if(id===61&&!(s.current_floor>=61&&s.current_floor<=66))rows.push(['Current floor','Outside Jungle']);
    }
    const t=plan.seconds;
    rows.push(['Candidate rocks / h',plan.rocks]);
    if(id===78||id===97)rows.push(['Matching floor chance',percent(plan.floor)]);
    rows.push([plan.counted?'Matching ore chance':'Mean units / matching rock',plan.counted?percent(plan.credit):plan.credit],
      ['Progress / h',plan.hourly],['Expected in '+n(h)+' h',plan.expected],
      ['Time for remaining goal',!t?'Target met':!Number.isFinite(t)?'No gain':t>=86400?n(t/86400)+' days':duration(t)]);
  }else rows.push(['Check inputs','Use a full export, valid Mining settings and 0–100% matching rocks']);
  const panel=card(Models.oreGoals[id]+' forecast',gate+
    (plan?.counted?'Each qualifying rock counts once, regardless of size. ':
    'Include the matching card factor in base ore per rock. ')+
    'Uses the real screen rate in Mining. Excludes forced conversions. Time uses mean progress.',rows);
  add(panel,'a','Edit Mining scenario').href='#mining';
}
function veinChallenge(id,need,share,s,card,n){
  const settings=progressFields('veins').map(el=>el.validity.valid?el.valueAsNumber:NaN);
  const h=val('hours'),selected=Number($('veins-pick').value);
  const plan=Resources.veinObjective(s,id,need,h,settings,selected,share);
  const rows=[];
  let note='Use screens per real hour and the share of rocks from this zone. ';
  if(!plan)rows.push(['Check inputs','Use a share from 0 to 100 and valid Vein zone settings']);
  else{
    rows.push([id===84?'Selected zone':'Required zone',Telescope.veins[plan.i]]);
    if(id===41){
      const high=progressFields('descent')[0].valueAsNumber||s.current_floor;
      rows.push(['Floor condition',high>2?'Start a fresh prestige':'Stay on floor 1']);
    }
    if(id===64||id===72||id===92){
      const world=id===64?2:id===72?3:4;
      if(s.worlds_unlocked<world)rows.push(['World needed',world]);
    }
    if(plan.locked)rows.push(['Research','Unlock this vein first']);
    else{
      if(!plan.counted&&plan.i!==selected)rows.push(['Check card multiplier','Vein zones currently shows '+Telescope.veins[selected]]);
      const eta=plan.seconds;
      rows.push(['Zone finds / h',plan.finds],
        [plan.counted?'Matching share of finds':'Mean units per find',plan.counted?(plan.credit>0&&plan.credit<.00005?'<0.01%':n(plan.credit*100)+'%'):plan.credit],
        ['Progress / h',plan.hourly],['Expected in '+n(h)+' h',plan.expected],
        ['Time for remaining goal',!eta?'Target met':!Number.isFinite(eta)?'No gain':eta>=86400?n(eta/86400)+' days':duration(eta)]);
      note+=plan.counted?'Each matching depletion counts once. Assumes independent rolls.':
        'Uses the base yield and card multiplier in Vein zones. Each awarded unit counts.';
    }
  }
  const panel=card(Resources.veinGoals[id][1],note+' Forecast assumes all floor and research conditions are met.',rows);
  add(panel,'a','Set Vein zone and rate').href='#veins';
  if(plan?.locked){add(panel,'br');add(panel,'a','Check research costs').href='#research';}
}
function contractChallenge(id,target,s,card,n){
  const [batch,,,,done]=progressFields('economy').map(el=>el.validity.valid?el.valueAsNumber:NaN);
  const highest=progressFields('descent')[0].valueAsNumber;
  const plan=Contracts.challenge(s,id,target,done,batch,highest);
  const hints={
    open:'Counts contracts completed in one prestige.',
    upgrades:'Regular upgrades detected. Try a fresh prestige without regular upgrades. Contract upgrades are allowed.',
    floor:'Highest floor exceeds 4. Returning to an earlier floor does not restore eligibility.',
    ambiguous:'The game text says floors 1–2. The v2.2.66 counter check accepts up to 4. Verify progress in game.',
    unknown:id===76?'Set the highest unlocked floor in Floor progress. Stay on floors 1–2.':'Check regular upgrades in the export.'
  };
  const rows=plan?[
    ['Completed this prestige',done],['Contracts still needed',plan.left],
    ['Planned batch',batch],['Remaining after batch',plan.after],
    ['Mean points for remaining contracts',plan.points===null?'Check export':n(plan.points)]
  ]:[['Check Contracts & chests','Use whole contract counts']];
  if(id===76)rows.unshift(['Highest unlocked floor',Number.isInteger(highest)&&highest>0?highest:Number.isInteger(s.current_floor)?'At least '+s.current_floor:'Unconfirmed']);
  const panel=card(plan?.blocked?'Fresh prestige needed':plan?.gate==='open'?'Contract plan':'Conditional contract plan',
    plan?hints[plan.gate]+(plan.blocked?' Forecast starts from zero.':' Assumes the challenge is active.'):'',rows);
  add(panel,'a','Edit batch and completed contracts').href='#economy';
  if(id===76){add(panel,'br');add(panel,'a','Edit highest floor').href='#descent';}
}
function prestigeChallenge(id,need,s,card){
  const read=page=>progressFields(page).map(el=>el.validity.valid?el.valueAsNumber:NaN);
  if(!need)return;
  const inputs=read('prestige');
  if([7,20,32].includes(id)){
    const pp=Progression.prestigePointsPlan(s,need,inputs);
    const rows=pp?[
      ['PP now at level '+inputs[0],pp.now],['Remaining after prestige now',pp.after],
      ['First level to finish in one run',pp.first??'Above current cap'],
      ['PP at level cap',pp.atCap],
      ['PP at target level '+inputs[2],pp.chosen??'Check target level'],
      ['Runs at target instead',pp.runs??'Choose a level with PP']
    ]:[['Check inputs','Use whole progress, a valid level and exported multiplier']];
    if(pp?.first&&pp.first>inputs[0]){
      rows.push(['XP left for one run',pp.left??'Check level and XP together']);
      if(Number.isFinite(pp.seconds))rows.push(['Time to that level',duration(Math.ceil(pp.seconds))]);
    }
    const panel=card('Prestige point forecast','Only new earnings count. Repeated runs assume the same target level and multiplier. The XP estimate uses your measured rate.',rows);
    add(panel,'a','Edit Prestige scenario').href='#prestige';
    return;
  }
  const [highest,,credited,rate,hours,tutorial]=read('descent');
  const run=Progression.prestigeRun(s,id,need,inputs,highest);
  const rows=[];
  if(!run)rows.push(['Check inputs','Use whole progress and valid Prestige values']);
  else{
    rows.push(['Mining level / required',inputs[0]+' / '+run.minimum]);
    if(run.blocked)rows.push(['Level cap',s.xp_level_cap+' · raise cap first']);
    else if(run.xpLeft===null)rows.push(['XP since prestige','Check level and XP together']);
    else if(run.xpLeft>0)rows.push(['XP left for level',run.xpLeft],
      ['Time to level',Number.isFinite(run.seconds)?duration(Math.ceil(run.seconds)):'Enter XP / hour']);
    if(run.floor){
      rows.push([highest?'Highest unlocked / required':'Current floor / required',run.unlocked+' / '+run.floor]);
      if(run.unlocked<run.floor){
        if(!highest)rows.push(['Highest floor','Enter it if farming an earlier floor']);
        const route=Models.descent(s,highest,run.floor,credited,rate,hours,tutorial);
        if(!route)rows.push(['Floor route','Check Floor progress inputs']);
        else if(route.blocked)rows.push(['World cap',route.cap+' · unlock next world']);
        else rows.push(['Clears to floor '+run.floor,route.total],
          ['Time to floor',route.total===0?'Check unlock':rate>0?duration(Math.ceil(route.seconds)):'Enter clears / hour']);
      }
    }
    rows.push(['Would this prestige count?',run.ready===null?'Check highest floor':run.ready?'Yes':'No'],['Remaining if you prestige now',run.after??'Check highest floor']);
  }
  const panel=card('Next qualifying prestige','Uses Prestige and the highest floor in Floor progress. Routes use the current floor when the highest is unknown. Level and floor estimates can overlap. Only the active challenge earns progress.',rows);
  add(panel,'a','Edit level and XP').href='#prestige';
  if(run?.floor){add(panel,'br');add(panel,'a','Edit Floor progress').href='#descent';}
}
function starChallenge(id,need,s,card,n){
  const values=progressFields('sky').map(el=>el.validity.valid?el.valueAsNumber:NaN);
  const h=val('hours'),plan=Models.starObjective(s,id,need,h,values);
  if(plan?.locked){
    const panel=card(Models.starGoals[id],'Based on the latest stats export.',
      [['Forecast',need?plan.locked:'Target met']]);
    add(panel,'a','Edit Stars scenario').href='#sky';
    return;
  }
  const scope=id===88?'Count only Eridanus clears. ':id===95?'Use only Vulpecula clears and its card factor. ':
    id===62?'Only automatic catches count. ':id===98?'Only Super Stars count. ':'Both star types count. ';
  const percent=p=>p>0&&p<.00005?'<0.01%':p>.99995&&p<1?'>99.99%':n(100*p)+'%';
  const time=t=>!t?'Target met':!Number.isFinite(t)?'No gain':t>=86400?n(t/86400)+' days':duration(t);
  const panel=card(Models.starGoals[id],scope+'Uses the Stars scenario. First-hit odds describe one or more matching catches. Goal time uses mean yield at constant rates.',
    plan?[
      ['Eligible clears / h',values[0]],['Catch share',percent(plan.capture)],
      ['Regular / Super progress per hour',n(plan.regular)+' / '+n(plan.special)],
      ['Mean progress in '+n(h)+' h',plan.expected],['Time for remaining goal',time(plan.seconds)],
      ['At least one before rotation',percent(plan.window)],['At least one in '+n(h)+' h',percent(plan.any)],
      ['Eligible clears for 95% first hit',Number.isFinite(plan.first95)?n(plan.first95):'No chance']
    ]:[['Forecast','Check whole progress, Stars inputs and export']]);
  add(panel,'a','Edit Stars scenario').href='#sky';
}
function bombChallenge(id,need,s,card,n){
  const values=progressFields('recharge').map(el=>el.validity.valid?el.valueAsNumber:NaN);
  const h=val('hours'),scenario={...s,game_speed_multi:val('speed')};
  const plan=Models.bombObjective(scenario,id,need,h,values);
  const [index,kind]=Models.bombGoals[id],name=Models.bombNames[index];
  const note={uses:'Effective uses include free and shared Cherry charges.',
    stack:'Added stack before automatic firing. Assumes the Chain stack stays paused until the next check.',
    increases:'Counts Battery capacity increases before the capacity multiplier.',
    cherry:'Only shared Cherry charges spent on this bomb count. A nonempty bank is required.'}[kind];
  const panel=card(name+' · Fire All',note+' Now, later and full are separate attempts with the same initial pool. Assumes the bomb is unlocked.',[]);
  const link=add(panel,'a','Edit '+name+' bank and rotation');
  link.href='#recharge';
  link.onclick=()=>{
    const pick=$('bomb-pick');
    pick.value=index;
    pick.dispatchEvent(new Event('input'));
  };
  if(!plan){add(panel,'p','Check whole progress, charge counts and the Bomb banks scenario.');return;}
  const {bank,now,later,full,pool,possible,certain,projection}=plan;
  function show(row){
    const amount=row.low===row.high?n(row.low):n(row.low)+'–'+n(row.high);
    return amount+' · '+n(100*row.hit)+'% to finish';
  }
  const threshold=t=>!t?'No guaranteed finish':n(t.volleys)+'× · '+n(t.stock)+' charges · '+(t.seconds?duration(t.seconds):'Ready');
  if(kind==='stack'){
    const chain=Models.chainSize(s);
    metric(panel,'Base stack per use',n(chain.size));
    metric(panel,'Chain drone double chance',n(chain.bonus)+'%');
    metric(panel,'Average stack per use',n(chain.perUse));
    metric(panel,'Check interval',n(5/scenario.game_speed_multi)+' real seconds');
    if(progressInventory?.chainPaused!=null)metric(panel,'Paused at import',progressInventory.chainPaused?'Yes':'No');
  }
  metric(panel,'Starting Cherry pool',n(pool));
  metric(panel,'Now · '+n(bank.stock)+' charges',show(now));
  metric(panel,'After '+n(h)+' h · '+n(bank.stored)+' charges',show(later));
  metric(panel,'Full bank or existing excess',show(full));
  if(kind==='cherry'&&pool<need)metric(panel,'Additional Cherry needed',n(need-pool));
  else if(need){
    metric(panel,'Favorable rolls',threshold(possible));
    metric(panel,'Enough for every roll',threshold(certain));
    add(panel,'p','Volleys · stock needed in the last volley · total recharge time. Fire at full capacity until the last volley. Fixed cap, no refills or new Cherry charges.');
  }
  if(projection){
    card('Phone rotation · '+n(projection.runs)+' runs','Separate mean forecast with refills. Gem fires before Cherry. Battery takes the new pool when it has stock. This forecast does not run the workflow.',[
      ['Expected progress',projection.credit],['Cherry spent on '+name,projection.bonus],
      ['Share of remaining goal',need?n(100*Math.min(1,projection.credit/need))+'%':'Target met']]);
  }
}
function freebieObjective(id,need,stats,card,n){
  const first=$('next-pack-seconds'),auto=$('continuous').checked,bank=val('bank');
  const countdown=first.value===''&&!first.validity.badInput?null:val(first.id);
  const s={...stats,game_speed_multi:val('speed'),stonks_chance:val('stonks'),freebie_refresh_chance:val('refresh')};
  const r=Farm.reward(s,val('hours'),bank,auto,countdown),packs=Math.floor(r.used);
  const plan=Farm.freebieChallenge(s,id,need,packs);
  const note={8:'Base gems include 5× jackpots. Gem Stonks add their own payout.',
    85:'Only relic chests awarded by Stonks count. Ordinary relic rolls are excluded.',
    89:'An Ultra claim can credit up to three hits. Gems, items and relics roll separately at the same tier.'}[id];
  const budget=count=>{
    if(!count)return count===0?'Target met':plan.mean?'Beyond counting range':'No chance at current rates';
    const seconds=r.timeFor(count-bank);
    return n(count)+' · '+(!auto&&count>s.freebie_bank_cap?'Exceeds bank':!seconds?'In bank':
      seconds>=86400?n(seconds/86400)+' days':duration(Math.ceil(seconds)));
  };
  const valid=plan&&Number.isInteger(bank)&&Number.isFinite(r.timeFor(1))&&r.interval>0;
  // Even an exceptionally long refresh chain has nonzero probability.
  const possible=packs>0&&plan?.mean>0&&s.freebie_refresh_chance>0;
  const panel=card('Freebie challenge forecast',note+' Uses the hours, bank, timer and chances in Rewards. Includes instant refreshes.',
    valid?[['Whole packs',packs],['Mean progress from packs',n(plan.mean*packs)],
      ['Chance to finish',(possible||plan.hit>0)&&plan.hit<.00005?'<0.01%':plan.hit>.99995&&plan.hit<1?'>99.99%':n(100*plan.hit)+'%'],
      ['Packs / time for 50%',budget(plan.median)],['Packs / time for 95%',budget(plan.high)]]:
      [['Check inputs','Use whole progress and valid Rewards settings']]);
  add(panel,'a','Edit Rewards scenario').href='#rewards';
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
      25:[Number.isInteger(s.vein_researched_array)?Math.min(1,s.vein_researched_array):null,1],
      29:[s.bomb_transmuter_multi,target],39:[s.pet_array?.[1],4],40:[s.chain_fuel_grade,5],
      59:[s.starburst_fuel_grade,10],66:[s.bomb_capacity,target],80:[progressFields('refuels')[13].valueAsNumber,8640000],
      93:[s.fishing_enhance_array?.[0],255]
    };
    for(const id of [11,18,27,53])states[id]=[progressInventory?.Gold,target];
    const [current,goal]=states[pick+1]??[];
    const known=Number.isFinite(current);
    const objective=known?goal:target,have=known?current:amount;
    const details=objective===null?[['Condition','Check in game']]:[
      [pick===79?'Loaded game seconds (Fuel coverage)':known?'Observed amount':'Entered progress',have],['Target',objective.toLocaleString('en-US')],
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
    const collection=Catalog.collectionGoal(pick+1,s,progressInventory);
    const manual=progressFields('challenges');
    if(collection)details.length=0;
    manual.forEach((input,i)=>{
      if(i===2){
        const oreShare=Models.oreGoals[pick+1]&&![71,97].includes(pick+1);
        input.parentElement.hidden=input.disabled=!Resources.veinGoals[pick+1]&&!oreShare;
        input.parentElement.firstChild.textContent=oreShare?
          (pick===77?'Crabrock':Models.oreGoals[pick+1])+' rocks (%)':'Matching zone rocks (%)';
        return;
      }
      const row=collection?.[i];
      const hidden=row?Number.isFinite(row[1]):i>0||known||target===null;
      input.parentElement.hidden=hidden;
      input.disabled=hidden;
      input.parentElement.firstChild.textContent=row?.[0]??(i?'Bar cards':[0,16,25].includes(pick)?'Current Chain stack':'Objective progress');
      if(!row)return;
      const [name,observed,required]=row;
      const total=observed??values[i];
      const left=Math.max(0,required-total);
      details.push([name+(hidden?'':' · manual'),Number.isSafeInteger(total)?
        n(total)+' / '+required+' · '+(left?n(left)+' left':'Target met'):'Use a whole count']);
    });
    const contractGoal=[16,44,76].includes(pick+1);
    if(contractGoal){
      manual[0].disabled=manual[0].parentElement.hidden=true;
      details.length=0;
      details.push(['Contracts required',target]);
      if(progressInventory?.challenge===pick&&Number.isSafeInteger(progressInventory.challengeProgress))
        details.push(['Recorded challenge progress',progressInventory.challengeProgress]);
    }
    if(pick===79&&!known)details.splice(0,details.length,['Loaded game seconds','Check Fuel coverage']);
    const summary=card('Challenge '+(pick+1)+' · '+(pick<49?'Normal':pick<75?'Extreme':'Divine'),label,details);
    if([23,40,59,80].includes(pick+1))droneChallenge(pick+1,s,amount,card,n);
    if(pick===24){
      const [,,legacy,...stock]=progressFields('research').map(el=>el.valueAsNumber);
      if(current===0){
        const costs=Research.costs(0,false).amounts.map(([key,cost])=>{
          const owned=stock[researchKeys.indexOf(key)];
          return [researchName(key),n(cost)+' required · '+(Number.isFinite(owned)&&owned>=0?n(Math.max(0,cost-owned))+' missing':'Check stock')];
        });
        if(s.obelisk_level<19&&legacy!==1)costs.unshift(['Requirement','Reach Obelisk 19']);
        card('Stone vein research','Uses the stock entered in Vein research.',costs);
      }
      add(summary,'a','Check Vein research').href='#research';
    }
    if(pick===42||pick===49)floorChallenge(pick+1,s,card);
    if([11,18,27,53,56].includes(pick+1))goldChallenge(pick+1,Math.max(0,target-have),s,card,n);
    if(Models.oreGoals[pick+1])oreChallenge(pick+1,Math.max(0,target-amount),values[2],s,card,n);
    if(Resources.veinGoals[pick+1])veinChallenge(pick+1,Math.max(0,target-amount),values[2],s,card,n);
    if(contractGoal)contractChallenge(pick+1,target,s,card,n);
    if(Object.hasOwn(craftedGoals,pick+1)||[14,56].includes(pick))barObjective(pick+1,Math.max(0,target-amount),s,card,n);
    if(Progression.prestigeGates[pick+1]||[7,20,32].includes(pick+1))prestigeChallenge(pick+1,Math.max(0,target-amount),s,card);
    if(Models.starGoals[pick+1])starChallenge(pick+1,Math.max(0,target-amount),s,card,n);
    if(pick===65){
      const battery=Models.batteryTarget(s,target);
      const panel=card('Battery route','Uses the exported capacity and multiplier. Each Battery increase adds one point before rounding. Other capacity upgrades stay fixed.',
        battery?[['Capacity multiplier',String(s.bomb_cap_multiplier)],['Battery increases needed',battery.boosts],
          ['Capacity after increases',battery.capacity]]:[['Check export','Capacity and multiplier could not be reconciled']]);
      add(panel,'a','Check skill tree bonuses').href='#skills';
      if(battery?.boosts)bombChallenge(47,battery.boosts,s,card,n);
    }
    if(Models.bombGoals[pick+1])bombChallenge(pick+1,Math.max(0,target-amount),s,card,n);
    if([7,84,88].includes(pick))freebieObjective(pick+1,Math.max(0,target-amount),s,card,n);
    if(pick===20||pick===38){
      const i=pick===20?0:1;
      const panel=petForecast(s,i,goal,card,n);
      petLevelLink(panel,i,goal);
    }
    if(pick===33){
      const left=Math.max(0,target-amount);
      card('Named pet','Give the pet a nonempty nickname. Each registered petting action on a named pet adds one point.',[
        ['Petting actions left',Number.isInteger(left)?left:'Enter whole progress']]);
    }
    if(pick===13)lootChallenge(s,Math.max(0,target-amount),card,n);
    if(pick===73||pick===85){
      const rate=progressFields('mining')[0].valueAsNumber;
      const plan=Rolls.floorPlan(s,pick===73?3:6,Math.max(0,target-amount),rate,1);
      const forecast=card('Matching floor forecast',pick===85?
        'Use only World 4 clears per real hour in Mining. Golden must coincide with the full Rainbow → Galactic → Prismatic chain.':
        'Uses clears per real hour from Mining. Prismatic floors count toward Galactic.',
        pick===85&&s.worlds_unlocked<4?[['Requirement','Unlock World 4']]:
        plan?[['Clears per hour',rate],['Matching chance',n(plan.p*100)+'%'],...trialBudgetRows(plan,n)]:
          [['Check inputs','Use whole progress, a valid rate and full stats']]);
      add(forecast,'a','Set clear rate in Mining').href='#mining';
    }
    if([91,96,99,100].includes(pick+1))arcanaChallenge(pick+1,Math.max(0,target-amount),s,card,n);
    if(pick===81||pick===89){
      const [count,rate]=progressFields('frogs').map(input=>input.valueAsNumber);
      const big=pick===89;
      const chance=Math.min(1,s.lootfrog_golden_chance/100)*(big?Math.min(1,s.lootfrog_big_chance/100):1);
      const plan=Rolls.trialPlan(chance,big?1:Math.max(0,target-amount),count,rate);
      const forecast=card(big?'Golden Big catch':'Golden catch forecast',
        'Uses catches and real hourly rate from Lootfrogs. Lifetime catches do not count as challenge progress.'+
        (big?' Golden and Big must occur on the same frog. Massive also qualifies.':''),
        plan?[['Per catch',n(chance*100)+'%'],['Planned catches',count],
          ['Chance to finish',plan.hit>.99995&&plan.need&&chance<1?'>99.99%':n(plan.hit*100)+'%'],
          ...trialBudgetRows(plan,n,'Catches')]:[['Check inputs','Use whole progress and catches and a complete export']]);
      add(forecast,'a','Set catches and rate').href='#frogs';
    }
    if(pick===57)add(summary,'a','Check constellation prices').href='#starlevels';
    if(collection){
      const [href,text]=pick===11?['artifacts','Plan artifact summons']:
        [37,54,74].includes(pick)?['statues','Check statue costs']:
        [44,69].includes(pick)?['monuments','Check world requirements']:['rolls','Plan card rolls'];
      add(summary,'a',text).href='#'+href;
    }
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
