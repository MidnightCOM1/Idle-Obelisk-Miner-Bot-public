'use strict';
// Numeric projections from Android v2.2.66. No device or browser state.
const Progression=(()=>{
  // objMenu1New_Create_0: mining gate, cap, world, effect, unit, step.
  const regular=[
    [4, 10, 1, "Pickaxe Radius", "%", 8.0],
    [8, 10, 1, "Pickaxe Crit Chance", "%", 2.0],
    [12, 10, 1, "Double Craft Chance", "%", 2.0],
    [16, 10, 1, "Triple Rock Chance", "%", 1.0],
    [20, 10, 1, "Bomb Damage", "%", 20.0],
    [24, 10, 1, "Ore Sell Price", "%", 10.0],
    [28, 5, 1, "Pickaxe Crit Damage", "%", 5.0],
    [32, 10, 1, "Pickaxe Damage", "%", 10.0],
    [36, 10, 1, "Free Bomb Chance", "%", 1.0],
    [40, 10, 1, "Upgrade Gold Prices", "%", 5.0],
    [44, 10, 1, "Pickaxe Crit Chance", "%", 2.0],
    [48, 10, 1, "Pickaxe Damage", "%", 15.0],
    [52, 10, 1, "Pickaxe Attack Speed", "%", 2.0],
    [56, 5, 1, "Pickaxe Crit Damage", "%", 6.0],
    [60, 10, 1, "Bomb Recharge Rate", "%", 1.0],
    [62, 10, 1, "Pickaxe Damage", "%", 20.0],
    [65, 10, 1, "Bomb Damage", "%", 40.0],
    [68, 10, 1, "Bomb Crit Damage", "%", 8.0],
    [70, 10, 1, "Pickaxe Super Crit Chance", "%", 1.0],
    [72, 10, 1, "Pickaxe Attack Speed", "%", 2.0],
    [75, 3, 1, "Increase Upgrade Caps", "", 1.0],
    [78, 10, 1, "Pickaxe Damage", "%", 28.0],
    [80, 10, 1, "Bomb Crit Damage", "%", 12.0],
    [82, 5, 1, "Pickaxe Super Crit Damage", "%", 10.0],
    [85, 10, 1, "Pickaxe Crit Chance", "%", 2.0],
    [88, 15, 1, "Pickaxe Damage", "%", 35.0],
    [90, 10, 1, "Obelisk Armor", "%", 2.0],
    [92, 10, 1, "Pickaxe Ultra Crit Chance", "%", 1.0],
    [95, 10, 1, "Meter Fill Rate", "x", 2.0],
    [98, 10, 1, "Bomb Ultra Crit Chance", "%", 1.0],
    [100, 10, 1, "Triple Craft Chance", "%", 1.0],
    [102, 10, 1, "P.Dmg Per Card Owned", "%", 1.0],
    [105, 44, 2, "Bomb Damage", "%", 25.0],
    [110, 15, 2, "Pickaxe Super Crit Chance", "%", 1.0],
    [115, 10, 2, "Golden Vein Chance", "%", 0.5],
    [120, 94, 2, "P.Dmg Per Statue Owned", "%", 5.0],
    [125, 94, 2, "Experience Gain", "%", 15.0],
    [130, 10, 2, "Pickaxe Ultra Crit Chance", "%", 1.0],
    [135, 10, 2, "Bar Output Multiplier", "%", 1.0],
    [140, 10, 2, "P.Omega Crit Chance", "%", 1.0],
    [145, 15, 2, "Bomb Ultra Crit Chance", "%", 1.0],
    [150, 15, 2, "Lootbug Loot Multi", "%", 1.0],
    [155, 94, 2, "P.Dmg Per Statue Owned", "%", 8.0],
    [160, 3, 2, "Increase Upgrade Caps", "", 1.0],
    [165, 44, 2, "Pickaxe Damage", "x", 0.02],
    [170, 44, 2, "Bomb Damage", "x", 0.02],
    [175, 14, 2, "Triple Contract Ch.", "%", 0.5],
    [180, 14, 2, "10x Super Star Ch.", "%", 0.1],
    [185, 44, 2, "Fuel Save Chance", "%", 0.15],
    [190, 44, 2, "P.Dmg Per Poly Card", "%", 2.0],
    [195, 24, 2, "Rainbow Vein Chance", "%", 0.25],
    [200, 34, 2, "Rainbow Floor Multi", "%", 0.5],
    [205, 44, 3, "Pickaxe Damage", "x", 0.04],
    [210, 44, 3, "Bomb Damage", "x", 0.04],
    [215, 24, 3, "Golden Floor Multi", "%", 1.0],
    [220, 44, 3, "Pet Level Chance", "%", 0.12],
    [225, 44, 3, "10x Craft Chance", "%", 0.1],
    [230, 44, 3, "Bomb Omega Crit Chance", "%", 1.0],
    [235, 44, 3, "Golden Vein Multi", "%", 1.0],
    [240, 44, 3, "Galactic Rainbow Ch.", "%", 0.1],
    [245, 44, 3, "Pick & Bomb Damage", "x", 0.06],
    [250, 44, 3, "Golden Ore Multi", "%", 2.0],
    [255, 44, 3, "Star Supergiant Ch.", "%", 0.1],
    [260, 44, 3, "Base Game Speed", "%", 0.1],
    [265, 44, 3, "Fishing Drone Base Power", "", 0.1],
    [270, 44, 3, "Fuel Duration", "%", 0.15],
    [275, 44, 3, "Super Star Supergiant Multi", "%", 0.2],
    [280, 44, 3, "Rainbow Vein Multi", "%", 2.0],
    [285, 44, 3, "Pet Skin Level Up Chance", "%", 0.1],
    [290, 44, 3, "Polychrome Ore Card Multi", "x", 0.05],
    [295, 44, 3, "100x Craft Chance", "%", 0.03],
    [300, 44, 3, "Freebie Timer", "s", 1.0],
    [305, 44, 4, "Pickaxe Damage", "x", 0.1],
    [310, 44, 4, "Bomb Damage", "x", 0.1],
    [315, 44, 4, "Galactic Rainbow Chance", "%", 0.15],
    [320, 44, 4, "Vein Income Multiplier", "%", 0.45],
    [325, 44, 4, "Star Supergiant Multi", "%", 0.3],
    [330, 44, 4, "Rainbow Portal Multi", "%", 0.5],
    [335, 44, 4, "Lootfrog Loot Multi", "%", 0.4],
    [340, 44, 4, "Super Stonks Chance", "%", 0.02],
    [345, 44, 4, "Pickaxe & Bomb Damage", "x", 0.08],
    [350, 44, 4, "Golden Void Portal Chance", "%", 0.1],
    [355, 44, 4, "Prismatic Floor Chance", "%", 0.1],
    [360, 44, 4, "Prismatic Floor Multi", "%", 0.5],
    [365, 44, 4, "Pickaxe & Bomb Damage", "x", 0.1],
    [370, 44, 4, "Big Frog Chance", "%", 0.02],
    [375, 44, 4, "Rainbow Floor Multi", "%", 0.15],
    [380, 44, 4, "Void Portal Chance", "%", 0.1],
    [385, 44, 4, "Star Radiant Chance", "%", 0.08],
    [390, 44, 4, "Galactic Floor Multi", "%", 0.2],
    [395, 44, 4, "Ultra Stonks Chance", "%", 0.03],
    [400, 44, 4, "All Void Portal Multis", "%", 0.1],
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
  function xpThreshold(level){
    let xp=0,step=50;
    for(let i=1;i<level;i++){
      xp+=step;
      step=Math.round(step*1.2);
    }
    return xp;
  }
  function prestige(level,multiplier,obelisk){
    if(level<20)return 0;
    const base=Math.floor(12*1.084**(level-10)*(1+.05*Math.max(0,level-200)));
    const value=base*multiplier;
    if(obelisk<=25&&value%1===.5)return Math.floor(value)+Math.floor(value)%2;
    return Math.round(value);
  }
  function gemShop(s){
    const costs=[200,300,650,850,225,250];
    const caps=[10,s.worlds_unlocked<2?2:5,5,2,10,2];
    const names=['Pickaxe damage','Chest meter','Items per chest','Ore sell price','Bomb damage & capacity','Banked freebies'];
    return [0,4,5,1,2,3].map(id=>{
      const level=s.gem_upgrades_array?.[id],cap=caps[id]+s.gem_upgrade_cap_increase;
      const left=Math.max(0,cap-level),price=costs[id];
      return {id,name:names[id],level,price,left,cap,cost:left*price};
    });
  }
  function relicRequirement(earned){
    return earned===0?1000:4000*1.12**earned+(1000+175*earned)*earned;
  }
  function artifactCost(levels){
    return 10+levels.reduce((total,x)=>total+Math.max(0,x-1),0);
  }
  function idolCost(crafts,rarity){
    return Math.min(999,(rarity===5?10:1)*Math.max(1.05,1.1-crafts/3250)**crafts);
  }
  const categories=['Ore','Bar','Pet','Star','Drone','Fish','Arch','Legendary fish','Vein','Misc'];
  function infernal(s,counts){
    const total=counts.reduce((sum,c)=>sum+c,0);
    return [[.12,.02],[.12,.02],[.5,.002],[.2,.01],[.3,.002],[.08,.005],[.04,.002],[.2,.001],[.15,.01],[.02,0]]
      .map(([local,global],i)=>{
        const value=1+counts[i]*local+total*global;
        return {name:categories[i],value:s.infernal_card_multi*value,gain:(local+global)/value};
      });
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
    return {counts,level:number('single_vars','lvl'),xp:number('single_vars','xp'),gems:number('single_vars','gems'),
      earned:number('chests','relicsEarnedTotal'),meter:number('chests','relicChestDamageDone'),
      upgrades:artifactCost(levels)-10,
      crafts:Array.from({length:6},(_,i)=>number('arch','idol_crafts_of_this_rarity_'+i))};
  }
  return {upgradeList,categories,infernal,xpThreshold,prestige,gemShop,relicRequirement,artifactCost,idolCost,readProgress};
})();
if(typeof module!=='undefined')module.exports=Progression;
