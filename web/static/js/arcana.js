'use strict';
// Arcanist tables and callbacks from the Android v2.2.66 build.
const Arcana=(()=>{
  const spells=[
    {"name":"Runic Surge","gate":null,"mana":1,"runes":{"Ash":5,"Brine":1},"duration":300,"active":15,"passive":1,"activeLabel":"Drone Experience Gain","passiveLabel":"Essence Shiny Chance","base":2000,"currency":0},
    {"name":"Rainbow Rift","gate":null,"mana":3,"runes":{"Ash":16,"Brine":8},"duration":300,"active":20,"passive":1,"activeLabel":"Rainbow Portal Multi","passiveLabel":"Void Portal Chance","base":3500,"currency":1},
    {"name":"Manaflow","gate":null,"mana":4,"runes":{"Brine":15,"Chasm":5},"duration":480,"active":25,"passive":15,"activeLabel":"Mana Regeneration","passiveLabel":"Mana Capacity","base":2500,"currency":2},
    {"name":"Radiancy","gate":["blackHole",19],"mana":4,"runes":{"Ash":25,"Brine":10},"duration":360,"active":3,"passive":10,"activeLabel":"Star Radiant Chance","passiveLabel":"Star Radiant Multi","base":4000,"currency":0},
    {"name":"Prismism","gate":["blackHole",22],"mana":3,"runes":{"Ash":12,"Brine":12},"duration":400,"active":7,"passive":15,"activeLabel":"Prismatic Floor Chance","passiveLabel":"Rune Craft Multi","base":2750,"currency":1},
    {"name":"Veinboyant","gate":["exchange",11],"mana":3,"runes":{"Ash":20,"Brine":10},"duration":360,"active":5,"passive":15,"activeLabel":"Rainbow Vein Chance","passiveLabel":"Rainbow Vein Multi","base":4000,"currency":1},
    {"name":"Diggy Diggy Hole","gate":["exchange",17],"mana":4,"runes":{"Brine":15,"Chasm":10},"duration":200,"active":120,"passive":15,"activeLabel":"Pickaxe Damage","passiveLabel":"Arch Fragment Gain","base":4000,"currency":2},
    {"name":"Blue Giant","gate":["superStar",21],"mana":5,"runes":{"Chasm":30,"Drift":5},"duration":220,"active":3,"passive":10,"activeLabel":"Super Star Supergiant Chance","passiveLabel":"All Supergiant Multi","base":10000,"currency":2},
    {"name":"Draconic Hoard","gate":["challenge",47],"mana":7,"runes":{"Ash":80,"Drift":20},"duration":180,"active":25,"passive":5,"activeLabel":"Golden Ore Multi","passiveLabel":"Gems From Freebie","base":8500,"currency":3},
    {"name":"Rainbow Road","gate":["workshop",36],"mana":5,"runes":{"Drift":20,"Echo":15},"duration":240,"active":12,"passive":6,"activeLabel":"Rainbow Ore Multi","passiveLabel":"Rainbow Ore Chance","base":5500,"currency":4},
    {"name":"Party Fever","gate":["blackHole",28],"mana":6,"runes":{"Brine":75,"Echo":15},"duration":200,"active":5,"passive":3,"activeLabel":"Gleaming Vein Chance","passiveLabel":"Party Wizard Multi","base":6500,"currency":4},
    {"name":"Bomb's Blessing","gate":["exchange",24],"mana":7,"runes":{"Chasm":40,"Drift":25},"duration":160,"active":2.5,"passive":3,"activeLabel":"All Floor Multi","passiveLabel":"Bomb Recharge Speed","base":9500,"currency":3},
    {"name":"Bug Magnet","gate":["coal",15],"mana":3,"runes":{"Brine":40,"Drift":10},"duration":280,"active":9,"passive":10,"activeLabel":"Coal Production","passiveLabel":"Banked Lootbug Cap","base":12500,"currency":1}
  ];
  const altars=[
    {"name":"Ash","essence":"Soft","travel":60,"unlockRunes":[],"orbIds":[0,0,0],"price":[3,4,10],"craftCostStep":3},
    {"name":"Brine","essence":"Soft","travel":90,"unlockRunes":[1000],"orbIds":[0,0,1],"price":[4,5,10],"craftCostStep":3},
    {"name":"Chasm","essence":"Dense","travel":120,"unlockRunes":[5000,2500],"orbIds":[0,1,2],"price":[5,6,10],"craftCostStep":3},
    {"name":"Drift","essence":"Dense","travel":150,"unlockRunes":[20000,15000,10000],"orbIds":[1,2,3],"price":[7,8,11],"craftCostStep":4},
    {"name":"Echo","essence":"Jagged","travel":180,"unlockRunes":[0,100000,75000,25000],"orbIds":[2,3,4],"price":[9,10,12],"craftCostStep":4},
    {"name":"Flora","essence":"Necrotic","travel":210,"unlockRunes":null,"orbIds":[3,4,5],"price":[11,12,13],"craftCostStep":5},
    {"name":"Ghost","essence":"Chromatic","travel":240,"unlockRunes":null,"orbIds":[4,5,5],"price":[13,14,15],"craftCostStep":5}
  ];
  const orbs=['White','Green','Purple','Orange','Red','Yellow'];
  function gate(i,s,inventory){
    const [type,index]=spells[i].gate??[];
    if(!type)return 'Start Arcana';
    if(type==='blackHole')return 'Black Hole '+index+' · '+((s.black_hole_level??0)>=index?'met':'required');
    const [name,list]={
      exchange:['Exchange',inventory?.arcana.exchange],superStar:['Super Star',s.stars_super_star_upgrades_array],
      challenge:['Challenge',s.challenge_upgrades_array],workshop:['Workshop',s.workshop_array],coal:['Coal',inventory?.coalLevels]
    }[type];
    return name+' #'+(index+1)+' · '+(list?.[index]==null?'check level':list[index]>=1?'met':'required');
  }
  function spell(i,s,level,upgrade,tier,pack,exchange,claimed){
    const r=spells[i],u=1+.05*upgrade;
    const power=(1+.05*pack)*(s.pet_skin_set_b_array?.[15]?1+.015*(1+(s.pet_quest_array?.[15]??0)):1)
      *(1+.005*exchange)*(s.black_hole_level>=30?1.1:1)*(1+.0025*(s.stars_star_level_array?.[22]??0))
      *(1+.04*(s.challenge_upgrades_array?.[50]??0))*(claimed>=72?1.05:1);
    const scale=power*u*(1+.05*level)*[1,1.1,1.2,1.35][tier];
    const duration=r.duration*u*(1+.1*pack);
    const chance=u*(1+.1*pack)*(1+.0075*(s.workshop_array?.[35]??0));
    const rolls=l=>Math.max(1,Math.floor(50*(l+1)/chance));
    const mean=level>=50?Infinity:rolls(level);
    let toCap=0;
    for(let l=level;l<50;l++)toCap+=rolls(l);
    const prices=Array.from({length:10-upgrade},(_,k)=>Math.round(r.base*1.25**(upgrade+k)));
    return {duration,active:r.active*scale,passive:r.passive*scale,mean,toCap,prices};
  }
  function budget(i,mana,free,runes,count){
    const row=spells[i];
    const costs=[['Mana',row.mana,mana]];
    altars.forEach(({name},j)=>{
      if(row.runes[name])costs.push([name,row.runes[name],runes[j]]);
    });
    const paid=Math.max(0,count-free);
    return {available:free+Math.min(...costs.map(([,cost,stock])=>Math.floor(stock/cost))),
      costs:costs.map(([name,cost,stock])=>({name,cost,total:paid*cost,missing:Math.max(0,paid*cost-stock)}))};
  }
  function altar(i,s,levels,tier,pack,exchange,poly,passive){
    const r=altars[i],load=1+levels[0],travel=r.travel*(1-.05*levels[1]);
    const cycle=2*travel+2;
    const multi=[1,1.15,1.3,1.5+.02*poly][tier]*(1+.1*pack)*(1+.01*exchange)
      *(1+.005*(s.contracts_array?.[32]??0))*(1+passive/100);
    const reward=Math.round(load*(1+.2*levels[2])*multi);
    const perHour=3600*s.game_speed_multi/cycle;
    return {load,travel,cycle,reward,hour:perHour*reward,consumption:perHour*load};
  }
  const caps=[25,10,10];
  function shop(i,levels){
    const r=altars[i],totals=orbs.map(()=>0);
    const rows=levels.map((level,j)=>{
      const step=j===2?r.craftCostStep:0,remaining=caps[j]-level;
      const price=r.price[j]+level*step;
      const total=remaining*price+step*remaining*(remaining-1)/2;
      totals[r.orbIds[j]]+=total;
      return {orb:r.orbIds[j],price:remaining?price:0,total};
    });
    return {rows,totals};
  }
  return {spells,altars,orbs,caps,gate,spell,budget,altar,shop};
})();
if(typeof module!=='undefined')module.exports=Arcana;
