'use strict';
const labs={...arcanaPages,...worldPages,...obeliskPages,...digPages,...resourcePages,...progressPages,...catalogPages,
  stickers:'Sticker packs',gifts:'Gift rewards',golden:'Golden Gifts',rolls:'Card odds',cardbook:'Card effects',transmute:'Transmuter',grades:'Drone grades',combat:'Combat',rockhits:'Rock damage',fleet:'Dock allocation',fishaway:'Offline fishing',mining:'Mining',docks:'Fishing',angler:'Angler drone',power:'Drones',sky:'Stars',
  lootall:'Loot-All forecast',chests:'Item chests',vip:'Founder Lounge',recharge:'Bomb banks',items:'Item timers',report:'Progress report',frogs:'Lootfrogs',economy:'Contracts & chests',collection:'Collection',pets:'Pets',petquests:'Pet quests',targets:'Goals & rates',supplies:'Buffs & supplies',impact:'Upgrade impact'
};
const fields={...arcanaInputs,...worldInputs,...obeliskInputs,...digInputs,...resourceInputs,...progressInputs,...catalogInputs,
  stickers:[['Sticker packs',5],['Additional copies',1,1],['Golden Ore before items (%)',-1,-1]],
  golden:[['Golden Gifts',5]],
  gifts:[['Ordinary gifts',100],['Archaeology ascension',0],['Fishing started (0/1)',1],
    ['Missing miner skins (0/1)',1],['Skins eligible for gilding (0/1)',1],['Golden Ore before items (%)',-1,-1],['Target quantity',1000,1]],
  rolls:[['Eligible rolls',1000],['Weight per roll',1,1],['Total shards (manual)',0]],
  cardbook:[['Value Pack 35 (0 or 1)',0],['Bar card 46 tier (0–4)',0]],
  transmute:[['Effective Transmuter casts',1],['Ordinary rocks',12,1],['Rock size',1,1],['Ore card, floor and portal factor',1,0.000001],['Bar card factor',1,0.000001],['Plenty already active (0 or 1)',0],['Matching screens per real hour',0]],
  grades:[['Grades to gain',1,1],['XP toward next grade',0],['Banked fuel (game seconds)',0],['Coal per fuel',50],['Drone card tier (0–4)',0],['Additional cap levels',0]],
  chests:[['Stored item chests',100],['Additional copies needed',1,1],['Target chance (%)',90]],
  vip:[['Founder points',0],['Compare tier (0 = next)',0],['Elapsed drop time (min)',0],
    ['Highest dig stage (0 = inactive)',0],['Fishing started (0 or 1)',0],['Auto-catch before Lootbug (%)',0]],
  recharge:[['Skin 22 bonus (0 or 1)',0],['Item tick speed (0 = game speed)',0],['Capacity (0 = export)',0],
    ...Models.bombNames.map(name=>[name+' charges',0]),['Shared Cherry pool',0],
    ['Rotation interval (s)',600,10],['First run after (s)',0],
    ['MEGABOMB unlocked (0 or 1)',1],['Transmuter unlocked (0 or 1)',1],['Founders unlocked (0 or 1)',1],
    ['Miner skins owned',0],['Founder VIP tier (0–13)',0]],
  report:[['Forecast hours',24]],
  frogs:[['Frogs caught',100],['Catches per real hour',0],['Target chance (%)',90]],
  petquests:petFields,
  pets:[['Eligible actions',1000],['Level cap',10,1],['Target level',10,1],['Eligible actions / real hour (0 = unknown)',0]],
  lootall:[['Banked events',1],['Visible Lootbugs',3],['Golden among visible',0],
    ['Elapsed spawn time (game s)',0],['Target chance of gold (%)',50],
    ['Archaeology started (0/1)',1],['Fishing started (0/1)',1],['Auto-catch before buffs (% or -1 for export)',-1,-1]],
  supplies:[['Item rolls',1000],['Banked packs',0],['Banked Lootbugs',0],['Relic chance % / roll',0],['Skill Bit chance % / roll',0]],
  impact:[['Upgrade increase %',10]],
  rockhits:[['Rock HP',1e20,1],['Pickaxe boost %',0],['Fleet hits / real second',0]],
  combat:[['Target HP',1e20,1],['Base armor',0],['Bomb stock',100],['Obelisks defeated',0],['Pickaxe boost %',0]],
  mining:[['Screens cleared / h',1000],['Base vein chance %',1],['Base ore / rock',1],['Base sell price',1],['Void fueled % (-1 = export)',-1,-1],['Matching floors needed',1,1],['Midas fueled % (-1 = export)',-1,-1]],
  fleet:[['Docks to include (0 = all open)',0],['Drones to reserve',0],['Use fisher (0 or 1)',1],['Levels to buy',1,1],
    ...Tackle.species.map(name=>[name,0])],
  fishaway:[['Fishing started (0 or 1)',1],['Founder (-1 uses Overnight)',-1,-1],
    ['Angler fuel (game s, -1 = full session)',-1,-1],['Reserve drones',0],['Fisher available (0 or 1)',1],
    ...Tackle.docks.flatMap(name=>[[name+' meter ticks',0],[name+' power',0]])],
  angler:[['Suit level (-1 uses export)',-1,-1],['Fuel grade (-1 uses export)',-1,-1],['Elapsed game seconds',0],['Banked tick goal',100]],
  docks:[['Dock power',100],['Fish rating',100,1],['Ticks per cycle',5,1],['Fish goal',1000],['Drones assigned',0],['Fisher assigned (0 or 1)',1]],
  power:[['Generator level',1],['Fueled drones',1],['Coal / refill',50],['Base duration (s)',60,1],['Coal on hand',0]],
  sky:[['Eligible clears / h',1000],['Star goal',100],['Minutes remaining on floor',30],['Regular star card factor',1,1],['Auto-catches only (0 or 1)',0]],
  economy:[['Contracts to complete',100],['Points goal',1000],['Chests opened',100],['Lootfrog spawns',10],['Completed this prestige before plan',0]],
  collection:[['Gifts per reward type',100]],
  targets:[['Start balance',0],['End balance',100],['Elapsed hours',1,.000001],['Goal',1000]]
};
const consumables=['Apple','Banana Coffee','Rock Cake','Primal Meat','Bread','Pike','Juicy Plums','Strawberries','Charge Magnet','Chaos Totem','Drone Juice','Eye of Newt','Skill Bit','Blue Cow','Hamburger','Starfruit','Rainbow Lollipop','Sushi','Lasagna','Ice Cream','Yummy Pizza','Time-Turner','Lootbug Lantern','Frogspawn','Forbidden Sushi','Gold Flake Steak','Cosmic Candy','Buttery Lobster','Frogurt','Sticker Pack'];
fields.items=[['Item tick speed (0 = game speed)',0],...Models.timedItems.map(i=>[consumables[i]+' stock',0])];
function syncItemStock(){
  const pick=Number($('item-pick').value);
  progressFields('items').slice(1).forEach((input,i)=>input.parentElement.hidden=i!==pick);
}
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
    add(pane,'p',catalogNotes[id]||(id==='report'?'Compares the latest game export with the reference saved in this browser. Matching arrays only.':id==='impact'?'Compare changes in output, then check upgrade costs in game.':
      'Scenario inputs are examples. Replace them with your own values.'));
    const controls=add(pane,'div','','inputs');
    if(id==='fishaway'){
      pane.querySelector('p').textContent='Use the real hours above. Angler level, grade and loadout follow Angler drone. Enter current meter ticks and power for each open dock to compare your setup with the suggested allocation.';
      const section=add(pane,'details');
      add(section,'summary','Current dock meters and power');
      const grid=add(section,'div','','inputs');
      grid.append(...Array.from(controls.children).slice(5));
      add(pane,'a','Change Angler settings').href='#angler';
    }
    if(id==='angler'){
      const select=add(add(controls,'label','Loadout'),'select');
      select.id='angler-mode';
      select.add(new Option('Use export','auto'));
      select.add(new Option('Simulate without fuel','dry'));
      select.add(new Option('Simulate with fuel','fuel'));
    }
    if(id==='targets'||id==='report'){
      const jump=add(pane,'a','Stats viewer ↗');
      jump.href='/stats';jump.target='_blank';jump.rel='noopener';
    }
    for(const [label,value,min=0] of fields[id]){
      const input=add(add(controls,'label',label),'input');
      Object.assign(input,{type:'number',step:'any',min,value,required:true});
    }
    if(id==='lootall'){
      const settings=add(pane,'details');
      add(settings,'summary','Reward assumptions · check unlocks and auto-catch');
      const grid=add(settings,'div','','inputs');
      grid.append(...Array.from(controls.children).slice(5));
      add(settings,'p','The example assumes both activities have started. If a temporary buff changes auto-catch, enter the rate before that buff.');
      const goal=add(pane,'details');
      add(goal,'summary','Reward target · how long to wait');
      const fields=add(goal,'div','','inputs');
      add(add(fields,'label','Reward and source'),'select').id='loot-target';
      const count=add(add(fields,'label','Matching rolls needed'),'input');
      Object.assign(count,{id:'loot-count',type:'number',step:1,min:1,max:1000,value:1,required:true});
      add(goal,'div','','lab-results').id='loot-goal-results';
      const spending=add(pane,'details');
      add(spending,'summary','Gem budget · compare all offers or choose a subset');
      const budget=add(add(spending,'label','Gems for one opening '),'input');
      Object.assign(budget,{id:'loot-budget',type:'number',step:1,min:0,value:500,required:true});
      const pick=add(spending,'div','','inputs');
      pick.id='loot-selection';
      for(const [label,checked] of [['Select all',true],['Clear selection',false]]){
        const button=add(pick,'button',label);
        button.onclick=()=>{
          for(const input of pick.querySelectorAll('input'))input.checked=checked;
          render();
        };
      }
      add(spending,'p','Local scenario only. Includes every copy of each selected offer. It does not change automatic purchases or apply daily limits.');
      add(spending,'div','','pair lab-results').id='loot-budget-results';
      const view=add(add(pane,'label','Show reward odds for '),'select');
      view.id='loot-pool';
      for(const [key,name] of [['paid','Gem offers'],['bonus','Golden bonuses'],['free','Free rewards']])
        view.add(new Option(name,key));
      pane.querySelector('p').textContent='Enter the displayed bank and count the Lootbugs on screen, including gold. The bank timer assumes all visible slots stay occupied online. Use zero elapsed time for a fresh interval.';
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
    if(id==='frogs'){
      const label=add(controls,'label','Target');
      const select=add(label,'select');select.id='frog-pick';
      Models.frogDrops({lootfrog_big_chance:0,lootfrog_massive_chance:0,lootfrog_golden_chance:0},0,.9)
        .forEach((row,i)=>select.add(new Option(row.name,i)));
      controls.prepend(label);
    }
    if(id==='recharge'){
      const label=add(controls,'label','Bomb');
      const select=add(label,'select');select.id='bomb-pick';
      Models.bombNames.forEach((name,i)=>select.add(new Option(name,i)));
      controls.prepend(label);
      const sync=()=>progressFields('recharge').slice(3,3+Models.bombNames.length).forEach((input,i)=>input.parentElement.hidden=i!==Number(select.value));
      select.addEventListener('input',sync);
      sync();
      const load=add(pane,'button','Read rotation interval');
      load.type='button';load.id='rotation-read';
      const note=add(pane,'p','Forecast only. The first run is immediate by default. Reading the interval does not change or start the workflow.');
      note.setAttribute('role','status');
      const interval=progressFields('recharge').at(-7);
      interval.oninput=()=>{note.textContent='Using a manual interval.';};
      load.onclick=async()=>{
        load.disabled=true;
        try{
          const r=await fetch('/api/config/workflows/full',{cache:'no-store'});
          if(!r.ok)throw Error();
          const seconds=Models.phoneInterval((await r.json()).bomb_basic_rotation_all);
          if(seconds===null){
            note.textContent='Expected a fixed Gem → Cherry → Battery → D20 phone workflow. Interval unchanged.';
            return;
          }
          interval.value=seconds;
          note.textContent='Configured interval loaded · '+seconds+' seconds. Preview assumes successful runs even when paused.';
          render();
        }catch{note.textContent='Unable to read workflow configuration. Interval unchanged.';}
        finally{load.disabled=false;}
      };
      add(pane,'p','Enter the current charges for each bomb. Set the skin bonus to 1 if Chaos Totem grants ×2.3 instead of ×2.');
    }
    if(id==='items'){
      const label=add(controls,'label','Timed item');
      const select=add(label,'select');select.id='item-pick';
      Models.timedItems.forEach((item,i)=>select.add(new Option(consumables[item],i)));
      controls.prepend(label);
      select.addEventListener('input',syncItemStock);
      syncItemStock();
      add(pane,'p','The export supplies remaining timers. Enter stock for each item. Use a custom tick speed if your item timers run at a different rate.');
    }
    if(id==='mining'){
      const input=controls.children[5],price=controls.querySelectorAll('input')[3];
      const ore=add(add(controls,'label','Ore for sell price'),'select');
      ore.id='mining-ore';
      ore.add(new Option('Custom / mixed','-1'));
      Progression.materials.forEach((name,i)=>ore.add(new Option(name,i)));
      price.parentElement.before(ore.parentElement);
      let custom=price.value;
      ore.addEventListener('input',()=>{
        price.value=ore.value==='-1'?custom:Number(Models.orePrice(Number(ore.value)).toFixed(6));
      });
      price.addEventListener('input',()=>{ore.value='-1';custom=price.value;});
      const select=add(add(controls,'label','Target floor'),'select');
      select.id='floor-target';
      Rolls.floorNames.forEach((name,i)=>select.add(new Option(name,i)));
      select.value='1';
      controls.append(input,controls.querySelectorAll('input')[6].parentElement);
    }
    if(id==='chests'){
      const label=add(controls,'label','Target item');
      const select=add(label,'select');select.id='chest-item';
      Rolls.chestPool.forEach(({id})=>select.add(new Option(consumables[id],id)));
      select.value='13';
      controls.prepend(label);
    }
    if(id==='fleet')initFleet(controls);
    if(id==='petquests')initPetQuests(controls);
    if(id==='pets'){
      const label=add(controls,'label','Pet to forecast');
      const select=add(label,'select');select.id='pet-level-pick';
      Rolls.pets.forEach((name,i)=>select.add(new Option(name,i)));
      controls.prepend(label);
    }
    if(id==='research')initResearch(controls);
    if(Object.hasOwn(arcanaPages,id))initArcana(id,controls);
    if(Object.hasOwn(obeliskPages,id))initObelisk(id,controls);
    if(Object.hasOwn(digPages,id))initDig(id,controls);
    if(Object.hasOwn(resourcePages,id))initResourcePlan(id,controls);
    if(id==='gifts'){
      const quantity=controls.lastElementChild;
      const label=add(controls,'label','Target reward');
      const select=add(label,'select');
      select.id='gift-target';
      Gifts.targets.forEach(name=>select.add(new Option(name,name)));
      select.value='Gems';
      quantity.before(label);
      add(pane,'p','Use 1 if any skin of that kind is available. Set Golden Ore to -1 to estimate it from the export. Enter ascension and skin availability manually if needed.');
    }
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
    if(id==='handins')initHandIns(controls);
    if(id==='gemshop')initGemPlan(controls);
    if(id==='artifacts')initArtifacts(controls);
    if(id==='sky')add(pane,'p','Enter clears where the target constellation is active. Set 0 if you collect all stars, or 1 to count only automatic catches. The regular star card factor does not affect Super Stars.');
    if(id==='transmute')add(pane,'p','For Challenges 15 and 57, count only the target rocks on each screen and enter how often you transmute matching screens.');
    if(id==='smithing'){
      const label=add(controls,'label','Material ');
      const select=add(label,'select');select.id='bar-material';
      Progression.materials.forEach((name,i)=>select.add(new Option(name,i)));
      controls.prepend(label);
      add(pane,'p','Ore, bars, target, card factor and gathering rate are kept separately for each material in this tab.');
    }
    const result=add(section,'div','','pair lab-results');result.id=id+'-results';
  }
}
let measuredExport;
function readReference(){
  try{return JSON.parse(localStorage.getItem('iom.stats.reference.v1'));}catch{return null;}
}
function drawReport(report,horizon,{card,n,pct}){
  if(!report||report.error)return card('Waiting for measurements',report?.error??'Refresh data to load your latest export.',[]);
  const {hours,sets,counter,frogs,gold,goldenShare}=report;
  const signed=x=>(x>0?'+':'')+n(x);
  const projected=r=>signed(r.delta)+' / '+(r.rate===null?'—':signed(r.rate*horizon));
  const period=[report.from,report.to].map(t=>new Date(t*1000).toLocaleString()).join(' → ');
  const summary=card('Measured over '+n(hours)+' real hours',period+'. Observed change / projected change over '+n(horizon)+' h. Projections include idle time and assume the same pace. A decrease suppresses the forecast.',[
    ['Lootfrogs',frogs],['Golden frogs',gold],['Lanterns used',counter('lootfrog_lanterns_used')],
    ['Pizza eaten',counter('pizzas_eaten')],['Steak eaten',counter('steak_eaten')],['Candy eaten',counter('candy_eaten')]
  ].filter(([,r])=>r).map(([name,r])=>[name,projected(r)]));
  if(goldenShare!==null)metric(summary,'Observed Golden share',pct(goldenShare));
  if(frogs?.rate>0){
    const link=add(summary,'a','Use '+n(frogs.rate)+' catches / h in Lootfrogs');
    link.href='#frogs';
    link.onclick=()=>{progressFields('frogs')[1].value=frogs.rate;};
  }
  const upgrades={regular_upgrades:'Base upgrades',contracts:'Contracts',workshop:'Workshop',gem_upgrades:'Gem upgrades',
    skill_tree_nodes:'Skill nodes',challenge_upgrades:'Challenges',fishing_upgrades:'Fishing',stars_regular_upgrades:'Stars'};
  const levels=Object.entries(upgrades).filter(([key])=>sets[key]).map(([key,title])=>[title,signed(sets[key].total)]);
  if(levels.length)card('Upgrade levels','Net changes only. Respecs and resets can reduce totals.',levels);
  const relics=[];for(const [id,name] of Catalog.relics)relics[id]=name;
  const pets=PetQuests.pets.map(p=>p.name);
  for(const [key,title,names,href] of [
    ['stickers','Stickers',Gifts.names,'stickers'],['relics','Relics',relics,'relicbook'],
    ['idols','Idols',Catalog.idols.map(r=>r[0]),'idolbook'],['pet','Pet levels',pets,'pets'],['pet_quest','Pet quest ranks',pets,'petquests']
  ]){
    const group=sets[key];if(!group)continue;
    const rows=group.entries.flatMap((r,i)=>r.delta?[[names[i]??'Slot '+(i+1),n(r.start)+' → '+n(r.end)+' ('+signed(r.delta)+')']]:[]);
    const panel=card(title+' · '+signed(group.total),rows.length?'Changed entries only.':'No changes.',rows);
    if(group.rate>0&&['stickers','relics','idols'].includes(key)){
      metric(panel,'Net gain per real hour',n(group.rate));
      metric(panel,'At this pace over '+n(horizon)+' h',signed(group.rate*horizon));
      add(panel,'p','Linear estimate before caps or unlocks.');
    }
    add(panel,'a','Open '+title.toLowerCase()).href='#'+href;
  }
}
function populateTargets(data){
  measuredExport=data;
  const select=$('target-source');
  select.replaceChildren(new Option('Manual measurements',''));
  const ref=readReference();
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
function initFleet(controls){
  const pane=controls.parentElement;
  pane.querySelector('p').textContent='Allocate one shared drone pool and up to one fisher. Natural ticks use real time. Recommendations are calculations only.';
  const label=add(controls,'label','Goal ');
  const pick=add(label,'select');pick.id='fleet-pick';
  pick.add(new Option('Most fish across all docks','all'));
  Tackle.regular.forEach((row,i)=>pick.add(new Option(row.name+' · '+Tackle.docks[row.dock],i)));
  controls.prepend(label);
  const stock=add(pane,'details');stock.id='fleet-stock';
  add(stock,'summary','Fish already owned');
  const group=add(stock,'div','','inputs');
  group.append(...Array.from(controls.children).slice(5));
  const link=add(pane,'a','Check upgrade costs');link.href='#tackle';
}
function drawOfflineFishing(s,values,h,{card,n,pct}){
  const [started,flag,fuel,reserved,fisher,...inputs]=values;
  const capacity=s.fishing_drone_capacity-reserved;
  if(![0,1].includes(started)||![-1,0,1].includes(flag)||![0,1].includes(fisher)||
    !Number.isInteger(reserved)||capacity<0||fuel<0&&fuel!==-1)
    return card('Check inputs','Use 0 or 1 for switches, -1 for automatic Founder status or full fuel coverage and whole reserved drones within your capacity.',[]);
  if(!started)return card('Fishing inactive','Set Fishing started to 1 to simulate an unlocked session.',[]);
  const founder=flag===-1?$('founder').checked:flag===1;
  const hours=Farm.offline(h,founder,false,false).h;
  const [level,grade]=progressFields('angler').slice(0,2).map(e=>e.validity.valid?e.valueAsNumber:NaN);
  const mode=$('angler-mode').value;
  const angler=Models.angler(s,hours,mode,level,grade,0,0,Rolls.atLeast);
  if(!angler)return card('Check Angler drone','Review the suit level, fuel grade and export.',[]);
  const progress=inputs.filter((_,i)=>i%2===0),powers=inputs.filter((_,i)=>i%2===1);
  const session=Models.offlineFishing(s,hours*3600,angler,fuel,progress);
  if(!session){
    const count=1+s.fishing_upgrades_array?.[2]+s.fishing_upgrades_array?.[12];
    return card('Check dock meters','Use whole ticks below each threshold. Check your fishing upgrades and tick speed in the export.',
      Tackle.docks.slice(0,count).map((dock,i)=>[dock+' meter',n(progress[i])+' / '+n(Models.dockTicks(s,i))]));
  }
  const ticks=card('Offline fishing / '+n(hours)+' h',
    'Assumes fixed speed and bonuses. Natural and Angler ticks round down separately. This forecast rounds the combined bonus once. The game can round in multiple time slices.',[
      ['Hours credited',n(hours)+' / '+n(h)],['Offline cap',founder?'24 h':'12 h'],
      ['Natural ticks',session.natural],['Angler',!angler.equipped?'Inactive':mode==='auto'?'Equipped':'Simulated'],
      ['Fueled game seconds',session.powered],['Angler ticks before fuel',session.regular],
      ['Fuel bonus before rounding',session.bonus],['Whole Angler ticks',session.drone],
      ['Average tick multiplier',n(session.multi)+'×'],['Expected ticks',session.ticks],
      ['Chance of rounding to '+n(session.low+1),pct(session.extra)]]);
  add(ticks,'a','Check Overnight settings').href='#offline';
  const model=cardScenario(s);
  const cards=model&&s.fishing_regular_card_array?.map(t=>Cards.effect(t,model.poly.Fish,model.scales.Fish));
  const result=Models.offlineFleet(s,session,capacity,fisher,cards,powers);
  if(!result)return card('Check fishing data','Review the fishing stats export, Card effects and dock powers.',[]);
  const {best,rows,total}=result;
  const baseline=rows.some(row=>row.power>0);
  const summary=card('Suggested allocation',
    'Maximizes expected fish across open docks. Current power is entered independently of available drones. '+
    (baseline?'Both estimates include species cards and shiny bonuses.':'Enter dock powers to compare your current setup.'),[
      ['Drones assigned',best.used+' / '+capacity],['Fisher',Tackle.docks[best.rows.find(row=>row.rod)?.dock]??'Unused'],
      ['Expected fish',best.total],...(baseline?[['At current power',total],['Difference',best.total-total]]:[])]);
  add(summary,'a','Compare steady hourly rates').href='#fleet';
  rows.forEach((row,i)=>{
    const choice=best.rows[i];
    const panel=card(Tackle.docks[i]+' · '+choice.drones+' drones'+(choice.rod?' + fisher':''),
      'Starting meter '+n(row.start)+' / '+n(row.cost)+' ticks. Power and yield show your input followed by the suggestion.',[
        ['Expected meter fills',row.fills],['Power',n(row.power)+' → '+n(choice.power)],
        ['Expected fish',n(row.fish)+' → '+n(choice.total)]]);
    if(row.power||choice.power){
      const detail=add(panel,'details');
      add(detail,'summary','Fish by species');
      choice.species.forEach(({index,rate},j)=>metric(detail,Tackle.species[index],n(row.income[j])+' → '+n(rate)));
    }
  });
}
function drawFleet(s,values,h,{card,n,eta}){
  const [limit,reserved,fisher,steps,...stock]=values;
  const pick=$('fleet-pick').value,upgrade=Tackle.regular[Number(pick)];
  const levels=s.fishing_upgrades_array;
  const unlocked=1+levels?.[2]+levels?.[12],count=limit||unlocked;
  const capacity=s.fishing_drone_capacity-reserved;
  const inputs=progressFields('fleet');
  inputs[3].parentElement.hidden=!upgrade;
  $('fleet-stock').hidden=!upgrade;
  if(!Number.isInteger(unlocked)||unlocked<1||unlocked>11||!Number.isInteger(count)||count>unlocked||
      !Number.isInteger(reserved)||capacity<0||![0,1].includes(fisher)||
      (upgrade&&(!Number.isInteger(steps)||steps<1||steps>10000))){
    return card('Check inputs','Use whole counts, up to '+unlocked+' open docks, up to '+s.fishing_drone_capacity+' reserved drones, and 0 or 1 fisher.',[]);
  }
  const model=cardScenario(s);
  if(!model)return card('Check card settings','Review Card effects and Infernal cards.',[]);
  const cards=s.fishing_regular_card_array?.map(t=>Cards.effect(t,model.poly.Fish,model.scales.Fish));
  let needs=null,goal='';
  if(upgrade){
    const level=levels[Number(pick)];
    if(!Number.isInteger(level)||level<0)return card('Check fishing levels','Refresh your export.',[]);
    const {end,costs}=Tackle.plan(upgrade,level,steps);
    goal=upgrade.name+' · '+level+' → '+end;
    const rows=[];
    needs=Tackle.species.map((name,i)=>{
      const cost=costs.get(name)??0;
      inputs[4+i].parentElement.hidden=!cost;
      const missing=Math.max(0,cost-stock[i]);
      if(cost)rows.push([name,n(cost)+' · '+n(missing)+' short']);
      return missing;
    });
    if(needs.some(x=>!Number.isFinite(x)))return card('Check stock','Enter a nonnegative amount for each required species.',[]);
    if(!costs.size)return card(goal,'Upgrade already at its cap.',[]);
    card(goal,'Total shopping list. Enter current stock under Fish already owned. Prices assume no intermediate purchases.',rows);
    if(upgrade.dock>=unlocked)return card('Upgrade locked','Reach '+Tackle.docks[upgrade.dock]+' first.',[]);
    if(!needs.some(Boolean))return card('Stock covers this plan','No further fishing needed for these levels.',[]);
  }
  const result=Models.fleet(s,count,capacity,fisher,cards,needs);
  if(!result)return card('Check fishing data','Refresh the fishing export and verify available drones, card levels and ticks.',[]);
  if(result.locked.length)return card('More docks required','Include these docks or supply the missing stock first.',
    result.locked.map(i=>[Tackle.species[i],Tackle.docks[Math.floor(i/4)]]));
  if(!Number.isFinite(result.hours))return card('No simultaneous allocation','Use more drones, include the fisher or farm the remaining species in separate batches.',[]);
  const time=hours=>hours>=1e6?n(hours)+' h':eta(Math.ceil(hours*3600));
  const summary=card(upgrade?'Fastest fixed allocation':'Highest combined yield',
    'Uses average rates, shiny bonuses and species cards. Assumes steady natural ticks, fixed power and no extra ticks from items or offline banks. Actual catches vary.',[
      ['Open docks used for search',count+' / '+unlocked],['Drones assigned',result.used+' / '+capacity],
      ['Fisher',Tackle.docks[result.rows.find(r=>r.rod)?.dock]??'Unused'],
      ['Expected ticks / h',result.ticks],['Fish / h',result.total],['Fish in '+n(h)+' h',result.total*h],
      ...(upgrade?[['Time to cover deficits',time(result.hours)]]:[])]);
  add(summary,'a','Compare a single dock').href='#docks';
  add(summary,'br');add(summary,'a','Compare offline fishing').href='#fishaway';
  for(const row of result.rows){
    if(!row.rod&&!row.drones)continue;
    card(Tackle.docks[row.dock]+' · '+row.drones+' drones'+(row.rod?' + fisher':''),
      'Power '+n(row.power)+' · '+n(row.total)+' fish per hour',
      row.species.map(({index,rate,need,wait})=>[Tackle.species[index],n(rate)+'/h'+(need?' · '+time(wait):'')]));
  }
}
const petTriggers=['Basic Bombs','Pickaxe upgrades above 25','Veins depleted','Contracts','Golden floors','World 2 bars','Gems spent','Golden veins','Level-ups at 100+','Rainbow floors','Super Stars','World 3 veins','Shiny fish','Golden ores','Frogs','Brittle Essence spawns'];
function petLevelLink(panel,i,target){
  const link=add(panel,'a','Plan '+Rolls.pets[i]+' level '+target);
  link.href='#pets';
  link.onclick=()=>{
    $('pet-level-pick').value=i;
    progressFields('pets')[2].value=target;
    $('pet-level-pick').dispatchEvent(new Event('input'));
  };
}
function petForecast(s,i,target,card,n){
  const [actions,cap,,rate]=progressFields('pets').map(input=>input.valueAsNumber);
  const level=s.pet_array?.[i],skin=s.pet_skin_set_a_array?.[i]?Rolls.skinBonus(s):0;
  const name=Rolls.pets[i],start=Math.max(1,level);
  const plan=Models.petRoute(start,target,Models.petBases[i],s.pet_levelup_chance_multi,skin,actions);
  const note=petTriggers[i]+'. '+(level===0?'Preview after buying level 1. ':'')+
    'Each eligible action rolls at the current level. Assumes fixed boosts and no new skins.';
  if(!plan||!(rate>=0&&Number.isFinite(rate))||!Number.isSafeInteger(cap)||cap<1)
    return card(name+' · target','Use whole counts, up to 60 additional levels and a nonnegative hourly rate.',[]);
  const rows=[['Current level',level||'Not owned'],['Target level',target]];
  if(level>=target)rows.push(['Status','Target met']);
  else{
    if(target>cap)rows.push(['Cap needed','Raise selected cap by '+(target-cap)]);
    const estimate=count=>n(count)+(rate?' · '+duration(Math.ceil(count*3600/rate)):'');
    if(plan.costs.length){
      rows.push(['Mean actions',estimate(plan.mean)],['50% chance',estimate(plan.median)],['95% chance',estimate(plan.high)],
        ['Chance in '+n(actions)+' actions',plan.hit>.99995&&plan.costs.some(cost=>cost>1)?'>99.99%':n(100*plan.hit)+'%']);
    }
  }
  return card(name+' · level forecast',note,rows);
}
function lootTargetRows(r,n,h,need){
  const show=({min,max,hit})=>{
    const odds=min>=need?'100%':hit>.9999?'>99.99%':hit>0&&hit<.0001?'<0.01%':n(100*hit)+'%';
    return (min===max?n(min):n(min)+'–'+n(max))+' · '+odds;
  };
  const wait=goal=>!goal?'Outside one bank':goal.seconds===0?'Ready now':
    n(goal.bank)+' banked · '+duration(Math.ceil(goal.seconds));
  return [['Now',show(r.now)],['After '+n(h)+' h',show(r.later)],['Full bank',show(r.full)],
    ['First bank for 50%',wait(r.median)],['First bank for 95%',wait(r.high)],
    ['Guaranteed',wait(r.certain)]];
}
function lootChallenge(s,need,card,n){
  const x=progressFields('lootall').slice(0,4).map(el=>el.valueAsNumber),h=val('hours');
  const r=Models.lootTarget({...s,game_speed_multi:val('speed')},h,x,need,'credit',1,Rolls.atLeast);
  const panel=card('Loot-All · free progress','Check the example counts in Loot-All. Each free reward counts once. Golden bugs add one more. Paid units also count in game and are excluded here. Ranges show credits and the chance to finish in a single opening.',
    r?[['Credits needed',need],['Banked / visible / golden',x.slice(0,3).join(' / ')],...lootTargetRows(r,n,h,need)]:
    [['Check inputs','Check whole progress, bank counts and the spawn timer']]);
  add(panel,'a','Edit Loot-All forecast').href='#lootall';
}
function trialBudgetRows(plan,n,unit='Clears',noRate='Enter an hourly rate'){
  return [[50,plan.median],[95,plan.high]].map(([percent,{clears,seconds}])=>[
    unit+' / time for '+percent+'%',clears===0?'Target met':!plan.p?'No chance at current stats':
      clears===null?'Beyond counting range':n(clears)+' / '+(Number.isFinite(seconds)?duration(seconds):noRate)
  ]);
}
function drawLab(id,s,h){
  const out=clear(id+'-results');
  if(id==='lootall'){
    clear('loot-budget-results');
    clear('loot-goal-results');
  }
  const selector=id==='lootall'?'input:not(#loot-budget):not(#loot-count):not([type=checkbox])':'input';
  const values=Array.from($(id).querySelectorAll(selector),e=>e.validity.valid?e.valueAsNumber:NaN);
  if(id==='supplies'&&(values[3]>100||values[4]>100)){
    add(out,'p','Enter chances between zero and 100%.');return;
  }
  if(id==='meters'){
    const inputs=progressFields(id),fixed=values[6]>0;
    inputs[4].parentElement.hidden=fixed;
    inputs[7].parentElement.hidden=!fixed;
    values[fixed?4:7]=0;
  }
  if(id==='petquests'){
    syncPetFields();
    progressFields(id).forEach((input,i)=>{if(input.parentElement.hidden)values[i]=0;});
  }
  if(id==='fishaway'){
    const levels=s.fishing_upgrades_array,count=1+levels?.[2]+levels?.[12];
    progressFields(id).slice(5).forEach((input,i)=>{
      input.parentElement.hidden=i>=count*2;
      if(input.parentElement.hidden)values[i+5]=0;
    });
  }
  const shared=id==='handins'?0:id==='fleet'?3:id==='items'?1:id==='recharge'?3:values.length;
  if(!values.slice(0,shared).every(Number.isFinite)||!Number.isFinite(h)||!Number.isFinite(s.game_speed_multi)){
    add(out,'p','Enter valid scenario values.');return;
  }
  if(!Object.keys(stats).length&&id!=='vip'&&id!=='targets'&&!Object.hasOwn(digPages,id)){add(out,'p','Load an in-game export first.');return;}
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
  if(id==='chests'){
    const [count,need,confidence]=values,id=Number($('chest-item').value);
    const per=Models.chestRolls(s);
    const plan=Rolls.chestPlan(per,count,id,need,confidence/100);
    if(!plan)return card('Check inputs','Use whole chest counts, 1–10,000 copies and a chance above 0% and below 100%. Check the chest upgrade in your export.',[]);
    const odds=p=>p>=.99995?'>99.99%':p<.00005&&p>0?'<0.01%':pct(p);
    const selected=card(n(need)+' × '+consumables[id],'Stored chests already include acquisition bonuses. Each roll awards one item. The target counts new copies only.',[
      ['Rolls per chest',per],['Total rolls',plan.rolls],['Per roll',pct(plan.p)],
      ['Expected copies',plan.mean],['Chance to meet target',need>plan.rolls?'0%':odds(plan.hit)]]);
    bar(selected,plan.hit);
    add(selected,'a','Forecast chest meter fills').href='#meters';
    const goal=card('Chest budget / '+n(confidence)+'%','Minimum whole chests at the selected probability. Assumes independent rolls from the complete Tier 1 pool.',[
      ['Chests needed',plan.required],['Additional chests',plan.missing],
      ['One chest fewer',odds(plan.previous)],['At budget',odds(plan.achieved)],
      ['Expected distinct items',n(plan.distinct)+' / '+plan.rows.length]]);
    add(goal,'a','Check timer shortages').href='#items';
    card('Expected contents','Mean copies and chance of at least one per item across the entered chests.',plan.rows.map(row=>[
      consumables[row.id],n(row.mean)+' · '+odds(row.hit)]));
    return;
  }
  if(id==='vip'){
    const [points,target,elapsed,stage,fishing,auto]=values;
    const r=Models.founderPlan(points,target,elapsed,h);
    if(!r)return add(out,'p','Enter whole points, a whole tier from 0 to 13 and valid times.');
    const {tier,goal,current:a,future:b}=r;
    const thresholds=Models.founderPoints;
    const panel=card('Founder Lounge / '+(tier?'VIP '+tier:'Below VIP 1'),
      'For eligible Founders. Enter the points shown in the Lounge. The stats export omits them.',[
        ['Points',points],['VIP '+goal+' threshold',thresholds[goal]],['Points needed',r.gap]]);
    bar(panel,Math.min(1,points/thresholds[goal]));
    add(panel,'a','Plan banked Archaeology time').href='#digbank';
    const loot=Models.founderLoot(s,r,stage,fishing,auto);
    if(goal!==tier){
      const other=Models.founderPlan(thresholds[goal],goal,elapsed,h);
      if(!other)return add(out,'p','Check the elapsed timer.');
      const projected=Models.founderLoot(s,other,stage,fishing,auto);
      const result=(label,current,next)=>[label,tier?n(next)+' ('+(next>current?'+':'')+n(next-current)+')':n(next)];
      const rows=[result('Cycles',r.cycles,other.cycles),result('Expected drops',r.drops,other.drops),
        result('Golden drops',tier?r.drops*a.golden:0,other.drops*b.golden)];
      if(projected)rows.push(result('Gems incl. bonuses',loot?.gems,projected.gems),
        result('Relic chests incl. bonuses',loot?.relics,projected.relics),
        result('Item chests',loot?.base[1].total,projected.base[1].total));
      card('VIP '+goal+' forecast / '+n(h)+' h',(tier?'Change from VIP '+tier+' in parentheses. ':'')+
        'Uses the same elapsed timer and unlocks. Only supply drops are compared.',rows);
    }
    if(tier){
      const apply=add(panel,'button','Use VIP '+tier+' in Bomb banks');
      apply.onclick=()=>{
        const inputs=progressFields('recharge');
        inputs.at(-3).value=1;inputs.at(-1).value=tier;
        location.hash='recharge';
      };
      card('Supply drops / '+n(h)+' h','Online at current tier with prompt collection. The timer runs in real time. Estimates assume independent rolls.',[
        ['Next cycle',r.next?eta(60*r.next):'Ready'],['Cycles',r.cycles],['Expected drops',r.drops],
        ['Expected Golden drops',r.drops*a.golden],['At least one Golden',pct(r.goldChance)],
        ['At least one sixfold',pct(r.sixChance)],['Next cycle after session',eta(60*r.after)]]);
      if(loot){
        card('Expected rewards / '+n(h)+' h','Includes rare rolls. These averages can exceed the usual result. Check fishing status and auto-catch before temporary Lootbug effects.',[
          ['Gems before rare rolls',loot.base[0].total],['Gems incl. bonuses',loot.gems],
          ['Relic chests before rare rolls',loot.base[2].total],['Relic chests incl. bonuses',loot.relics],
          ...loot.base.filter((_,i)=>i!==0&&i!==2).map(row=>[row.name,row.total])]);
        card('Per drop / regular → Golden','Before bonus rolls and any inventory limits. Enter your highest dig stage to include Archaeology.',loot.base.map(row=>[row.name,n(row.normal)+' → '+n(row.gold)]));
        card('Rare bonuses / session','Chance of at least one hit over the selected hours. Each line shows the reward for one hit and its odds per drop.',loot.rare.map(row=>[
          (row.amount===1?'':n(row.amount)+' × ')+row.name+' · 1 in '+n(row.oneIn),pct(row.chance)]));
      }else card('Drop rewards','Load a complete game export and check dig stage, fishing status and auto-catch.',[]);
      card('Drops per cycle','Double and triple can both trigger. Each drop has its own Golden roll.',[
        ...r.rolls.map(([count,p])=>[count+'×',pct(p)]),['Mean per cycle',r.mean],['Mean per hour',r.mean*60/a.minutes]]);
    }
    const compare=(key,unit='%')=>[a,b].map(x=>x[key]==null?'—':n(x[key])+unit).join(' → ');
    card('VIP '+tier+' → VIP '+goal,'Lounge bonuses only. Exported totals can already include them. Some features require separate unlocks.',[
      ['Drop interval',compare('minutes',' min')],...['double','triple','golden'].map(key=>[key+' drop',pct(a[key])+' → '+pct(b[key])]),
      ['Transmuter bars',compare('transmuter','×')],['10× craft',compare('craft')],['Bomb of Plenty',compare('plenty','×')],
      ['Golden Lootbug',compare('lootbug')],['Freebie capacity',compare('freebieCap','')],['Gems per pack',compare('freebieGems','')],
      ['Rainbow floor',compare('rainbow')],['Game speed',compare('speed')],['Gem Bomb chance',compare('gemChance')],['Stonks',compare('stonks')]]);
    card('Tier thresholds','',thresholds.slice(1).map((x,i)=>['VIP '+(i+1)+' · '+n(x),points>=x?'Reached':n(x-points)+' left']));
    return;
  }
  if(id==='stickers')return drawStickers(s,values,{card,n,pct});
  if(id==='gifts')return drawGifts(s,values,{card,n,pct});
  if(id==='golden')return drawGolden(values,{card,n,pct});
  if(Object.hasOwn(arcanaPages,id)){drawArcana(id,values,s,{card,n,pct,eta});return;}
  if(Object.hasOwn(worldPages,id))return drawWorlds(id,values,s,{card,n,pct});
  if(Object.hasOwn(obeliskPages,id))return drawObelisk(id,values,s,{card,n,eta});
  if(Object.hasOwn(digPages,id)){drawDig(id,values,{card,n,h,pct,eta});return;}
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
  if(id==='rockhits'){
    const [hp,boost,contacts]=values,plan=Models.rockHits(s,hp,boost,contacts);
    if(!plan)return card('Check rock inputs','Use a full export and finite, nonnegative inputs with at least 1 HP.',[]);
    const odds=p=>p>.99995&&p<1-1e-12?'>99.99%':p>0&&p<.00005?'<0.01%':pct(p);
    const count=x=>Number.isFinite(x)?n(x):'No finite bound';
    const panel=card('Single rock', 'Enter actual hits on this rock by all drones per real second. Include rapid fire and travel time in that measurement. Raw DPS assumes continuous contact and ignores overkill.',[
      ['Target HP',hp],['Drone damage factor',n(s.drone_damage_percent/100)+'x'],
      ['Triple chance',pct(prob(s.drone_triple_damage_chance))],
      ['Fleet hits/s to match pickaxe',plan.drone.mean?plan.match:'No damage'],
      ['Pickaxe + fleet DPS',contacts?plan.mixed:'Enter fleet rate']]);
    add(panel,'a','Check drone loadout').href='#power';
    for(const [name,row] of [['Pickaxe',plan.pick],['Drone',plan.drone]]){
      card(name+' hits','Independent hits against a fresh unarmored rock. Timing assumes evenly spaced hits starting after one interval.',[
        ['Minimum damage',row.low],['Mean damage',row.mean],['Maximum damage',row.high],
        ['Break in one hit',odds(row.one)],['Break within two',odds(row.two)],
        ['Fewest hits',count(row.fastest)],['Most hits',count(row.slowest)],
        ['Mean excess on first hit',row.waste],
        ...(row.rate?[['Hits / real second',row.rate],['Raw DPS',row.dps],
          ['Fastest at steady rate',Number.isFinite(row.fastest)?n(row.fastest/row.rate)+' s':'No damage'],
          ['Slowest at steady rate',Number.isFinite(row.slowest)?n(row.slowest/row.rate)+' s':'No finite bound']]:[])]);
    }
    return;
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
      drawFight(s,boss,card,n);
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
    const [rate,chance,ore,price,coverage,need]=values;
    const portal=Resources.portals(s,coverage);
    if(!portal)return card('Check Void settings','Use -1 for the exported fuel state or 0 to 100 for the share of portal rocks mined while fueled. Check the portal stats in the export.',[]);
    const screens=h*rate,rocks=screens*s.ores_per_screen;
    const veins=rocks*prob(chance*s.vein_spawn_rate_multi);
    tiers('vein',veins,['golden','rainbow']);
    tiers('ore',rocks,['golden','rainbow']);
    const floor=Models.floors(s,screens),f=floor.average;
    const goal=Rolls.floorPlan(s,Number($('floor-target').value),need,rate,h);
    if(goal){
      const odds=(v,certain=false)=>!certain&&v>.99995?'>99.99%':pct(v);
      card(goal.name+' · '+n(need)+' matching floors','Uses whole clears at the entered real-hour rate. Higher tiers count. Golden can occur alongside any tier.',[
        ['Chance per clear',odds(goal.p,goal.p===1)],['Whole clears',goal.screens],['Chance to reach target',odds(goal.hit,goal.p===1)],
        ...trialBudgetRows(goal,n)]);
      card('Floor combinations','Expected clears / chance of at least one. Galactic requires Rainbow, and Prismatic requires Galactic. Rows overlap.',[
        ['Mean floor multiplier',n(f)+'×'],
        ...goal.rows.map(row=>[row.name,n(row.expected)+' / '+odds(row.any,row.p===1)])]);
    }else card('Check floor target','Use 1–10,000 whole floors and a full export.',[]);
    const perRock=Models.oreYield(s,ore,portal);
    if(perRock===null)return card('Check ore inputs','Use a full export and a nonnegative base yield.',[]);
    const total=rocks*perRock;
    const off=rocks*Models.oreYield(s,ore,Resources.portals(s,0));
    const on=rocks*Models.oreYield(s,ore,Resources.portals(s,100));
    const voidCard=card('Void portals','Counts are exclusive. Fuel coverage is the share of portal rocks mined with the Void drone active and fueled. The export supplies a snapshot. All other bonuses stay fixed.',[
      ['Portal rocks',rocks*portal.chance],...portal.tiers.map(t=>[t.name+' only',rocks*t.only]),
      ['Fueled share',pct(portal.fueled)],['Mean factor across all rocks',n(portal.mean)+'x'],
      ['Ore without fuel',off],['Ore fully fueled',on],
      ['Extra ore from fuel',total-off]]);
    add(voidCard,'a','Check fuel coverage').href='#refuels';
    const gold=Models.goldPlan(s,values,portal,0);
    if(gold){
      const {drone,unit,sales,automatic}=gold;
      const panel=card('Midas gold','Assumes a constant ore mix. Sales require selling newly mined ore. Only automatic gold counts for Challenge 56.',[
        ['Midas equipped',s.is_drone_midas_equipped?'Yes':'No'],['Fuel coverage',pct(drone.share)],
        ['Dry / fueled ratio',pct(drone.dry)+' / '+pct(drone.full)],['Active ratio',pct(drone.ratio)],
        ['Gold per ore sold',unit],['Automatic gold / h',automatic],['Potential sales / h',sales],
        ['Midas gold in '+n(h)+' h',automatic*h]]);
      add(panel,'a','Check drone fuel').href='#grades';
    }else card('Midas gold','Check Midas stats and enter -1 or a fuel share from 0 to 100.',[]);
    const mining=card('Yield scenario','Includes portals in both yields. Assumes independent floor and rock bonuses. Include the ore card factor in base ore. Payouts round before rock size. Veins assume a base yield and card factor of one. Use Vein zones for specific yields.',
      [['Base rocks',rocks],['Triple-size rocks',rocks*prob(Math.floor(s.multi_rock_chance))],['Ore including floor tiers',total],['Gross sale value',total*price*s.ore_sell_price_multi],['Gleaming veins',veins*prob(s.gleaming_vein_chance)],['Vein units',veins*Resources.veinYield(s,1,1,portal).mean]]);
    add(mining,'a','Plan floor unlocks').href='#descent';
    add(mining,'br');
    add(mining,'a','Find vein chances by zone').href='#veins';
    for(const i of [4,9,13]){add(mining,'br');petLink(mining,i);}
  }
  if(id==='petquests')return drawPetQuests(s,values,{card,n,pct,eta});
  if(id==='pets'){
    const [actions,cap]=values,skin=Rolls.skinBonus(s);
    const levels=s.pet_array||[],total=levels.reduce((a,b)=>a+b,0);
    const names=Rolls.pets;
    const prices=[1,350,750,1000,1500,1750,2000,2250,2500,2750,3000,4000,7500,15000,250000,2500000];
    const gates=[0,1,5,12,18,28,40,56,75,90,100,140,180,235,310,340];
    const bases=Models.petBases;
    const index=Number($('pet-level-pick').value);
    const forecast=petForecast(s,index,values[2],card,n);
    petLink(forecast,index);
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
      const panel=card(name+' · '+(level?'Lv '+level:'No levels'),petTriggers[i]+(level>=cap?' · At selected cap':''),rows);
      petLink(panel,i);
    });
  }
  if(id==='fleet')return drawFleet(s,values,h,{card,n,eta});
  if(id==='angler'){
    const mode=$('angler-mode').value;
    const r=Models.angler(s,h,mode,...values,Rolls.atLeast);
    if(!r)return card('Check Angler inputs','Use whole values, a level up to '+s.drone_suit_cap+' and elapsed time below one cooldown.',[]);
    const panel=card('Angler / '+n(h)+' h',mode==='auto'?'Uses the exported loadout. Select a simulation to try another loadout.':'Hypothetical loadout. Fuel status stays fixed throughout the session.',[
      ['Export',!r.owned?'Locked':s.is_drone_angler_equipped?'Equipped':'Unequipped'],
      ['Scenario',!r.equipped?'Inactive':r.fueled?'Fueled':'Without fuel'],
      ['Suit level',r.level],['Fuel grade',r.grade],['Cooldown in game seconds',r.period],
      ['Next activation',r.equipped?eta(Math.ceil(r.next)):'Inactive'],['Activations',r.runs]]);
    add(panel,'a','Check fuel coverage').href='#refuels';add(panel,'br');
    add(panel,'a','Compare offline fishing').href='#fishaway';
    const ticks=card('Banked fishing ticks','Each activation adds two ticks. With fuel, each has a 1% chance of extra ticks. Normal fishing cycles are separate.',[
      ['Guaranteed ticks',r.base],['Extra ticks per bonus',r.bonus],['Expected ticks',r.mean],
      ['Chance of reaching '+n(values[3])+' ticks',pct(r.chance)]]);
    petLink(ticks,12);
    return;
  }
  if(id==='fishaway')return drawOfflineFishing(s,values,h,{card,n,pct});
  if(id==='docks'){
    const [power,rating,required,goal,drones,fisher]=values;
    if(![0,1].includes(fisher)||!Number.isInteger(drones)||drones>s.fishing_drone_capacity){
      add(out,'p','Choose 0 or 1 fisher and up to '+s.fishing_drone_capacity+' drones.');return;
    }
    const tier1=Models.dockPower(s,0,fisher,drones),tier2=Models.dockPower(s,6,fisher,drones);
    const assignment=card('Assigned power','The species list uses this loadout on each dock separately. The custom calculation uses the manual power above.',[['Tier 1',tier1],['Tier 2',tier2]]);
    add(assignment,'a','Compare offline fishing').href='#fishaway';add(assignment,'br');
    add(assignment,'a','Plan Angler ticks').href='#angler';add(assignment,'br');
    add(assignment,'a','Allocate across docks').href='#fleet';
    add(assignment,'span',' · ');
    add(assignment,'a','Plan fishing upgrades').href='#tackle';
    add(assignment,'span',' · ');
    add(assignment,'a','Fishing notices').href='#fishboard';
    add(assignment,'span',' · ');
    add(assignment,'a','Legendary fish tributes').href='#tributes';
    const r=Models.fish(s,h*3600,required,power,rating);
    card('Custom fish','Uses 60 frames per real second, separate tick bonuses and average cycles. Each rolled catch count is capped at 9.99. Enter total dock power including drones.',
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
          const f=Models.fish(s,h*3600,Models.dockTicks(s,d),d>=6?tier2:tier1,powerNeeded);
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
      i===index?extra:0,w4,{...progressInventory,...cardUnlockInputs()});
    const {rows,cap}=project(index);
    const missing=['','',progressInventory?.arcana?.exchange?.[32]==null?'Arcana exchange #33 (+2 per level)':'','','',progressInventory?'':'Starburst Drone Grade Cap',
      s.world_4_quest_progress==null?'World 4 quest 9 (+5)':'',[progressInventory?'':'Void Drone Grade Cap',cardUnlockInputs().generator>=0?'':'Nyx (enter generator level in Idol effects)'].filter(Boolean).join(', ')][index];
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
    const expected=result.later*(1-Models.fuelSave(s));
    const later=card('Refill when empty','Refill duration increases with the grade reached when loading. Crafting costs assume no spare fuel in inventory and constant XP gain.',[
      ['Refills to target',result.later],['Fewer refills than loading now',result.refills-result.later],
      ['Mean fuel used',expected],['Expected coal cost',expected*cost],['Expected gem cost',expected*5],
      ['Coal without savings',result.later*cost],['Gems without savings',result.later*5]]);
    add(later,'a','Check shared fuel coverage').href='#refuels';
    const timeline=add(later,'details');
    add(timeline,'summary','Grade milestones · cumulative time and refills');
    for(const row of result.milestones)metric(timeline,'Grade '+row.grade,eta(Math.ceil(row.seconds))+' · '+n(row.refills)+' refills');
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
    add(coalPanel,'span',' · ');
    add(coalPanel,'a','Check fuel coverage').href='#refuels';
    card('Drone loadout','Fuel grades from the export.',Object.keys(s).filter(k=>k.endsWith('_fuel_grade')).map(k=>{
      const name=k.slice(0,-11);return [name+' · '+s[k],s['is_drone_'+name+'_equipped_and_fueled']?'Fueled':s['is_drone_'+name+'_equipped']?'Equipped':'Idle'];
    }));
    card('Fuel per refill','Real time at selected game speed, using each exported fuel grade.',Object.keys(s).filter(k=>k.endsWith('_fuel_grade')).map(k=>{
      const name=k.slice(0,-11);
      return [name,duration(Models.suitSeconds(s,name))];
    }));
    const bonuses=card('Drone bonuses','', [['Active slots',s.drone_count],['Suit cap',s.drone_suit_cap],['Attack speed',pct(s.drone_attack_speed_percent/100)],['Damage',pct(s.drone_damage_percent/100)],['Triple damage chance',pct(s.drone_triple_damage_chance/100)],['Rapid fire chance',pct(s.drone_rapid_fire_chance/100)],['Fuel save per refill',pct(Models.fuelSave(s))]]);
    add(bonuses,'a','Compare damage against rocks').href='#rockhits';
  }
  if(id==='sky'){
    const [rate,goal,minutes,cardFactor,automatic]=values;
    if(![0,1].includes(automatic))return card('Check catch mode','Enter 0 for all catches or 1 for auto-catches only.',[]);
    const auto=Models.starRoll(s.star_auto_catch_chance,1);
    const capture=automatic?auto:1;
    const links=card('Star planning','',[]);
    add(links,'a','Constellation levels').href='#starlevels';
    add(links,'span',' · ');
    add(links,'a','Telescope and Super Star upgrades').href='#telescope';
    const p=Models.starSpawn(s);
    const events=h*rate*p,superP=Models.superSpawn(s);
    const superStars=Models.superStarCatches(s,h*rate);
    add(links,'br');petLink(links,10);
    for(const [kind,count,amount] of [['star',events,events*Models.starBatch(s,false,1).mean],['super_star',superStars.events,superStars.count]]){
      const {mean:bonus,both}=Models.starYield(s,kind);
      const yieldTotal=amount*capture*bonus*s.all_star_multi*(kind==='star'?cardFactor:1);
      card(kind==='star'?'Regular stars':'Super stars',automatic?'Only auto-catches contribute to yield.':'Assumes every star is caught on eligible floors.',
        [['Spawn events',count],['Chance before rotation',pct(chanceOf(rate*minutes/60,100*p*(kind==='star'?1:superP)))],['Stars after spawn bonuses',amount],['Expected Novagiant catches',both*amount*capture],['Expected auto-catches',amount*auto],['Yield incl. variants',yieldTotal],['Time to goal',eta(timeTo(goal,yieldTotal/(3600*h)))]]);
    }
  }
  if(id==='recharge'){
    const [skin,,cap]=values;
    const rotation=Models.rotationForecast(s,h,values);
    if(!rotation)
      return card('Check inputs','Use 0 or 1 for the skin and a whole capacity.',[]);
    const {rows,plus,refillGem}=rotation;
    const pick=Number($('bomb-pick').value),r=rows[pick];
    if(!r)return card('Check inputs','Enter whole charges and load a current export with both timers.',[]);
    const title=Models.bombNames[pick];
    const panel=card(title+' / '+n(h)+' h','Natural recharge from export, no firing or new boosts. Starts at zero partial progress. Check that the bomb is unlocked and adjust special caps.',[
      ['Initial charges',r.stock],['Capacity used for forecast',r.cap],['Seconds per charge now',1/r.initial],
      ['After both boosts',n(1/r.steady)+'s'],['Time to full',r.full?eta(Math.ceil(r.full)):'Already full'],
      ['New stored charges',r.stored-r.stock],['Ending stock',r.stored],['Blocked by capacity',r.overflow]]);
    if(r.stock>r.cap)add(panel,'p','Existing excess is retained. No natural recharge until stock falls below capacity.');
    const effects=card('Boost expiry','The current export includes active boosts. Other modifiers and game speed stay constant. Times assume uninterrupted play.',[
      ['Chaos Totem ×'+(skin?'2.3':'2'),r.item?eta(r.item):'Inactive'],['Recharge ×10',r.bug?eta(r.bug):'Inactive'],
      ['Generated before cap',r.whole],['If boosts lasted all run',r.constant],['Difference',r.constant-r.whole]]);
    add(effects,'a','Check item timers').href='#items';
    card('All bombs','Current → ending charges · time to full. Uses the same capacity setting across rows. Availability and temporary cooldown progress are not exported.',
      rows.map((row,i)=>[Models.bombNames[i],row?n(row.stock)+' → '+n(row.stored)+' · '+(row.full?eta(Math.ceil(row.full)):'Full'):'Check stock']));
    const [pool,interval,first,,,founders,skins,vip]=values.slice(-8);
    const singleGem=Models.gemBomb(s,skins,founders,vip,0);
    function singleVolley(stock,when){
      const volley=Models.salvo(s,pick,stock,pool,singleGem);
      if(!volley)return card('Fire All · '+when,'Check stock, Cherry pool and exported critical chances.',[]);
      if(!stock)return card('Fire All · '+when,'No charges available. The shared Cherry pool stays intact.',[]);
      const outcomes=rows=>rows.map(row=>n(row.count)+' ('+pct(row.p)+')').join(' · ');
      const detail=card(title+' · Fire All '+when,
        'One isolated use of this bank. Counts are exclusive by highest critical tier. Each row gives the possible range and mean. No target damage or other rotation actions included.',[
        ['Stock',stock],['Shared Cherry used',volley.bonus],['Effective uses',outcomes(volley.uses)],
        ...volley.tiers.map((row,i)=>[['Normal','Critical','Super','Ultra','Omega'][i],
          (row.low===row.high?n(row.low):n(row.low)+'–'+n(row.high))+' · '+n(row.mean)+' mean']),
        ['At least one Omega',pct(volley.tiers[4].any)]]);
      if(volley.rewards.length)metric(detail,volley.label,outcomes(volley.rewards));
      else if(volley.label)add(detail,'p','Check the unlock and bonus inputs for the payout estimate.');
    }
    singleVolley(r.stock,'now');
    singleVolley(r.stored,'after '+n(h)+'h');
    const plan=Models.rotation(s,rows,h,interval,first,pool);
    if(!plan)return card('Fire All forecast','Enter whole bank and Cherry pool counts, an interval of at least 10 seconds and valid export chances.',[]);
    const order=card('Natural recharge / '+n(plan.runs)+' runs','Gem → Cherry → Battery → D20. Each successful action empties its bank. The next non-Cherry action with stock takes the shared Cherry charges. Skips empty banks.',[
      ['First run after',eta(first)],['Interval',eta(interval)],['Free bomb chance',pct(s.bomb_free_chance/100)],
      ['Cherry 3× chance',pct(s.bomb_cherry3x_chance/100)],['Expected Cherry gain',plan.produced],['Cherry pool at end',plan.cherry]]);
    add(order,'p','Baseline assumes instant successful Fire All runs. See the Battery and D20 comparison below for extra charges. A capacity override keeps capacity fixed.');
    card('Rotation / expected uses','Charges spent · mean uses including free and Cherry bonuses · Cherry contribution. These are uses, not rewards.',
      plan.rows.map(row=>[Models.bombNames[row.id],n(row.spent)+' · '+n(row.hits)+' · '+n(row.bonus)]));
    card('Rotation / remaining charges','Ending bank · blocked by cap · empty runs. Full banks stop accumulating partial progress.',
      plan.rows.map(row=>[Models.bombNames[row.id],n(row.stock)+' · '+n(row.blocked)+' · '+n(row.empty)]));
    if(!plus)return card('Refill scenario','Set each bomb unlock to 0 or 1. Requires D20 workshop data.',[]);
    const naturalGem=Models.gemBomb(s,skins,founders,vip,plan.rows[0].hits);
    if(!refillGem){
      card('Gem Bomb','Enter whole skin and VIP counts and load current quest, tribute, skill and statue levels.',[]);
    }else if(!refillGem.unlocked){
      const lock=card('Gem Bomb locked','The rotation assumes all four bombs are unlocked. The export lacks the Gem Bomb skill.',[]);
      add(lock,'a','Check skill tree').href='#skills';
    }else{
      const g=refillGem;
      const gemPanel=card('Gem Bomb / expected gems','Fire All rounds each batch randomly. Fixed bonuses throughout the run. Enter skin count and VIP tier if missing from the export.',[
        ['Chance per effective use',n(g.chance)+'%'],['Natural recharge only',naturalGem.gems],
        ['With Battery and D20',g.gems],['Extra from refills',g.gems-naturalGem.gems],
        ['Mean per real hour',g.gems/h],['Whale XP with refills',g.whale?g.whaleXP:'Requires skin B']]);
      petLink(gemPanel,6);
      const factors=card('Gem chance breakdown','Add the percentage points, then apply the Glimmering Geoduck tribute multiplier. VIP requires Founder status.',[
        ['Base','3%'],['Whale skin B','+'+n(g.whale)+'%'],['19 miner skins','+'+n(g.skinBonus)+'%'],
        ['Founder VIP','+'+n(g.vipBonus)+'%'],['Nature statue','+'+n(g.nature)+'%'],
        ['Tribute level 3','×'+n(g.multiplier)]]);
      add(factors,'a','Plan fish tributes').href='#tributes';
    }
    const growth=Models.batteryCapacity(s,1);
    const battery=card('Battery / refill forecast','One expected increase per 1,000 effective uses. Capacity follows rounded expected increases. Actual awards vary by run.',[
      ['Effective uses',plus.rows[2].hits],['Expected cap increases',plus.increases],
      ['Current Battery increases',s.bomb_battery_cap_increases],['Charges distributed',plus.batteryPool],
      ['Next cap increase',growth===null||cap?'Fixed capacity':'+'+n(growth-s.bomb_capacity)],
      ['Projected bank capacity',r.cap+plus.capGain],
      ['Crab XP with skin B',s.pet_skin_set_b_array?.[0]?plus.increases:'Requires skin B']]);
    petLink(battery,0);
    card('D20 / refill forecast','Fire All rounds fractional groups randomly. Values are averages before recipient limits.',[
      ['Effective uses',plus.rows[3].hits],['Mean groups of 20',plus.rows[3].hits/20],
      ['Charges per group',20+s.workshop_array[11]],['Charges distributed',plus.d20Pool]]);
    card('With refills / expected uses','Natural only → with refills · ending stock. This approximation feeds average shares into later actions. Small or nearly full banks may differ substantially.',
      plus.rows.map((row,i)=>[Models.bombNames[row.id],n(plan.rows[i].hits)+' → '+n(row.hits)+' · '+n(row.stock)]));
    card('Refill shares','Gross charges from both sources before capacity limits. Each source excludes itself. Assumes the four rotation bombs and all early bombs are unlocked. Veinmorpher follows skill 34.',
      plus.allocated.map((amount,i)=>[Models.bombNames[i],amount]));
    return;
  }
  if(id==='items'){
    const [override,...stocks]=values;
    const tick=override||s.game_speed_multi;
    const rows=Models.timedItems.map((id,i)=>Models.itemCoverage(s,id,h,stocks[i],tick));
    const pick=Number($('item-pick').value);
    const current=rows[pick];
    if(!current)return card('Check inputs','Use whole stock values and an export with item timers and duration.',[]);
    const details=card(consumables[current.id]+' / '+n(h)+' h','From export time, assuming continuous play and one use at a time. Blue Cow drains on even seconds only. No items are used.',[
      ['Timer speed',n(tick)+'×'],['Time left',eta(current.left)],['Time per unit',eta(current.perUse)],
      ['Uses needed',current.needed],['Stock entered',current.stock],['Missing units',current.short],
      ['Coverage with stock',pct(current.coverage)],['Uncovered time',eta(current.gap)]]);
    if(Rolls.chestPool.some(row=>row.id===current.id)&&current.short>0&&current.short<=10000){
      const plan=add(details,'button','Plan chests for '+n(current.short)+' missing');
      plan.onclick=()=>{
        $('chest-item').value=current.id;
        progressFields('chests')[1].value=current.short;
        location.hash='chests';
      };
    }
    const available=rows.filter(Boolean);
    const active=available.filter(r=>r.left>0).sort((a,b)=>a.left-b.left);
    card('Active timers','Remaining real time at export, earliest first. Excludes stock.',
      active.length?active.map(r=>[consumables[r.id],eta(r.left)+(r.left<h*3600?' · runs out':' · covered')]):[['Active items','None recorded']]);
    for(const [label,group] of [['Tier 1',rows.slice(0,12)],['Other timed items',rows.slice(12)]]){
      card(label+' / supply','Uses needed · stock · missing. Each item is an independent scenario.',group.map(r=>r?
        [consumables[r.id],n(r.needed)+' · '+n(r.stock)+' · '+n(r.short)]:['Missing data','Check export or stock']));
    }
    return;
  }
  if(id==='report')return drawReport(Models.progressReport(readReference(),measuredExport),values[0],{card,n,pct});
  if(id==='frogs'){
    const [count,rate,confidence]=values;
    if(!Number.isSafeInteger(count)||confidence<=0||confidence>=100)
      return card('Check inputs','Use whole catches and confidence strictly between 0 and 100%.',[]);
    if(![s.lootfrog_big_chance,s.lootfrog_massive_chance,s.lootfrog_golden_chance].every(Number.isFinite))
      return card('Incomplete export','Refresh Lootfrog chances in the Stats viewer.',[]);
    const rows=Models.frogDrops(s,count,confidence/100);
    const target=rows[Number($('frog-pick').value)];
    const catches=x=>Number.isFinite(x)?n(x):'Unavailable';
    const when=x=>!Number.isFinite(x)?'Unavailable':rate?eta(Math.round(x*3600/rate)):'Enter catches / h';
    card(target.name+' / '+n(count)+' catches','Assumes independent catches at your measured rate. A hit counts one drop, regardless of stack size.',[
      ['Per catch',pct(target.p)],['Expected hits',target.hits],['At least one hit',pct(target.atLeastOne)],
      ['Mean catches to first hit',catches(target.mean)],['Mean time to first hit',when(target.mean)],
      [n(confidence)+'% chance by catch',catches(target.threshold)],['Time for that chance',when(target.threshold)]]);
    if(target.variants)card('Base amounts','Before gem, size and loot multipliers, rounding and inventory caps. Each chance is per catch.',target.variants.map(v=>[
      n(v.low)+(v.high===v.low?'':'–'+n(v.high))+' × '+target.name,pct(v.p)]));
    const sizes=card('Special frogs','Chance of at least one in this run. Golden catches give Butterfly quest XP with skin B.',[
      ...rows.filter(r=>!r.variants).map(r=>[r.name,pct(r.atLeastOne)]),
      ['Lifetime catches',s.lootfrogs_caught],['Lifetime Golden',s.golden_lootfrogs_caught],['Capacity',s.lootfrog_capacity]]);
    petLink(sizes,14);
    card('Drop chances','Per catch / at least once in this run. All stack sizes of the same reward are combined.',
      rows.filter(r=>r.variants).map(r=>[r.name,pct(r.p)+' / '+pct(r.atLeastOne)]));
    return;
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
    add(contracts,'br');petLink(contracts,3);
    const rolls=Models.chestRolls(s);
    const itemPanel=card('Item chests','Stored chests already include acquisition bonuses. Each opening uses the base roll plus the chest upgrade.',[['Rolls per chest',rolls],['Total rolls',rolls*chests],['Double chance when acquired',pct(s.chest_double_chance/100)]]);
    const preview=add(itemPanel,'button','Preview chest contents');
    preview.onclick=()=>{progressFields('chests')[0].value=chests;location.hash='chests';};
    const f=Models.lootfrogs(s,frogs);
    const frogPanel=card('Lootfrogs','Assumes immediate collection. Big frogs can become Massive. Golden is a separate roll.',
      [['Capacity',s.lootfrog_capacity],['Expected frogs',f.total],['Golden frogs',f.golden],
       ['Big including Massive',f.big],['Massive frogs',f.massive],['Base loot units',f.loot],['Caught so far',s.lootfrogs_caught]]);
    add(frogPanel,'a','Explore Lootfrog drops').href='#frogs';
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
  if(id==='lootall'){
    const plan=Models.lootSchedule(s,h,...values.slice(0,5));
    if(!plan){
      card('Check your inputs','Use whole counts, at most one golden count per visible bug and a target above 0% up to 100%. The export must include Lootbug rates.',[
        ['Bank capacity',s.lootbug_bank_cap],['Elapsed must be below (game s)',1200/s.lootbug_spawn_rate]]);
      return;
    }
    const clock=x=>eta(Math.ceil(x));
    const odds=x=>x>0&&x<.0001?'<0.01%':x<1&&x>.9999?'>99.99%':pct(x);
    const goldOdds=x=>x===1&&!values[2]&&s.lootbug_golden_chance<100?'>99.99%':odds(x);
    function batch(title,b){
      card(title,'Golden Lootbugs grant a premium roll for free. Offer counts precede grouping by reward type.',[
        ...b.outcomes.map(row=>[row.total+' Lootbugs in total',row.weight===1?'100%':odds(row.weight)]),
        ['Mean free rolls',b.mean],['Mean golden bonuses',b.gold],
        ['Mean paid offers',b.offers],['At least one golden',goldOdds(b.any)]]);
    }
    batch('Open now · '+values[0]+' banked',plan.now);
    batch('After '+n(h)+'h · '+plan.bank+' banked',plan.later);
    const timer=card('Online bank','One spawn event takes one slot. Loot-All rounds the pooled triple bonus once. The game controls when the button appears.',[
      ['Next event',clock(plan.next)],['Bank full',clock(plan.fill)],
      ['First event lost',clock(plan.overflow)],['Events lost in '+n(h)+'h',plan.lost]]);
    add(timer,'a','Check offline banking').href='#away';
    card('Golden target','Visible golden Lootbugs are already known. Only the bank rolls for additional gold. This forecast never sends input or spends gems.',[
      ['Chance at capacity',goldOdds(plan.full.any)],['Target',n(values[4])+'%'],
      ['Minimum bank from here',plan.goal?plan.goal.bank:'Unreachable in one bank'],
      ['Wait',plan.goal?(plan.goal.seconds?clock(plan.goal.seconds):'Already reached'):'—']]);
    const [,,golden,,,arch,fish,manual]=values,visible=values[1];
    const auto=manual===-1?s.star_auto_catch_chance:manual;
    const pools=Models.lootPools(s,arch,fish,auto);
    if(!pools){
      add(out,'p','Check the export and reward assumptions. Use 0 or 1 for each activity and a nonnegative auto-catch rate.');return;
    }
    const target=$('loot-target'),count=val('loot-count');
    const groups={free:'Free',bonus:'Golden bonus',paid:'Gem offer'};
    let optionIndex=0;
    for(const [source,label] of Object.entries(groups)){
      const rows=source==='free'?pools.free:pools.premium;
      rows.forEach((row,i)=>{
        const key=source+'-'+i;
        if(!target.options[optionIndex])target.add(new Option('',key));
        const option=target.options[optionIndex++];
        const text=label+' · '+row.name+(row.weight?'':' (unavailable)');
        if(option.text!==text)option.text=text;
      });
    }
    const [source,index]=target.value.split('-');
    const row=(source==='free'?pools.free:pools.premium)[index];
    const goal=count>=1?Models.lootTarget(s,h,values,count,source,row.p,Rolls.atLeast):null;
    const goalPanel=add($('loot-goal-results'),'article','','panel');
    add(goalPanel,'h2',target.selectedOptions[0].text);
    if(goal){
      add(goalPanel,'p','Possible matching rolls and chance to reach the target in one opening. Gem offers count before purchase. Assumes occupied screen slots and no collection while waiting.');
      for(const [label,value] of lootTargetRows(goal,n,h,count))metric(goalPanel,label,value);
      if(source==='paid'&&row.weight)metric(goalPanel,'Price for target quantity',n(count*row.price)+' gems');
    }else add(goalPanel,'p','Use 1 to 1,000 whole rolls and up to 1,000 Lootbugs at full bank.');
    const selection=$('loot-selection'),results=$('loot-budget-results');
    if(!selection.querySelector('input')){
      for(const row of pools.premium){
        const box=add(add(selection,'label',row.name),'input');
        Object.assign(box,{type:'checkbox',checked:true,value:row.name});
      }
    }
    const selected=new Set();
    selection.querySelectorAll('input').forEach((box,i)=>{
      box.disabled=!pools.premium[i].weight;
      box.parentElement.hidden=box.disabled;
      if(!box.disabled&&box.checked)selected.add(box.value);
    });
    const budget=val('loot-budget');
    function costPanel(label,batch){
      const price=Models.lootBudget(s,batch,visible,golden,pools,budget,selected);
      if(!price)return add(results,'p','Use a whole gem budget and a batch of up to 1,000 bugs.');
      const item=add(results,'article','','panel');
      add(item,'h2',label);
      metric(item,'Mean cost',n(price.mean)+' gems');
      metric(item,'No gems needed',odds(price.zero));
      metric(item,'Over budget',odds(price.over));
      if(price.over)metric(item,'Mean gap when short',n(price.shortfall)+' gems');
      metric(item,'Median cost',n(price.median));
      metric(item,'90% / 95% reserve',n(price.p90)+' / '+n(price.p95));
      metric(item,'Maximum cost',n(price.max)+' gems');
    }
    if(!selected.size)add(results,'p','Select at least one available offer.');
    else if(!Number.isSafeInteger(budget)||budget<0)add(results,'p','Enter a nonnegative whole gem budget.');
    else{
      costPanel('Open now',plan.now);
      costPanel('After '+n(h)+'h',plan.later);
    }
    const kind=$('loot-pool').value,paid=kind==='paid';
    const title={paid:'Gem offers',bonus:'Free golden bonuses',free:'Free rewards'}[kind];
    const choices=b=>Models.lootChoices(s,b,visible,golden,pools);
    const now=choices(plan.now),later=choices(plan.later);
    const summary='Archaeology '+(arch?'on':'off')+' · Fishing '+(fish?'on':'off')+' · Auto-catch '+n(auto)+'%. Check reward assumptions above.';
    const pool=card(title+' · chance of at least one','Estimated chance now → after '+n(h)+'h. '+summary,
      now[kind].map((row,i)=>[row.name,row.weight?odds(row.any)+' → '+odds(later[kind][i].any):'Outside pool']));
    const costs=card(paid?'Mean gem cost by offer':'Mean reward rolls',paid?
      'Each row assumes buying every copy of that offer. Includes the exported discount of '+n(s.lootbug_gem_cost_reduction)+' gems per unit. No spending limits applied.':
      'Mean number of rolls now → after the wait, before reward quantities and multipliers.',
      now[kind].flatMap((row,i)=>row.weight?[[row.name+(paid?' · '+row.price+' each':''),
        n(paid?row.cost:row.units)+' → '+n(paid?later[kind][i].cost:later[kind][i].units)]]:[]));
    if(paid)metric(costs,'Buy All · mean gems',n(now.buyAll)+' → '+n(later.buyAll));
    add(pool,'p','Estimates use normalized game weights and independent rolls.');
    return;
  }
  if(id==='supplies'){
    const [rolls,packs,bugs,relic,bits]=values;
    if(packs>s.freebie_bank_cap||bugs>s.lootbug_bank_cap){
      add(out,'p','Banked values exceed the exported caps.');return;
    }
    const r=Farm.reward(s,h,packs);
    const perHour=Farm.reward(s,1).lootSpawns;
    const schedule=card('Collection schedule','Assumes all on-screen slots are occupied. Bank slots count spawn events. Triples roll when a spawn is released. Collect earlier to avoid overflow.',[
      ['Freebie bank full in',eta(r.fill)],['Lootbug bank full in',eta(timeTo(s.lootbug_bank_cap-bugs,perHour)*3600)],
      ['Packs lost if idle',Math.max(0,packs+r.incoming-s.freebie_bank_cap)],
      ['Spawn events above capacity',Math.max(0,bugs+r.lootSpawns-s.lootbug_bank_cap)],
      ['Expected relic chests',r.rolls*prob(relic)+r.extraRelics],['Expected Skill Bits',r.rolls*prob(bits)],['Skill point equivalents',r.rolls*prob(bits)/10]]);
    add(schedule,'a','Check offline timers and overflow').href='#away';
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
    const timers=card('Item supply','Open Item timers to compare active time and stock. Uses game speed and one item at a time.',Models.timedItems.map(i=>{
      const r=Models.itemCoverage(s,i,h);
      return [consumables[i],r?n(r.needed)+' needed · '+eta(r.left)+' left':'Timer unavailable'];
    }));
    add(timers,'a','Plan item supply').href='#items';
    const buffs=Rolls.chestPool.map(({id,p})=>[consumables[id],p*100]);
    card('Tier 1 · expected stock','All eligible candidates, 501 total weight. Each row gives the expected count and chance of at least one.',buffs.map(([name,p])=>[name,n(rolls*p/100)+' · '+pct(chanceOf(rolls,p))+' ≥ 1']));
  }
  if(id==='impact'){
    const increase=1+values[0]/100;
    const report=x=>{
      const r=Farm.reward(x,1);
      return {'Freebie gems / h':r.gems,'Lootbugs / h':r.looted,
        'Pickaxe DPS':Models.attack(x,'pickaxe').hit*x.pickaxe_attack_speed_per_second*x.game_speed_multi,
        'Damage / paid bomb':attempts(Models.attack(x,'bomb').hit,x.bomb_free_chance),
        'Gem bomb charges / h':3600*x.game_speed_multi*x.bomb_recharge_speed/315,
        'Fish ticks / h':Models.fishingTicks(x,3600).ticks,
        'Bars / paid craft':attempts(Farm.craft(x),x.free_craft_chance),
        'Coal cycles / h':3600*x.game_speed_multi/x.coal_generation_seconds,
        'Ore sale factor before portals':x.ore_income_multi*x.ore_sell_price_multi,
        'Void factor across rocks':Resources.portals(x)?.mean??NaN,
        'XP multiplier':x.experience_multi,'Prestige multiplier':x.prestige_point_multi};
    };
    const now=report(stats);
    card('Output at exported rates','Uses the original export with no scenario overrides.',Object.entries(now));
    const ref=readReference();
    if(ref?.stats&&Number.isFinite(ref.exported)){
      const old=report(ref.stats);
      card('Since reference · '+new Date(ref.exported*1000).toLocaleDateString(),'Relative output change at the two exported rates, including active buffs.',
        Object.entries(now).map(([k,v])=>[k,old[k]>0?pct(v/old[k]-1):'—']));
    }else card('Compare progress','Save a reference in the Stats viewer, then open this tab again.',[]);
    for(const [title,keys] of Object.entries({
      'Freebie gems / h':['game_speed_multi','freebie_gems_bonus','freebie_5x_chance','stonks_chance','stonks_multi','freebie_refresh_chance'],
      'Pickaxe DPS':['game_speed_multi','pickaxe_damage','pickaxe_attack_speed_per_second','pickaxe_crit_chance','pickaxe_super_crit_chance','pickaxe_ultra_crit_chance','pickaxe_omega_crit_chance'],
      'Damage / paid bomb':['bomb_damage','bomb_free_chance','bomb_crit_chance','bomb_super_crit_chance','bomb_ultra_crit_chance'],
      'Bars / paid craft':['bar_output_multi','free_craft_chance','double_craft_chance','triple_craft_chance','craft_5x_chance','craft_10x_chance','craft_20x_chance','craft_100x_chance'],
      'Fish ticks / h':['fishing_double_tick_chance','fishing_triple_tick_chance','fishing_5x_tick_chance'],
      'Void factor across rocks':['void_portal_chance','void_portal_base_multi','void_portal_multi',
        ...['golden','rainbow','galactic'].flatMap(t=>[t+'_void_portal_chance',t+'_void_portal_multi'])],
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
