'use strict';
// objMenu17Statues_Create_0, Android v2.2.66. Prices are indexed by zone.
// World, previous veins, first bar ID and two amounts, then gems, first bar ID and two amounts.
const Research=(()=>{
  const rows=[
    [1,0,3,75000,75000,100,1,7500001,7500001],
    [1,425,8,925000,925000,120,6,11250000,11250000],
    [1,745,12,2950000,2950000,140,10,16850000,16850000],
    [1,1050,16,5850000,5850000,160,14,25250000,25250000],
    [1,1350,20,9500000,9500000,180,18,37950000,37950000],
    [1,1850,24,14750000,14750000,200,22,56850000,56850000],
    [2,7550,26,85250000,85250000,500,28,85250000,85250000],
    [2,11275,30,125500000,125500000,600,32,128500000,128500000],
    [2,16960,34,195500000,195500000,700,36,195500000,195500000],
    [2,385000,38,2850000000,2850000000,800,40,2900000000,2900000000],
    [2,585000,42,8550000000,8550000000,900,44,8750000000,8750000000],
    [3,5500000,46,750000000000,750000000000,1500,48,25500000000000,25500000000000],
    [3,20500000,50,7500000000000,7500000000000,1600,52,125500000000000,125500000000000],
    [3,92500000,54,52500000000000,52500000000000,1700,56,350500000000000,350500000000000],
    [3,250500000,58,5500000000000000,5500000000000000,1800,60,25500000000000000,25500000000000000],
    [3,550500000,62,25120000000000000,25120000000000000,1900,64,325500000000000000,325500000000000000],
    [4,1250000000000000,66,4.75e+27,4.25e+27,100000,68,1.255e+29,1.155e+29],
    [4,150000000000000,70,2.7505000000000003e+29,2.6505000000000003e+29,200000,72,4.05e+31,4e+31],
    [4,2500000000000000,74,9.012000000000001e+31,8.012000000000001e+31,300000,76,9.505e+32,9.005e+32],
    [4,1850000000000000000,78,7.5500000000000005e+37,6.050000000000001e+37,400000,80,9.505000000000001e+38,9.005000000000001e+38],
    [4,3550000000000000000,82,5.05e+40,3.05e+40,500000,84,9.504999999999999e+41,9.005e+41]
  ];
  const costs=(i,double)=>{
    const [world,veins,a,b,c,gems,d,e,f]=rows[i];
    const items=double?[[d,e],[d+1,f]]:[[a,b],[a+1,c]];
    const amounts=items.map(([id,n])=>['bar'+id,n]);
    if(double)amounts.unshift(['gems',gems]);
    else if(veins)amounts.unshift(['vein'+(i-1),veins]);
    return {i,world,double,amounts};
  };
  function plan(s,target,doubled,monument,stock,reserve,legacy,monuments){
    const from=s.vein_researched_array,bonus=s.vein_2x_spawn_array;
    if(![from,bonus,target,doubled].every(v=>Number.isInteger(v)&&v>=0&&v<=rows.length)||
      bonus>from||![1,2,3,4].includes(s.worlds_unlocked)||![0,2,3,4].includes(monument))return null;
    const steps=[],totals=new Map();
    const add=step=>{
      for(const [key,value] of step.amounts)totals.set(key,(totals.get(key)??0)+value);
      steps.push(step);
    };
    const builds=monuments.filter(m=>m.world>s.worlds_unlocked&&m.world<=monument);
    const goal=Math.max(from,target,doubled,...builds.map(m=>m.veins.at(-1)+1));
    let world=s.worlds_unlocked;
    const build=m=>{
      add({world:m.world,build:true,amounts:[['gems',m.gems],...m.veins.map(i=>['vein'+i,m.each])]});
      world=m.world;
    };
    for(let i=0;i<goal;i++){
      if(builds.length&&rows[i][0]>world)build(builds.shift());
      if(i>=from)add(costs(i,false));
      if(i>=bonus&&i<doubled)add(costs(i,true));
    }
    builds.forEach(build);
    const gate=Math.max(legacy?0:19,...monuments.filter(m=>m.world>s.worlds_unlocked&&m.world<=monument).map(m=>m.level));
    const budget=[...totals].map(([key,cost])=>{
      const available=Math.max(0,(stock[key]??0)-(key==='gems'?reserve:0));
      return {key,cost,available,missing:Math.max(0,cost-available)};
    });
    return {steps,budget,goal,doubled:Math.max(bonus,doubled),
      wins:steps.length?Math.max(0,gate-s.obelisk_level):0,
      locked:steps.find(step=>!step.build&&step.world>world)?.world};
  }
  return {rows,plan,costs};
})();
if(typeof module!=='undefined')module.exports=Research;
