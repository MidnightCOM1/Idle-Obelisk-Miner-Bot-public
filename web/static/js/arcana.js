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
    const perHour=3600/cycle;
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
  // tickArcanistTime adds the regeneration multiplier once per game minute.
  // Split the forecast at the end of the current Manaflow effect.
  function mana(s,{stock,seconds,exchange,card,flow,target,hours}){
    const bh=s.black_hole_level>=27;
    const cap=Number(((100+6*exchange+2*(s.stars_star_level_array?.[21]??0))*(bh?1.35:1)
      *(1+flow.passive/100)*card).toPrecision(15));
    const base=(1+.0125*(s.stars_super_star_upgrades_array?.[20]??0))
      *(s.skill_tree_nodes_array?.[66]>=1?1.1:1)*(1+.01*exchange)*(bh?1.15:1)/60;
    const boost=base*(1+flow.active/100);
    const current=Math.min(cap,stock);
    const timeTo=value=>{
      if(value>cap)return Infinity;
      const need=Math.max(0,value-current);
      return (Math.min(seconds,need/boost)+Math.max(0,need-boost*seconds)/base);
    };
    const t=hours*3600;
    const potential=Math.min(t,seconds)*boost+Math.max(0,t-seconds)*base;
    return {cap,baseHour:base*3600,nowHour:(seconds>0?boost:base)*3600,
      end:Math.min(cap,current+potential),waste:Math.max(0,current+potential-cap),
      full:timeTo(cap),ready:timeTo(target),potential};
  }
  // Spend as soon as the chosen spell is affordable, across many tank refills.
  function spend(s,i,need,x,runes){
    const [stock,seconds,hours,,exchange,tier,infernal,level,upgrade,spellCard,pack,power,claimed]=x;
    if(!spells[i]||!Number.isSafeInteger(need)||need<0||x.length!==13||
       !x.every((v,j)=>v>=0&&([0,1,2,6].includes(j)?Number.isFinite(v):Number.isSafeInteger(v)))||
       tier>4||infernal<1||level>50||upgrade>10||spellCard>3||pack>1||
       runes.length!==5||!runes.every(v=>Number.isSafeInteger(v)&&v>=0))return null;
    const flow=spell(2,s,level,upgrade,spellCard,pack,power,claimed);
    const cost=spells[i].mana,casts=Math.ceil(need/cost),total=casts*cost;
    const pool=mana(s,{stock,seconds,exchange,card:[1,1.02,1.04,1.07,1+.07*infernal][tier],flow,target:cost,hours});
    const initial=Math.min(pool.cap,stock),missing=Math.max(0,total-initial);
    const boosted=pool.nowHour/3600,base=pool.baseHour/3600;
    if(!(base>0&&boosted>0&&Number.isFinite(base+boosted+pool.cap+pool.potential)))return null;
    const wait=casts&&cost>pool.cap?Infinity:
      Math.min(seconds,missing/boosted)+Math.max(0,missing-seconds*boosted)/base;
    const possible=cost>pool.cap?0:Math.floor((initial+pool.potential)/cost+1e-10);
    return {casts,total,wait,possible,hours,cost,runes:budget(i,initial,0,runes,casts).costs.slice(1)};
  }
  function orbGoal(need,reward,slots){
    if(![need,reward,slots].every(Number.isSafeInteger)||need<0||reward<1||slots<0||slots>3)return null;
    const trades=Math.ceil(need/reward);
    return {trades,boards:Math.ceil(trades/(6+slots)),total:trades*reward};
  }
  function wizard(slots,timer,bank,elapsed,hours,tally){
    const count=6+slots,interval=7200-120*timer,cap=15;
    const t=elapsed+hours*3600;
    const ticks=Math.floor(t/interval);
    const unlocked=tally.map((v,i)=>i===0||tally[i-1]>=(i===1?100:150));
    return {count,interval,next:Math.max(0,interval-elapsed),
      full:Math.max(0,(cap-bank)*interval-elapsed),bank:Math.min(cap,bank+ticks),
      lost:Math.max(0,bank+ticks-cap),after:interval-t%interval,unlocked,
      gaps:tally.slice(0,5).map((v,i)=>Math.max(0,(i===0?100:150)-v))};
  }
  // Aggregate identical currency requirements before checking a trade.
  function offer(costs){
    const rows=new Map();
    for(const {key,name,amount,stock} of costs){
      if(amount===0)continue;
      if(amount==null||key==null)return {state:'Incomplete',rows:[]};
      const row=rows.get(key)??{name,amount:0,stock};
      row.amount+=amount;
      rows.set(key,row);
    }
    const items=[...rows.values()];
    return {rows:items,state:!items.length||items.some(c=>c.stock==null)?'Check in game':
      items.some(c=>c.stock<c.amount)?'Shortfall':'Affordable'};
  }
  // Display order differs from the saved ID. Gates refer to the preceding
  // display row, while all level lookups use the ID.
  const exchange=[
    [0,"Exchange Wizards +1",0,3,8,0,2500,1],
    [1,"Wizard Refresh Timer -2 Minutes",0,30,9,13,500,1],
    [12,"Essence Damage +1 Per Arcanist Card Tier Owned",3,1,0,7,10000000000000,1],
    [2,"Rainbow Floor Multi +2%",1,20,8,0,250,1.3],
    [3,"Lootbug Banked Cap +1",5,10,6,0,1e+25,1.3],
    [4,"Golden Portal Chance +0.20%",3,25,8,1,175,1.3],
    [5,"Star Supergiant Multi +1%",5,25,0,19,25000000000000,1.3],
    [6,"Wizard Loot Multi +3%",3,10,7,0,750,1.25],
    [10,"Gemini Star Cap +2",3,10,11,0,500000000,1.3],
    [11,"Unlock Spell: Veinboyant",5,1,2,0,5e+22,1.25],
    [7,"Prismatic Floor Chance +0.50%",1,15,8,2,500,1.3],
    [8,"Shiny Fish Multiplier +2%",5,20,0,10,100000000000000,1.3],
    [9,"Rune Craft Multi +1%",5,15,7,1,500,1.25],
    [13,"All Portal Multi +0.5%",5,10,9,8,20000,1.3],
    [14,"Aphrodite Idol Cap +100",1,10,3,5,20000,1.3],
    [15,"Gleaming Vein Chance +7.50%",3,1,8,0,60000,1],
    [16,"Tier 1 Notice Upgrade Cap +1",1,5,19,0,15000000,1.3],
    [17,"Unlock Spell: Diggy Diggy Hole",2,1,1,49,2e+45,1],
    [18,"Mana Capacity +6 / Mana Regeneration +1%",1,15,7,2,450,1.25],
    [19,"Party Wizard Multi +3%",3,20,18,64,5.5e+38,1.3],
    [20,"All Floor Multi +1.50%",5,15,8,3,1000,1.3],
    [21,"Virgo Star Cap +1",3,15,2,16,2.5e+21,1.3],
    [22,"All Star Multi +1%",5,20,8,0,5000,1.3],
    [23,"Freebie Banked Cap +1",5,10,15,0,30000,1.3],
    [24,"Unlock Spell: Bomb's Blessing",1,1,7,3,1000,1],
    [25,"Disco Wizard Chance +0.05%",1,15,1,62,1.1999999999999998e+46,1.3],
    [26,"Rainbow Portal Chance +0.30%",5,20,8,1,4500,1.3],
    [27,"Arcanist Spell Power +0.50%",5,15,7,0,3000,1.25],
    [28,"Veinmorpher Morph Chance +5%",3,1,22,0,5e+27,1],
    [29,"Infernal Card Multi +0.555%",1,12,8,4,5000,1.3],
    [30,"Poly Orb Card Multi +2.50%",3,10,21,0,2500,1.3],
    [31,"Bomb Recharge Speed +0.50%",3,25,0,14,850000000000000,1.3],
    [32,"Midas Drone Grade Cap +2",5,25,7,1,1750,1.18],
    [33,"Galactic Portal Chance +0.40%",5,25,2,20,5e+22,1.3],
    [34,"Flashbang Wizard Chance +0.05%",5,15,18,58,7.499999999999999e+41,1.3],
    [35,"Poly Rune Multi +2%",3,20,7,3,750,1.25]
  ].map(([id,name,previous,cap,type,index,base,growth])=>({id,name,previous,cap,type,index,base,growth}));
  // The fifth mine is a placeholder in this build. Stop at Necrotic.
  const mining=[
    [0,"Unlock Next Essence Mine",0,3,8,0,1000,1,0],
    [1,"Flat Damage +1",0,25,10,0,1,1.2,0],
    [2,"Soft Essence Max Loot +1",3,3,10,0,10,1,30],
    [3,"Shiny Chance +0.30%",1,25,10,0,3,1.2,0],
    [4,"Crit Chance +0.25%, Crit Damage +1%",3,25,10,1,2,1.2,0],
    [5,"Flat Damage +1, Brittle Chance +0.15%",5,25,10,1,3,1.2,0],
    [6,"Dense Essence Max Loot +1",5,3,10,1,10,1,30],
    [7,"Essence Armor Pen +1, Attack Speed +1%",1,5,10,2,5,1,5],
    [8,"Super Crit Chance +0.50%, Super Crit Damage +1%",3,20,10,2,5,1.2,0],
    [9,"Flat Damage +1, Stun Negate Chance +2%",2,10,10,2,8,1.2,0],
    [14,"Flat Damage +2%",2,20,10,0,3,1.2,0],
    [11,"Shiny Essence Loot +1",5,3,10,1,15,1,15],
    [12,"Shiny Chance +1%, Brittle Chance +1%",1,3,10,2,20,1,20],
    [13,"Crit Chance +0.35%, Super Crit Chance +0.25%",1,20,10,3,3,1.2,0],
    [10,"Jagged Essence Min Loot +1, Jagged Essence Max Loot +1",3,2,10,0,20,1,20],
    [15,"Regeneration -1, Essence Respawn Time -1s",1,3,10,1,15,1,15],
    [16,"Super Shiny Chance +0.30%",1,25,10,2,3,1.2,0],
    [17,"Flat Damage +1, Weaken Negate Chance +2%",5,10,10,3,8,1.2,0],
    [18,"All Essence Max Loot +1",3,2,10,4,30,1,30],
    [19,"Flat Damage +1.50%, Brittle Chance +0.15%",1,15,10,1,5,1.2,0],
    [20,"Super Shiny Essence Loot +2",5,2,10,2,25,1,25],
    [21,"Crit Chance +0.35%, Ultra Crit Chance +0.25%",1,20,10,4,3,1.2,0],
    [22,"Crit Damage +2%, Attack Speed +0.50%",5,10,10,0,12,1.2,0],
    [23,"All Essence Min Loot +1",3,2,10,3,50,1,50],
    [24,"Flat Damage +2, All Debuff Negate Chance +0.35%",1,15,10,5,5,1.2,0],
    [25,"Crit Chance +4%, Respawn Time -1s",5,2,10,1,40,1,40],
    [26,"Super Crit Damage +3%, Daze Negate Chance +2%",1,10,10,2,12,1.2,0],
    [27,"Shiny Chance +0.30%, Ultra Shiny Chance +0.40%",3,20,10,4,10,1.2,0],
    [28,"All Shiny Essence Loot +1",5,3,10,5,30,1,30],
    [29,"Flat Damage +3%, Essence Armor Pen +2",1,5,10,0,20,1,15],
    [30,"Super Crit Damage +4%, Stun Negate Chance +1.50%",2,15,10,3,10,1.2,0],
    [31,"Flat Damage +4, Super Crit Chance +2%",5,5,10,5,20,1,15],
    [33,"Crit Damage +2.50%, Ultra Crit Chance +0.25%",2,20,10,0,15,1.2,0],
    [32,"Super Shiny Chance +0.40%, Attack Speed +0.20%",5,20,10,5,8,1.2,0]
  ].map(([id,name,previous,cap,type,index,base,growth,step])=>({id,name,previous,cap,type,index,base,growth,step}));
  function price(row,level,round){
    const {id,type,index,base,growth}=row;
    const currency=id===0?level:index;
    return {type,index:currency,key:type+'-'+currency,
      amount:row.step!=null?(id===0?[1000,5000,20000][level]:round(base*growth**level+row.step*level)):
        id===1?base*(level+1):round(base*growth**level)};
  }
  const priceList=rows=>Array.from(new Map(rows.flatMap(row=>
    Array.from({length:row.id===0?3:1},(_,level)=>{
      const item=price(row,level,Math.round);
      return [item.key,item];
    }))).values());
  const currencies=priceList(exchange),mineCurrencies=priceList(mining);
  function route(order,target,levels,stock,round=Math.round,rows=exchange){
    const selected=rows[order];
    if(!selected||!Number.isInteger(target)||target<0||target>selected.cap||
        rows.some(r=>!Number.isInteger(levels[r.id])||levels[r.id]<0||levels[r.id]>r.cap))return null;
    const steps=[],totals=new Map();
    let needed=target||selected.cap;
    for(let i=order;i>=0&&needed>0;i--){
      const row=rows[i],from=levels[row.id];
      if(from>=needed)break;
      steps.unshift({row,from,to:needed});
      needed=row.previous;
    }
    let affordable=0,blocked=false;
    for(const step of steps){
      for(let j=step.from;j<step.to;j++){
        const {key,amount}=price(step.row,j,round);
        const required=(totals.get(key)??0)+amount;
        totals.set(key,required);
        if(required>(stock[key]??0))blocked=true;
        if(!blocked)affordable++;
      }
    }
    const budget=Array.from(totals,([key,total])=>({key,total,missing:Math.max(0,total-(stock[key]??0))}));
    const count=steps.reduce((n,step)=>n+step.to-step.from,0);
    return {steps,budget,count,affordable,next:levels[selected.id]<selected.cap?price(selected,levels[selected.id],round):null};
  }
  const blocks=[
    {"name":"Soft Essence Block","lootType":0,"maxHp":1000,"respawnTime":10,"minLoot":1,"maxLoot":3,"armor":3,"regenAmount":5,"regenTime":10,"stunChance":0,"stunDuration":1,"weakenChance":0,"weakenEffect":1,"weakenDuration":0,"dazeChance":0,"dazeEffect":1,"dazeDuration":0,"brittleChance":0,"shinyChance":0,"superShinyChance":0},
    {"name":"Dense Essence Block","lootType":1,"maxHp":2000,"respawnTime":12,"minLoot":1,"maxLoot":3,"armor":5,"regenAmount":7,"regenTime":10,"stunChance":5,"stunDuration":2,"weakenChance":0,"weakenEffect":1,"weakenDuration":0,"dazeChance":0,"dazeEffect":1,"dazeDuration":0,"brittleChance":0,"shinyChance":0,"superShinyChance":0},
    {"name":"Jagged Essence Block","lootType":2,"maxHp":5000,"respawnTime":15,"minLoot":1,"maxLoot":3,"armor":10,"regenAmount":10,"regenTime":10,"stunChance":6,"stunDuration":3,"weakenChance":2,"weakenEffect":0.5,"weakenDuration":8,"dazeChance":0,"dazeEffect":1,"dazeDuration":0,"brittleChance":0,"shinyChance":0,"superShinyChance":0},
    {"name":"Necrotic Essence Block","lootType":3,"maxHp":7500,"respawnTime":20,"minLoot":1,"maxLoot":3,"armor":15,"regenAmount":20,"regenTime":10,"stunChance":8,"stunDuration":4,"weakenChance":4,"weakenEffect":0.4,"weakenDuration":10,"dazeChance":2,"dazeEffect":0.5,"dazeDuration":5,"brittleChance":0,"shinyChance":0,"superShinyChance":0}
  ];
  // Roll each higher critical tier only on a successful lower roll.
  function mineCombat(i,L,cardDamage){
    const block=blocks[i];
    const atk=Math.round((10+L[1]+L[5]+L[9]+L[17]+2*L[24]+4*L[31]+cardDamage)
      *(1+.02*L[14]+.015*L[19]+.03*L[29]));
    const speed=.5*(1+.01*L[7]+.005*L[22]+.002*L[32]);
    const pen=L[7]+2*L[29],armor=Math.max(0,block.armor-pen);
    // chance(value,100) draws a whole number from 1 through 100.
    const crit=Math.floor(.25*L[4]+.35*L[13]+.35*L[21]+4*L[25]+1e-8)/100;
    const sc=Math.floor(.5*L[8]+.25*L[13]+2*L[31])/100;
    const uc=Math.floor(.25*L[21]+.25*L[33])/100;
    const cm=2*(1+.01*L[4]+.02*L[22]+.025*L[33]);
    const sm=2*(1+.01*L[8]+.03*L[26]+.04*L[30]);
    const multiplier=1-crit+crit*cm*(1-sc+sc*sm*(1+uc));
    const hit=Math.max(0,atk-armor),dps=hit*multiplier*speed;
    const weakened=Math.max(0,Math.round(atk*block.weakenEffect)-armor)*multiplier*speed;
    const regen=block.regenAmount-L[15],respawn=block.respawnTime-L[15]-L[25];
    const net=dps-regen/block.regenTime;
    const clear=net>0?block.maxHp/net:Infinity;
    return {atk,speed,pen,armor,crit,superCrit:crit*sc,ultraCrit:crit*sc*uc,hit,dps,weakened,
      dazed:dps*block.dazeEffect,regen,respawn,net,clear,
      stunBlock:2*L[9]+.35*L[24]+1.5*L[30],weakenBlock:2*L[17]+.35*L[24],dazeBlock:.35*L[24]+2*L[26]};
  }
  function mineLoot(i,L,s,{pack,runic,extra,superExtra,ultraExtra,card}){
    const skill=s.skill_tree_nodes_array?.[66]?1:0;
    const skin=s.pet_skin_set_b_array?.[15]?(.5*(1+(s.pet_quest_array?.[15]??0))):0;
    const chance=(points,scale)=>Math.min(1,Math.floor(points*scale+1e-8)/(100*scale));
    const brittle=chance((s.pet_array?.[15]??0)+skill+2*pack+.15*L[5]+.15*L[19]+L[12],100);
    const shiny=chance(.3*L[3]+.3*L[27]+skin+skill+2*pack+L[12]+runic+extra,10);
    const superShiny=shiny*chance(.3*L[16]+.4*L[32]+superExtra,10);
    const ultra=superShiny*chance(.4*L[27]+ultraExtra,10);
    const ch=2*(s.challenge_upgrades_array?.[51]??0);
    const bonuses=[3+L[11]+L[28]+ch,5+2*L[20]+L[28]+ch,7+L[28]+ch];
    const min=blocks[i].minLoot+L[23]+(i===2?L[10]:0);
    const max=blocks[i].maxLoot+L[18]+(s.pet_skin_set_a_array?.[15]?1:0)+card+([L[2],L[6],L[10],0][i]);
    const mean=(min+max)/2+shiny*bonuses[0]+superShiny*bonuses[1]+ultra*bonuses[2];
    return {brittle,shiny,superShiny,ultra,bonuses,min,max,mean};
  }
  return {blocks,mineCombat,mineLoot,mining,mineCurrencies,exchange,currencies,route,mana,spend,orbGoal,wizard,offer,spells,altars,orbs,caps,gate,spell,budget,altar,shop};
})();
if(typeof module!=='undefined')module.exports=Arcana;
