'use strict';
const labs={...arcanaPages,...worldPages,...obeliskPages,...digPages,...resourcePages,...progressPages,...catalogPages,
  stickers:'Sticker packs',gifts:'Gift rewards',golden:'Golden Gifts',rolls:'Card odds',cardbook:'Card effects',transmute:'Transmuter',grades:'Drone grades',combat:'Combat',mining:'Mining',docks:'Fishing',power:'Drones',sky:'Stars',
  economy:'Contracts & chests',collection:'Collection',pets:'Pets',targets:'Goals & rates',supplies:'Buffs & supplies',impact:'Upgrade impact'
};
const fields={...arcanaInputs,...worldInputs,...obeliskInputs,...digInputs,...resourceInputs,...progressInputs,...catalogInputs,
  stickers:[['Sticker packs',5],['Additional copies',1,1],['Golden Ore before items (%)',-1,-1]],
  golden:[['Golden Gifts',5]],
  gifts:[['Ordinary gifts',100],['Archaeology ascension',0],['Fishing started (0/1)',1],
    ['Missing miner skins (0/1)',1],['Skins eligible for gilding (0/1)',1],['Golden Ore before items (%)',-1,-1]],
  rolls:[['Eligible rolls',1000],['Weight per roll',1,1],['Total shards (manual)',0]],
  cardbook:[['Value Pack 35 (0 or 1)',0],['Bar card 46 tier (0–4)',0]],
  transmute:[['Effective Transmuter casts',1],['Ordinary rocks',12,1],['Rock size',1,1],['Ore card, floor and portal factor',1,0.000001],['Bar card factor',1,0.000001],['Plenty already active (0 or 1)',0]],
  grades:[['Grades to gain',1,1],['XP toward next grade',0],['Banked fuel (game seconds)',0],['Coal per fuel',50],['Drone card tier (0–4)',0],['Additional cap levels',0]],
  pets:[['Eligible actions',1000],['Level cap',10,1]],
  supplies:[['Item rolls',1000],['Banked packs',0],['Banked Lootbugs',0],['Relic chance % / roll',0],['Skill Bit chance % / roll',0]],
  impact:[['Upgrade increase %',10]],
  combat:[['Target HP',1e20,1],['Base armor',0],['Bomb stock',100],['Obelisks defeated',0],['Pickaxe boost %',0]],
  mining:[['Screens cleared / h',1000],['Base vein chance %',1],['Base ore / rock',1],['Base sell price',1]],
  docks:[['Dock power',100],['Fish rating',100,1],['Ticks per cycle',5,1],['Fish goal',1000],['Drones assigned',0],['Fisher assigned (0 or 1)',1]],
  power:[['Generator level',1],['Fueled drones',1],['Coal / refill',50],['Base duration (s)',60,1],['Coal on hand',0]],
  sky:[['Eligible clears / h',1000],['Star goal',100],['Minutes remaining on floor',30]],
  economy:[['Contracts completed',100],['Points goal',1000],['Chests opened',100],['Lootfrog spawns',10]],
  collection:[['Gifts per reward type',100]],
  targets:[['Start balance',0],['End balance',100],['Elapsed hours',1,.000001],['Goal',1000]]
};
const consumables=['Apple','Banana Coffee','Rock Cake','Primal Meat','Bread','Pike','Juicy Plums','Strawberries','Charge Magnet','Chaos Totem','Drone Juice','Eye of Newt','Skill Bit','Blue Cow','Hamburger','Starfruit','Rainbow Lollipop','Sushi','Lasagna','Ice Cream','Yummy Pizza','Time-Turner','Lootbug Lantern','Frogspawn','Forbidden Sushi','Gold Flake Steak','Cosmic Candy','Buttery Lobster','Frogurt','Sticker Pack'];
function initLabs(){
  for(const [id,{rows}] of Object.entries(arcanaShops)){
    shopCosts(id).forEach((item,j)=>arcanaInputs[id][1+rows.length+j][0]=item.name);
  }
  for(const [id,title] of Object.entries(labs)){
    const section=add(document.querySelector('main'),'section','','page');
    section.id=id;section.hidden=true;
    document.querySelector('footer').before(section);
    const pane=add(section,'article','','panel');
    add(pane,'h2',title);
    add(pane,'p',catalogNotes[id]||(id==='impact'?'Compare changes in output, then check upgrade costs in game.':
      'Scenario inputs are examples. Replace them with your own values.'));
    const controls=add(pane,'div','','inputs');
    if(id==='targets'){
      const jump=add(pane,'a','Stats viewer ↗');
      jump.href='/stats';jump.target='_blank';jump.rel='noopener';
    }
    for(const [label,value,min=0] of fields[id]){
      const input=add(add(controls,'label',label),'input');
      Object.assign(input,{type:'number',step:'any',min,value,required:true});
    }
    if(id==='targets'){
      const label=add(pane,'label','Use in-game measurements ');
      const select=add(label,'select');select.id='target-source';
      select.onchange=()=>{
        if(!select.value)return;
        const [start,end,hours]=JSON.parse(select.value);
        const inputs=controls.querySelectorAll('input');
        [start,end,hours].forEach((value,i)=>inputs[i].value=value);
        drawLab('targets',{...stats,game_speed_multi:stats.game_speed_multi??1},val('hours'));
      };
      controls.addEventListener('input',e=>{
        if(e.target!==controls.lastElementChild.firstElementChild)select.selectedIndex=0;
      });
      add(pane,'p','Save a reference in the Stats viewer and refresh data after a later export. Use cumulative counters for projections. Temporary boosts and resets can distort rates.');
    }
    if(id==='research')initResearch(controls);
    if(Object.hasOwn(arcanaPages,id))initArcana(id,controls);
    if(Object.hasOwn(obeliskPages,id))initObelisk(id,controls);
    if(Object.hasOwn(digPages,id))initDig(id,controls);
    if(Object.hasOwn(resourcePages,id))initResourcePlan(id,controls);
    if(id==='gifts')add(pane,'p','Use 1 if any skin of that kind is available. Set Golden Ore to -1 to estimate it from the export. Enter ascension and skin availability manually if needed.');
    if(id==='stickers')initStickerPacks(controls);
    if(id==='rolls')initRolls(controls);
    if(Object.hasOwn(catalogPages,id))initCatalog(id,controls);
    if(id==='grades'){
      const label=add(controls,'label','Drone suit ');
      const select=add(label,'select');select.id='grade-suit';
      Models.suits.forEach((name,i)=>select.add(new Option(name[0].toUpperCase()+name.slice(1),i)));
      controls.prepend(label);
      add(pane,'p','Assumes uninterrupted fuel use below your grade cap. Check your in-game cap and coal price before budgeting.');
    }
    if(id==='smithing'){
      const label=add(controls,'label','Material ');
      const select=add(label,'select');select.id='bar-material';
      Progression.materials.forEach((name,i)=>select.add(new Option(name,i)));
      controls.prepend(label);
      add(pane,'p','Enter the card multiplier for the selected material. Inventory values are optional.');
    }
    const result=add(section,'div','','pair lab-results');result.id=id+'-results';
  }
}
function populateTargets(data){
  const select=$('target-source');
  select.replaceChildren(new Option('Manual measurements',''));
  let ref;
  try{ref=JSON.parse(localStorage.getItem('iom.stats.reference.v1'));}catch{}
  const hours=(data.exported-ref?.exported)/3600;
  if(!ref?.stats||!(hours>0))return;
  const options=[];
  for(const [key,value] of Object.entries(data.stats)){
    const array=Array.isArray(value);
    (array?value:[value]).forEach((end,i)=>{
      const start=array?ref.stats[key]?.[i]:ref.stats[key];
      if(!Number.isFinite(end)||!Number.isFinite(start)||Math.min(start,end)<0)return;
      const name=key.replaceAll('_',' ')+(array?' ['+i+']':'');
      options.push({name,start,end});
    });
  }
  options.sort((a,b)=>Number(b.end!==b.start)-Number(a.end!==a.start)||a.name.localeCompare(b.name));
  for(const {name,start,end} of options){
    select.add(new Option((end>start?'↑ ':end<start?'↓ ':'')+name,JSON.stringify([start,end,hours])));
  }
}
function drawLab(id,s,h){
  const out=clear(id+'-results');
  const values=Array.from($(id).querySelectorAll('input'),e=>e.validity.valid?e.valueAsNumber:NaN);
  if(id==='supplies'&&(values[3]>100||values[4]>100)){
    add(out,'p','Enter chances between zero and 100%.');return;
  }
  if(!values.every(Number.isFinite)||!Number.isFinite(h)||!Number.isFinite(s.game_speed_multi)){
    add(out,'p','Enter valid scenario values.');return;
  }
  if(!Object.keys(stats).length&&id!=='targets'&&!Object.hasOwn(digPages,id)){add(out,'p','Load an in-game export first.');return;}
  const {prob,factor,attempts,chanceOf,timeTo,variants}=Models;
  const seconds=h*3600*s.game_speed_multi;
  const n=x=>Math.abs(x)>=1e9||Math.abs(x)>0&&Math.abs(x)<.01?Number.isFinite(x)?x.toExponential(3):'—':fmt(x);
  const pct=x=>n(x*100)+'%';
  const eta=x=>x===Infinity?'No gain':duration(x);
  function card(title,note,rows){
    const c=add(out,'article','','panel');add(c,'h2',title);
    for(const [k,v] of rows)metric(c,k,typeof v==='number'?n(v):v);
    if(note)add(c,'p',note);
    return c;
  }
  if(id==='stickers')return drawStickers(s,values,{card,n,pct});
  if(id==='gifts')return drawGifts(s,values,{card,n,pct});
  if(id==='golden')return drawGolden(values,{card,n,pct});
  if(Object.hasOwn(arcanaPages,id)){drawArcana(id,values,s,{card,n,pct,eta});return;}
  if(Object.hasOwn(worldPages,id))return drawWorlds(id,values,s,{card,n,pct});
  if(Object.hasOwn(obeliskPages,id))return drawObelisk(id,values,s,{card,n,eta});
  if(Object.hasOwn(digPages,id)){drawDig(id,values,{card,n});return;}
  if(Object.hasOwn(resourcePages,id)){drawResourcePlan(id,values,s,h,{card,n,pct,eta});return;}
  if(id==='rolls'){drawRolls(values,s,{card,n,pct});return;}
  if(id==='cardbook'){drawCards(s,card,n);return;}
  if(Object.hasOwn(catalogPages,id)){drawCatalog(id,values,s,{card,n});return;}
  if(Object.hasOwn(progressPages,id)){
    drawProgress(id,values,s,{card,n,pct,eta});return;
  }
  function tiers(type,count,names){
    const rows=variants(s,type,count,names);
    card(type.replaceAll('_',' ')+' · '+n(count),'Eligible bonuses include higher tiers. Rainbow ore pays only on a Golden roll.',
      [...rows.map(r=>[r.name,r.count]),['Mean multiplier',n(rows.at(-1).average)+'×']]);
    return rows.at(-1).average;
  }
  if(id==='combat'){
    const [hp,armor,stock,level,boost]=values;
    s.pickaxe_damage*=1+boost/100;
    if(level>75||!Number.isInteger(level)){add(out,'p','Enter a whole level from 0 to 75.');return;}
    const rate=s.pickaxe_attack_speed_per_second*s.game_speed_multi;
    if(level===75)card('All 75 Obelisks defeated','No further fights are available.',[]);
    else {
      s.obelisk_level=level;
      const boss=Models.obelisk(s,level);
      const pick=Models.attack(s,'pickaxe',boss.armor);
      const hits=Math.ceil(boss.hp/pick.hit);
      card('Obelisk · victory '+(level+1),'Pickaxe alone at a constant attack rate. The game applies armor before critical hits. The displayed time is a mean-damage estimate.',
        [['HP',boss.hp],['Armor',boss.armor],['Claimable gems',Obelisks.rewards[level][2]],['Game seconds',boss.timer],['Mean hit',pick.hit],['Real time to clear',pick.hit>0?eta(hits/rate):'Blocked by armor'],['Time available',eta(boss.timer/s.game_speed_multi)],['Damage coverage',pct(pick.hit*Math.floor(s.pickaxe_attack_speed_per_second*boss.timer)/boss.hp)]]);
      const minimum=Models.requiredDamage(s,boss);
      card('Pickaxe target','The boost field changes this scenario only. This threshold uses expected damage. Individual attempts can vary.',
        [['Exported damage',stats.pickaxe_damage],['With selected boost',s.pickaxe_damage],['Damage needed before armor',minimum],
         ['Increase over export',pct(Math.max(0,minimum/stats.pickaxe_damage-1))],['Remaining after boost',n(Math.max(0,minimum-s.pickaxe_damage))]]);
      if(level<74)card('Next victories','Estimated required base damage at unchanged attack speed and critical stats. Rewards shown in gems.',
        Array.from({length:Math.min(5,74-level)},(_,i)=>{
          const next=Models.obelisk(s,level+i+1);
          return ['Victory '+(level+i+2)+' · '+n(Obelisks.rewards[level+i+1][2])+' gems',Models.requiredDamage({...s,obelisk_level:level+i+1},next)];
        }));
    }
    const resist=Math.floor(armor*s.obelisk_armor_reduction);
    for(const kind of ['pickaxe','bomb']){
      const a=Models.attack(s,kind,kind==='bomb'?0:resist);
      const hit=a.hit;
      const needed=Math.ceil(hp/hit);
      card(kind==='bomb'?'Bomb volley':'Pickaxe DPS',kind==='bomb'?'Unarmored stock estimate. Fire All has separate handling.':'Custom target. Armor before nested crits, single target, no extra buffs.',
        [['Average crit multiplier',n(a.chain)+'×'],['Omega chance / hit',pct(a.omega)],['Mean damage after armor',hit],['Hits to target',needed],
        ...(kind==='bomb'?[['Expected shots incl. free',attempts(stock,s.bomb_free_chance)],['Damage from stock',hit*attempts(stock,s.bomb_free_chance)],['Expected Cherry charges',stock*factor(s.bomb_cherry3x_chance,3)]]:
        [['Damage / real second',rate*hit],['Clear time',eta(needed/rate)],['Custom target armor',resist]])]);
    }
  }
  if(id==='mining'){
    const [rate,chance,ore,price]=values;
    const screens=h*rate,rocks=screens*s.ores_per_screen;
    const veins=rocks*prob(chance*s.vein_spawn_rate_multi);
    const v=tiers('vein',veins,['golden','rainbow']);
    const o=tiers('ore',rocks,['golden','rainbow']);
    const floor=Models.floors(s,screens),f=floor.average;
    card('Floor rolls','Golden rolls separately. Galactic requires Rainbow, and Prismatic requires Galactic.',
      [['Golden',floor.gold],...floor.rows.map(r=>[r.name,r.count]),['Mean multiplier',n(f)+'×']]);
    const portals=rocks*prob(s.void_portal_chance);
    const portal=tiers('void_portal',portals,['golden','rainbow','galactic']);
    const total=rocks*ore*s.ore_income_multi*o*f*factor(s.multi_rock_chance,3);
    const mining=card('Yield scenario','Assumes independent floor and rock bonuses. Portal and vein yields shown separately, before zone adjustments.',
      [['Base rocks',rocks],['Triple-size rocks',rocks*prob(s.multi_rock_chance)],['Ore including floor tiers',total],['Gross sale value',total*price*s.ore_sell_price_multi],['Gleaming veins',veins*prob(s.gleaming_vein_chance)],['Vein units',veins*v*s.vein_income_multi*factor(s.gleaming_vein_chance,s.gleaming_vein_multi)],['Portal units',portals*portal*s.void_portal_base_multi]]);
    add(mining,'a','Find vein chances by zone').href='#veins';
  }
  if(id==='pets'){
    const [actions,cap]=values,skin=Rolls.skinBonus(s);
    const levels=s.pet_array||[],total=levels.reduce((a,b)=>a+b,0);
    const names=Rolls.pets;
    const triggers=['Basic Bombs','Pickaxe upgrades above 25','Veins depleted','Contracts','Golden floors','World 2 bars','Gems spent','Golden veins','Level-ups at 100+','Rainbow floors','Super Stars','World 3 veins','Shiny fish','Golden ores','Frogs','Brittle Essence spawns'];
    const prices=[1,350,750,1000,1500,1750,2000,2250,2500,2750,3000,4000,7500,15000,250000,2500000];
    const gates=[0,1,5,12,18,28,40,56,75,90,100,140,180,235,310,340];
    const bases=[5000,50,500,200,4500,6660000,500,450,300,5000,750,25000000,2600,162500,150,425];
    card('Pet roster','Level requirements only. Check additional unlocks and the current cap in game. Active skin A bonus is '+n(skin)+'%.',[
      ['Total levels',total],['Leveled pets',levels.filter(x=>x>0).length],['Level-up multiplier',s.pet_levelup_chance_multi],
      ['Quest ranks',(s.pet_quest_array||[]).reduce((a,b)=>a+b,0)]]);
    names.forEach((name,i)=>{
      const level=levels[i];
      if(!Number.isFinite(level))return;
      const bonus=s.pet_skin_set_a_array?.[i]?skin:0;
      const odds=Models.petOdds(level,bases[i],s.pet_levelup_chance_multi,bonus);
      const rows=[['Base gem price',prices[i]],['Required total levels',gates[i]],['Levels short',Math.max(0,gates[i]-total)],['Quest rank',s.pet_quest_array?.[i]??0]];
      if(level>0&&level<cap)rows.push(['Estimated next level','1 in '+n(odds.denominator)],['Actions for 50% chance',odds.median],['Chance in selected actions',pct(chanceOf(actions,100/odds.denominator))]);
      card(name+' · '+(level?'Lv '+level:'No levels'),triggers[i]+(level>=cap?' · At selected cap':''),rows);
    });
  }
  if(id==='docks'){
    const [power,rating,required,goal,drones,fisher]=values;
    if(![0,1].includes(fisher)||!Number.isInteger(drones)||drones>s.fishing_drone_capacity){
      add(out,'p','Choose 0 or 1 fisher and up to '+s.fishing_drone_capacity+' drones.');return;
    }
    const tier1=Models.dockPower(s,0,fisher,drones),tier2=Models.dockPower(s,6,fisher,drones);
    const assignment=card('Assigned power','The species list uses this loadout on each dock separately. The custom calculation uses the manual power above.',[['Tier 1',tier1],['Tier 2',tier2]]);
    add(assignment,'a','Plan fishing upgrades').href='#tackle';
    add(assignment,'span',' · ');
    add(assignment,'a','Fishing notices').href='#fishboard';
    add(assignment,'span',' · ');
    add(assignment,'a','Legendary fish tributes').href='#tributes';
    const r=Models.fish(s,seconds,required,power,rating);
    card('Custom fish','Uses 60 frames per game second, separate tick bonuses and average cycles. Each rolled catch count is capped at 9.99. Enter total dock power including drones.',
      [['Ticks',r.ticks],['Meter fills',r.cycles],['Catch chance',pct(r.catchRate)],['Guaranteed per fill',Math.floor(r.catchRate)],['Chance of one extra',pct(r.extra)],['Expected catches',r.catches],['Time to catch goal',eta(timeTo(goal,r.catches/(h*3600)))],['Income units',r.catches*s.fishing_income_multi]]);
    const shiny=1+prob(s.fishing_shiny_chance)*(s.fishing_shiny_multi*factor(s.fishing_super_shiny_chance,s.fishing_super_shiny_multi)-1);
    const model=cardScenario(s);
    if(!model){card('Check card settings','Review Card effects and Infernal cards before projecting species.',[]);return;}
    add(assignment,'span',' · ');
    add(assignment,'a','Card effects').href='#cardbook';
    card('Species at assigned power','Adjusted tick requirements. Each row gives the power requirement and estimated income including shiny and species card bonuses, before individual dock upgrades.',
      Tackle.docks.flatMap((dock,d)=>
        Array.from({length:4},(_,j)=>{
          const powerNeeded=Models.rating(d,j,s.obelisk_level);
          const f=Models.fish(s,seconds,Models.dockTicks(s,d),d>=6?tier2:tier1,powerNeeded);
          const tier=s.fishing_regular_card_array?.[d*4+j];
          const multi=Cards.effect(tier,model.poly.Fish,model.scales.Fish);
          return [dock+' · '+Tackle.species[d*4+j]+' · '+n(powerNeeded),multi?n(f.catches*s.fishing_income_multi*shiny*multi):'Unknown card'];
        })));
    card('Meter fills by dock','Includes the Abyss skill, legendary tribute and tier 2 enhancement.',Object.entries({Lake:5,Desert:8,Tundra:12,Ocean:16,Nuclear:22,Abyss:30,Cave:40,Volcano:50,Sky:60,Solaris:70,Galaxy:80}).map(([name],d)=>{
      const t=Models.dockTicks(s,d);return [name+' · '+t+' ticks',r.ticks/t];
    }));
    card('Shiny fish','Assumes Super Shiny requires a Shiny catch.',[
      ['Shiny',r.catches*prob(s.fishing_shiny_chance)],['Super Shiny',r.catches*prob(s.fishing_shiny_chance)*prob(s.fishing_super_shiny_chance)]]);
    card('Fishing equipment','', [['Rod power',s.fishing_rod_power],['Drone capacity',s.fishing_drone_capacity],['Drone power',s.fishing_drone_power],['Token multiplier',s.fishing_token_multi],['Notice requirement',s.fishing_notice_requirement]]);
  }
  if(id==='transmute'){
    const [casts,rocks,size,ore,bar,active]=values;
    if(![casts,rocks,size].every(Number.isSafeInteger)||![0,1].includes(active)){
      add(out,'p','Enter whole casts, rocks and size. Use 0 or 1 for Plenty.');return;
    }
    const r=Models.transmute(s,casts,rocks,size,ore,bar,active);
    card('Expected screen yield','Use effective casts after free rolls. Repeated casts raise the chance of Plenty on the same screen without stacking the multiplier.',[
      ['Plenty active',pct(r.chance)],['New gold conversion',pct(r.gold)],['Ore',r.ore],['Additional bars',r.bars]]);
    card('Roll outcomes','All rocks share the conversion roll. Start with ordinary, identical rocks. The ore factor excludes the exported income multiplier.',[
      ['No Plenty',n(r.normal.ore)+' ore · '+n(r.normal.bars)+' bars'],
      ['Plenty',n(r.boosted.ore)+' ore · '+n(r.boosted.bars)+' bars'],
      ['Plenty with conversion',n(r.golden.ore)+' ore · '+n(r.golden.bars)+' bars']]);
    card('Cast targets','Casts for a fresh screen, before any Plenty effect.',[.5,.9,.95,.99].map(target=>{
      const p=prob(s.bomb_trans_apply_bop_chance);
      return [pct(target),p===0?'Unavailable':p===1?1:Math.ceil(Math.log1p(-target)/Math.log1p(-p))];
    }));
    return;
  }
  if(id==='grades'){
    const [steps,xp,stock,cost]=values,index=Number($('grade-suit').value),key=Models.suits[index];
    const grade=s[key+'_fuel_grade'];
    if(!Number.isInteger(steps)||steps>1000||!Number.isInteger(grade)||grade<0||grade>10000||
       !(s.coal_drone_exp_multi>0&&s.game_speed_multi>0&&s.coal_fuel_duration_multi>0)){
      card('Check inputs','Choose 1 to 1,000 whole grades and load a valid drone export.',[]);return;
    }
    const [, , , ,tier,extra]=values;
    if(!Number.isInteger(tier)||tier>4||!Number.isSafeInteger(extra)){
      card('Check cap inputs','Use a whole card tier from 0 to 4 and whole additional levels.',[]);return;
    }
    const statues=Statues.read(s,2);
    const w4=statues?Statues.compare(statues,2,0,0).before:null;
    const project=i=>Cards.gradeCap(s,i,i===index?tier:progressInventory?.cardLevels.Drone[i]??0,
      i===index?extra:0,w4,progressInventory);
    const {rows,cap}=project(index);
    const missing=['','','Arcana exchange 32 (+2 per level)','','',progressInventory?'':'Coal upgrade 6',
      'World 4 quest 9 (+5)',progressInventory?'':'Coal upgrade 11 and Nyx at generator level 20'][index];
    card('Grade cap · '+cap,'Projection with known bonuses. '+(missing?'Add manually if active — '+missing+'. ':'')+
      (grade>cap?'Exported grade exceeds the projection. Check missing bonuses.':''),
      [...rows,['Available levels',Math.max(0,cap-grade)],['Target',grade+steps>cap?'Needs +'+(grade+steps-cap)+' cap':'Within cap']]);
    card('Suit progression','Projected caps use the selected overrides for this suit only. Other unreported bonuses count as zero.',
      Models.suits.map((name,i)=>{
        const level=s[name+'_fuel_grade'];
        return [name+' · '+(s.drones_suit_owned_array?.[i]?'owned':'locked'),
          'Grade '+level+' / '+project(i).cap+' · '+n(Models.gradeXP(i,level))+' XP'];
      }));
    if(grade+steps>cap)return;
    const result=Models.gradePlan(s,index,steps,xp,stock,cost);
    if(xp>=result.next){
      card('Check XP','Current progress must be below '+n(result.next)+' XP. Verify the grade and export date.',[]);return;
    }
    const owned=s.drones_suit_owned_array?.[index];
    card($('grade-suit').selectedOptions[0].text+' · grade '+grade,
      owned?'Assumes this suit is active and eligible for XP throughout the period.':'Hypothetical projection. The export does not show this suit as owned.',
      [['Suit level',s.drones_suit_level_array?.[index]??'Unknown'],['Target grade',grade+steps],
       ['XP to next grade',result.next-xp],['XP to target',result.needed],['Time to target',eta(result.seconds)],
       ['XP over '+h+' h before caps',seconds*s.coal_drone_exp_multi]]);
    card('Refill budget','Buying all the fuel now at the current grade. The expected cost includes fuel saving rolls.',
      [['Time per refill',eta(Models.suitSeconds(s,key))],['Stored runtime',eta(stock/s.game_speed_multi)],
       ['Refills to target',result.refills],['Expected coal cost',result.expectedCoal],['Coal without savings',result.worstCoal]]);
    return;
  }
  if(id==='power'){
    const [level,drones,cost,base,stock]=values;
    const r=Models.fuel(s,seconds,level,drones,cost,base);
    const coalPanel=card('Coal balance','Continuous fuel use, whole generator cycles, no storage ceiling. Negative balances indicate a shortfall.',
      [['Production cycles',r.cycles],['Coal generated',r.produced],['Expected usage',r.used],['Ending balance',stock+r.produced-r.used],['Minimum sustainable level',r.breakEven],['Real time / refill',duration(base*s.coal_fuel_duration_multi/s.game_speed_multi)],
      ['Supply runway',r.used>r.produced?eta(stock*h*3600/(r.used-r.produced)):'Sustainable on average']]);
    const cap=Models.coalCapacity(s,level);
    metric(coalPanel,'Storage capacity incl. Talos',n(cap));
    metric(coalPanel,'Time to fill without usage',level>0?eta(Math.ceil(Math.max(0,cap-stock)/level)*s.coal_generation_seconds/s.game_speed_multi):'No generation');
    add(coalPanel,'a','Fuel crafting and generator levels').href='#generator';
    add(coalPanel,'span',' · ');
    add(coalPanel,'a','Plan drone grades').href='#grades';
    card('Drone loadout','Fuel grades from the export.',Object.keys(s).filter(k=>k.endsWith('_fuel_grade')).map(k=>{
      const name=k.slice(0,-11);return [name+' · '+s[k],s['is_drone_'+name+'_equipped_and_fueled']?'Fueled':s['is_drone_'+name+'_equipped']?'Equipped':'Idle'];
    }));
    card('Fuel per refill','Real time at selected game speed, using each exported fuel grade.',Object.keys(s).filter(k=>k.endsWith('_fuel_grade')).map(k=>{
      const name=k.slice(0,-11);
      return [name,duration(Models.suitSeconds(s,name))];
    }));
    card('Drone bonuses','', [['Active slots',s.drone_count],['Suit cap',s.drone_suit_cap],['Attack speed',pct(s.drone_attack_speed_percent/100)],['Damage',pct(s.drone_damage_percent/100)],['Triple damage chance',pct(s.drone_triple_damage_chance/100)],['Rapid fire chance',pct(s.drone_rapid_fire_chance/100)],['Fuel save chance',pct(s.coal_fuel_save_chance/100)]]);
  }
  if(id==='sky'){
    const [rate,goal,minutes]=values;
    const links=card('Star planning','',[]);
    add(links,'a','Constellation levels').href='#starlevels';
    add(links,'span',' · ');
    add(links,'a','Telescope and Super Star upgrades').href='#telescope';
    const p=Math.min(1,s.star_spawn_rate/50);
    const events=h*rate*p,superP=prob(s.super_star_spawn_multi);
    for(const [kind,count,multi] of [['star',events,factor(s.star_double_spawn_chance,2)*factor(s.star_triple_spawn_chance,3)],['super_star',events*superP,factor(s.super_star_triple_chance,3)*factor(s.super_star_10x_chance,10)]]){
      const amount=count*multi;
      const {mean:bonus,both}=Models.starYield(s,kind);
      card(kind==='star'?'Regular stars':'Super stars','On eligible floors. The goal assumes all stars are collected and variant bonuses multiply.',
        [['Spawn events',count],['Chance before rotation',pct(chanceOf(rate*minutes/60,100*p*(kind==='star'?1:superP)))],['Stars after spawn bonuses',amount],['Expected Novagiants',both*amount],['Expected auto-catches',amount*prob(s.star_auto_catch_chance)],['Yield incl. variants',amount*bonus*s.all_star_multi],['Time to goal',eta(timeTo(goal,amount*bonus*s.all_star_multi/(3600*h)))]]);
    }
  }
  if(id==='economy'){
    const [count,goal,chests,frogs]=values;
    const points=Contracts.rates(s).mean;
    const expected=Contracts.expected(s,goal);
    const contracts=card('Contract points','Four separate multiplier rolls. Large goals use the average rate.',[
      ['Points per contract',points],['Total points',points*count],
      ['Mean contracts for goal',expected===null?'≈ '+n(goal/points):n(expected)],
      ['At least one 10×',pct(chanceOf(count,s.contract_10x_points_chance))],
      ['Cost reduction',s.contract_cost_reduction],['Upgrade discount',pct(1-s.contract_upgrade_cost_reduction)]]);
    add(contracts,'a','Plan contract upgrades').href='#contracts';
    const rolls=Models.chestRolls(s);
    card('Item chests','Stored chests already include acquisition bonuses. Each opening uses the base roll plus the chest upgrade.',[['Rolls per chest',rolls],['Total rolls',rolls*chests],['Double chance when acquired',pct(s.chest_double_chance/100)]]);
    const f=Models.lootfrogs(s,frogs);
    card('Lootfrogs','Assumes immediate collection. Big frogs can become Massive. Golden is a separate roll.',
      [['Capacity',s.lootfrog_capacity],['Expected frogs',f.total],['Golden frogs',f.golden],
       ['Big including Massive',f.big],['Massive frogs',f.massive],['Base loot units',f.loot],['Caught so far',s.lootfrogs_caught]]);
    const boost=s.lootbug_loot_multi;
    const partial=x=>{
      const v=x*boost,lo=Math.floor(v);
      return Number.isInteger(v)?n(v):lo+' or '+(lo+1)+' · '+pct(v-lo)+' extra';
    };
    card('Lootbug · paid quantity per unit','Random rounding can add one unit. Prices use the exported discount. Locked offers may not appear.',[
      ['Item chests',partial(3)],['Relic chests',partial(1)],['Cherry charges',partial(100)],['Fishing ticks',partial(12)],
      ['Ore / speed / veins / stars',n(10*boost)+' min'],['Bomb recharge',n(2*boost)+' min'],['Auto-catch',n(20*boost)+' min']]);
    card('Lootbug prices','Unit prices only. No purchases are made.',[15,25,35].map(x=>[x+' gems before discount',x-s.lootbug_gem_cost_reduction]));
  }
  if(id==='collection'){
    const names=Gifts.names;
    const stickers=(s.stickers_array||[]).slice(0,12).map((count,i)=>{
      const r=Models.sticker(i,count);
      return [names[i]+' · '+count,(r.percent?n(r.value)+'%':'+'+r.value+' slots')+' · '+r.remaining+' left'];
    });
    const stickerPanel=card('Stickers · next cap','Gift bonuses give a chance at 10×. Golden Frog affects frog chance. All bonuses cap at 150 stickers.',stickers);
    add(stickerPanel,'a','Plan sticker packs').href='#stickers';
    card('Expected 10× gift rolls','Per entered number of eligible gifts for each type.',stickers.flatMap((_,i)=>[1,2,11].includes(i)?[]:[[names[i],values[0]*Models.sticker(i,s.stickers_array[i]).value/100]]));
    const arrays=Object.entries(s).filter(([,a])=>Array.isArray(a));
    card('Active entries','Positive entries / exported slots. Empty slots may be locked or reserved by the game.',arrays.map(([k,a])=>[k.replace(/_array$/,'').replaceAll('_',' '),a.filter(v=>v>0).length+' / '+a.length]));
    const sets=card('Statue sets','Owned / gilded or better / platinum.',[0,1,2].map(j=>{
      const levels=Statues.read(s,j);
      return ['Set '+(j+1),levels?Statues.count(levels).join(' / '):'Unavailable'];
    }));
    add(sets,'a','Compare statue tiers').href='#statues';
    card('Progress','', [['Worlds',s.worlds_unlocked],['Floor',s.current_floor],['Obelisk',s.obelisk_level],['Black hole',s.black_hole_level],['XP multiplier',s.experience_multi],['Prestige multiplier',s.prestige_point_multi],['Pet level-up multiplier',s.pet_levelup_chance_multi]]);
  }
  if(id==='supplies'){
    const [rolls,packs,bugs,relic,bits]=values;
    if(packs>s.freebie_bank_cap||bugs>s.lootbug_bank_cap){
      add(out,'p','Banked values exceed the exported caps.');return;
    }
    const r=Farm.reward(s,h,packs);
    const perHour=Farm.reward(s,1).lootSpawns;
    card('Collection schedule','Assumes all on-screen slots are occupied. Bank slots count spawn events. Triples roll when a spawn is released. Collect earlier to avoid overflow.',[
      ['Freebie bank full in',eta(r.fill)],['Lootbug bank full in',eta(timeTo(s.lootbug_bank_cap-bugs,perHour)*3600)],
      ['Packs lost if idle',Math.max(0,packs+r.incoming-s.freebie_bank_cap)],
      ['Spawn events above capacity',Math.max(0,bugs+r.lootSpawns-s.lootbug_bank_cap)],
      ['Expected relic chests',r.rolls*prob(relic)+r.extraRelics],['Expected Skill Bits',r.rolls*prob(bits)],['Skill point equivalents',r.rolls*prob(bits)/10]]);
    const activeBoosts=Models.timedBoosts.flatMap((name,i)=>{
      const left=Models.boostRuntime(s,i);
      return left>0?[[name,eta(left)+' · '+pct(Math.min(1,left/(h*3600)))]]:[];
    });
    card('Lootbug and elixir timers','Remaining real time at export and coverage of the selected hours. Fishing speed, fragments and 5× ticks ignore game speed.',
      activeBoosts.length?activeBoosts:[['Active boosts','None recorded']]);
    card('Elixir rolls','Normal and average duration in game seconds per matching roll. Includes the equipped, fueled Elixir suit and critical chance.',
      [['Bombs',1],['Fishing or speed',2],['Stars, ore or veins',3],['Coal or XP',4],['Auto-catch',5]].map(([label,min])=>{
        const e=Models.elixir(s,min);
        return [label,n(e.normal)+'s · mean '+n(e.mean)+'s'];
      }));
    card('Recorded uptime','Values in export units, ordered by the internal item index.',consumables.flatMap((name,i)=>s.item_uptime_array?.[i]>0?[[name,s.item_uptime_array[i]]]:[]));
    const buffs=[[0,90,80],[4,90,80],[10,90,80],[1,120,50],[5,120,50],[11,120,50],[2,150,25],[6,150,25],[9,150,25],[3,180,35/3],[7,180,35/3],[8,0,35/3],[13,600,1]].map(([i,t,w])=>[consumables[i],t,w*100/501]);
    card('Longer buffs · units needed','Base durations from the installed game. Assumes fixed game speed and item duration multiplier.',[[14,600],[15,800],[16,1500],[18,800],[19,800],[20,800],[22,900],[25,500],[26,1200]].map(([i,t])=>[consumables[i],Math.ceil(seconds/(t*s.item_duration_multi))]));
    card('Tier 1 · supply needed','Units for full coverage over the selected hours. Fixed speed, including any active boosts. Verify durations against your current version.',
      buffs.filter(([,time])=>time>0).map(([name,time])=>[name,Math.ceil(seconds/(time*s.item_duration_multi))]));
    card('Tier 1 · expected stock','All eligible candidates, 501 total weight. Each row gives the expected count and chance of at least one.',buffs.map(([name,time,p])=>[name,n(rolls*p/100)+' · '+pct(chanceOf(rolls,p))+' ≥ 1']));
  }
  if(id==='impact'){
    const increase=1+values[0]/100;
    const report=x=>{
      const r=Farm.reward(x,1);
      return {'Freebie gems / h':r.gems,'Lootbugs / h':r.looted,
        'Pickaxe DPS':Models.attack(x,'pickaxe').hit*x.pickaxe_attack_speed_per_second*x.game_speed_multi,
        'Damage / paid bomb':attempts(Models.attack(x,'bomb').hit,x.bomb_free_chance),
        'Gem bomb charges / h':3600*x.game_speed_multi*x.bomb_recharge_speed/315,
        'Fish ticks / h':Models.fish(x,3600*x.game_speed_multi,1,1,1).ticks,
        'Bars / paid craft':attempts(Farm.craft(x),x.free_craft_chance),
        'Coal cycles / h':3600*x.game_speed_multi/x.coal_generation_seconds,
        'Ore sale factor':x.ore_income_multi*x.ore_sell_price_multi,
        'XP multiplier':x.experience_multi,'Prestige multiplier':x.prestige_point_multi};
    };
    const now=report(stats);
    card('Output at exported rates','Uses the original export with no scenario overrides.',Object.entries(now));
    let ref;
    try{ref=JSON.parse(localStorage.getItem('iom.stats.reference.v1'));}catch{}
    if(ref?.stats&&Number.isFinite(ref.exported)){
      const old=report(ref.stats);
      card('Since reference · '+new Date(ref.exported*1000).toLocaleDateString(),'Relative output change at the two exported rates, including active buffs.',
        Object.entries(now).map(([k,v])=>[k,old[k]>0?pct(v/old[k]-1):'—']));
    }else card('Compare progress','Save a reference in the Stats viewer, then open this tab again.',[]);
    for(const [title,keys] of Object.entries({
      'Freebie gems / h':['game_speed_multi','freebie_gems_bonus','stonks_chance','stonks_multi','freebie_refresh_chance'],
      'Pickaxe DPS':['game_speed_multi','pickaxe_damage','pickaxe_attack_speed_per_second','pickaxe_crit_chance','pickaxe_super_crit_chance','pickaxe_ultra_crit_chance','pickaxe_omega_crit_chance'],
      'Damage / paid bomb':['bomb_damage','bomb_free_chance','bomb_crit_chance','bomb_super_crit_chance','bomb_ultra_crit_chance'],
      'Bars / paid craft':['bar_output_multi','free_craft_chance','double_craft_chance','triple_craft_chance','craft_5x_chance','craft_10x_chance','craft_20x_chance','craft_100x_chance'],
      'Fish ticks / h':['game_speed_multi','fishing_double_tick_chance','fishing_triple_tick_chance','fishing_5x_tick_chance'],
      'Lootbugs / h':['game_speed_multi','lootbug_spawn_rate','lootbug_triple_chance']
    })){
      const rows=keys.map(k=>{
        const next=stats[k]*increase;
        const output=report({...stats,[k]:next})[title];
        return [k.replaceAll('_',' '),output/now[title]-1];
      }).sort((a,b)=>b[1]-a[1]);
      card(title+' · relative gain','Increase one stat at a time by the entered percentage. Ignores costs and unlocks. Zero stats stay zero.',
        rows.map(([k,v])=>[k,Number.isFinite(v)?pct(v):'Check cap']));
    }
  }
  if(id==='targets'){
    const [start,end,elapsed,goal]=values;
    const t=Models.trend(start,end,elapsed,goal);
    card('Net progress','Use any resource measured twice. Spending and sales are included in the observed rate.',
      [['Change',end-start],['Per hour',t.rate],['Per day',t.daily],['Projected balance after '+n(h)+' h',end+h*t.rate],['Remaining',Math.max(0,goal-end)],['Time to goal',eta(t.eta*3600)]]);
    if(s.freebie_cooldown_seconds){
      const hourly=Farm.reward(s,1).gems;
      card('If the goal is gems','Continuous freebie collection from an empty bank. Long-run average including Stonks.',[['Gems per hour',hourly],['Time to goal',eta(timeTo(goal-end,hourly)*3600)],['Expected bank fill',duration(Farm.reward(s,1).fill)]]);
    }
  }
}
