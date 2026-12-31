'use strict';
// Menu effects from funStatueGetDesc and its two set variants, v2.2.66.
// A row is [label, unit, regular, gilded, platinum, optional count source].
const Statues=(()=>{
  const names=[
    'Rhythm Awareness Slaying Appetite Friendship Hygiene Artistry Randomness Childhood',
    'Craftmanship Propulsion Safety Ignition Warmth Feline Affluence Eastwood Soprano',
    'Comfort Timekeeping Combat Nature Semblance Crochet Antagonism Fallacy Rodentia'
  ].map(s=>s.split(' '));
  const effects=[
    [
      [['Pickaxe damage','×',3,5,8],['Vein income','%',10,15,20],['Floor requirement','%',0,0,-25]],
      [['Bomb damage','×',3,5,8],['Transmuter','×+',1,2,4],['Bomb ultra crit','%',0,0,20]],
      [['Prestige points','×',2,3,5],['Artifact cap','',1,2,3],['Pet cap','',0,0,1]],
      [['Bomb capacity','×',1.3,1.5,1.75],['Freebie bank','',1,2,3],['Fuel duration','%',0,0,15]],
      [['Gems per freebie','',1,2,4],['Golden floor multiplier','%',10,15,20],['Freebie Skill Bit','%',0,0,1]],
      [['Workshop cap','',2,3,4],['Gem upgrade cap','',1,2,4]],
      [['Freebie jackpot','%',3,5,8],['Rainbow floor','%',0.5,1,1.5],['Freebie refresh','%',0,0,1]],
      [['Vein spawn rate','%',30,50,75],['Golden vein','%',3,5,10],['Rainbow vein','%',0,0,5]],
      [['Contract cap','',1,2,4],['Ore price','%',15,20,25],['Rainbow floor','%',0,0,1]]
    ],[
      [['Pickaxe damage','×',4,25,125],['Gem upgrade cap','',1,2,3],['Fish income','×',0,1.25,1.4]],
      [['Bomb damage','×',4,25,125],['Workshop cap','',1,2,3],['Golden vein multiplier','×',0,1.25,1.5]],
      [['Golden ore','%',3,5,8],['Golden ore multiplier','%',25,35,55],['Rainbow floor','%',1,2,4]],
      [['100× craft','%',0.5,1,2.5],['Galactic floor','%',2,4,6],['Golden Transmuter','unlock',0,0,1]],
      [['Supergiant multipliers','%',35,55,85],['Supernova multipliers','×+',2,3,5],['Midas cap','',0,0,25]],
      [['Pet level chance','%',10,15,25],['Pet cap','',1,2,3],['Nagini cap','',0,0,5]],
      [['Triple contract','%',10,15,25],['10× contract','%',1,2,4],['Contract cap','',1,2,3]],
      [['Lootbug and freebie banks','',2,4,8],['Freebie cooldown','s',-30,-45,-60],['XP','×',0,10,100]],
      [['Floor multipliers','%',15,25,40],['Freebie gifts','%',0.5,0.75,1],['100× gift','odds',50000,35000,25000]]
    ],[
      [['Damage','%',50,65,0,'owned'],['Floor multiplier','%',1,1.15,0,'skins'],['Scorpio and Capricorn caps','',20,30],['Prismatic floor','%',0,1,0,'gilded']],
      [['Radiant stars','%',0.25,0.3,0,'owned'],['Radiant multipliers','%',20,30],['Hercules cap','',20,30],['Eridanus cap','',0,2,0,'gilded']],
      [['Stonks','%',0.01,0.012,0,'owned'],['Stonks multipliers','%',10,15],['Ultra Stonks','%',2,3],['Star multiplier','%',0,3,0,'gilded']],
      [['Gem Bomb gem chance','%',0.04,0.05,0,'owned'],['Rainbow veins','%',10,15],['Workshop cap','',4,4],['Super shiny essence','%',0,1,0,'gilded']],
      [['Rainbow portal','%',0.5,0.6,0,'owned'],['Void Drone cap','',20,30],['Prism Drone cap','',5,10],['Minotaur cap','',0,1,0,'gilded']],
      [['Golden ore','%',3,4,0,'owned'],['Galactic floor','%',5,8],['Prismatic floor','%',3,5],['Galactic portal','%',0,1,0,'gilded']],
      [['Frogger cap','',1,2,0,'owned'],['Golden frog','%',0.25,0.35,0,'owned'],['Golden frog multiplier','%',5,6,0,'owned'],['Floor multiplier','%',0,3,0,'gilded']],
      [['Prismatic floor multiplier','%',10,12,0,'owned'],['Freebie gems','',3,5,0,'owned'],['Veinseeker cap','',5,6,0,'owned'],['Radiant stars','%',0,1,0,'gilded']],
      [['Pickaxe damage','%',60,80,0,'owned'],['Chain Drone cap','',10,12,0,'owned'],['Radiant Super Stars','%',1,1.2,0,'owned'],['Infernal card multiplier','%',0,1,0,'gilded']]
    ]
  ];
  // get_statue_struct, one block per world and tier. Each resource has
  // nine IDs and amounts in purchase order. World 1 starts with generated prices.
  const prices=[
    [
      ["vein",[0,1,2,3,4,5,0,2,5],null],
      ["bar",[4,7,13,17,21,25,2,11,23],null],
      ["gems",null,null]
    ],
    [
      ["vein",[0,1,2,3,4,5,0,2,5],null],
      ["bar",[3,8,12,16,20,24,1,10,22],null],
      ["gems",null,null]
    ],
    [
      ["bar",[0,6,10,14,18,22,26,30,0],[18000000000000,7800000000000,6800000000000,8224000000000,6357000000000,4896000000000,3599000000000,3182000000000,10000000500000000]],
      ["bar",[1,7,11,15,19,23,27,31,35],[10800000000000,6168000000000,5760000000000,6975000000000,5472000000000,4089000000000,3190000000000,2920000000000,3472000000000]],
      ["bar",[2,8,12,16,20,24,28,32,36],[7200000000000,5654000000000,4905000000000,6000000000000,4921000000000,3496000000000,2850000000000,2664000000000,3330000000000]],
      ["bar",[3,9,13,17,21,25,29,33,37],[6300000000000,4500000000000,3864000000000,5220000000000,4464000000000,3015000000000,2576000000000,2485000000000,3080000000000]],
      ["vein",[0,1,2,3,4,5,6,7,8],[100000,150000,200000,250000,325000,400000,500000,650000,850000]],
      ["gems",null,[2500,2750,3000,3250,3500,3750,4000,4250,4500]]
    ],
    [
      ["bar",[42,46,33,48,50,47,42,43,54],[95000000000000,125000000000000,200000000000000,375000000000000,700000000000000,950000000000000,1250000000000000,1850000000000000,3330000000000000]],
      ["bar",[43,47,37,49,52,49,46,48,55],[65000000000000,100000000000000,175000000000000,275000000000000,550000000000000,875000000000000,1150000000000000,1550000000000000,3330000000000000]],
      ["bar",[46,48,50,52,54,56,50,53,56],[25000000000000,85000000000000,180000000000000,250000000000000,400000000000000,750000000000000,950000000000000,1350000000000000,3330000000000000]],
      ["bar",[47,49,51,53,55,57,54,57,57],[10000000000000,65000000000000,150000000000000,225000000000000,350000000000000,650000000000000,875000000000000,975000000000000,3330000000000000]],
      ["vein",[11,11,11,12,12,12,13,13,13],[5500000,20000000,35000000,50000000,75000000,125000000,185000000,245000000,666000000]],
      ["gems",null,[4000,4500,5000,5500,6000,6500,7000,7500,8000]]
    ],
    [
      ["bar",[58,62,42,49,57,52,54,58,62],[129949999999999980,825500000000000000,8750000000000000000,50800000000000000000,220400000000000000000,645900000000000000000,1.6459e+21,3.6458000000000003e+21,9.99e+21]],
      ["bar",[59,63,44,53,61,56,56,59,63],[129949999999999980,825500000000000000,8750000000000000000,45750000000000000000,180300000000000000000,585650000000000000000,1.5856500000000002e+21,3.2855500000000003e+21,9.99e+21]],
      ["bar",[60,50,59,62,62,60,59,60,64],[129949999999999980,825500000000000000,8750000000000000000,40700000000000000000,160200000000000000000,465400000000000000000,1.4654e+21,2.8653000000000004e+21,9.99e+21]],
      ["bar",[61,51,61,64,63,64,63,61,65],[129949999999999980,825500000000000000,8750000000000000000,35650000000000000000,140100000000000000000,385250000000000000000,1.38525e+21,2.55015e+21,9.99e+21]],
      ["vein",[14,14,14,15,10,12,13,14,15],[500000000,750000000,1100000000,1450000000,2049999999.9999998,2350000000,3350000000,4150000000.0000005,9990000000]],
      ["gems",null,[10000,12500,15000,17500,20000,22500,25000,27500,30000]]
    ],
    [
      ["bar",[46,60,50,45,41,9,23,62,49],[1.4999e+23,4.4999e+23,1.21e+24,1.562e+25,8.242e+25,6.66e+27,1.337e+28,5.5554999999999996e+26,1.23e+27]],
      ["bar",[51,53,56,47,54,12,37,63,53],[1.4499e+23,4.3999e+23,1.15e+24,4.5199999999999996e+24,1.606e+25,6.66e+27,7.7777e+26,4.4443999999999996e+26,1.23e+27]],
      ["bar",[56,54,61,59,58,56,38,64,57],[1.3999e+23,3.8999000000000004e+23,1.09e+24,3.42e+24,1.4960000000000002e+25,6.665999999999999e+25,5.5554999999999996e+26,3.3332999999999995e+26,1.23e+27]],
      ["bar",[61,63,62,64,62,64,57,65,61],[1.3499000000000001e+23,3.7499e+23,1.04e+24,3.22e+24,1.296e+25,6.665999999999999e+25,1.2345e+26,2.2221999999999998e+26,1.23e+27]],
      ["vein",[13,14,15,11,13,14,10,15,15],[24990000000,54990000000,135990000000.00002,265990000000,415960000000,666660000000,777770000000,888880000000,1230000000000]],
      ["gems",null,[50000,65000,80000,95000,110000,125000,140000,155000,170000]]
    ],
    [
      ["bar",[66,68,70,67,68,71,72,74,75],[9.5e+28,7.55e+29,8.75e+30,3.75e+32,2.85e+33,3.2249999999999997e+34,3.1535e+35,8.880000000000001e+36,9.99e+37]],
      ["bar",[67,69,71,71,70,72,74,75,76],[7.5e+28,7.25e+29,7.45e+30,2.75e+32,2.6499999999999995e+33,2.875e+34,2.7525e+35,8.880000000000001e+36,9.99e+37]],
      ["bar",[68,70,72,73,74,74,75,76,77],[5.5e+28,6.25e+29,5.95e+30,2.5000000000000002e+32,2.45e+33,2.495e+34,2.4515e+35,8.880000000000001e+36,9.99e+37]],
      ["star",[8,16,8,14,12,18,16,15,18],[1000000000000,3100000000000,6000000000000,18000000000000,35000000000000,5000000000000,155000000000000,275000000000000,399000000000000]],
      ["vein",[16,16,16,17,17,17,18,18,18],[55000000000000,195000000000000,825000000000000,2000000000000000,4450000000000000,10250000000000000,18250000000000000,27550000000000000,35549999999999996]],
      ["gems",null,[500000,750000,1000000,1250000,1500000,1750000,2000000,2250000,2500000]]
    ],
    [
      ["bar",[72,79,83,74,79,66,78,80,77],[5e+43,3e+42,2.7e+43,7e+46,4e+46,1.0000000000000001e+49,2.5000000000000002e+48,4.7500000000000005e+50,5e+51]],
      ["bar",[76,80,84,78,80,81,83,82,81],[3e+43,2.5e+42,2.3e+43,2.1000000000000003e+44,3.5e+46,2.9999999999999997e+47,2.3e+48,4.5e+50,4.5e+51]],
      ["bar",[78,82,85,81,82,84,85,79,85],[2e+41,2e+42,1.8e+43,1.8e+44,2.9999999999999997e+46,2.7e+47,2.1000000000000002e+48,4.25e+50,4e+51]],
      ["star",[18,19,20,18,13,19,20,17,19],[475000000000000,800000000000000,1500000000000000,4000000000000000,15000000000000000,25000000000000000,60000000000000000,150000000000000000,350000000000000000]],
      ["vein",[19,19,20,20,19,16,20,18,19],[2000000000000000000,20000000000000000000,250000000000000000000,1.5e+21,1e+22,1.5e+23,2e+23,1e+24,3e+24]],
      ["gems",null,[2000000,4000000,6000000,8000000,10000000,12000000,14000000,16000000,18000000]]
    ]
  ];
  function read(s,set){
    const levels=names[set].map((_,i)=>s['statue_'+i+'_set'+(set+1)]);
    return levels.every(v=>Number.isInteger(v)&&v>=0&&v<=3)?levels:null;
  }
  function count(levels){
    return [1,2,3].map(t=>levels.filter(v=>v>=t).length);
  }
  function compare(levels,set,index,skins){
    const max=set===2?2:3;
    const projected=levels.slice();
    if(projected[index]<max)projected[index]++;
    function values(state){
      const [owned,gilded]=count(state);
      return effects[set].map((list,i)=>list.map(row=>{
        if(!state[i])return 0;
        // get_statue_effect_w4 only branches on >0 and >1.
        const scale=row[5]?{owned,gilded,skins}[row[5]]:1;
        return Number((row[1+Math.min(state[i],max)]*scale).toFixed(6));
      }));
    }
    const before=values(levels),after=values(projected),rows=[];
    effects[set].forEach((list,i)=>list.forEach(([label,unit],j)=>{
      const from=before[i][j],to=after[i][j];
      if((index===i&&(from||to))||from!==to)rows.push({name:names[set][i],label,unit,from,to});
    }));
    return {rows,before,level:levels[index],next:projected[index]};
  }
  const worlds=[1,3,4],caps=[3,3,2];
  function price(set,tier,step){
    if(!Number.isInteger(step)||step<0||step>=9||!Number.isInteger(tier)||tier<0||tier>=caps[set])return [];
    const purchase=9*tier+step;
    const early={bar:Math.floor(1e7*1.45**purchase),vein:Math.floor(500*1.3**purchase),gems:300+100*purchase};
    return prices[set*3+tier].map(([kind,ids,amounts])=>({
      kind,id:ids?.[step]??null,key:kind+(ids?.[step]??''),cost:amounts?.[step]??early[kind]
    }));
  }
  function gate(set,tier,s,legacy){
    if(s.obelisk_level<19&&!legacy)return 'Construction at victory 19';
    if(s.worlds_unlocked<worlds[set])return 'World '+worlds[set]+' monument';
    if(set===0&&tier===2&&s.obelisk_level<35)return 'Victory 35';
    if(set===2&&tier===1&&s.obelisk_level<70)return 'Victory 70';
    return null;
  }
  function plan(s,set,index,requested,legacy=false){
    const levels=read(s,set);
    if(!levels||!Number.isInteger(requested)||requested<1||requested>27||
      !Number.isInteger(s.worlds_unlocked)||!Number.isInteger(s.obelisk_level))return null;
    const tier=Math.min(...levels);
    const candidates=levels.flatMap((v,i)=>v===tier&&v<caps[set]?[i]:[]);
    const actions=[],totals=new Map();
    for(let t=tier;t<caps[set]&&actions.length<requested;t++){
      const count=levels.filter(v=>v>t).length;
      for(let j=count;j<9&&actions.length<requested;j++){
        const items=price(set,t,j);
        actions.push({tier:t,step:j,items,gate:gate(set,t,s,legacy)});
        for(const item of items){
          const prior=totals.get(item.key);
          if(prior)prior.cost+=item.cost;
          else totals.set(item.key,{...item});
        }
      }
    }
    const wait=levels[index]>=caps[set]?null:levels[index];
    const before=wait===null?0:levels.reduce((sum,v)=>sum+Math.max(0,wait-v),0);
    const pool=wait===null?0:levels.filter(v=>v<=wait).length;
    const probability=k=>pool?Math.min(1,Math.max(0,(k-before)/pool)):0;
    let expectedGems=0,maxGems=0;
    for(let k=0;k<before+pool;k++){
      const position=9*tier+9-candidates.length+k;
      const gems=price(set,Math.floor(position/9),position%9).find(row=>row.kind==='gems').cost;
      expectedGems+=gems*(1-probability(k));
      maxGems+=gems;
    }
    return {tier,candidates,actions,expectedGems,maxGems,totals:[...totals.values()],nextChance:probability(1),
      chance:probability(actions.length),guaranteed:pool?before+pool:null,mean:pool?before+(pool+1)/2:null};
  }
  function affordable(plan,available){
    const used=new Map();
    for(const [i,action] of plan.actions.entries()){
      if(action.gate)return {count:i,gate:action.gate};
      for(const item of action.items){
        const needed=(used.get(item.key)??0)+item.cost;
        if(needed>available(item))return {count:i,item};
        used.set(item.key,needed);
      }
    }
    return {count:plan.actions.length};
  }
  return {names,read,count,compare,price,plan,worlds,caps,affordable};
})();
if(typeof module!=='undefined')module.exports=Statues;
