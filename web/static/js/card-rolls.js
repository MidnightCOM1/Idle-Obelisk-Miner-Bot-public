'use strict';
// v2.2.66 card_get_roll_chance. Stages are current levels 0, 2 and 3.
const Rolls=(()=>{
  const sizes={Ore:86,Bar:86,Bomb:13,Drone:11,Fish:44};
  const materials={
    Ore:[[5e6,5e9,2e25],[2e7,2e10,6e25],[5e11,5e12,1e26],[2e26,5e27,5e32],[2e34,2.5e34,2.5e40]],
    Bar:[[2.5e6,5e10,2e31],[1e7,2e11,6e31],[5e13,1.5e14,1e32],[1e30,2.5e31,5e35],[5e38,2.5e39,5e43]]
  };
  function denominator(key,i,level){
    const stage=[0,2,3].indexOf(level);
    if(stage<0||!Object.hasOwn(sizes,key)||!Number.isInteger(i)||i<0||i>=sizes[key])return null;
    if(key==='Ore'||key==='Bar')return materials[key][[26,46,66,78,86].findIndex(limit=>i<limit)][stage];
    if(key==='Bomb')return [5000,100000,null][stage];
    if(key==='Drone')return [86400*(i<9?1:i===9?5:10),65535*(i<9?1:i===9?3:6),Math.round(493825*(1+i/10))][stage];
    if(key==='Fish')return stage===2?(i<24?1e11:2e11):1500*(i<24?1:100)*(stage?10:1)*1.1**i;
    return null;
  }
  function estimate(d,weight,rolls){
    const p=Math.min(1,weight/d);
    const target=f=>p===1?1:Math.ceil(Math.log1p(-f)/Math.log1p(-p));
    return {p,hit:rolls===0?0:-Math.expm1(rolls*Math.log1p(-p)),mean:1/p,median:target(.5),high:target(.95)};
  }
  return {sizes,denominator,estimate};
})();
if(typeof module!=='undefined')module.exports=Rolls;

function initRolls(controls){
  const pick=add(add(controls,'label','Card '),'select');pick.id='roll-card';
  const names={Ore:Progression.materials,Bar:Progression.materials,Fish:Tackle.species,
    Drone:Models.suits,Star:Milestones.stars.map(r=>r.name),'Legendary fish':Cards.legendary.map(r=>r[0])};
  for(const [key,count] of Object.entries(Rolls.sizes)){
    const group=add(pick,'optgroup');group.label=key;
    for(let i=0;i<count;i++)group.append(new Option(key+' · '+(names[key]?.[i]??'#'+(i+1)),key+'_'+i));
  }
  const stage=add(add(controls,'label','Current tier '),'select');stage.id='roll-stage';
  stage.add(new Option('Use available data','auto'));
  Cards.tiers.forEach((name,i)=>stage.add(new Option(name,i)));
  controls.prepend(pick.parentElement,stage.parentElement);
}
function drawRolls(values,s,{card,n,pct}){
  const [rolls,weight]=values;
  if(!Number.isSafeInteger(rolls)||weight<=0){card('Check inputs','Use whole rolls and a positive weight.',[]);return;}
  const [key,id]=$('roll-card').value.split('_'),i=Number(id);
  const levels=key==='Fish'?s.fishing_regular_card_array:key==='Legendary fish'?s.fishing_legendary_card_levels_array:
    progressInventory?.cardLevels[key];
  const choice=$('roll-stage').value,level=choice==='auto'?levels?.[i]:Number(choice);
  const title=$('roll-card').selectedOptions[0].text;
  const d=Rolls.denominator(key,i,level);
  const locked=s.obelisk_level<15?'Reach Obelisk 15 first.':level===2&&!s.skill_tree_nodes_array?.[39]?'Unlock Polychrome in the skill tree first.':'';
  const notice=level==null?'Choose a current tier. This card is missing from the stats export.':
    level===1?'Gild this card before rolling again.':!d?'No further roll at this tier.':locked;
  if(notice)card(title,notice,[]);
  else{
    const r=Rolls.estimate(d,weight,rolls);
    card(title+' · '+Cards.tiers[level],(level===3?'Requires Infernal eligibility. ':'')+
      'One hit may only award a shard. These projections assume independent eligible rolls with constant weight, not a guaranteed upgrade.',
      [['Base denominator',d],['Per roll',pct(r.p)],['At least one hit',pct(r.hit)],['Average rolls to first hit',r.mean],
       ['Rolls for 50%',r.median],['Rolls for 95%',r.high]]);
  }
  const table=card('Base denominators','Before unlocks and roll weight. Weight 1 represents one base opportunity.',
    [0,2,3].map(l=>[Cards.tiers[l],Rolls.denominator(key,i,l)??'No roll']));
  add(table,'a','Compare card effects').href='#cardbook';
}
