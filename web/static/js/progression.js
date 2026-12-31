'use strict';
// Numeric projections from Android v2.2.66. No device or browser state.
const Progression=(()=>{
  // objMenu1New_Create_0: level, cap, world, effect, unit, step, two (amount, bar ID) pairs, gold.
  const materials=["Tin", "Copper", "Mithril", "Adamant", "Runite", "Citrine", "Amethyst", "Topaz", "Obsidian", "Demonite", "VR-Tin", "VR-Amethyst", "VR-Demonite", "VR-ERROR", "Lunarium", "Earth-C-137", "Meteorite", "Singularity", "Halium", "Blasphemite", "Angelite", "Elysium", "Enemite", "Beepboopium", "Radion-73", "Cranium", "Lapis", "Quartz", "Glacialite", "Twinklestone", "Sandcasium", "Clamite", "Thunderstone", "Crabrock", "Hailstone", "Frostbite", "Icebloom", "Pinguinus", "Macawrock", "Cocore", "Rafflenium", "Carnivorian", "Infernite", "Blood-Onyx", "Cyrogem", "Pinnaclite", "Omeletite", "Resinite", "Impactium", "Tricerastone", "Duelysium", "Arcusite", "Phalanxite", "Guardium", "Cognite", "Telophite", "Steamstone", "Equinine", "Dynamite", "Genevium", "Manhattite", "Rationium", "Vaporium", "Palmite", "Ransomite", "MVPD-1988", "Chronite", "Hattium", "Pishalvite", "Teatimium", "Rumium", "Anchorium", "Mateyum", "Hookite", "Carpetite", "Djinnium", "Sinbadium", "Turbanite", "Carriagum", "Crystal-Rose", "Frogstone", "Slipperite", "Jellystone", "Lollipopite", "Mintium", "Neopolium"];
  // bank_Create_0 updates the price only after storing the current row.
  function oreCost(id,multiplier){
    let base=5;
    for(const [threshold,increase] of [[8,1],[12,1],[16,1],[20,6],[36,18],[44,40],[56,140],[64,1000]]){
      base+=Math.max(0,id-threshold-1)*increase;
    }
    return Math.floor((base+id)*multiplier);
  }
  const regular=[
    [4, 10, 1, "Pickaxe Radius", "%", 8.0, 0, 2.0, 0, 3.0, 10.0],
    [8, 10, 1, "Pickaxe Crit Chance", "%", 2.0, 2.0, 0, 2.0, 1.0, 0],
    [12, 10, 1, "Double Craft Chance", "%", 2.0, 0, 0, 0, 1.0, 25.0],
    [16, 10, 1, "Triple Rock Chance", "%", 1.0, 6.0, 2.0, 0, 1.0, 0],
    [20, 10, 1, "Bomb Damage", "%", 20.0, 0, 2.0, 0, 1.0, 40.0],
    [24, 10, 1, "Ore Sell Price", "%", 10.0, 8.0, 3.0, 0, 1.0, 0],
    [28, 5, 1, "Pickaxe Crit Damage", "%", 5.0, 0, 3.0, 0, 1.0, 60.0],
    [32, 10, 1, "Pickaxe Damage", "%", 10.0, 10.0, 4.0, 0, 1.0, 0],
    [36, 10, 1, "Free Bomb Chance", "%", 1.0, 0, 4.0, 0, 1.0, 80.0],
    [40, 10, 1, "Upgrade Gold Prices", "%", 5.0, 14.0, 5.0, 0, 1.0, 0],
    [44, 10, 1, "Pickaxe Crit Chance", "%", 2.0, 0, 5.0, 0, 1.0, 120.0],
    [48, 10, 1, "Pickaxe Damage", "%", 15.0, 18.0, 6.0, 0, 1.0, 0],
    [52, 10, 1, "Pickaxe Attack Speed", "%", 2.0, 0, 6.0, 0, 1.0, 250.0],
    [56, 5, 1, "Pickaxe Crit Damage", "%", 6.0, 22.0, 7.0, 0, 1.0, 0],
    [60, 10, 1, "Bomb Recharge Rate", "%", 1.0, 26.0, 8.0, 0, 1.0, 300.0],
    [62, 10, 1, "Pickaxe Damage", "%", 20.0, 30.0, 9.0, 0, 1.0, 400.0],
    [65, 10, 1, "Bomb Damage", "%", 40.0, 34.0, 10.0, 0, 1.0, 450.0],
    [68, 10, 1, "Bomb Crit Damage", "%", 8.0, 38.0, 11.0, 0, 1.0, 650.0],
    [70, 10, 1, "Pickaxe Super Crit Chance", "%", 1.0, 42.0, 12.0, 0, 1.0, 950.0],
    [72, 10, 1, "Pickaxe Attack Speed", "%", 2.0, 46.0, 13.0, 0, 1.0, 1250.0],
    [75, 3, 1, "Increase Upgrade Caps", "", 1.0, 250.0, 14.0, 0, 1.0, 100000.0],
    [78, 10, 1, "Pickaxe Damage", "%", 28.0, 60.0, 15.0, 0, 1.0, 3500.0],
    [80, 10, 1, "Bomb Crit Damage", "%", 12.0, 70.0, 16.0, 0, 1.0, 5250.0],
    [82, 5, 1, "Pickaxe Super Crit Damage", "%", 10.0, 80.0, 17.0, 0, 1.0, 7650.0],
    [85, 10, 1, "Pickaxe Crit Chance", "%", 2.0, 90.0, 18.0, 0, 1.0, 10500.0],
    [88, 15, 1, "Pickaxe Damage", "%", 35.0, 100.0, 19.0, 0, 1.0, 50000.0],
    [90, 10, 1, "Obelisk Armor", "%", 2.0, 110.0, 20.0, 0, 1.0, 75000.0],
    [92, 10, 1, "Pickaxe Ultra Crit Chance", "%", 1.0, 120.0, 21.0, 0, 1.0, 250000.0],
    [95, 10, 1, "Meter Fill Rate", "x", 2.0, 150.0, 22.0, 0, 1.0, 650000.0],
    [98, 10, 1, "Bomb Ultra Crit Chance", "%", 1.0, 180.0, 23.0, 0, 1.0, 1050000.0],
    [100, 10, 1, "Triple Craft Chance", "%", 1.0, 210.0, 24.0, 0, 1.0, 1650000.0],
    [102, 10, 1, "P.Dmg Per Card Owned", "%", 1.0, 240.0, 25.0, 0, 1.0, 2350000.0],
    [105, 44, 2, "Bomb Damage", "%", 25.0, 1000.0, 26, 0, 0, 5000000.0],
    [110, 15, 2, "Pickaxe Super Crit Chance", "%", 1.0, 5000.0, 27, 0, 0, 7000000.0],
    [115, 10, 2, "Golden Vein Chance", "%", 0.5, 15000.0, 28, 0, 0, 10000000.0],
    [120, 94, 2, "P.Dmg Per Statue Owned", "%", 5.0, 2250.0, 29, 0, 0, 18000000.0],
    [125, 94, 2, "Experience Gain", "%", 15.0, 2000.0, 30, 0, 1.0, 25000000.0],
    [130, 10, 2, "Pickaxe Ultra Crit Chance", "%", 1.0, 8000.0, 31, 0, 1.0, 135000000.0],
    [135, 10, 2, "Bar Output Multiplier", "%", 1.0, 10000.0, 32, 0, 1.0, 145000000.0],
    [140, 10, 2, "P.Omega Crit Chance", "%", 1.0, 12000.0, 33, 0, 1.0, 155000000.0],
    [145, 15, 2, "Bomb Ultra Crit Chance", "%", 1.0, 14000.0, 34, 0, 1.0, 195000000.0],
    [150, 15, 2, "Lootbug Loot Multi", "%", 1.0, 16000.0, 35, 0, 1.0, 215000000.0],
    [155, 94, 2, "P.Dmg Per Statue Owned", "%", 8.0, 5000.0, 36, 0, 0, 33500000.0],
    [160, 3, 2, "Increase Upgrade Caps", "", 1.0, 5000000.0, 37, 0, 1.0, 5000000000.0],
    [165, 44, 2, "Pickaxe Damage", "x", 0.02, 50000000.0, 38, 0, 1.0, 50000000000.0],
    [170, 44, 2, "Bomb Damage", "x", 0.02, 75000000.0, 39, 0, 1.0, 75000000000.0],
    [175, 14, 2, "Triple Contract Ch.", "%", 0.5, 125000000.0, 40, 0, 1.0, 120000000000.0],
    [180, 14, 2, "10x Super Star Ch.", "%", 0.1, 215000000.0, 41, 0, 1.0, 180000000000.0],
    [185, 44, 2, "Fuel Save Chance", "%", 0.15, 245000000.0, 42, 0, 1.0, 240000000000.0],
    [190, 44, 2, "P.Dmg Per Poly Card", "%", 2.0, 365000000.0, 43, 0, 1.0, 450000000000.0],
    [195, 24, 2, "Rainbow Vein Chance", "%", 0.25, 525000000.0, 44, 0, 1.0, 620000000000.0],
    [200, 34, 2, "Rainbow Floor Multi", "%", 0.5, 750000000.0, 45, 0, 1.0, 850000000000.0],
    [205, 44, 3, "Pickaxe Damage", "x", 0.04, 10000000000.0, 46, 0, 1.0, 1000000000000000.0],
    [210, 44, 3, "Bomb Damage", "x", 0.04, 12000000000.0, 47, 0, 1.0, 1300000000000000.0],
    [215, 24, 3, "Golden Floor Multi", "%", 1.0, 20000000000.0, 48, 0, 1.0, 2000000000000000.0],
    [220, 44, 3, "Pet Level Chance", "%", 0.12, 30000000000.0, 49, 0, 1.0, 4000000000000000.0],
    [225, 44, 3, "10x Craft Chance", "%", 0.1, 40000000000.0, 50, 0, 1.0, 6000000000000000.0],
    [230, 44, 3, "Bomb Omega Crit Chance", "%", 1.0, 50000000000.0, 51, 0, 1.0, 8000000000000000.0],
    [235, 44, 3, "Golden Vein Multi", "%", 1.0, 60000000000.0, 52, 0, 1.0, 1e+16],
    [240, 44, 3, "Galactic Rainbow Ch.", "%", 0.1, 70000000000.0, 53, 0, 1.0, 1.2e+16],
    [245, 44, 3, "Pick & Bomb Damage", "x", 0.06, 80000000000.0, 54, 0, 1.0, 1500000000000000.0],
    [250, 44, 3, "Golden Ore Multi", "%", 2.0, 90000000000.0, 55, 0, 1.0, 2250000000000000.0],
    [255, 44, 3, "Star Supergiant Ch.", "%", 0.1, 100000000000.0, 56, 0, 1.0, 3250000000000000.0],
    [260, 44, 3, "Base Game Speed", "%", 0.1, 200000000000.0, 57, 0, 1.0, 4250000000000000.0],
    [265, 44, 3, "Fishing Drone Base Power", "", 0.1, 30250000000000.0, 58, 0, 1.0, 1.575e+16],
    [270, 44, 3, "Fuel Duration", "%", 0.15, 40450000000000.0, 59, 0, 1.0, 1.625e+16],
    [275, 44, 3, "Super Star Supergiant Multi", "%", 0.2, 50750000000000.0, 60, 0, 1.0, 1.8e+16],
    [280, 44, 3, "Rainbow Vein Multi", "%", 2.0, 60275000000000.0, 61, 0, 1.0, 2.34e+16],
    [285, 44, 3, "Pet Skin Level Up Chance", "%", 0.1, 70950000000000.0, 62, 0, 1.0, 3.04e+16],
    [290, 44, 3, "Polychrome Ore Card Multi", "x", 0.05, 80840000000000.0, 63, 0, 1.0, 3.952e+16],
    [295, 44, 3, "100x Craft Chance", "%", 0.03, 90990000000000.0, 64, 0, 1.0, 5.138e+16],
    [300, 44, 3, "Freebie Timer", "s", 1.0, 100110000000000.0, 65, 0, 1.0, 6.679000000000001e+16],
    [305, 44, 4, "Pickaxe Damage", "x", 0.1, 7.500000000000001e+26, 66, 0, 1.0, 1e+34],
    [310, 44, 4, "Bomb Damage", "x", 0.1, 9.499999999999999e+26, 67, 0, 1.0, 2e+34],
    [315, 44, 4, "Galactic Rainbow Chance", "%", 0.15, 1.25e+27, 68, 0, 1.0, 2.9999999999999997e+34],
    [320, 44, 4, "Vein Income Multiplier", "%", 0.45, 1.45e+27, 69, 0, 1.0, 4e+34],
    [325, 44, 4, "Star Supergiant Multi", "%", 0.3, 1.85e+27, 70, 0, 1.0, 5e+34],
    [330, 44, 4, "Rainbow Portal Multi", "%", 0.5, 2.55e+27, 71, 0, 1.0, 7.5e+34],
    [335, 44, 4, "Lootfrog Loot Multi", "%", 0.4, 3.45e+27, 72, 0, 1.0, 9.5e+34],
    [340, 44, 4, "Super Stonks Chance", "%", 0.02, 4.25e+27, 73, 0, 1.0, 1.2499999999999999e+35],
    [345, 44, 4, "Pickaxe & Bomb Damage", "x", 0.08, 6.75e+27, 74, 0, 1.0, 1.5e+35],
    [350, 44, 4, "Golden Void Portal Chance", "%", 0.1, 9.75e+27, 75, 0, 1.0, 1.8e+35],
    [355, 44, 4, "Prismatic Floor Chance", "%", 0.1, 1.555e+28, 76, 0, 1.0, 2.15e+35],
    [360, 44, 4, "Prismatic Floor Multi", "%", 0.5, 2.775e+28, 77, 0, 1.0, 2.5999999999999997e+35],
    [365, 44, 4, "Pickaxe & Bomb Damage", "x", 0.1, 2e+39, 78, 0, 1.0, 1e+46],
    [370, 44, 4, "Big Frog Chance", "%", 0.02, 4e+39, 79, 0, 1.0, 2e+46],
    [375, 44, 4, "Rainbow Floor Multi", "%", 0.15, 6e+39, 80, 0, 1.0, 4e+46],
    [380, 44, 4, "Void Portal Chance", "%", 0.1, 8e+39, 81, 0, 1.0, 8e+46],
    [385, 44, 4, "Star Radiant Chance", "%", 0.08, 9.999999999999999e+39, 82, 0, 1.0, 1.6e+47],
    [390, 44, 4, "Galactic Floor Multi", "%", 0.2, 1.2e+40, 83, 0, 1.0, 3.2e+47],
    [395, 44, 4, "Ultra Stonks Chance", "%", 0.03, 1.3999999999999998e+40, 84, 0, 1.0, 6.4e+47],
    [400, 44, 4, "All Void Portal Multis", "%", 0.1, 1.6e+40, 85, 0, 1.0, 1.28e+48],
  ];
  function upgradeList(s,level,world){
    const levels=s.regular_upgrades_array??[];
    const bonus=(levels[21]??0)+(levels[44]??0);
    return regular.map(([gate,base,zone,name,unit,step],i)=>{
      const id=i+1,owned=levels[id],cap=base+([21,44].includes(id)?0:bonus);
      const ready=level>=gate&&world>=zone;
      return {id,name,gate,zone,owned,cap,unit,step,ready,remaining:Math.max(0,cap-owned)};
    });
  }
  function upgradeCost(s,id,level){
    const [,base,,,,,a,i,b,j,gold]=regular[id-1];
    const scale=level*1.3**Math.max(0,level-(base===5?4:9));
    const prices={};
    for(const [amount,bar] of [[a,i],[b,j]]){
      if(amount>0)prices[materials[bar]]=roundAmount(amount*scale*s.bar_upgrade_cost_reduction,s.obelisk_level);
    }
    if(gold>0)prices.Gold=roundAmount(gold*scale*(1-.05*s.regular_upgrades_array[10]),s.obelisk_level);
    return prices;
  }
  function roundAmount(value,obelisk){
    const floor=Math.floor(value);
    if(obelisk<=25)return value-floor===.5?floor+floor%2:Math.round(value);
    return Math.floor(value+.5);
  }
  function xpThreshold(level,obelisk){
    let xp=0,step=50;
    for(let i=1;i<level;i++){
      xp+=step;
      step=roundAmount(step*1.2,obelisk);
    }
    return xp;
  }
  // funPrestige tests mining level or screensUnlocked before reset.
  const prestigeGates={37:[120,0],52:[125,0],68:[200,0],79:[20,102],83:[330,0],87:[20,120]};
  function prestigePointsPlan(s,remaining,inputs){
    const [level,xp,target,rate]=inputs,cap=s.xp_level_cap;
    const mult=s.prestige_point_multi;
    if(![level,cap,s.obelisk_level,remaining].every(Number.isSafeInteger)||
       level<1||cap<level||cap>1000||remaining<0||s.obelisk_level<0||
       !(mult>0)||!Number.isFinite(mult))return null;
    const points=l=>prestige(l,mult,s.obelisk_level);
    if(!Number.isFinite(points(cap)))return null;
    let first=Math.max(20,level);
    while(first<=cap&&points(first)<remaining)first++;
    const now=points(level);
    const chosen=Number.isInteger(target)&&target>=Math.max(20,level)&&target<=cap?points(target):null;
    const threshold=l=>xpThreshold(l,s.obelisk_level);
    const consistent=Number.isFinite(xp)&&xp>=threshold(level)&&(level===cap||xp<threshold(level+1));
    const left=first>cap?null:first===level?0:consistent?Math.max(0,threshold(first)-xp):null;
    return {now,after:Math.max(0,remaining-now),first:first<=cap?first:null,left,
      seconds:left!==null&&rate>0&&Number.isFinite(rate)?left/(rate/3600):null,
      chosen,runs:chosen?Math.ceil(remaining/chosen):null,atCap:points(cap)};
  }
  function prestigeRun(s,id,remaining,inputs,highest=0){
    const [level,xp,,rate]=inputs,cap=s.xp_level_cap;
    if(!prestigeGates[id]||![level,cap,s.obelisk_level,remaining].every(Number.isSafeInteger)||
       level<1||cap<level||cap>1000||remaining<0||s.obelisk_level<0||
       ![xp,rate].every(v=>Number.isFinite(v)&&v>=0))return null;
    const [minimum,floor]=prestigeGates[id];
    const threshold=l=>xpThreshold(l,s.obelisk_level);
    const consistent=xp>=threshold(level)&&(level===cap||xp<threshold(level+1));
    const xpLeft=minimum<=level?0:consistent?Math.max(0,threshold(minimum)-xp):null;
    const unlocked=highest===0?s.current_floor:highest;
    if(floor&&(!Number.isInteger(unlocked)||unlocked<1||unlocked>132))return null;
    const uncertain=floor>0&&highest===0&&unlocked<floor;
    const ready=level<minimum?false:uncertain?null:!floor||unlocked>=floor;
    return {minimum,floor,unlocked,ready,blocked:minimum>cap,after:ready===null?null:Math.max(0,remaining-Number(ready)),
      xpLeft,seconds:xpLeft===null||minimum>cap?null:!xpLeft?0:rate?xpLeft/(rate/3600):Infinity};
  }
  function prestige(level,multiplier,obelisk){
    if(level<20)return 0;
    const base=Math.floor(12*1.084**(level-10)*(1+.05*Math.max(0,level-200)));
    const value=base*multiplier;
    return roundAmount(value,obelisk);
  }
  // objMenu7_Create_0, v2.2.66. Stored IDs differ from upgrade display order.
  const gemUnlocks=[
    ['Permanent Drone',250,'One additional drone'],
    ['MEGABOMB',500,'Short cooldown and 25× damage'],
    ['Transmuter',750,'Marks rocks for bar drops'],
    ['Battery',1000,'Refills two random bombs and can increase capacity']
  ];
  const gemUpgrades=[
    ['Pickaxe damage',200,10],['Chest meter',300,5],['Items per chest',650,5],
    ['Ore sell price',850,2],['Bomb damage & capacity',225,10],['Banked freebies',250,2]
  ];
  const gemOrder=[0,4,5,1,2,3];
  function gemShop(s){
    return gemOrder.map(id=>{
      const [name,price,base]=gemUpgrades[id];
      const cap=(id===1&&s.worlds_unlocked<2?2:base)+s.gem_upgrade_cap_increase;
      const level=s.gem_upgrades_array?.[id],left=Math.max(0,cap-level);
      return {id,name,level,price,left,cap,cost:left*price};
    });
  }
  function gemPlan(s,balance,reserve,qty,status){
    const count=x=>Number.isSafeInteger(x)&&x>=0;
    if(![balance,reserve].every(count)||qty.length!==gemOrder.length||!qty.every(count)||
       status.length!==gemUnlocks.length||!status.every(v=>['unknown','owned','missing','plan'].includes(v)))
      return {error:'Use whole gem amounts and nonnegative whole levels.'};
    const rows=gemShop(s);
    if(!count(s.worlds_unlocked)||s.worlds_unlocked<1||!count(s.gem_upgrade_cap_increase)||
       !rows.every(r=>count(r.level)&&count(r.cap)&&count(r.cost)))
      return {error:'Load a complete game export with all six Gem Upgrades, unlocked worlds and cap increase.'};
    const invalid=rows.findIndex((r,i)=>qty[i]>r.left);
    if(invalid>=0)return {error:rows[invalid].name+' allows only '+rows[invalid].left+' more levels.'};
    const spend=Math.max(0,balance-reserve);
    const unlockCost=gemUnlocks.reduce((sum,[,price],i)=>sum+(status[i]==='plan'?price:0),0);
    const upgradeCost=rows.reduce((sum,r,i)=>sum+r.price*qty[i],0);
    const total=upgradeCost+unlockCost;
    const all=rows.reduce((sum,r)=>sum+r.cost,0);
    const remaining=Math.max(0,spend-total);
    return {spend,unlockCost,upgradeCost,total,all,remaining,shortage:Math.max(0,reserve+total-balance),
      balanceAfter:balance-total,rows:rows.map((r,i)=>({...r,add:qty[i],after:r.level+qty[i],
        extra:Math.min(r.left-qty[i],Math.floor(remaining/r.price))}))};
  }
  function itemRequirement(earned){
    return earned===0?200:375*1.12**earned+400*earned;
  }
  // Both meters receive the same increment. They reset separately, so a
  // large hit can fill both but never pays for a second fill of either.
  function chestMeters(s,itemCount,itemProgress,relicCount,relicProgress,gain,hours,damage,hits,target){
    const multi=s.chest_meter_multi,chance=s.chest_double_chance;
    if(![itemCount,relicCount,target].every(Number.isSafeInteger)||target<1||target>6000||
       ![itemProgress,relicProgress,itemCount,relicCount,gain,hours,damage,hits,chance].every(v=>Number.isFinite(v)&&v>=0)||
       Math.max(itemCount,relicCount)>6000||!(multi>0)||!Number.isFinite(multi))return null;
    const perHit=damage*multi,rate=perHit?perHit*hits:gain;
    const available=perHit?Math.floor(hits*hours):rate*hours;
    if(!Number.isFinite(rate)||!Number.isFinite(available)||perHit&&!Number.isSafeInteger(available))return null;
    const double=Math.min(1,chance/100);
    function forecast(earned,progress,requirement){
      let used=0,fills=0,waste=0,steps=0,cost=0,atGoal=null;
      const next=requirement(earned),left=Math.max(0,next-progress);
      const first=perHit?Math.ceil(left/perHit):left;
      const seconds=units=>units===0?0:rate===0?Infinity:units/(perHit?hits:rate)*3600;
      // Track the time goal and the forecast horizon independently.
      while(true){
        const req=requirement(earned+steps);
        const need=steps?req:left;
        const units=perHit?Math.ceil(need/perHit):need;
        if(!Number.isFinite(req)||!Number.isFinite(units+cost))break;
        cost+=units;
        steps++;
        if(steps===target)atGoal=seconds(cost);
        if(cost<=available){
          if(perHit)waste+=Math.max(0,units*perHit-need);
          used=cost;
          fills++;
        }else if(steps>=target)break;
      }
      const balance=(fills?0:progress)+(available-used)*(perHit||1);
      const following=requirement(earned+fills);
      return {next,left,first,firstSeconds:seconds(first),atGoal,fills,
        expected:fills*(1+double),waste,balance,following};
    }
    return {multi,rate,perHit,double,item:forecast(itemCount,itemProgress,itemRequirement),
      relic:forecast(relicCount,relicProgress,relicRequirement)};
  }
  function relicRequirement(earned){
    return earned===0?1000:4000*1.12**earned+(1000+175*earned)*earned;
  }
  // objMenu3_Create_0, 0x2cad910..0x2cbe608. Order follows the four
  // lvlArtifact arrays. [label, base PP, growth, base cap, step, unit].
  const artifacts=[
    [['Pickaxe damage',25,1.3,25,10,'%'],['Pickaxe cost',100,1.3,5,-3,' bars'],
     ['Experience gain',50,1.3,20,10,'%'],['Free craft chance',50,1.3,10,2,'%'],
     ['Triple craft chance',70,1.3,10,2,'%'],['Pickaxe radius',65,1.55,5,12,'%'],
     ['Ore sell price',55,1.3,10,12,'%'],['Item duration',50,1.3,10,6,'%'],
     ['Bomb damage',35,1.3,25,30,'%'],['Obelisk cooldown',50,1.3,10,-3,'%']],
    [['Pickaxe damage',300,1.3,25,25,'%'],['Bomb damage',300,1.3,25,50,'%'],
     ['Prestige point gain',650,1.35,10,5,'%'],['Pickaxe Super Crit chance',650,1.35,10,1,'%'],
     ['Floor clear requirement',650,1.35,10,-5,'%']],
    [['Pickaxe damage',10000,1.25,25,60,'%'],['Bomb damage',10000,1.25,25,80,'%'],
     ['Bomb Super Crit chance',200000,1.35,10,2,'%'],['Obelisk armor',200000,1.35,10,-2,'%'],
     ['Bomb capacity',200000,1.35,10,3,'']],
    [['Pickaxe damage',1500000,1.3,25,10,'% per statue'],['Bomb damage',1500000,1.3,25,15,'% per statue'],
     ['Pickaxe Omega Crit chance',7500000,1.35,10,1,'%'],['Bar output',7500000,1.35,10,.4,'%'],
     ['Vein spawn rate',7500000,1.35,10,4,'%']]
  ];
  function artifactPlan(s,levels,balance,reserve){
    const count=x=>Number.isSafeInteger(x)&&x>=0;
    const bonus=s.artifact_cap_increase,extra=s.artifact_tier4_cap_increase,ob=s.obelisk_level;
    if(![bonus,extra,ob].every(count))return {error:'Load a game export with both artifact cap bonuses and Obelisk level.'};
    if(![balance,reserve].every(count)||levels.length!==25||levels.some(x=>!Number.isSafeInteger(x)||x< -1))
      return {error:'Use whole PP amounts and whole levels. Use -1 for unknown levels.'};
    const spend=Math.max(0,balance-reserve);
    let offset=0;
    const tiers=[];
    for(const [tier,items] of artifacts.entries()){
      const rows=[];
      let owned=0,upgrade=0,unowned=0,unknown=0,raise=0;
      for(const [name,base,growth,limit,step,unit] of items){
        const level=levels[offset++],cap=limit+bonus+(tier===3?extra:0);
        if(level>cap)return {error:'Tier '+(tier+1)+' · '+name+' exceeds level '+cap+'. Check the export and entered levels.'};
        const price=l=>roundAmount(base*growth**(l-1),ob);
        if(!count(price(cap-1)))return {error:'Check exported cap increases. Prices exceed the supported precision.'};
        raise+=price(cap);
        if(level>0)owned++;
        if(level===-1)unknown++;
        let cost=0,affordable=0;
        if(level!==-1){
          for(let l=Math.max(1,level);l<cap;l++){
            cost+=price(l);
            if(level>0&&cost<=spend)affordable++;
          }
          if(level)upgrade+=cost;
          else unowned+=cost;
        }
        rows.push({name,level,cap,step,unit,cost:level<0?null:cost,affordable,
          next:level>0&&level<cap?price(level):null});
      }
      const base=[10,2000,150000,7500000][tier];
      const next=unknown||owned===items.length?null:base*2**owned;
      const summons=unknown?null:base*(2**items.length-2**owned);
      const total=unknown?null:summons+upgrade+unowned;
      if(!count(upgrade)||total!==null&&!count(total))return {error:'Total PP exceeds the supported precision.'};
      tiers.push({rows,owned,unknown,upgrade,next,summons,total,raise:Number.isSafeInteger(raise)?raise:null});
    }
    const total=tiers.some(t=>t.unknown)?null:tiers.reduce((sum,t)=>sum+t.total,0);
    if(total!==null&&!count(total))return {error:'Total PP exceeds the supported precision.'};
    const steps=[];
    tiers.forEach((t,i)=>t.rows.forEach(r=>{
      if(r.next!==null)steps.push({tier:i+1,name:r.name,cost:r.next});
    }));
    steps.sort((a,b)=>a.cost-b.cost);
    const upgrade=tiers.reduce((sum,t)=>sum+t.upgrade,0);
    const raise=tiers.every(t=>t.raise!==null)?tiers.reduce((sum,t)=>sum+t.raise,0):null;
    const shortage=total===null?null:Math.max(0,total+(reserve-balance));
    if(!count(upgrade)||!count(raise)||shortage!==null&&!count(shortage))return {error:'PP exceeds the supported precision.'};
    return {tiers,steps,spend,upgrade,total,shortage,raise};
  }
  function artifactCost(levels){
    return 10+levels.reduce((total,x)=>total+Math.max(0,x-1),0);
  }
  function idolCost(crafts,rarity){
    return Math.min(999,(rarity===5?10:1)*Math.max(1.05,1.1-crafts/3250)**crafts);
  }
  function idolBudget(prior,tier,stock,requested,room){
    if(![prior,tier,requested,room].every(x=>Number.isSafeInteger(x)&&x>=0)||
       tier>5||!Number.isFinite(stock)||stock<0||requested<1||requested>1000000||room>1000000)return null;
    // At 163 crafts the base has reached its floor and both prices are capped.
    function sum(count){
      let total=0,i=0;
      for(;i<count&&prior+i<163;i++)total+=idolCost(prior+i,tier);
      return total+(count-i)*999;
    }
    let low=0,high=room;
    while(low<high){
      const mid=Math.ceil((low+high)/2);
      if(sum(mid)<=stock)low=mid;
      else high=mid-1;
    }
    const cost=sum(Math.min(requested,room));
    return {cost,next:room?idolCost(prior,tier):null,affordable:low,left:stock-sum(low),
      shortage:Math.max(0,cost-stock),possible:requested<=room};
  }
  const cardCaps=[86,86,16,23,11,44,28,11,21,51];
  const categories=['Ore','Bar','Pet','Star','Drone','Fish','Arch','Legendary fish','Vein','Misc'];
  function gate(s,key,inventory){
    const levels=s.fishing_legendary_tribute_levels_array;
    const tribute=levels?.[7];
    const reached=(v,min)=>Number.isSafeInteger(v)&&v>=0?v>=min:null;
    const idol=(index,active)=>s.idols_array?.[index]>=1?active:reached(s.idols_array?.[index],1);
    switch(key){
      case 'Ore':case 'Bar':return [reached(tribute,2),'Laviathan tribute 2'];
      case 'Fish':case 'Legendary fish':return [reached(tribute,3),'Laviathan tribute 3'];
      case 'Drone':return [reached(inventory?.coalGate,1),'coal upgrade 11'];
      case 'Pet':return [reached(s.pet_skin_set_a_array?.[14],1),'Butterfly skin A'];
      case 'Vein':return [reached(s.skill_tree_nodes_array?.[53],1),'skill index 53'];
      case 'Star':return [reached(s.skill_tree_nodes_array?.[54],1),'skill index 54'];
      case 'Arch':{
        const a=reached(levels?.[9],3),b=reached(levels?.[10],3);
        return [idol(34,a||b?true:a===false&&b===false?false:null),'Hades and both tributes for Gibbous or Basker'];
      }
      case 'Misc':return [idol(24,reached(inventory?.generator,30)),'Hestia and generator level 30'];
      default:return [false,'no Infernal tier'];
    }
  }
  function infernal(s,counts){
    const total=counts.reduce((sum,c)=>sum+c,0);
    return [[.12,.02],[.12,.02],[.5,.002],[.2,.01],[.3,.002],[.08,.005],[.04,.002],[.2,.001],[.15,.01],[.02,0]]
      .map(([local,global],i)=>{
        const value=1+counts[i]*local+total*global;
        return {name:categories[i],value:s.infernal_card_multi*value,gain:(local+global)/value};
      });
  }
  function skinTotal(event,miner,pack){
    if(event.length!==12||miner.length!==13||![...event,...miner,pack].every(v=>Number.isSafeInteger(v)&&v>=0))return null;
    return event.filter(v=>v>0).length+miner.reduce((sum,v)=>sum+v,0)+Number(pack>=1);
  }
  function readProgress(rows){
    const data=new Map(rows.map(([section,key,v])=>[section+'.'+key,v]));
    const number=(section,key)=>{
      const value=data.get(section+'.'+key);
      if(value==null||value===''||!Number.isFinite(+value)||+value<0)throw Error('Missing '+key);
      return +value;
    };
    const levels=rows.filter(([section,key])=>section==='artifacts'&&/^artifact_\d+$/.test(key))
      .map(([section,key])=>number(section,key));
    if(!levels.length)throw Error('Missing artifact levels');
    const counts=categories.map(name=>{
      const list=rows.filter(([section,key])=>name==='Legendary fish'?
        section==='fish'&&key.startsWith('lvlCardLegoFish_'):
        section==='cards'&&key.startsWith('cards'+name+'_'));
      if(!list.length)throw Error('Missing cards');
      return list.filter(([, ,v])=>Number(v)>=4).length;
    });
    const optional=(section,key)=>data.has(section+'.'+key)?number(section,key):null;
    const series=(section,prefix,count)=>Array.from({length:count},(_,i)=>optional(section,prefix+i));
    function cardData(shards){
      const entries=[...categories,'Bomb'].map((name,i)=>{
        const lego=name==='Legendary fish';
        const prefix=shards?'polyShards':lego?'lvlCard':'cards';
        return [name,series(lego?'fish':'cards',prefix+(lego?'LegoFish':name)+'_',cardCaps[i]??13)];
      });
      for(const [key,count] of Object.entries({Essence:5,Orb:6,Rune:7,Spell:13})){
        entries.push([key,series('arcana',(shards?'shards':'cards')+key+'_',count)]);
      }
      return Object.fromEntries(entries);
    }
    const inventory={Gold:number('single_vars','gold'),gems:number('single_vars','gems'),ores:{},
      away:['banked_freebies','countdownTillFreebie','banked_lootbugs','lootbug_counter']
        .map(key=>optional('single_vars',key)),
      challengeProgress:optional('single_vars','challengeProgress'),
      coins:['','Extreme','Divine'].map(suffix=>optional('single_vars','challengeCoins'+suffix)),
      orionCard:optional('cards','cardsStar_13'),challenge:optional('single_vars','challengeID'),
      arch:{bank:optional('arch','arch_banked_attacks'),process:optional('single_vars','arch_process_banked_state'),
        founder:optional('single_vars','isFounder'),level:optional('arch','arch_lvl'),xp:optional('arch','arch_xp_gained'),
        started:optional('arch','arch_is_started'),stage:optional('arch','arch_current_stage'),highest:optional('arch','arch_highest_stage_ever'),
        ascension:optional('arch','arch_ascension_lvl'),points:series('arch','arch_stat_point_allocation_',7),
        upgrades:series('arch','lvl_arch_upg_',51),fragments:series('arch','fragment_',6)},
      fishingStarted:optional('fish','fish_is_started'),
      dockMeters:series('fish','dock_ticks_filled_',11),dockPowers:series('fish','dock_power_',11),
      minerSkins:rows.filter(([section,key])=>section==='skins'&&/^is_new_skin_unlocked_\d+$/.test(key))
        .map(([section,key])=>number(section,key)),
      blackHole:{level:optional('stars','lvlBlackHole'),indices:series('stars','BH_RES_INDEX_',3),
        variance:series('stars','BH_VARIANCE_',3)},
      skinCount:skinTotal(series('event','eventSuit_',12),series('skins','is_new_skin_unlocked_',13),
        optional('valuepacks','valuePack_10')),
      pp:optional('single_vars','pp'),
      artifacts:['','2','3','4'].flatMap(t=>series('artifacts'+t,'artifact'+t+'_',t?5:10)),
      gemUnlocks:series('gem_unlocks','gemUnlock_',4),
      bombUnlocks:[optional('gem_unlocks','gemUnlock_1'),optional('gem_unlocks','gemUnlock_2'),optional('single_vars','isFounder')],
      founderFrames:optional('single_vars','founder_counter'),
      chainStack:optional('single_vars','bombChainCount'),
      chainPaused:optional('single_vars','isChainBombPaused'),
      cherryPool:optional('single_vars','bombCherryCount'),
      bombCharges:series('bomb_stuff','bombCharges_',13),
      petXP:series('pets','pets_quest_exp_',16),petRanks:series('pets','pets_quest_lvl_',16),
      contractCount:optional('single_vars','contractsCompletedThisPrestige'),
      unlockedFloor:optional('single_vars','screensUnlocked'),floorProgress:optional('single_vars','screenProgressAm'),
      questCount:optional('single_vars','quests_complete_w4'),
      questDone:optional('single_vars','is_current_w4_quest_complete'),
      goldenGifts:optional('single_vars','golden_gifts'),
      pp:optional('single_vars','pp'),fuelStock:optional('single_vars','fuel'),
      arcana:{
        mining:series('arcana','upg_',34),
        timer:optional('arcana','wizard_exchangeTimer'),bank:optional('arcana','wizard_banked_resets'),
        tally:series('arcana','wizard_tally_',6),
        offers:Array.from({length:9},(_,i)=>({
          cooldown:optional('arcana','wizard_trade_onCooldown_'+i),
          reward:optional('arcana','wizard_trade_reward_amount_'+i),
          rarity:optional('arcana','wizard_trade_rarity_'+i),
          costs:Array.from({length:3},(_,j)=>{
            const key=i+'_'+j;
            return {type:optional('arcana','wizard_trade_cost_id_type_'+key),
              index:optional('arcana','wizard_trade_cost_id_index_'+key),
              amount:optional('arcana','wizard_trade_cost_amount_'+key)};
          })
        })),
        items:series('items','item_',30),stickers:series('stickers','stickers_',12),
        chests:[optional('chests','relicChests'),optional('single_vars','mythicChests'),
          optional('single_vars','divineChests'),optional('chests','chests'),optional('single_vars','crackers')],
        dronePoints:optional('single_vars','dronePoints'),lucky:optional('arch','arch_lucky_tokens'),
        started:optional('arcana','arcana_is_started'),unlocked:optional('arcana','arcana_altars_unlocked'),
        level:series('arcana','spell_lvl_',13),active:series('arcana','spell_active_time_',13),
        spell:series('arcana','upg_spell_',13),altar:series('arcana','upg_altar_',21),
        exchange:series('arcana','upg_exchange_',36),mana:optional('arcana','mana'),free:optional('arcana','arcana_free_casts'),
        runes:series('arcana','rune_',7),essence:series('arcana','essence_',5),orbs:series('arcana','orb_',6),
        pack44:optional('valuepacks','valuePack_44'),pack48:optional('valuepacks','valuePack_48'),
        claimed:optional('single_vars','new_obelisk_rewards_claimed')
      },
      legacy:optional('single_vars','isPlayer17ObOrHigher'),coalLevels:series('drone','coalUpgs_',16),
      itemsUsed:optional('single_vars','itemsUsedEver'),
      generator:optional('single_vars','lvlGenerator'),coal:optional('single_vars','coal'),
      coalElapsed:optional('single_vars','coalCounter'),
      cardLevels:cardData(false),shards:cardData(true),coalGate:optional('drone','coalUpgs_10'),
      pack35:optional('valuepacks','valuePack_35'),coalGrades:[6,11].map(i=>optional('drone','coalUpgs_'+i)),
      fuel:series('drone','droneFuelSecondsLeft_',11),droneXP:series('drone','droneExp_',11),
      stars:series('stars','starsCollected_',23),superStars:optional('stars','starsSuper'),
      veins:series('veins','vein_',21),fish:series('fish','fish_',44),
      offers:['','t2_'].flatMap(suffix=>Array.from({length:3},(_,i)=>({
        id:optional('fish','notice_fish_id_'+suffix+i),
        amount:optional('fish','notice_fish_amount_'+suffix+i),
        difficulty:optional('fish','notice_difficulty_'+suffix+i)
      }))),
      tokens:[optional('fish','fish_tokens'),optional('fish','fish_tokens_t2')],
      skills:optional('single_vars','skillpoints'),contracts:optional('single_vars','contractPoints')};
    for(const [section,key] of rows){
      if(section==='currencies'&&/^ore_\d+$/.test(key)){
        const name=materials[Number(key.slice(4))];
        if(name)inventory.ores[name]=number(section,key);
      }
      if(section==='currencies'&&/^bar_\d+$/.test(key)){
        const name=materials[Number(key.slice(4))];
        if(name)inventory[name]=number(section,key);
      }
    }
    return {inventory,counts,level:number('single_vars','lvl'),xp:number('single_vars','xp'),gems:number('single_vars','gems'),
      itemEarned:optional('chests','chestsEarnedThisRun'),itemMeter:optional('chests','chestDamageDoneTally'),
      earned:number('chests','relicsEarnedTotal'),meter:number('chests','relicChestDamageDone'),
      upgrades:artifactCost(levels)-10,
      crafts:Array.from({length:6},(_,i)=>number('arch','idol_crafts_of_this_rarity_'+i))};
  }
  return {skinTotal,oreCost,upgradeCost,materials,upgradeList,categories,cardCaps,gate,infernal,xpThreshold,prestige,prestigeRun,prestigeGates,prestigePointsPlan,gemShop,gemOrder,gemUpgrades,gemUnlocks,gemPlan,relicRequirement,itemRequirement,chestMeters,artifacts,artifactPlan,artifactCost,idolCost,idolBudget,readProgress};
})();
if(typeof module!=='undefined')module.exports=Progression;
