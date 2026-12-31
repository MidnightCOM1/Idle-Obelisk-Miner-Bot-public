'use strict';
// objMenu20Stars_Create_0, Android v2.2.66.
const Telescope=(()=>{
  const veins='Stone Magma Virtual Space Cloud Atomic Deepsea Beach Valley Jungle Volcano Jurassic Roman Industrial Warfront Neon Wonderland Pirate Arabian Enchanted Candyland'.split(' ');
  const upgrades=[
    {"index":0,"name":"Upgrade Telescope","base":3500,"growth":1.25,"cap":23,"telescope":0,"veinIds":[0,1,2,3,6,5,4,7,5,8,4,7,8,11,12,13,14,15,16,19,20,20,19],"superStars":{"4":10,"8":100,"11":500},"overrides":{"0":1,"1":1,"18":25000000000000,"19":250000000000000000,"20":500000000000000000,"21":1e+21,"22":2.5e+23},"cumulativeFactors":{"14":14,"15":3,"16":3,"17":3},"perLevel":"+1"},
    {"index":1,"name":"Auto-catch Stars","base":5500,"growth":1.25,"cap":15,"telescope":0,"veinIds":[2,4,6,1,3,5,7,1,8,6,4,3,1,5,6],"superStars":{"4":10,"9":25,"14":50},"perLevel":"+3%"},
    {"index":2,"name":"Star Spawn Rate","base":6500,"growth":1.25,"cap":20,"telescope":0,"veinIds":[1,3,4,2,1,6,4,8,3,1,6,7,4,8,7,3,5,2,1,6],"superStars":{"4":10,"9":25,"14":50},"perLevel":"+5%"},
    {"index":3,"name":"Double Star Chance","base":7500,"growth":1.25,"cap":20,"telescope":0,"veinIds":[3,1,4,2,1,5,6,3,5,8,7,6,4,2,5,3,1,6,7,8],"superStars":{"4":10,"9":25,"14":50},"perLevel":"+5%"},
    {"index":4,"name":"Super Star Spawn Rate","base":9500,"growth":1.25,"cap":20,"telescope":0,"veinIds":[4,2,5,1,6,4,7,4,3,8,2,4,7,5,3,4,8,3,1,7,8,6,12,13,9],"superStars":{"4":10,"9":25,"14":50},"extraCapFrom":8,"fromLevel20Factor":250,"perLevel":"+2%"},
    {"index":5,"name":"Star Supernova Chance","base":50000,"growth":1.3,"cap":20,"telescope":10,"veinIds":[5,7,3,8,6,1,4,2,6,3,7,8,5,2,0,4,7,6,8,4,11,12,13,14,15],"superStars":{"4":50,"9":125,"14":250},"extraCapFrom":8,"fromLevel20Factor":25,"perLevel":"+0.5%"},
    {"index":6,"name":"Super Star 10x Chance","base":95000,"growth":1.3,"cap":20,"telescope":12,"veinIds":[6,7,8,9,10,8,9,10,9,10,9,10,9,10,9,10,9,10,9,10,9,10,9,10,15],"superStars":{},"extraCapFrom":8,"fromLevel20Factor":25,"perLevel":"+0.2%"},
    {"index":7,"name":"Star Supergiant Chance","base":1000000,"growth":1.3,"cap":20,"telescope":14,"veinIds":[11,9,6,12,10,11,13,8,9,12,10,13,11,6,8,12,13,11,10,13,11,12,13,14,15],"superStars":{},"extraCapFrom":8,"fromLevel20Factor":5,"perLevel":"+0.2%"},
    {"index":8,"name":"Capper Upper","base":500000001,"growth":1.3,"cap":5,"telescope":17,"veinIds":[11,12,13,14,15],"superStars":{},"perLevel":"+1"},
    {"index":9,"name":"Super Star Supergiant Chance","base":35000000000,"growth":1.3,"cap":20,"telescope":18,"veinIds":[10,11,12,13,9,10,11,12,13,9,10,11,12,13,9,10,11,12,13,14],"superStars":{},"perLevel":"+0.15%"},
    {"index":10,"name":"All Star Multiplier","base":60000000000,"growth":1.45,"cap":30,"telescope":18,"veinIds":[13,14,11,12,13,14,15,12,13,14,15,11,12,14,11,12,13,15,11,12,14,7,15,14,13,12,6,15,14,15],"superStars":{},"perLevel":"+0.01x"},
    {"index":11,"name":"Super Star Radiant Chance","base":10000000000000,"growth":1.45,"cap":25,"telescope":19,"veinIds":[16,16,16,16,16,17,16,17,16,17,18,17,16,17,16,18,17,16,17,16,18,17,16,17,16],"superStars":{},"perLevel":"+0.15%"},
    {"index":12,"name":"Star Radiant Multi","base":5000000000000000000,"growth":1.35,"cap":25,"telescope":20,"veinIds":[19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19],"superStars":{},"perLevel":"+1%"},
    {"index":13,"name":"Novagiant Combo Multi","base":10000000000000000000,"growth":1.3,"cap":30,"telescope":21,"veinIds":[20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20],"superStars":{},"perLevel":"+1.5%"},
    {"index":14,"name":"Super Star Radiant Multi","base":5e+21,"growth":1.3,"cap":30,"telescope":22,"veinIds":[19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19],"superStars":{},"perLevel":"+1.5%"},
    {"index":15,"name":"All Supergiant Multi","base":3e+22,"growth":1.3,"cap":30,"telescope":23,"veinIds":[20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20],"superStars":{},"perLevel":"+0.75%"},
    {"index":0,"name":"Rainbow Vein Chance +1%","base":15,"growth":1.3,"cap":10,"telescope":0,"previous":0,"perLevel":"+1%"},
    {"index":1,"name":"Double Contract Points +2%","base":20,"growth":1.3,"cap":10,"telescope":0,"previous":5,"perLevel":"+2%"},
    {"index":2,"name":"Experience Gain +25%","base":25,"growth":1.3,"cap":10,"telescope":0,"previous":5,"perLevel":"+25%"},
    {"index":3,"name":"Item Duration +3%","base":30,"growth":1.3,"cap":10,"telescope":0,"previous":5,"perLevel":"+3%"},
    {"index":4,"name":"Base Game Speed +2%","base":150,"growth":1.3,"cap":10,"telescope":0,"previous":5,"perLevel":"+2%"},
    {"index":5,"name":"Star Level Caps +1","base":1500,"growth":4.6,"cap":2,"telescope":0,"previous":5,"perLevel":"+1"},
    {"index":6,"name":"Aries, Gemini, Cancer Cap +2","base":2000,"growth":1.75,"cap":3,"telescope":0,"previous":2,"perLevel":"+2"},
    {"index":7,"name":"Virgo, Aqua, Ophi Cap +1","base":3500,"growth":1.75,"cap":3,"telescope":0,"previous":3,"overrides":{"2":9750},"perLevel":"+1"},
    {"index":8,"name":"Supergiant Star Multiplier","base":3000,"growth":1.3,"cap":20,"telescope":14,"previous":3,"perLevel":"+10%"},
    {"index":9,"name":"Golden Ore Multiplier","base":50000,"growth":1.25,"cap":15,"telescope":17,"previous":15,"perLevel":"+0.06x"},
    {"index":10,"name":"Banked Freebies & Lootbugs","base":100000,"growth":1.3,"cap":5,"telescope":17,"previous":5,"perLevel":"+1"},
    {"index":11,"name":"Elixir & Void Grade Cap","base":175000,"growth":1.3,"cap":5,"telescope":17,"previous":5,"perLevel":"+2"},
    {"index":12,"name":"Unlock The Black Hole","base":2500000,"growth":1.3,"cap":1,"telescope":18,"previous":5,"perLevel":"Unlock"},
    {"index":13,"name":"Lootbug Loot Multiplier","base":875000,"growth":1.35,"cap":20,"telescope":18,"previous":1,"perLevel":"+1.5%"},
    {"index":14,"name":"Novagiant Combo Multiplier","base":1150000,"growth":1.35,"cap":15,"telescope":18,"previous":5,"perLevel":"+2%"},
    {"index":15,"name":"Fish Income Multiplier","base":1350000,"growth":1.35,"cap":15,"telescope":18,"previous":5,"perLevel":"+1.25%"},
    {"index":16,"name":"Galactic Floor Chance","base":2750000,"growth":1.3,"cap":20,"telescope":19,"previous":5,"perLevel":"+0.25%"},
    {"index":17,"name":"Golden Ore Chance","base":3500000,"growth":1.3,"cap":20,"telescope":19,"previous":5,"perLevel":"+0.3%"},
    {"index":18,"name":"Star Radiant Chance","base":4750000,"growth":1.3,"cap":20,"telescope":19,"previous":5,"perLevel":"+0.1%"},
    {"index":19,"name":"Galactic Portal Multi","base":425000000,"growth":1.3,"cap":20,"telescope":20,"previous":5,"growthPerLevel":0.01,"perLevel":"+2%"},
    {"index":20,"name":"Arcanist Mana Regen","base":875000000,"growth":1.3,"cap":20,"telescope":21,"previous":5,"growthPerLevel":0.01,"perLevel":"+1.25%"},
    {"index":21,"name":"Unlock Spell: Blue Giant","base":10000000000,"growth":1.3,"cap":1,"telescope":21,"previous":5,"growthPerLevel":0.01,"perLevel":"Unlock"}
  ];
  function price(row,level){
    let raw=row.base*(row.growth+(row.growthPerLevel??0)*level)**level;
    for(const [gate,factor] of Object.entries(row.cumulativeFactors??{})){
      if(level>=+gate)raw*=factor;
    }
    if(level>=20)raw*=row.fromLevel20Factor??1;
    const cost=Math.round(row.overrides?.[level]??raw);
    if(!row.veinIds)return {'Super Stars':cost};
    const result={[veins[row.veinIds[level]]+' veins']:cost};
    if(row.superStars[level])result['Super Stars']=row.superStars[level];
    return result;
  }
  function plan(s,row,steps){
    const regular=s.stars_regular_upgrades_array;
    const levels=row.veinIds?regular:s.stars_super_star_upgrades_array;
    const level=levels[row.index],cap=row.cap+(regular[row.extraCapFrom]??0);
    const target=Math.min(level+steps,cap),costs={},gates=[];
    if(regular[0]<row.telescope)gates.push('Telescope '+row.telescope);
    if(row.previous>0&&levels[row.index-1]<row.previous)gates.push('Previous upgrade Lv '+row.previous);
    for(let i=level;i<target;i++){
      for(const [k,v] of Object.entries(price(row,i)))costs[k]=(costs[k]??0)+v;
    }
    return {level,cap,target,costs,gates,next:level>=cap?null:price(row,level)};
  }
  return {veins,upgrades,price,plan};
})();
if(typeof module!=='undefined')module.exports=Telescope;
