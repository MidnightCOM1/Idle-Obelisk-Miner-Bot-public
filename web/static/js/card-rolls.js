'use strict';
// v2.2.66 card_get_roll_chance. Stages are current levels 0, 2 and 3.
const Rolls=(()=>{
  const pets=['Crab','Dwarf','Duck','Rabbit','Penguin','Axolotl','Whale','Totem','Happy-Bot','Leprechaun','Starfish','Dino','Mr Nibbles','Nagini','Butterfly','Rhino'];
  const sizes={Ore:86,Pet:16,Bar:86,Bomb:13,Drone:11,Fish:44,Vein:21,Star:23,Arch:28,Misc:51,'Legendary fish':11,Essence:5,Orb:6,Rune:7,Spell:13};
  const misc=[
    [37373,73737,1000000000],
    [300,100,1],
    [2500,2500,10000],
    [175,150,1],
    [1750,4000,10000],
    [5000,15000,15000],
    [500000,1000000,5000000],
    [125,250,250],
    [100000,200000,200000],
    [200000,200000,200000],
    [250000,250000,250000],
    [169,69,50],
    [100,250,1000],
    [500000,1500000,15000000],
    [150,300,300],
    [25000,20000,50000],
    [250000,500000,5000000],
    [250000,500000,4000000],
    [2000,3000,25000],
    [150,35,30],
    [1,1,1],
    [100,35,50],
    [100,50,50],
    [500000,500000,1500000],
    [350000,350000,500000],
    [250,100,50],
    [500000,100000,1500000],
    [200,200,1],
    [50,50,1],
    [50,20,30],
    [200000,200000,500000],
    [250000,250000,250000],
    [200,200,50],
    [250,100,5],
    [250,100,50],
    [3,1,3],
    [10,10,1],
    [73,7,3],
    [1,1,3],
    [100,50,50],
    [125,10,25],
    [10000,10000,10000],
    [100000,100000,200000],
    [1,1,2],
    [50,50,50],
    [150,30,50],
    [50,50,50],
    [2500,2500,2500],
    [350000,1000000,5000000],
    [100,30,1],
    [200,75,1]
  ];
  const materials={
    Vein:[[5000,5e5,1.5e13],[2e4,2e6,1.5e13],[25e6,50e6,1.5e13],[3.5e14,2.5e15,2.5e16],[3.5e15,2.5e17,5e18]],
    Star:[[12345,34567,1e9],[5e5,1e6,3e9],[2.5e11,5e11,5e12],[2e12,4e12,25e12],
      [4e12,6e12,35e12],[8e12,16e12,1e14],[16e12,32e12,2e14]],
    Ore:[[5e6,5e9,2e25],[2e7,2e10,6e25],[5e11,5e12,1e26],[2e26,5e27,5e32],[2e34,2.5e34,2.5e40]],
    Bar:[[2.5e6,5e10,2e31],[1e7,2e11,6e31],[5e13,1.5e14,1e32],[1e30,2.5e31,5e35],[5e38,2.5e39,5e43]]
  };
  function skinBonus(s){
    const leto=s.pet_skin_set_a_array?.[9]?Math.min(10,s.idols_array?.[8]??0):0;
    return 15+leto+.1*(s.regular_upgrades_array?.[69]??0);
  }
  function denominator(key,i,level,s={},skin=skinBonus(s)){
    const stage=[0,2,3].indexOf(level);
    if(stage<0||!Object.hasOwn(sizes,key)||!Number.isInteger(i)||i<0||i>=sizes[key])return null;
    if(key==='Ore'||key==='Bar')return materials[key][[26,46,66,78,86].findIndex(limit=>i<limit)][stage];
    if(key==='Pet'){
      if(stage===1)return 1;
      const base=[75e6,4000,25e6,120000,8e6,1e33,6666666,20e6,150000,7e6,325e6,2.05e17,4e6,16.5e6,3000,7500];
      const factor=s.pet_levelup_chance_multi*(s.pet_skin_set_a_array?.[i]?1+skin/100:1);
      const d=stage===0?12-s.pet_array?.[i]:Math.floor(base[i]/factor+.5);
      return d>0&&Number.isFinite(d)?d:null;
    }
    if(key==='Essence')return [1500,5000,25000][stage];
    if(key==='Rune')return [10000,15000,100000][stage];
    if(key==='Spell')return [250,500,100000][stage];
    if(key==='Orb')return [100,50,10000][stage];
    if(key==='Misc')return misc[i][stage];
    if(key==='Vein')return materials.Vein[[6,11,16,19,21].findIndex(limit=>i<limit)][stage];
    if(key==='Star')return materials.Star[[13,18,19,20,21,22,23].findIndex(limit=>i<limit)][stage];
    if(key==='Legendary fish')return [1,1,3][stage];
    if(key==='Arch')return [1500,7500,75000][stage];
    if(key==='Bomb')return [5000,100000,null][stage];
    if(key==='Drone')return [86400*(i<9?1:i===9?5:10),65535*(i<9?1:i===9?3:6),Math.round(493825*(1+i/10))][stage];
    if(key==='Fish')return stage===2?(i<24?1e11:2e11):1500*(i<24?1:100)*(stage?10:1)*1.1**i;
    return null;
  }
  function estimate(d,weight,rolls){
    const p=Math.min(1,Math.floor(weight)/Math.floor(d));
    const target=f=>p===1?1:Math.ceil(Math.log1p(-f)/Math.log1p(-p));
    return {p,hit:rolls===0?0:-Math.expm1(rolls*Math.log1p(-p)),mean:1/p,median:target(.5),high:target(.95)};
  }
  // Binomial tails. Start at the boundary nearest the mode, in log space,
  // so large targets still work when the zero-hit probability underflows.
  function atLeast(k,p,n){
    if(k<=0)return 1;
    if(n<k||p<=0)return 0;
    if(p>=1)return 1;
    if(k===1)return -Math.expm1(n*Math.log1p(-p));
    const upper=n*p<k;
    const start=upper?k:k-1;
    let log=(n-start)*Math.log1p(-p);
    for(let i=1;i<=start;i++)log+=Math.log((n-i+1)*p/i);
    const q=1-p;
    let term=Math.exp(log),sum=term;
    for(let j=start;upper?j<n:j>0;j+=upper?1:-1){
      term*=upper?(n-j)*p/((j+1)*q):j*q/((n-j+1)*p);
      if(sum+term===sum)break;
      sum+=term;
    }
    return Math.max(0,Math.min(1,upper?sum:1-sum));
  }
  // funSetOdds selects the rarity, get_item_chest_candidates supplies its pool.
  const chestPool=[[240,[0,4,10]],[150,[1,5,11]],[75,[2,6,9]],[35,[3,7,8]],[1,[13]]]
    .flatMap(([weight,ids])=>ids.map(id=>({id,p:weight/(501*ids.length)})));
  function requiredChests(need,p,confidence,perChest=1){
    if(!Number.isSafeInteger(need)||need<1||need>10000||!Number.isSafeInteger(perChest)||perChest<1||
       !(p>0&&p<=1&&confidence>0&&confidence<1))return null;
    const reach=count=>atLeast(need,p,count*perChest);
    let lo=0,hi=Math.ceil(need/(p*perChest));
    while(Number.isSafeInteger(hi*perChest)&&reach(hi)<confidence)hi*=2;
    if(!Number.isSafeInteger(hi*perChest))return null;
    while(hi-lo>1){
      const mid=Math.floor((lo+hi)/2);
      if(reach(mid)>=confidence)hi=mid;
      else lo=mid;
    }
    return hi;
  }
  function chestPlan(perChest,chests,id,need,confidence){
    const item=chestPool.find(row=>row.id===id);
    if(!item||![perChest,chests,need,chests*perChest].every(Number.isSafeInteger)||
       chests<0||perChest<1||need<1||need>10000||!(confidence>0&&confidence<1))return null;
    const {p}=item,rolls=chests*perChest;
    const hi=requiredChests(need,p,confidence,perChest);
    const reach=count=>atLeast(need,p,count*perChest);
    const rows=chestPool.map(({id,p})=>({id,p,mean:rolls*p,hit:atLeast(1,p,rolls)}));
    return {p,rolls,rows,mean:p*rolls,hit:reach(chests),required:hi,previous:reach(hi-1),
      achieved:reach(hi),missing:Math.max(0,hi-chests),distinct:rows.reduce((sum,r)=>sum+r.hit,0)};
  }
  // Each higher floor includes the earlier color rolls. Golden is separate.
  const floorNames=['Golden','Rainbow','Golden Rainbow','Galactic','Golden Galactic','Prismatic','Golden Prismatic'];
  function floorPlan(s,index,need,rate,hours){
    const chances=['golden','rainbow','galactic','prismatic'].map(k=>s[k+'_floor_chance']);
    const screens=Math.floor(rate*hours);
    if(!chances.every(x=>Number.isFinite(x)&&x>=0)||!Number.isInteger(index)||!floorNames[index]||
       !Number.isInteger(need)||need<0||need>10000||!Number.isSafeInteger(screens)||
       ![rate,hours].every(x=>Number.isFinite(x)&&x>=0))return null;
    const [g,r,a,b]=chances.map(x=>Math.min(x/100,1)),gal=r*a,prism=gal*b;
    const rows=[g,r,g*r,gal,g*gal,prism,g*prism].map((p,i)=>({
      name:floorNames[i],p,expected:screens*p,any:atLeast(1,p,screens)
    }));
    const {name,p}=rows[index];
    return {name,rows,screens,...trialPlan(p,need,screens,rate)};
  }
  function trialPlan(p,need,trials,rate){
    if(!(p>=0&&p<=1)||!Number.isInteger(need)||need<0||need>10000||
      !Number.isSafeInteger(trials)||trials<0||!Number.isFinite(rate)||rate<0)return null;
    function budget(confidence){
      const clears=need===0?0:requiredChests(need,p,confidence);
      const seconds=clears===0?0:clears===null||rate===0?Infinity:Math.ceil(clears*3600/rate);
      return {clears,seconds};
    }
    return {p,need,hit:atLeast(need,p,trials),median:budget(.5),high:budget(.95)};
  }
  return {trialPlan,floorNames,floorPlan,requiredChests,chestPool,chestPlan,skinBonus,pets,sizes,denominator,estimate,atLeast};
})();
if(typeof module!=='undefined')module.exports=Rolls;

function cardPicker(controls,id,sizes){
  const pick=add(add(controls,'label','Card '),'select');pick.id=id;
  const names={
    Essence:['Soft','Dense','Jagged','Necrotic','Chromatic'],
    Orb:['White','Green','Purple','Orange','Red','Yellow'],
    Rune:['Ash','Brine','Chasm','Drift','Echo','Flora','Ghost'],
    Spell:['Runic Surge','Rainbow Rift','Manaflow','Radiancy','Prismism','Veinboyant','Diggy Diggy Hole',
      'Blue Giant','Draconic Hoard','Rainbow Road','Party Fever',"Bomb's Blessing",'Bug Magnet'],
    Bomb:Models.bombNames,
    Arch:Dig.cardNames,Pet:Rolls.pets,Ore:Progression.materials,Bar:Progression.materials,Fish:Tackle.species,
    Drone:Models.suits,Vein:Telescope.veins,Star:Milestones.stars.map(r=>r.name),'Legendary fish':Cards.legendary.map(r=>r[0])};
  for(const [key,count] of Object.entries(sizes)){
    const group=add(pick,'optgroup');group.label=key;
    for(let i=0;i<count;i++)group.append(new Option(key+' · '+(names[key]?.[i]??'#'+(i+1)),key+'_'+i));
  }
  return pick;
}
function initRolls(controls){
  const pick=cardPicker(controls,'roll-card',Rolls.sizes);
  const stage=add(add(controls,'label','Current tier '),'select');stage.id='roll-stage';
  stage.add(new Option('Use available data','auto'));
  Cards.tiers.forEach((name,i)=>stage.add(new Option(name,i)));
  controls.prepend(pick.parentElement,stage.parentElement);
}
function drawRolls(values,s,{card,n,pct}){
  const [rolls,weight,manual]=values;
  const skin=Rolls.skinBonus(s);
  if(!Number.isSafeInteger(rolls)||!Number.isInteger(weight)||weight<=0){card('Check inputs','Use whole rolls and a positive whole weight.',[]);return;}
  const [key,id]=$('roll-card').value.split('_'),i=Number(id);
  const levels=key==='Fish'?s.fishing_regular_card_array:key==='Legendary fish'?s.fishing_legendary_card_levels_array:
    progressInventory?.cardLevels[key];
  const choice=$('roll-stage').value,level=choice==='auto'?levels?.[i]:Number(choice);
  const title=$('roll-card').selectedOptions[0].text;
  const d=Rolls.denominator(key,i,level,s,skin);
  const locked=s.obelisk_level<15?'Reach Obelisk 15 first.':level===2&&!s.skill_tree_nodes_array?.[39]?'Unlock Polychrome in the skill tree first.':'';
  const [eligible,requirement]=Progression.gate(s,key,cardUnlockInputs());
  const shards=choice==='auto'&&progressInventory?.cardLevels[key]?.[i]===level?
    progressInventory?.shards[key]?.[i]??manual:manual;
  const limit=level===2?10:level===3?20:null;
  const notice=level==null?'Choose a current tier. This card is missing from the stats export.':
    level===1?'Gild this card before rolling again.':!d?'No further roll at this tier.':
    locked||(level===3&&eligible===false?requirement==='no Infernal tier'?'No eligible Infernal roll.':'Requires '+requirement+'.':
      limit&&(!Number.isInteger(shards)||shards>limit)?'Check your total shards.':
      limit&&shards===limit?'Shard target reached. Upgrade the card in game.':'');
  if(notice)card(title,notice,[]);
  else{
    const r=Rolls.estimate(d,weight,rolls);
    card(title+' · '+Cards.tiers[level],(level===3&&eligible===null?'Confirm '+requirement+' in game. ':'')+
      (d>Number.MAX_SAFE_INTEGER?'Theoretical ratio only. Exact game RNG precision is unverified. ':'')+
      'One hit may only award a shard. These projections assume independent eligible rolls with constant weight, not a guaranteed upgrade.',
      [...(limit?[['Shards',shards+' / '+limit]]:[]),['Base denominator',d],['Per roll',pct(r.p)],['At least one hit',pct(r.hit)],['Average rolls to first hit',r.mean],
       ['Rolls for 50%',r.median],['Rolls for 95%',r.high]]);
    if(limit){
      const need=limit-shards;
      card('Shard target','Assumes one shard per hit at the selected weight. Automatic tier uses matching imported shards when available.',
        [['Shards still needed',need],['Average rolls to target',need/r.p],
         ['Chance to reach target',pct(Rolls.atLeast(need,r.p,rolls))]]);
    }
  }
  const table=card('Base denominators','Before unlocks and roll weight. Weight 1 represents one base opportunity.',
    [0,2,3].map(l=>[Cards.tiers[l],l===3&&requirement==='no Infernal tier'?'Unavailable':Rolls.denominator(key,i,l,s,skin)??'No roll']));
  add(table,'a','Compare card effects').href='#cardbook';
}
