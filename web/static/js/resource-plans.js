'use strict';
// v2.2.66 funReturnZoneRockIsIn, getVeinSpawnRate, objMenu4 and cardInfo.
const Resources=(()=>{
  const divisors=[15,20,25,30,35,40,50,50,50,50,50,70,70,70,70,70,100,100,100,100,100];
  function zone(i){
    return i<5?0:i<10?1:Math.floor((i-2)/4);
  }
  function vein(s,i,legacy=false){
    const ores=s.ores_per_screen;
    const unlocked=(s.obelisk_level>=19||legacy)&&s.vein_researched_array>i;
    const doubled=unlocked&&s.vein_2x_spawn_array>i;
    const rate=unlocked?s.vein_spawn_rate_multi*(doubled?2:1)/divisors[i]:0;
    const chance=Math.min(1,Math.floor(10000*rate/ores)/10000);
    const perScreen=-Math.expm1(ores*Math.log1p(-chance));
    return {unlocked,doubled,chance,perScreen,mean:chance*ores};
  }
  // funRollRocks nests the three colors. funClickRock applies the
  // fueled multiplier on top of the portal base before color bonuses.
  function portals(s,coverage=-1){
    const active=s.is_drone_void_equipped_and_fueled;
    const fueled=coverage===-1?([true,false,1,0].includes(active)?Number(active):NaN):coverage/100;
    const valid=x=>Number.isFinite(x)&&x>=0;
    if(!valid(fueled)||fueled>1||!valid(s.void_portal_chance))return null;
    const chance=Math.min(1,s.void_portal_chance/100);
    const tiers=[];
    let p=chance,m=s.void_portal_base_multi;
    if(chance&&(!valid(m)||!valid(s.void_portal_multi)))return null;
    tiers.push({name:'Standard',p,m:chance?m:0});
    for(const name of ['golden','rainbow','galactic']){
      const key=name+'_void_portal_',c=s[key+'chance'];
      if(p&&!valid(c))return null;
      p=p?p*Math.min(1,Math.floor(c*10)/1000):0;
      m=p?m*s[key+'multi']:0;
      if(p&&!valid(m))return null;
      tiers.push({name,p,m});
    }
    const branches=[{p:1-chance,m:1}];
    let weighted=0;
    for(const [i,tier] of tiers.entries()){
      tier.only=tier.p-(tiers[i+1]?.p??0);
      if(!tier.only)continue;
      weighted+=tier.only*tier.m;
      if(fueled<1)branches.push({p:tier.only*(1-fueled),m:tier.m});
      if(fueled>0)branches.push({p:tier.only*fueled,m:tier.m*s.void_portal_multi});
    }
    const off=1-chance+weighted,on=1-chance+(chance?weighted*s.void_portal_multi:0);
    if(![on,off].every(valid))return null;
    return {chance,fueled,tiers,branches,off,on,mean:off*(1-fueled)+on*fueled};
  }
  // funVeinGetVein applies partial rounding after all multipliers.
  function veinYield(s,base,card,portal){
    const chance=key=>Math.max(0,Math.min(1,Math.floor(s[key+'_vein_chance']*10)/1000));
    const golden=chance('golden'),rainbow=golden===0?0:golden*chance('rainbow'),gleaming=chance('gleaming');
    const roll=x=>Math.floor(x)+Math.floor((x%1)*10000)/10000;
    let mean=0;
    for(const [p,m] of [[1-golden,1],[golden-rainbow,s.golden_vein_multi],
        [rainbow,s.golden_vein_multi*s.rainbow_vein_multi]]){
      if(p===0)continue;
      for(const branch of portal?.branches??[{p:1,m:1}]){
        if(branch.p===0)continue;
        const amount=branch.m*base*card*m;
        if(gleaming!==1)mean+=p*branch.p*(1-gleaming)*roll(amount*s.vein_income_multi);
        if(gleaming!==0)mean+=p*branch.p*gleaming*roll(amount*s.gleaming_vein_multi*s.vein_income_multi);
      }
    }
    return {mean,golden,rainbow,gleaming};
  }
  function gild(key,i){
    let gems,pp;
    switch(key){
      case 'Ore':case 'Bar':
        gems=i<46?50+10*i:i<66?1500:i<78?125000:1250000;
        pp=i<46?250000:2.5e12;break;
      case 'Bomb':gems=100+25*i;pp=250000;break;
      case 'Vein':
        gems=i<16?500+100*i:i<19?250000:i===19?1e6:2.5e6;
        pp=2.5e6+500000*i;break;
      case 'Pet':gems=i<14?750+150*i:125000;pp=3.5e6+750000*i;break;
      case 'Star':
        gems=i<13?1000:i<18?2500:i===18?250000:i===19?1e6:2.5e6;
        pp=i<13?1e8:5.5e12;break;
      case 'Drone':gems=i<9?1000:250000;pp=2e6+250000*i;break;
      case 'Fish':gems=1000+250*i;pp=1e9+250000000*i;break;
      case 'Legendary fish':gems=30000*(i+1);pp=1e17*(i+1);break;
      case 'Arch':gems=1000+125*i;pp=5e8;break;
      case 'Misc':gems=1500;pp=250000;break;
      case 'Essence':case 'Orb':case 'Rune':case 'Spell':gems=1.5e6;pp=1e8;break;
      default:return null;
    }
    return {gems,pp,gold:25e6};
  }
  function price(s,g){
    return g>=31&&s.idols_array?.[28]>0?40:50;
  }
  function generator(s,g,steps,stock,coal,gems,reserve){
    let fuel=0,required=0,gemCost=0,coalCost=0;
    const rows=[];
    for(let i=g;i<g+steps;i++){
      const cost=Math.floor(1.5**(i-1)+(i-1));
      const crafts=Math.max(0,cost-stock);
      stock=Math.max(0,stock-cost);
      const unit=price(s,i);
      gemCost+=5*crafts;
      coalCost+=unit*crafts;
      required+=crafts;
      fuel+=cost;
      rows.push({level:i+1,cost,crafts,unit,covered:coal>=coalCost&&Math.max(0,gems-reserve)>=gemCost});
    }
    return {fuel,required,gemCost,coalCost,stock,rows};
  }
  function tributeCosts(levels,prices){
    const totals=new Map();
    for(const {costs,level} of prices){
      if(level<=levels)continue;
      for(const row of costs){
        const key=row.currency+'_'+row.id;
        const amount=(totals.get(key)?.amount??0n)+BigInt(row.amount);
        totals.set(key,{...row,amount});
      }
    }
    return [...totals.values()];
  }
  const tributes=[
    [{"level":2,"effects":["Leprechaun Pet Cap +3","Rainbow Floor Multi 1.15x"],"costs":[{"currency":"star","id":0,"amount":"50000000"},{"currency":"bar","id":45,"amount":"5000000000000000000"},{"currency":"vein","id":0,"amount":"20000000000"},{"currency":"fish","id":3,"amount":"15000000"},{"currency":"gems","id":null,"amount":"25000"}]},{"level":3,"effects":["Mr Nibbles Pet Cap +3","All Floor Multis 1.10x"],"costs":[{"currency":"star","id":5,"amount":"250000000"},{"currency":"bar","id":53,"amount":"50000000000000000000"},{"currency":"vein","id":2,"amount":"100000000000"},{"currency":"fish","id":3,"amount":"75000000"},{"currency":"gems","id":null,"amount":"125000"}]}],
    [{"level":2,"effects":["Golden Void Portal Chance +5%","Hercules/Draco Cap +3"],"costs":[{"currency":"star","id":4,"amount":"250000000"},{"currency":"bar","id":49,"amount":"30000000000000000000"},{"currency":"vein","id":6,"amount":"40000000000"},{"currency":"fish","id":7,"amount":"80000000"},{"currency":"gems","id":null,"amount":"50000"}]},{"level":3,"effects":["Elixir Buff Crit Chance +10%","Golden Void Portal Multi 1.50x"],"costs":[{"currency":"star","id":9,"amount":"1250000000"},{"currency":"bar","id":57,"amount":"300000000000000000000"},{"currency":"vein","id":9,"amount":"200000000000"},{"currency":"fish","id":7,"amount":"400000000"},{"currency":"gems","id":null,"amount":"150000"}]}],
    [{"level":2,"effects":["Gleaming Vein Chance +5%","Totem Pet Cap +5"],"costs":[{"currency":"star","id":7,"amount":"750000000"},{"currency":"bar","id":46,"amount":"120000000000000000000"},{"currency":"vein","id":7,"amount":"80000000000"},{"currency":"fish","id":11,"amount":"100000000"},{"currency":"gems","id":null,"amount":"80000"}]},{"level":3,"effects":["Gleaming Vein Multi +10x","Void Drone Grade Cap +15"],"costs":[{"currency":"star","id":12,"amount":"3750000000"},{"currency":"bar","id":61,"amount":"1200000000000000000000"},{"currency":"vein","id":10,"amount":"400000000000"},{"currency":"fish","id":11,"amount":"500000000"},{"currency":"gems","id":null,"amount":"300000"}]}],
    [{"level":2,"effects":["Cancer Star Cap +10","Triple Star Chance +5%","Galactic Floor Multi 1.15x"],"costs":[{"currency":"star","id":8,"amount":"2000000000"},{"currency":"bar","id":51,"amount":"1000000000000000000000"},{"currency":"vein","id":6,"amount":"125000000000"},{"currency":"fish","id":15,"amount":"120000000"},{"currency":"gems","id":null,"amount":"100000"}]},{"level":3,"effects":["All Supernova Multis 1.25x","Super Star 10x Chance +5%"],"costs":[{"currency":"star","id":16,"amount":"10000000000"},{"currency":"bar","id":63,"amount":"10000000000000000000000"},{"currency":"vein","id":8,"amount":"600000000000"},{"currency":"fish","id":15,"amount":"600000000"},{"currency":"gems","id":null,"amount":"400000"}]}],
    [{"level":2,"effects":["All Bomb Crit Multis 2.00x","Workshop Cap +3"],"costs":[{"currency":"star","id":13,"amount":"3000000000"},{"currency":"bar","id":59,"amount":"25000000000000000000000"},{"currency":"vein","id":11,"amount":"250000000000"},{"currency":"fish","id":19,"amount":"150000000"},{"currency":"gems","id":null,"amount":"150000"}]},{"level":3,"effects":["Unlock Golden Bomb Of Plenty!"],"costs":[{"currency":"star","id":14,"amount":"15000000000"},{"currency":"bar","id":63,"amount":"125000000000000000000000"},{"currency":"vein","id":12,"amount":"1250000000000"},{"currency":"fish","id":19,"amount":"600000000"},{"currency":"gems","id":null,"amount":"500000"}]}],
    [{"level":2,"effects":["All Dock Tick Reqs -10%","Super Shiny Multi +3x"],"costs":[{"currency":"star","id":11,"amount":"4000000000"},{"currency":"bar","id":54,"amount":"125000000000000000000000"},{"currency":"vein","id":10,"amount":"400000000000"},{"currency":"fish","id":23,"amount":"200000000"},{"currency":"gems","id":null,"amount":"175000"}]},{"level":3,"effects":["Unlock +1 Mining Drone!"],"costs":[{"currency":"star","id":15,"amount":"20000000000"},{"currency":"bar","id":57,"amount":"625000000000000000000000"},{"currency":"vein","id":14,"amount":"2000000000000"},{"currency":"fish","id":23,"amount":"1000000000"},{"currency":"gems","id":null,"amount":"750000"}]}],
    [{"level":2,"effects":["Fragment Gain per Mythic Chest Owned +0.25%","Polychrome Star Card Multi 1.25x"],"costs":[{"currency":"star","id":14,"amount":"8000000000"},{"currency":"bar","id":60,"amount":"12500000000000000000000000000"},{"currency":"vein","id":15,"amount":"10000000000000"},{"currency":"fish","id":27,"amount":"300000000"},{"currency":"gems","id":null,"amount":"225000"}]},{"level":3,"effects":["Unlock Golden Gem Bomb!","Polychrome Ore Card Multi 1.30x"],"costs":[{"currency":"star","id":16,"amount":"35000000000"},{"currency":"bar","id":64,"amount":"125000000000000000000000000000"},{"currency":"vein","id":15,"amount":"50000000000000"},{"currency":"fish","id":27,"amount":"1500000000"},{"currency":"gems","id":null,"amount":"1100000"}]}],
    [{"level":2,"effects":["Unlock Infernal Ore and Bar Cards!"],"costs":[{"currency":"star","id":0,"amount":"16000000000"},{"currency":"bar","id":9,"amount":"66000000000000000000000000000"},{"currency":"vein","id":1,"amount":"60000000000000"},{"currency":"fish","id":31,"amount":"666000000"},{"currency":"gems","id":null,"amount":"266000"}]},{"level":3,"effects":["Unlock Infernal Fish and Legendary Fish Cards!"],"costs":[{"currency":"star","id":0,"amount":"66000000000"},{"currency":"bar","id":42,"amount":"666000000000000000000000000000"},{"currency":"vein","id":10,"amount":"160000000000000"},{"currency":"fish","id":31,"amount":"6660000000"},{"currency":"gems","id":null,"amount":"1260000"}]}],
    [{"level":2,"effects":["Unlock Golden Exp Bomb","Crab Pet Cap +5","Lootbug Banked Cap +10"],"costs":[{"currency":"star","id":17,"amount":"40000000000"},{"currency":"bar","id":46,"amount":"75000000000000000000000000000000"},{"currency":"vein","id":8,"amount":"250000000000000"},{"currency":"fish","id":35,"amount":"999000000"},{"currency":"gems","id":null,"amount":"275000"}]},{"level":3,"effects":["Unlock Golden Eye of Newt","Cetus Star Cap +10","Lootbug Loot Multi 1.20x"],"costs":[{"currency":"star","id":13,"amount":"150000000000"},{"currency":"bar","id":49,"amount":"755000000000000000000000000000000"},{"currency":"vein","id":14,"amount":"700000000000000"},{"currency":"fish","id":35,"amount":"9990000000"},{"currency":"gems","id":null,"amount":"1375000"}]}],
    [{"level":2,"effects":["All Star Multi 1.20x","Rainbow Portal Chance +2%","Notice Upgrade Cap +5"],"costs":[{"currency":"star","id":15,"amount":"5000000000000"},{"currency":"bar","id":69,"amount":"2000000000000000000000000000000"},{"currency":"vein","id":16,"amount":"425000000000000"},{"currency":"fish","id":39,"amount":"40000000000"},{"currency":"gems","id":null,"amount":"650000"}]},{"level":3,"effects":["Pet Quest Cap +1","Unlock Golden Lootbug Lantern","Golden Frog Chance +1%"],"costs":[{"currency":"star","id":14,"amount":"50000000000000"},{"currency":"bar","id":71,"amount":"25000000000000000000000000000000"},{"currency":"vein","id":17,"amount":"1250000000000000"},{"currency":"fish","id":39,"amount":"140000000000"},{"currency":"gems","id":null,"amount":"1650000"}]}],
    [{"level":2,"effects":["All Drone Grade Caps +5","Super Star Radiant Chance +2%","Unlock Golden Hamburger"],"costs":[{"currency":"star","id":14,"amount":"8000000000000"},{"currency":"bar","id":75,"amount":"8000000000000000000000000000000"},{"currency":"vein","id":18,"amount":"950000000000000"},{"currency":"fish","id":43,"amount":"100000000000"},{"currency":"gems","id":null,"amount":"850000"}]},{"level":3,"effects":["Unlock +1 Mining Drone!","Star Radiant Chance +2%"],"costs":[{"currency":"star","id":17,"amount":"95000000000000"},{"currency":"bar","id":77,"amount":"250000000000000000000000000000000"},{"currency":"vein","id":18,"amount":"4000000000000000"},{"currency":"fish","id":43,"amount":"250000000000"},{"currency":"gems","id":null,"amount":"2450000"}]}]
  ];
  const upgrades=[
    {"id":0,"name":"Coal Production -1s","cap":20,"price":500,"step":500,"generator":1,"idolCap":true},
    {"id":1,"name":"Fuel Duration +1%","cap":20,"price":750,"step":750,"generator":3,"idolCap":true},
    {"id":2,"name":"Fuel Save Chance +1%","cap":20,"price":1500,"step":1500,"generator":8,"idolCap":true},
    {"id":3,"name":"Drone Experience Gain +5%","cap":20,"price":3000,"step":3000,"generator":12,"idolCap":true},
    {"id":4,"name":"Drone Suit Upgrade Cap +1","cap":2,"price":20000,"step":20000,"generator":15,"idolCap":true,"fromLevel":2,"altPrice":12500,"altStep":12500},
    {"id":5,"name":"Coal Capacity +10%","cap":20,"price":1000,"step":1000,"generator":5,"idolCap":true},
    {"id":6,"name":"Starburst Drone Grade Cap +1","cap":10,"price":80000,"step":6000,"generator":22,"idolCap":false},
    {"id":7,"name":"Void Portal Base Multi +1%","cap":20,"price":90000,"step":6500,"generator":24,"idolCap":false},
    {"id":8,"name":"Gleaming Vein Multiplier +6%","cap":20,"price":102500,"step":7000,"generator":28,"idolCap":false},
    {"id":9,"name":"Lootfrog 10x Spawn Chance +0.05%","cap":20,"price":105000,"step":7000,"generator":29,"idolCap":false},
    {"id":10,"name":"Unlock Drone Infernal Cards","cap":1,"price":175000,"step":0,"generator":30,"idolCap":false},
    {"id":11,"name":"Void Drone Grade Cap +1","cap":20,"price":120000,"step":7500,"generator":32,"idolCap":false},
    {"id":12,"name":"All Void Portal Multis +0.50%","cap":20,"price":130000,"step":8000,"generator":33,"idolCap":false},
    {"id":13,"name":"Gems from Lootfrogs +10%","cap":20,"price":140000,"step":8500,"generator":33,"idolCap":false},
    {"id":14,"name":"Lootbug Loot Multi +0.75%","cap":20,"price":150000,"step":9000,"generator":34,"idolCap":false},
    {"id":15,"name":"Unlock Spell: Bug Magnet","cap":1,"price":280000,"step":0,"generator":34,"idolCap":false}
  ];
  function upgrade(s,row,level,coal){
    const cap=row.cap+(row.idolCap&&s.void_fuel_grade>=15?s.idols_array?.[12]??0:0);
    const cost=l=>l>=row.fromLevel?row.altPrice+l*row.altStep:row.price+l*row.step;
    let total=0,steps=0;
    for(let i=level;i<cap;i++){
      total+=cost(i);
      if(total<=coal)steps++;
    }
    return {cap,total,steps,next:level>=cap?0:cost(level)};
  }
  function legend(s,i,power,rating,round=Math.round){
    const cards=s.fishing_regular_card_array?.slice(i*4,i*4+4)??[];
    const ready=cards.filter(x=>x>2).length;
    const percent=round(100*power/rating);
    const m=Math.min(9,Math.floor(percent/100));
    const bonus=s.is_drone_angler_equipped_and_fueled?1+.02*(s.angler_fuel_grade+1):1;
    const d=Math.floor(150000/bonus);
    return {ready,percent,m,d,p:ready===4?m/d:0};
  }
  // The numerator increases only at whole rounded hundreds. Search actual
  // integer drone assignments so both dock-power rounding stages are included.
  function legendSteps(s,i,rating,models){
    const cap=s.fishing_drone_capacity;
    if(!Number.isInteger(cap)||cap<0||cap>500||!Number.isInteger(i)||i<0||i>10||
       !(rating>0)||!Number.isFinite(rating))return null;
    const steps=Array.from({length:9},(_,j)=>({tier:j+1,without:null,with:null}));
    for(const rod of [0,1]){
      const key=rod?'with':'without';
      for(let drones=0;drones<=cap;drones++){
        const power=models.dockPower(s,i,rod,drones);
        if(!Number.isFinite(power))return null;
        const {m}=legend(s,i,power,rating,x=>models.gameRound(x,s.obelisk_level));
        for(let j=0;j<m;j++)steps[j][key]??=drones;
        if(m===9)break;
      }
    }
    return steps;
  }
  function legendTrials(p,confidence){
    if(!(p>0&&p<=1&&confidence>0&&confidence<1))return null;
    return p===1?1:Math.ceil(Math.log1p(-confidence)/Math.log1p(-p));
  }
  // funVeinGetVein passes the rounded payout for unit goals, one for depletion goals.
  const veinGoals={
    41:[0,'Floor 1 after prestige'],49:[6,'Deepsea rocks'],64:[1,'Magma rocks on floors 43–48'],
    69:[10,'Rainbow Volcano veins'],72:[0,'Stone rocks on floors 73+'],
    84:[null,'Rainbow veins in Rainbow portals on Rainbow floors'],92:[19,'Enchanted veins in Galactic portals']
  };
  function veinObjective(s,id,need,hours,settings,selected,share){
    if(!veinGoals[id])return null;
    const [rate,,legacy,base,card,coverage]=settings;
    const i=veinGoals[id][0]??selected;
    const counted=[69,84,92].includes(id);
    if(![need,hours,rate,share,s.vein_spawn_rate_multi].every(x=>Number.isFinite(x)&&x>=0)||
      !Number.isInteger(need)||share>100||![0,1].includes(legacy)||!Number.isInteger(i)||!divisors[i]||
      ![s.ores_per_screen,s.vein_researched_array,s.vein_2x_spawn_array,s.obelisk_level].every(Number.isInteger)||
      s.ores_per_screen<1)return null;
    const source=vein(s,i,legacy);
    if(!source.unlocked)return {i,locked:true};
    const portal=portals(s,coverage);
    let credit=1;
    if(!counted){
      if(!portal||!(base>=0&&card>=1))return null;
      credit=veinYield(s,base,card,portal).mean;
    }else{
      if(id!==92)credit=veinYield(s,1,1).rainbow;
      if(id===84)credit*=portal?.tiers[2].p*Math.min(1,s.rainbow_floor_chance/100);
      if(id===92)credit=portal?.tiers[3].p;
    }
    const finds=source.mean*share/100*rate,hourly=finds*credit;
    if(!Number.isFinite(hourly)||!(credit>=0))return null;
    return {i,counted,credit,finds,hourly,expected:hourly*hours,
      seconds:!need?0:hourly?Math.ceil(need/hourly*3600):Infinity};
  }
  return {veinGoals,veinObjective,portals,veinYield,tributes,legend,legendSteps,legendTrials,upgrades,upgrade,zone,vein,gild,price,generator,tributeCosts};
})();
if(typeof module!=='undefined')module.exports=Resources;
