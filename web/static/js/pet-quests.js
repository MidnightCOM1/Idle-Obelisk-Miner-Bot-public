'use strict';
// Android v2.2.66 quest_update_vars and objMenu19Pets_Create_0.
const PetQuests=(()=>{
  const pets=[
    {"name":"Crab","quest":"Trigger Battery Cap Increases","base":25,"growth":2,"rewards":[{"name":"Plenty Bomb Multiplier","value":0.5,"unit":"x"},{"name":"Exp Bomb Multiplier","value":0.5,"unit":"x"}]},
    {"name":"Dwarf","quest":"Buy a World 2+ Base Upgrade","base":350,"growth":1.8,"rewards":[{"name":"Prestige Point Gain","value":12,"unit":"%"},{"name":"Floor Clear Requirement","value":-2,"unit":"%"}]},
    {"name":"Duck","quest":"Deplete Void Portal Rainbow Veins","base":1000,"growth":2,"rewards":[{"name":"Vein Income Multiplier","value":2,"unit":"%"},{"name":"Golden Vein Multiplier","value":2,"unit":"%"}]},
    {"name":"Rabbit","quest":"Complete Contracts at Contract 750+","base":650,"growth":1.8,"rewards":[{"name":"5x Contract Point Chance","value":1,"unit":"%"},{"name":"Contract Upgrade Cost","value":-2,"unit":"%"}]},
    {"name":"Penguin","quest":"Clear Golden Rainbow Floors","base":2500,"growth":2,"rewards":[{"name":"Golden Floor Multiplier","value":2,"unit":"%"},{"name":"Rainbow Floor Chance","value":0.25,"unit":"%"}]},
    {"name":"Axolotl","quest":"Gain Relic Chests","base":250,"growth":1.8,"rewards":[{"name":"Archaeology Fragment Gain","value":3,"unit":"%"},{"name":"Star Supernova Multi","value":3,"unit":"%"}]},
    {"name":"Whale","quest":"Gain Gems via Gem Bomb","base":1000,"growth":2.9,"rewards":[{"name":"Gem Bomb Gem Chance","value":0.1,"unit":"%"},{"name":"Banked Lootbugs","value":1,"unit":""}]},
    {"name":"Totem","quest":"Fill Drones With Fuel","base":325,"growth":1.8,"rewards":[{"name":"Drone Experience Gain","value":4,"unit":"%"},{"name":"Chain Drone Grade Cap","value":2,"unit":""}]},
    {"name":"Happy-Bot","quest":"Level Up at Level 225+","base":150,"growth":1.5,"rewards":[{"name":"Poly Ore, Star, Vein Multis","value":2,"unit":"%"},{"name":"Banked Freebies","value":1,"unit":""}]},
    {"name":"Leprechaun","quest":"Deplete Golden Ores on Galactic Rainbow Floors","base":6500,"growth":2.4,"rewards":[{"name":"Galactic Floor Multi","value":4,"unit":"%"},{"name":"Transmuter BoP Mark Chance","value":2,"unit":"%"}]},
    {"name":"Starfish","quest":"Catch Supernova Supergiant Super Stars","base":125,"growth":1.6,"rewards":[{"name":"Novagiant Combo Multi","value":3,"unit":"%"},{"name":"Capricorn and Ophiuchus Cap","value":1,"unit":""}]},
    {"name":"Dino","quest":"Clear Archaeology Stages 110+","base":925,"growth":1.8,"rewards":[{"name":"Astraeus and Chione Idol Cap","value":50,"unit":""},{"name":"Aphrodite and Tethys Idol Cap","value":30,"unit":""}]},
    {"name":"Mr Nibbles","quest":"Gain Fishing Ticks from the Angler Drone","base":500,"growth":1.5,"rewards":[{"name":"Angler Drone Grade Cap","value":1,"unit":""},{"name":"Tier 2 Dock Power","value":5,"unit":"%"}]},
    {"name":"Nagini","quest":"Deplete Golden Ores inside Golden Void Portals on Floor 91+","base":2500,"growth":1.85,"rewards":[{"name":"Golden Void Portal Chance","value":0.5,"unit":"%"},{"name":"Golden Void Portal Multi","value":5,"unit":"%"}]},
    {"name":"Butterfly","quest":"Catch Golden Frogs","base":15,"growth":1.5,"rewards":[{"name":"Big Lootfrog Chance","value":0.25,"unit":"%"},{"name":"Prismatic Floor Multi","value":10,"unit":"%"}]},
    {"name":"Rhino","quest":"Spawn Shiny Brittle Essence Blocks","base":30,"growth":1.65,"rewards":[{"name":"Essence Shiny Chance","value":0.5,"unit":"%"},{"name":"Arcanist Spell Power","value":1.5,"unit":"%"}]}
  ];
  const skins=[
    [1000,1100,1200,1300,1400,1500,1600,1700,1800,1900,2000,3000,4500,6000,250000,1750000],
    [1500,2000,2500,3000,3500,4000,4500,5000,5500,6000,8000,10000,12000,14000,350000,3250000]
  ];
  const multiplier=(tier,infernal)=>[1,.99,.98,.96,Math.max(.5,1-.04*infernal)][tier];
  const cap=s=>s.fishing_legendary_tribute_levels_array?.[9]>=3?11:10;
  function requirement(model,s,i,rank,multi){
    const pet=pets[i];
    const raw=Math.floor(pet.base*pet.growth**rank);
    return Math.max(5,5*model.gameRound(raw*multi/5,s.obelisk_level));
  }
  function simulate(model,s,i,progress,extra,multi,target){
    const limit=cap(s),rank=s.pet_quest_array[i],owned=!!s.pet_skin_set_b_array[i];
    const end=target===0?Math.min(limit,rank+1):Math.max(rank,Math.min(limit,target));
    let bank=owned?progress:0,total=0;
    const steps=[];
    for(let j=rank;j<limit;j++){
      const cost=requirement(model,s,i,j,multi);
      total+=cost;
      steps.push({rank:j+1,cost,left:Math.max(0,total-bank)});
    }
    const needed=steps.find(step=>step.rank===end)?.left??0;
    bank+=extra;
    let projected=rank;
    for(const step of steps){
      if(bank<step.cost)break;
      bank-=step.cost;
      projected++;
    }
    if(projected===limit)bank=0;
    const rewards=pets[i].rewards.map(({name,value,unit})=>({
      name,unit,current:owned?value*(rank+1):0,goal:value*(end+1),projected:value*(projected+1)
    }));
    return {owned,limit,rank,end,steps,needed,bank,projected,rewards};
  }
  // The floor roll is shared by all rocks on a screen. Quest XP counts
  // qualifying events, never the number of inventory units awarded.
  function activity(resources,s,i,rate,zone=0,legacy=0){
    if(!Number.isFinite(rate)||rate<0)return null;
    const chance=x=>Math.min(1,x/100);
    let trials=s.ores_per_screen,gate=1,p,reason='';
    if(i===2){
      if(!Number.isInteger(zone)||zone<0||zone>=21||![0,1].includes(legacy)||
         ![s.vein_researched_array,s.vein_2x_spawn_array,s.obelisk_level].every(Number.isInteger))return null;
      const v=resources.vein(s,zone,legacy);
      if(!v.unlocked)reason='Research this zone first';
      p=v.chance*chance(s.void_portal_chance)*Math.min(1,Math.floor(s.golden_vein_chance*10)/1000)*
        Math.min(1,Math.floor(s.rainbow_vein_chance*10)/1000);
    }else if(i===4){
      trials=1;
      p=chance(s.golden_floor_chance)*chance(s.rainbow_floor_chance);
    }else if(i===9){
      gate=chance(s.rainbow_floor_chance)*chance(s.galactic_floor_chance);
      p=chance(s.golden_ore_chance);
    }else if(i===13){
      if(!Number.isInteger(s.current_floor))return null;
      if(s.current_floor<91){gate=0;reason='Requires floor 91 or higher';}
      p=chance(s.golden_ore_chance)*chance(s.void_portal_chance)*Math.min(1,Math.floor(s.golden_void_portal_chance*10)/1000);
    }else if(i===14){
      trials=1;
      p=chance(s.lootfrog_golden_chance);
    }else return null;
    if(!Number.isSafeInteger(trials)||trials<1||![gate,p].every(x=>Number.isFinite(x)&&x>=0&&x<=1))return null;
    const mean=gate*trials*p,hit=gate*(-Math.expm1(trials*Math.log1p(-p)));
    if(!Number.isFinite(rate*mean))return null;
    const first90=hit===1?1:hit>0?Math.ceil(Math.log(.1)/Math.log1p(-hit)):Infinity;
    return {mean,hit,first90,rate,xp:rate*mean,reason:reason||(hit===0?'No eligible rolls at current chances':'')};
  }
  function session(model,s,i,h,inputs){
    if(!(Number.isFinite(h)&&h>0&&h<=168))return null;
    let events;
    if(i===10){
      const auto=inputs[4]??0;
      if(![0,1].includes(auto))return null;
      events=model.superStarCatches(s,h*inputs[0]).novagiants*(auto?model.starRoll(s.star_auto_catch_chance,1):1);
    }else if(i===0||i===6){
      const run=model.rotationForecast(s,h,inputs);
      if(!run?.plus)return null;
      if(i===6&&!run.refillGem?.unlocked)return null;
      events=i===0?run.plus.increases:run.refillGem.gems;
    }
    if(!Number.isFinite(events)||events<0)return null;
    return {events,earned:s.pet_skin_set_b_array?.[i]?events:0};
  }
  function budget(s){
    const rows=pets.map(({name},i)=>{
      const level=s.pet_array[i];
      const costs=[s.pet_skin_set_a_array[i]?0:skins[0][i],s.pet_skin_set_b_array[i]?0:skins[1][i]];
      return {name,level,costs,available:costs.map((v,k)=>level>=5*(k+1)?v:0)};
    });
    const sum=(field,k)=>rows.reduce((n,r)=>n+r[field][k],0);
    return {rows,missing:[0,1].map(k=>sum('costs',k)),available:[0,1].map(k=>sum('available',k))};
  }
  // The mining level and contract counter have already advanced at the XP check.
  // Archaeology still refers to the stage that was just cleared.
  function sequence(i,start,count,needed){
    const gate={3:750,8:225,11:110}[i];
    if(!gate||![start,count,needed,start+count].every(Number.isSafeInteger)||
       start<(i===3?0:1)||count<0||needed<0)return null;
    const first=start+(i===11?0:1),skip=Math.max(0,gate-first);
    if(!Number.isSafeInteger(skip+needed))return null;
    return {gate,skip,earned:Math.max(0,count-skip),required:needed?skip+needed:0};
  }
  function upgradeRoom(rows){
    if(rows.some(row=>!Number.isSafeInteger(row.remaining)))return null;
    const eligible=rows.filter(row=>row.id>=33&&row.ready&&row.remaining);
    return {types:eligible.length,levels:eligible.reduce((sum,row)=>sum+row.remaining,0)};
  }
  function randomXP(base,trials,p,needed,atLeast){
    if(![base,trials,needed].every(Number.isSafeInteger)||Math.min(base,trials,needed)<0||
       !(p>=0&&p<=1)||trials>1000000)return null;
    return {mean:base+trials*p,chance:atLeast(needed-base,p,trials)};
  }
  return {sequence,upgradeRoom,randomXP,session,activity,pets,skins,multiplier,cap,requirement,simulate,budget};
})();
if(typeof module!=='undefined')module.exports=PetQuests;

const petFields=[
  ['Target rank (0 = next)',0],['Extra quest XP',0],
  ['Buns card tier (0 to 4)',0],['Gems available',0],['Gems to reserve',0],
  ...PetQuests.pets.map(p=>[p.name+' XP in rank',0]),
  ...PetQuests.pets.map(p=>[p.name+' XP / real hour',0])
];
function initPetQuests(controls){
  const label=add(controls,'label','Pet');
  const select=add(label,'select');select.id='petquests-pick';
  PetQuests.pets.forEach(({name},i)=>select.add(new Option(name,i)));
  controls.prepend(label);
  select.addEventListener('input',syncPetFields);
  syncPetFields();
}
function syncPetFields(){
  const i=Number($('petquests-pick').value);
  progressFields('petquests').slice(5).forEach((field,j)=>field.parentElement.hidden=i!==j%PetQuests.pets.length);
}
function petLink(panel,i,target=0){
  const link=add(panel,'a','Plan '+PetQuests.pets[i].name+' quest');
  link.href='#petquests';
  link.onclick=()=>{
    $('petquests-pick').value=i;
    progressFields('petquests')[0].value=target;
    $('petquests-pick').dispatchEvent(new Event('input'));
  };
}
function drawPetQuests(s,values,{card,n,pct,eta}){
  const [target,extra,tier,gems,reserve,...xp]=values;
  const i=Number($('petquests-pick').value);
  const rate=xp[PetQuests.pets.length+i];
  const level=s.pet_array?.[i],rank=s.pet_quest_array?.[i];
  const limit=PetQuests.cap(s);
  if(![target,extra,tier,xp[i]].every(Number.isSafeInteger)||target>11||tier>4)
    return card('Check inputs','Use whole XP values, a target from 0 to 11 and a Buns card tier from 0 to 4.',[]);
  if(![s.pet_array,s.pet_quest_array,s.pet_skin_set_a_array,s.pet_skin_set_b_array].every(arr=>
    PetQuests.pets.every((_,j)=>Number.isInteger(arr?.[j])&&arr[j]>=0))||
    !Number.isInteger(s.fishing_legendary_tribute_levels_array?.[9])||rank>limit)
    return card('Incomplete export','Refresh pet levels, skins, quest ranks and legendary tributes.',[]);
  const misc=progressFields('infernal')[9].valueAsNumber;
  const scale=s.infernal_card_multi*(1+.02*misc);
  if(tier===4&&(!Number.isInteger(misc)||misc<0||misc>51||!(scale>0)))
    return card('Check Infernal cards','Enter an Infernal Misc count from 0 to 51 and load a valid export.',[]);
  const multi=PetQuests.multiplier(tier,scale),pet=PetQuests.pets[i];
  const r=PetQuests.simulate(Models,s,i,xp[i],extra,multi,target);
  const budget=PetQuests.budget(s),row=budget.rows[i];
  const available=Math.max(0,gems-reserve);
  const title=pet.name+' / rank '+rank+' of '+limit;
  const state=r.owned?rank===limit?'Max rank':'Active':level<10?'Reach pet level 10 and buy skin B':'Requires skin B';
  const importedRank=progressInventory?.petRanks[i];
  const stale=importedRank!=null&&importedRank!==rank;
  const msg=stale?'Imported rank differs from the export. Enter XP for the exported rank.':
    r.owned?'Progress is XP within the current rank. Extra XP carries over until the cap.':'Forecast assumes you acquire skin B first. Without it, quest XP cannot accumulate.';
  const source=i===2?'veins':i===14?'frogs':'mining';
  const fields=progressFields(source),zone=Number($('veins-pick').value);
  const pace=fields[i===14?1:0];
  const forecast=PetQuests.activity(Resources,s,i,pace.validity.valid?pace.valueAsNumber:NaN,
    zone,source==='veins'?fields[2].valueAsNumber:0);
  const hours=t=>t>=10000?n(t)+' h':eta(Math.ceil(t*3600));
  const effective=rate||forecast?.xp;
  const current=card(title,msg,[
    ['Quest',pet.quest],['Status',state],['Target rank',r.end],
    ['XP to next rank',r.steps[0]?.left??0],['XP to target',r.needed],
    ['Rate used',r.needed===0?'Target met':rate?'Manual XP / h':forecast?'Activity estimate':'See quest forecast'],
    ['Time to target',r.needed===0?'Reached':effective?hours(r.needed/effective):forecast?.reason||'Enter XP / h'],
    ['Rank after extra XP',r.projected],['XP carried forward',r.bank]
  ]);
  add(current,'a','Pet level estimates').href='#pets';
  if(rank<limit&&[2,4,9,13,14].includes(i)){
    const unit=i===14?'catch':'screen',name=i===2?Telescope.veins[zone]+' zone':i===14?'Lootfrogs':'Mining';
    const panel=card(name+' / quest pace',
      'Assumes skin B, independent natural rolls and constant throughput. One XP per qualifying event until capped. Manual XP per hour overrides this forecast. Target time uses the average rate.',
      forecast?[
        [i===14?'Catches / real hour':'Screens / real hour',forecast.rate],
        ['XP per '+unit,forecast.mean],
        ['At least one XP per '+unit,pct(forecast.hit)],
        ['Expected XP / h',forecast.xp],
        ['90% chance of first XP',forecast.reason||n(forecast.first90)+' '+(i===14?'catches':'screens')],
        ['Estimated time for 90%',forecast.reason||(forecast.rate?hours(forecast.first90/forecast.rate):'Enter a rate')]
      ]:[['Forecast','Check activity inputs and export']]);
    add(panel,'a','Edit '+name+' assumptions').href='#'+source;
  }
  if(rank<limit&&[0,6,10].includes(i)){
    const stars=i===10,id=stars?'sky':'recharge',h=val('hours');
    const inputs=progressFields(id).map(el=>el.validity.valid?el.valueAsNumber:NaN);
    const session=PetQuests.session(Models,{...s,game_speed_multi:val('speed')},i,h,inputs);
    const name=stars?'Stars':'Bomb banks';
    const note=stars?'Uses the catch mode and eligible clears from Stars.':
      'Includes initial charges, temporary boosts and estimated refills. Starting stock cannot be counted again in later runs.';
    const panel=card(name+' / quest forecast',note+' Uses the linked scenario. XP is an average before the rank cap. Extra XP and manual rates are separate.',session?[
      ['Hours',h],[{0:'Battery cap increases',6:'Gem Bomb gems',10:'Novagiant catches'}[i],session.events],
      ['Expected quest XP',r.owned?session.earned:'Requires skin B'],
      ...(r.owned&&r.needed?[['Target XP covered',pct(Math.min(1,session.earned/r.needed))]]:[])
    ]:[['Forecast','Check inputs and unlocks']]);
    add(panel,'a','Edit '+name+' scenario').href='#'+id;
  }
  if(rank<limit&&(i===7||i===12)){
    const fish=i===12,id=fish?'angler':'refuels',h=val('hours');
    const inputs=progressFields(id).map(el=>el.validity.valid?el.valueAsNumber:NaN);
    const scenario={...s,game_speed_multi:val('speed')};
    const plan=fish?Models.angler(scenario,h,$('angler-mode').value,...inputs.slice(0,3),r.needed,Rolls.atLeast):
      refillScenario(scenario,inputs,h).r;
    const name=fish?'Angler drone':'Fuel coverage';
    const panel=card(name+' / quest forecast','Uses the linked scenario before the rank cap. Manual XP and hourly rates are separate.',!plan?
      [['Forecast','Check the linked scenario']]:!r.owned?[['Quest XP','Requires skin B']]:fish?[
        ['Hours',h],['Guaranteed XP',plan.base],['Expected XP',plan.mean],['Chance to reach target',pct(plan.chance)]
      ]:[
        ['Hours',h],['XP with continuous supply',plan.count],['XP with no saves',plan.funded],
        ['XP still needed without saves',Math.max(0,r.needed-plan.funded)]
      ]);
    add(panel,'a','Edit '+name+' scenario').href='#'+id;
  }
  if(rank<limit&&[1,3,5,8,11,15].includes(i)){
    const id={1:'regular',3:'economy',5:'meters',8:'prestige',11:'blocks',15:'essence'}[i];
    const x=progressFields(id).map(el=>el.validity.valid?el.valueAsNumber:NaN);
    const rows=[];
    let note='';
    if(i===1){
      note='Upgrade IDs 33 and above grant one XP per purchase. Capacity assumes single purchases, all prerequisites and enough materials at the selected level and world.';
      const room=PetQuests.upgradeRoom(Progression.upgradeList(s,x[0],x[1]));
      if(room&&x.every(Number.isInteger)&&x[0]<=400&&x[1]<=4)rows.push(
        ['Eligible upgrade types',room.types],['Potential XP to current caps',room.levels],
        ['XP beyond these caps',Math.max(0,r.needed-room.levels)]);
    }else if(i===5||i===15){
      let plan;
      if(i===5){
        note='One XP per relic chest gained. The estimate includes double rewards from the relic meter only.';
        x[x[6]>0?4:7]=0;
        const meters=Progression.chestMeters(s,...x);
        if(meters){
          rows.push(['Relic meter fills',meters.relic.fills]);
          plan=PetQuests.randomXP(meters.relic.fills,meters.relic.fills,meters.double,r.needed,Rolls.atLeast);
        }
      }else{
        note='One XP per shiny brittle spawn. Assumes independent natural rolls at fixed odds in the selected mine, without forced spawns.';
        const mine=essenceScenario(Number($('essence-pick').value),x,s);
        if(!mine.error){
          const p=mine.loot.shiny*mine.loot.brittle;
          rows.push(['Mine',mine.block.name],['Access',mine.status],['Planned spawns',x[8]],['XP chance per spawn',pct(p)]);
          plan=PetQuests.randomXP(0,x[8],p,r.needed,Rolls.atLeast);
        }
      }
      if(plan)rows.push(['Expected XP',plan.mean],['Chance to reach target',pct(plan.chance)]);
      else rows.length=0;
    }else{
      const start=i===3?x[4]:x[0],count=i===3?x[0]:i===8?x[2]-start:x.at(-1);
      const run=PetQuests.sequence(i,start,count,r.needed);
      const unit=i===3?'Contracts':i===8?'Level-ups':'Stage clears';
      note=i===3?'The counter advances before the check. Contract point multipliers do not increase quest XP.':
        i===8?'Each level reached from 225 earns one XP. The forecast ends at the selected level before prestige.':
        'Clear consecutive stages starting with the selected stage. Stage 110 is the first that counts. Excludes resets and skips.';
      if(run&&(i!==8||x[2]<=Math.min(1000,s.xp_level_cap))){
        rows.push([unit+' planned',count],[unit+' before eligibility',run.skip],['Quest XP',run.earned],
          [unit+' needed for target',run.required]);
        if(i===8){
          const perRun=Math.max(0,s.xp_level_cap-224);
          const left=Math.max(0,r.needed-Math.max(0,s.xp_level_cap-Math.max(224,start)));
          rows.push(['XP per full prestige cycle',perRun],['Extra cycles after reaching cap',!left?0:perRun?Math.ceil(left/perRun):'Raise level cap']);
        }
      }
    }
    const panel=card(labs[id]+' / quest forecast',note+' Preview at current stats before rank cap. Extra XP and manual rates are separate.',
      rows.length?(r.owned?rows:[['Simulation','Requires skin B'],...rows]):[['Forecast','Check linked inputs and export']]);
    add(panel,'a','Edit '+labs[id]+' scenario').href='#'+id;
  }
  const format=(v,u)=>(v>0?'+':'')+n(v)+u;
  card('Skin B bonuses','Current and target contributions. The export already includes active bonuses.',
    r.rewards.map(b=>[b.name,format(b.current,b.unit)+' to '+format(b.goal,b.unit)]));
  const costs=card('Quest requirements','The Buns card reduces costs. Melting Gibbous tribute 3 raises the rank cap to 11.',[
    ['Buns',Cards.tiers[tier]],['XP reduction',pct(1-multi)],
    ...r.steps.map(step=>['Rank '+step.rank,n(step.cost)+' XP / '+n(step.left)+' left in total'])
  ]);
  if(tier===4)add(costs,'a','Edit Infernal card counts').href='#infernal';
  const status=k=>!row.costs[k]?'Owned':row.available[k]?'Level met':'Needs level '+(5*(k+1));
  card('Skin prices','Skin A affects level-up odds. Skin B opens quests. Prices are in gems.',[
    ['Pet level',level],['Skin A / '+status(0),row.costs[0]],['Skin B / '+status(1),row.costs[1]],
    ['Gems short for B',Math.max(0,row.costs[1]-available)],
    ['Skin A level-up bonus',pct(Rolls.skinBonus(s)/100)]
  ]);
  card('All 16 pets','Gems needed for missing skins. The eligible subtotal uses current pet levels.',[
    ['Skin A / eligible',budget.available[0]],['Skin B / eligible',budget.available[1]],
    ['Gems available after reserve',available],['Short for eligible skins',Math.max(0,budget.available[0]+budget.available[1]-available)],
    ['All remaining A skins',budget.missing[0]],['All remaining B skins',budget.missing[1]]
  ]);
  card('Quest roster','Select any pet above for its requirements and rewards.',
    budget.rows.map((pet,j)=>[pet.name,pet.costs[1]?'Skin B / '+n(pet.costs[1])+' gems':'Rank '+s.pet_quest_array[j]+' / '+limit]));
}
