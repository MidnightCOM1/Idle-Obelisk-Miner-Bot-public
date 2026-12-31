'use strict';
const obeliskPages={obelisk:'Obelisk roadmap',blackhole:'Black Hole'};
const obeliskInputs={
  obelisk:[['Target victory',75,1],['Rewards claimed through (-1 if unknown)',-1,-1],['Pickaxe boost %',0]],
  blackhole:[['Vein stock',0],['First star stock',0],['Second star stock',0]]
};
function bhNames(slot){
  return slot===0?Telescope.veins:Milestones.stars.map(r=>r.name);
}
function initObelisk(id,controls){
  if(id!=='blackhole')return;
  Obelisks.slots.forEach(({first,last},i)=>{
    const label=add(controls,'label',['Vein','First star','Second star'][i]);
    const pick=add(label,'select');pick.id='bh-slot-'+i;
    pick.add(new Option('Unknown',''));
    for(let j=first;j<=last;j++)pick.add(new Option(bhNames(i)[j],j));
    pick.oninput=()=>{
      const inventory=progressInventory?.[Obelisks.slots[i].kind];
      progressFields(id)[i].value=inventory?.[pick.value]??0;
    };
    controls.insertBefore(label,controls.querySelectorAll('input')[i].parentElement);
  });
}
function importObelisk(inventory){
  progressFields('obelisk')[1].value=inventory.arcana.claimed??-1;
  Obelisks.slots.forEach(({kind},i)=>{
    const pick=$('bh-slot-'+i);
    pick.value=inventory.blackHole.indices[i]??'';
    progressFields('blackhole')[i].value=inventory[kind][pick.value]??0;
  });
}
function drawFight(s,boss,card,n){
  const r=Obelisks.fight(Models,s,boss,Rolls.atLeast);
  if(!r)return;
  const percent=p=>p>0&&p<.0001?'<0.01%':p<1&&p>.9999?'>99.99%':n(100*p)+'%';
  const lines=[['Whole pickaxe attacks',r.hits]];
  let note='Uses the full timer, constant stats and uninterrupted independent pickaxe attacks.';
  if(r.trials){
    const z=1.96,t=r.trials,scale=1+z*z/t;
    const center=(r.win+z*z/(2*t))/scale;
    const radius=z*Math.sqrt((r.win*(1-r.win)+z*z/(4*t))/t)/scale;
    lines.push(['Simulated wins',n(r.wins)+' / '+n(t)],
      ['Estimated win chance',r.wins===0?'No wins sampled':r.wins===t?'All samples won':percent(r.win)],
      ['95% sampling interval',percent(Math.max(0,center-radius))+' – '+percent(Math.min(1,center+radius))]);
    note+=' The interval reflects simulation noise only. Rare outcomes may be absent from the sample.';
  }else if(r.needed){
    lines.push(['Stronger hits needed',r.needed],['Win chance',r.win===1?'>99.99%':r.win===0?'<0.01%':percent(r.win)]);
    note+=' Two possible damage values. The chance uses a binomial calculation.';
  }else{
    lines.push(['Win chance',r.win===null?'Over 100,000 attacks':r.win?'100% at minimum rolls':'0% at maximum rolls']);
  }
  lines.push(['Base damage · best rolls',r.possible],
    ['Gap to possible win',Math.max(0,r.possible-s.pickaxe_damage)],
    ['Base damage · weakest rolls',r.safe],
    ['Gap to minimum-roll win',Math.max(0,r.safe-s.pickaxe_damage)]);
  card('Victory odds · '+(s.obelisk_level+1),note,lines);
}
function drawObelisk(id,values,s,{card,n,eta}){
  if(id==='blackhole')return drawBlackHole(s.black_hole_level,values,card,n);
  const [target,claimed,boost]=values,level=s.obelisk_level;
  if(![level,target,claimed].every(Number.isInteger)||level<0||level>75||target>75)
    return card('Obelisk','Use whole victory numbers through 75 and a valid stats export.',[]);
  const gates=Obelisks.menus(level,progressInventory?.legacy===1);
  const next=gates.find(g=>!g.open);
  const scenario={...s,pickaxe_damage:s.pickaxe_damage*(1+boost/100)};
  const plan=Obelisks.roadmap(Models,scenario,target);
  const stop=plan.find(row=>!row.covered);
  card('Victory plan','Mean pickaxe hits with unchanged boosts and attack speed. The cooldown is shown at exported game speed.',[
    ['Defeated',level+' / 75'],['Next menu',next?next.name+' at '+next.required:'All unlocked'],
    ['First damage gap',stop?'Victory '+stop.level:plan.length?'None through '+target:'Target reached'],
    ['Boosted damage',scenario.pickaxe_damage],
    ['Cooldown duration',eta(1200*s.obelisk_cooldown_multi/s.game_speed_multi)]]);
  if(plan.length){
    const boss=Models.obelisk(scenario,level);
    const {hits,min,max,mean}=Obelisks.bounds(Models,scenario,boss);
    drawFight(scenario,boss,card,n);
    const verdict=max<1?'Below target even at best rolls':min>=1?'Enough at minimum rolls':'Depends on critical hits';
    card('Next fight / '+(level+1),'Coverage is damage as a share of HP, not a win probability. Assumes uninterrupted pickaxe attacks.',[
      ['Unlock',Obelisks.unlocks[level+1]??'No separate unlock'],['Claimable gems',Obelisks.rewards[level][2]],
      ['Armor',boss.armor],['Whole attacks',hits],['Minimum coverage',n(100*min)+'%'],['Mean coverage',n(100*mean)+'%'],
      ['Maximum coverage',n(100*max)+'%'],['Outcome',scenario.pickaxe_damage<=boss.armor?'Blocked by armor':verdict],
      ['Damage for mean clear',plan[0].needed],
      ['Additional damage needed',Math.max(0,plan[0].needed-scenario.pickaxe_damage)],
      ...(scenario.pickaxe_damage>0?[['Additional boost needed',n(Math.ceil(10000*Math.max(0,plan[0].needed/scenario.pickaxe_damage-1))/100)+'%']]:[])]);
  }
  card('Menu access','Access depends on victories. A legacy unlock can open the construction menu early.',
    gates.map(g=>[g.name,g.open?'Open':'Win '+g.required]));
  if(claimed>level)card('Check progress','Claimed level exceeds the export. Refresh the export or correct the claimed level.',[]);
  else if(claimed>=0)card('Ready to claim',claimed===level?'All caught up.':'Based on the last claimed victory.',Obelisks.claims(claimed,level));
  if(target>level)card('Rewards through '+target,'New victories only. Collect these in the Obelisk menu.',Obelisks.claims(level,target));
  card('Victory '+target,Obelisks.unlocks[target]??'No separate unlock listed.',Obelisks.claims(target-1,target));
  if(plan.length){
    card('Upcoming unlocks','Only victories with an unlock label are listed.',plan.filter(r=>Obelisks.unlocks[r.level]).map(r=>['Win '+r.level,Obelisks.unlocks[r.level]]));
    card('Required pickaxe damage','Base damage before armor. Critical hits can change the outcome.',
      plan.map(r=>['Win '+r.level,n(r.needed)+(r.covered?' (covered)':'')]));
  }
}
function drawBlackHole(level,stocks,card,n){
  const {effects,slots,cost}=Obelisks;
  if(!Number.isInteger(level)||level<0||level>effects.length)
    return card('Black Hole','Load a stats export containing the Black Hole level.',[]);
  const saved=progressInventory?.blackHole;
  const complete=level===effects.length;
  card('Black Hole '+level+' / '+effects.length,
    complete?'All upgrades acquired.':'Resource types and prices are rolled in game. Select the resources shown in your game and enter available stock.',
    complete?[]:[['Next effect',effects[level]],['Cost growth per level','1.9x'],['Price range','85% to 115%']]);
  if(!complete)slots.forEach(({kind},i)=>{
    const index=$('bh-slot-'+i).value;
    const matched=saved?.level===level&&index!==''&&saved.indices[i]===Number(index);
    const {low,high,rolled}=cost(level,i,matched?saved.variance[i]:null);
    const rows=[['Lowest price',low],['Highest price',high]];
    if(rolled!=null)rows.push(['Estimated rolled price',rolled]);
    if(index!==''){
      rows.push(['Stock',stocks[i]],['Short at lowest price',Math.max(0,low-stocks[i])],
        ['Short at highest price',Math.max(0,high-stocks[i])]);
      if(rolled!=null)rows.push(['Estimated shortage',n(Math.max(0,rolled-stocks[i]))]);
    }
    card(['Vein','First star','Second star'][i]+(index===''?'':' / '+bhNames(i)[index]),
      rolled!=null?'Saved values have limited precision. Check the in-game price.':
      saved&&saved.level!==level?'The imported level differs from the export. Using the full price range.':'',rows);
  });
  card('Upgrade effects','Effects are listed in purchase order.',effects.map((name,i)=>[(i<level?'Owned ':'Level ')+(i+1),name]));
}
