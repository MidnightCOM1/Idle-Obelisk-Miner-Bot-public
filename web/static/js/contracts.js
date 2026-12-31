'use strict';
const Contracts=(()=>{
  // Android v2.2.66 funContractsCreateEvent and the two damage price callbacks.
  const upgrades=[
    {"id":0,"name":"Pickaxe Damage Per Contract Complete +1%","cap":1,"price":10,"growth":null,"requires":null,"obelisk":0,"world":1,"factors":[1,50,150,300,500,850,1250],"factor7":1400,"factorStep":300},
    {"id":1,"name":"Triple Craft Chance +1%","cap":5,"price":14,"growth":1.3,"requires":0,"obelisk":0,"world":1},
    {"id":2,"name":"Pickaxe Super Crit Chance +2%","cap":5,"price":14,"growth":1.3,"requires":1,"obelisk":0,"world":1},
    {"id":3,"name":"Bomb Recharge Rate +3%","cap":5,"price":14,"growth":1.3,"requires":2,"obelisk":0,"world":1},
    {"id":4,"name":"Exp Gain +10%","cap":5,"price":26,"growth":1.3,"requires":3,"obelisk":0,"world":1},
    {"id":5,"name":"Pickaxe Crit Damage +8%","cap":5,"price":30,"growth":1.3,"requires":4,"obelisk":0,"world":1},
    {"id":6,"name":"Pickaxe Damage +15%","cap":3,"price":34,"growth":1.3,"requires":5,"obelisk":0,"world":1},
    {"id":7,"name":"Upgrade Bar Costs -5%","cap":3,"price":38,"growth":1.3,"requires":6,"obelisk":0,"world":1},
    {"id":8,"name":"Prestige Point Gain +10%","cap":3,"price":42,"growth":1.3,"requires":7,"obelisk":0,"world":1},
    {"id":9,"name":"10x Craft Chance +1%","cap":1,"price":150,"growth":1.6,"requires":8,"obelisk":0,"world":1},
    {"id":10,"name":"Bomb Damage Per Contract Complete +1%","cap":1,"price":100,"growth":null,"requires":9,"obelisk":0,"world":2,"factors":[1,5,15,30,50,85,125],"factor7":140,"factorStep":30},
    {"id":11,"name":"Ore Sell Price +15%","cap":10,"price":75,"growth":1.3,"requires":10,"obelisk":0,"world":2},
    {"id":12,"name":"Vein Income Multiplier +4%","cap":5,"price":100,"growth":1.3,"requires":11,"obelisk":0,"world":2},
    {"id":13,"name":"Pickaxe and Bomb Ultra Crit Chance +1%","cap":5,"price":125,"growth":1.3,"requires":12,"obelisk":0,"world":2},
    {"id":14,"name":"Golden Floor Multiplier +3%","cap":5,"price":150,"growth":1.3,"requires":13,"obelisk":20,"world":2},
    {"id":15,"name":"Golden Vein Chance +1%","cap":5,"price":175,"growth":1.3,"requires":14,"obelisk":20,"world":2},
    {"id":16,"name":"Super Star Spawn Rate +3%","cap":5,"price":200,"growth":1.3,"requires":15,"obelisk":23,"world":2},
    {"id":17,"name":"Base Game Speed +1%","cap":10,"price":250,"growth":1.3,"requires":16,"obelisk":23,"world":2},
    {"id":18,"name":"Rainbow Floor Multi +2%","cap":10,"price":265,"growth":1.3,"requires":17,"obelisk":28,"world":2},
    {"id":19,"name":"Super Star Supernova Chance +0.15%","cap":10,"price":280,"growth":1.3,"requires":18,"obelisk":28,"world":2},
    {"id":20,"name":"Rainbow Floor Chance +0.30%","cap":10,"price":300,"growth":1.25,"requires":19,"obelisk":42,"world":3},
    {"id":21,"name":"Golden Ore Chance +0.20%","cap":15,"price":325,"growth":1.3,"requires":20,"obelisk":42,"world":3},
    {"id":22,"name":"Pickaxe & Bomb Omega Crit Chance +2%","cap":15,"price":350,"growth":1.3,"requires":21,"obelisk":42,"world":3},
    {"id":23,"name":"Pickaxe & Bomb Damage 1.08x","cap":5,"price":400,"growth":1.3,"requires":22,"obelisk":45,"world":3},
    {"id":24,"name":"Star Supergiant Chance +0.20%","cap":5,"price":500,"growth":1.3,"requires":23,"obelisk":50,"world":3},
    {"id":25,"name":"Super Star Supergiant Chance +0.10%","cap":5,"price":750,"growth":1.3,"requires":24,"obelisk":52,"world":3},
    {"id":26,"name":"Rainbow Vein Multiplier +1%","cap":5,"price":2500,"growth":1.3,"requires":25,"obelisk":64,"world":4},
    {"id":27,"name":"Prismatic Floor Multi +0.50%","cap":5,"price":3250,"growth":1.3,"requires":26,"obelisk":64,"world":4},
    {"id":28,"name":"All Star Multiplier +0.65%","cap":5,"price":4000,"growth":1.3,"requires":27,"obelisk":65,"world":4},
    {"id":29,"name":"Lootfrog Triple Spawn Chance +0.10%","cap":5,"price":4750,"growth":1.3,"requires":28,"obelisk":66,"world":4},
    {"id":30,"name":"Golden Void Portal Chance +0.10%","cap":5,"price":5500,"growth":1.3,"requires":29,"obelisk":67,"world":4},
    {"id":31,"name":"All Radiant Multis +1%","cap":5,"price":6000,"growth":1.3,"requires":30,"obelisk":70,"world":4},
    {"id":32,"name":"Rune Craft Multi +0.50%","cap":5,"price":6500,"growth":1.3,"requires":31,"obelisk":71,"world":4},
    {"id":33,"name":"All Portal Multi +0.40%","cap":5,"price":7000,"growth":1.3,"requires":32,"obelisk":73,"world":4}
  ];
  function price(row,level,multiplier){
    const scale=row.factors?
      (row.factors[level]??row.factor7+row.factorStep*(level-7)):row.growth**level;
    return Math.round(row.price*multiplier*scale);
  }
  function rates(s){
    const keys=['double','triple','5x','10x'];
    const chances=keys.map((k,i)=>{
      const scale=i===0?1:10;
      return Math.max(0,Math.min(1,Math.floor(s['contract_'+k+'_points_chance']*scale)/(scale*100)));
    });
    let outcomes=[{multiple:1,p:1}];
    chances.forEach((p,i)=>{
      outcomes=outcomes.flatMap(r=>[
        {multiple:r.multiple,p:r.p*(1-p)},
        {multiple:r.multiple*[2,3,5,10][i],p:r.p*p}
      ]).filter(r=>r.p>0);
    });
    const base=s.contract_points_rewarded;
    const mean=base*outcomes.reduce((a,r)=>a+r.multiple*r.p,0);
    return {base,mean,outcomes};
  }
  // Expected number of contracts to reach a target, including final overshoot.
  function expected(s,points){
    const {base,outcomes}=rates(s);
    if(points<=0)return 0;
    if(!(base>0))return Infinity;
    const units=Math.ceil(points/base);
    if(units>200000)return null;
    const dp=new Float64Array(units+1);
    for(let i=1;i<=units;i++){
      let total=1;
      for(const {multiple,p} of outcomes)if(i>multiple)total+=p*dp[i-multiple];
      dp[i]=total;
    }
    return dp[units];
  }
  function plan(s,id){
    const row=upgrades[id],level=s.contracts_array[id],cap=row.cap+s.contract_cap_increase;
    const mult=s.contract_upgrade_cost_reduction;
    let total=0;
    for(let l=level;l<cap;l++)total+=price(row,l,mult);
    const path=[],gates=[];
    let world=0,obelisk=0;
    let route=0;
    if(level<cap){
      for(let r=row;r;r=upgrades[r.requires]){
        if(r!==row&&s.contracts_array[r.id]>0)break;
        route+=price(r,s.contracts_array[r.id],mult);
        path.unshift(r.id+1);
        world=Math.max(world,r.world);
        obelisk=Math.max(obelisk,r.obelisk);
      }
    }
    if(s.worlds_unlocked<world)gates.push('World '+world);
    if(s.obelisk_level<obelisk)gates.push('OB '+obelisk);
    return {level,cap,path,gates,next:level<cap?price(row,level,mult):0,total,route};
  }
  function regularGate(s){
    const levels=s.regular_upgrades_array;
    if(!Array.isArray(levels)||levels.length<93||levels.some(v=>!Number.isSafeInteger(v)||v<0))return 'unknown';
    return levels.some(v=>v>0)?'upgrades':'open';
  }
  // Completion sends the absolute count for this prestige, including bulk hand-ins.
  function challenge(s,id,target,done,batch,highest){
    if(![16,44,76].includes(id)||![target,done,batch,done+batch].every(Number.isSafeInteger)||
       target<1||done<0||batch<0)return null;
    let gate='open';
    if(id===44)gate=regularGate(s);
    if(id===76){
      const floor=highest===0?s.current_floor:highest;
      if(!Number.isInteger(floor)||floor<1||floor>132)gate='unknown';
      else if(floor>4)gate='floor';
      else if(!highest)gate='unknown';
      else if(floor>2)gate='ambiguous';
    }
    const blocked=gate==='floor'||gate==='upgrades';
    const start=blocked?0:done,left=Math.max(0,target-start);
    const mean=rates(s).mean;
    return {gate,blocked,start,left,after:Math.max(0,left-batch),
      points:Number.isFinite(mean)&&mean>0?mean*left:null};
  }
  return {upgrades,price,rates,expected,plan,challenge,regularGate};
})();
if(typeof module!=='undefined')module.exports=Contracts;
