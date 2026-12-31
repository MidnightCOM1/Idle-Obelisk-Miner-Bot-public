'use strict';
// v2.2.66 funFishSetUpgrades, objMenu20Stars_Create_0 and get_star_bonus_parts.
const Milestones=(()=>{
  const stars=[
    {"id":0,"name":"Aries","effects":["Vein Spawn Rate +3%","Golden Vein Chance +1%"],"cap":20,"tiers":[[1,150,1.25,1]]},
    {"id":1,"name":"Taurus","effects":["Pickaxe Damage +12%","Auto Catch Stars +2%"],"cap":20,"tiers":[[1,150,1.25,1]]},
    {"id":2,"name":"Gemini","effects":["Golden Floor Multi +0.02x","Star Spawn Rate +2%"],"cap":20,"tiers":[[1,150,1.25,1],[28,850000000,1.25,1],[34,30000000000000,1.3,34]]},
    {"id":3,"name":"Cancer","effects":["Double Contract Point Chance +1%","Contract Upgrade Cost -1%"],"cap":20,"tiers":[[1,300,1.25,1]]},
    {"id":4,"name":"Leo","effects":["Workshop Cap +1","Triple Super Star Chance +4%"],"cap":3,"tiers":[[1,10000,3,1]]},
    {"id":5,"name":"Virgo","effects":["Bomb Recharge Rate +1%","Super Star Spawn Rate +1%"],"cap":25,"tiers":[[1,300,1.25,1],[30,500000000000000,1.3,30]]},
    {"id":6,"name":"Libra","effects":["Prestige Point Gain +5%","Triple Lootbug Chance +1%"],"cap":20,"tiers":[[1,300,1.25,1]]},
    {"id":7,"name":"Scorpio","effects":["Pickaxe Damage +15%","All Star Multi +0.5%"],"cap":50,"tiers":[[1,150,1.15,1],[52,750000,1.18,1]]},
    {"id":8,"name":"Sagittarius","effects":["Lootbug Spawn Rate +2%","Triple Star Chance +1%"],"cap":15,"tiers":[[1,500,1.25,1]]},
    {"id":9,"name":"Capricorn","effects":["Experience Gain +15%","Item Duration +1%"],"cap":20,"tiers":[[1,300,1.25,1],[23,1000000,1.25,1],[33,300000000,1.18,1]]},
    {"id":10,"name":"Aquarius","effects":["Bar Craft Costs -1%","Golden Lootbug Chance +1%"],"cap":10,"tiers":[[1,3000,1.4,1]]},
    {"id":11,"name":"Pisces","effects":["Pet Level Cap +1","Rainbow Floor Multi +10x"],"cap":2,"tiers":[[1,100000,1.69,1]]},
    {"id":12,"name":"Ophiuchus","effects":["Banked Freebie Cap +1","Banked Lootbug Cap +1"],"cap":2,"tiers":[[1,125000,1.8,1],[8,150000000,1.25,1]]},
    {"id":13,"name":"Orion","effects":["100x Craft Chance +0.1%","Golden Ore Chance +0.25%"],"cap":20,"tiers":[[1,125000,1.27,1],[38,5025000,1.3,1]]},
    {"id":14,"name":"Hercules","effects":["Star Supernova Chance +0.15%","Golden Ore Multi +8%"],"cap":20,"tiers":[[1,175000,1.29,1],[35,50025000,1.3,1]]},
    {"id":15,"name":"Draco","effects":["Galactic Rainbow Chance +0.25%","Galactic Rainbow Multi +10%"],"cap":20,"tiers":[[1,250000,1.3,1],[25,122025000,1.3,1],[30,25000000000000,1.3,30]]},
    {"id":16,"name":"Cetus","effects":["Polychrome Ore Card Multi +0.15x","Fish Income Multi +0.02x"],"cap":20,"tiers":[[1,1025000,1.3,1],[22,10025000,1.3,1]]},
    {"id":17,"name":"Phoenix","effects":["Chain, Midas, Veinseeker, Starburst Grade Caps +1"],"cap":18,"tiers":[[1,2025000,1.3,1]]},
    {"id":18,"name":"Eridanus","effects":["All Floor Multi +2%","Stonks Multi +2%","Super Stonks Chance +0.1%"],"cap":20,"tiers":[[1,500000000000,1.3,1],[22,1000000000000,1.3,1]]},
    {"id":19,"name":"Lynx","effects":["Star Radiant Multi +1%","Infernal Card Multi +0.25%"],"cap":48,"tiers":[[1,10000000000000,1.25,1]]},
    {"id":20,"name":"Vulpecula","effects":["Galactic Portal Chance +0.25%","Galactic Portal Multi +1%"],"cap":38,"tiers":[[1,16000000000000,1.25,1]]},
    {"id":21,"name":"Corvus","effects":["Golden Portal Chance +0.75%","Mana Capacity +2"],"cap":48,"tiers":[[1,65000000000000,1.25,1]]},
    {"id":22,"name":"Hydra","effects":["All Portal Multi +0.75%","Arcanist Spell Power +0.25%"],"cap":48,"tiers":[[1,125000000000000,1.25,1]]}
  ];
  const notices=[
    {"name":"Golden Floor Multiplier - 1.02x","cap":25,"previousReq":0,"growth":1.25,"base":20,"tier":1,"fixedCap":false},
    {"name":"Rainbow Vein Multiplier - 1.05x","cap":25,"previousReq":3,"growth":1.25,"base":30,"tier":1,"fixedCap":false},
    {"name":"Pickaxe & Bomb Damage - 1.15x","cap":25,"previousReq":3,"growth":1.25,"base":40,"tier":1,"fixedCap":false},
    {"name":"All Star Multiplier - +1%","cap":20,"previousReq":3,"growth":1.25,"base":55,"tier":1,"fixedCap":false},
    {"name":"Rainbow Floor Chance - +2%","cap":1,"previousReq":3,"growth":1.25,"base":750,"tier":1,"fixedCap":true},
    {"name":"Experience Gain - 1.25x","cap":30,"previousReq":1,"growth":1.25,"base":85,"tier":1,"fixedCap":false},
    {"name":"Triple Contract Chance - +1%","cap":15,"previousReq":3,"growth":1.25,"base":100,"tier":1,"fixedCap":false},
    {"name":"Pet Level Up Chance - +0.50%","cap":20,"previousReq":3,"growth":1.25,"base":120,"tier":1,"fixedCap":false},
    {"name":"Super Star Supernova Multi - +4%","cap":15,"previousReq":3,"growth":1.25,"base":150,"tier":1,"fixedCap":false},
    {"name":"All Floor Multipliers - +20%","cap":1,"previousReq":3,"growth":1.25,"base":1500,"tier":1,"fixedCap":true},
    {"name":"Bomb Recharge Rate - +0.50%","cap":20,"previousReq":1,"growth":1.25,"base":200,"tier":1,"fixedCap":false},
    {"name":"Golden Vein Multiplier - 1.04x","cap":25,"previousReq":3,"growth":1.25,"base":240,"tier":1,"fixedCap":false},
    {"name":"Star Supernova Multiplier - +1x","cap":3,"previousReq":3,"growth":1.5,"base":500,"tier":1,"fixedCap":false},
    {"name":"10x Craft Chance - +0.50%","cap":10,"previousReq":1,"growth":1.25,"base":300,"tier":1,"fixedCap":false},
    {"name":"Remove World 3 -30% Game Speed Mod","cap":1,"previousReq":3,"growth":1.25,"base":2500,"tier":1,"fixedCap":true},
    {"name":"10x Contract Chance - +0.10%","cap":25,"previousReq":1,"growth":1.25,"base":80,"tier":2,"fixedCap":false},
    {"name":"Veinseeker Grade Cap - +1","cap":25,"previousReq":5,"growth":1.25,"base":125,"tier":2,"fixedCap":false},
    {"name":"100x Craft Chance - +0.10%","cap":15,"previousReq":5,"growth":1.25,"base":250,"tier":2,"fixedCap":false},
    {"name":"Star Supergiant Chance - +0.20%","cap":25,"previousReq":5,"growth":1.25,"base":175,"tier":2,"fixedCap":false},
    {"name":"Midas Drone Enhancement: +0.50% All Star Multi Per Grade Midas Grade Cap +25","cap":1,"previousReq":5,"growth":1.25,"base":3000,"tier":2,"fixedCap":true},
    {"name":"Freebie Jackpot Chance - +0.10%","cap":25,"previousReq":1,"growth":1.25,"base":315,"tier":2,"fixedCap":false},
    {"name":"Tier 1 Notice Upgrade Cap - +1","cap":5,"previousReq":5,"growth":1.5,"base":1500,"tier":2,"fixedCap":false},
    {"name":"Lasagna: Golden Ore Multi +0.15x","cap":25,"previousReq":5,"growth":1.25,"base":335,"tier":2,"fixedCap":false}
  ];
  // Source totals remain separate so a missing card or Arcana level is visible.
  function starBonus(s,id,orionCard=0){
    const superUp=s.stars_super_star_upgrades_array??[],skills=s.skill_tree_nodes_array??[];
    const tribute=s.fishing_legendary_tribute_levels_array??[],idol=s.idols_array??[];
    const bh=s.black_hole_level??0;
    const bonus={};
    const grant=(name,count)=>{if(count>0)bonus[name]=count;};
    grant('Super Star caps',superUp[5]);
    if([0,2,3].includes(id))grant('Super Star group',2*superUp[6]);
    if([5,10,12].includes(id))grant('Super Star group',superUp[7]);
    if([9,12].includes(id)&&s.pet_skin_set_b_array?.[10])grant('Starfish skin',1+(s.pet_quest_array?.[10]??0));
    if(id===16&&tribute[8]>=3)grant('Legendary tribute',10);
    if(id===2)grant('Skill tree',2*skills[61]);
    if(id===7){
      grant('Skill tree',5*skills[60]);
      if(bh>=15)grant('Black hole',40);
    }
    if(id===9)grant('Skill tree',3*skills[61]);
    if([7,9,14].includes(id)){
      const statue=id===14?s.statue_1_set3:s.statue_0_set3;
      grant('World 4 statue',statue===1?20:statue>=2?30:0);
    }
    if(id===18&&s.statue_1_set3>=2){
      grant('Gilded statues',2*Array.from({length:9},(_,i)=>s['statue_'+i+'_set3']).filter(l=>l>=2).length);
    }
    if([3,10].includes(id)&&s.worlds_unlocked>=3)grant('Castor',2*idol[15]);
    if(id===3&&tribute[3]>=2)grant('Legendary tribute',10);
    if([13,14].includes(id)&&orionCard>=3)grant('Atlas',idol[17]);
    if(id===13)grant('Skill tree',2*skills[50]);
    if([13,15].includes(id)&&bh>=7)grant('Black hole',5);
    if([14,15].includes(id)&&tribute[1]>=2)grant('Legendary tribute',3);
    if(id===15&&bh>=18&&idol[30]>0)grant('Hyperion',10);
    return {bonus,total:Object.values(bonus).reduce((a,b)=>a+b,0)};
  }
  function starPrice(row,level){
    if(level<1)return null;
    const [,base,growth,offset]=row.tiers.findLast(([threshold])=>level>=threshold);
    return Math.round(base*growth**(level-offset));
  }
  function starPlan(row,level,steps,balance,extra){
    const limit=Math.max(level,row.cap+extra);
    const target=level?Math.min(limit,level+steps):0;
    let cost=0,affordable=0;
    for(let i=level;i<target;i++){
      cost+=starPrice(row,i);
      if(cost<=balance)affordable++;
    }
    return {cost,limit,target,affordable,next:starPrice(row,level)};
  }
  function noticeCap(s,id,arcana){
    const row=notices[id];
    if(row.fixedCap)return row.cap;
    const legendary=s.fishing_legendary_tribute_levels_array[9]>=2?5:0;
    return row.cap+legendary+(row.tier===1?s.fishing_notices_array[21]+arcana:0);
  }
  const noticePrice=(row,l)=>Math.floor(row.base*row.growth**l);
  function noticePlan(s,id,arcana){
    const levels=s.fishing_notices_array,level=levels[id],cap=noticeCap(s,id,arcana);
    const spend=[0,0],path=[];
    for(let i=id,need=Math.min(level+1,cap);i>=0&&levels[i]<need;i--){
      const row=notices[i];
      for(let j=levels[i];j<need;j++)spend[row.tier-1]+=noticePrice(row,j);
      path.unshift([i+1,need]);
      need=row.previousReq;
    }
    let remaining=0;
    for(let j=level;j<cap;j++)remaining+=noticePrice(notices[id],j);
    return {level,cap,path,spend,remaining,next:level>=cap?0:noticePrice(notices[id],level)};
  }
  function rewards(multiplier){
    return [10,15,25,75].map(base=>Math.ceil(base*multiplier));
  }
  // The three visible offers share fish, but each tier pays separate tokens.
  function handIns(multiplier,tier,offers,stock){
    const prizes=rewards(multiplier);
    if(!(multiplier>0)||!prizes.every(x=>Number.isSafeInteger(x*3))||
       ![1,2].includes(tier)||offers.length!==3)return null;
    const entries=[],need=new Map();
    for(const [index,{id,amount,difficulty}] of offers.entries()){
      if(amount===0)continue;
      if(!Number.isSafeInteger(amount)||amount<0||!Number.isInteger(id)||
         id<(tier===1?0:24)||id>=(tier===1?24:44)||
         !Number.isInteger(difficulty)||difficulty<0||difficulty>3||
         !Number.isFinite(stock[id])||stock[id]<0)return null;
      const total=(need.get(id)??0)+amount;
      if(!Number.isSafeInteger(total))return null;
      need.set(id,total);
      entries.push({slot:index+1,id,amount,tokens:prizes[difficulty]});
    }
    let best=null;
    for(let mask=0;mask<1<<entries.length;mask++){
      const used=new Map(),slots=[];
      let tokens=0,cost=0;
      for(const [i,row] of entries.entries()){
        if(!(mask&(1<<i)))continue;
        used.set(row.id,(used.get(row.id)??0)+row.amount);
        tokens+=row.tokens;
        cost+=row.amount;
        slots.push(row.slot);
      }
      if([...used].some(([id,total])=>total>stock[id]))continue;
      if(!best||tokens>best.tokens||(tokens===best.tokens&&cost<best.cost))
        best={tokens,cost,slots,used};
    }
    return {entries,...best,total:entries.reduce((a,b)=>a+b.tokens,0),
      fish:[...need].map(([id,total])=>({id,total,left:stock[id]-(best.used.get(id)??0),
        missing:Math.max(0,total-stock[id])}))};
  }
  return {handIns,starBonus,rewards,stars,starPrice,starPlan,notices,noticeCap,noticePrice,noticePlan};
})();
if(typeof module!=='undefined')module.exports=Milestones;
