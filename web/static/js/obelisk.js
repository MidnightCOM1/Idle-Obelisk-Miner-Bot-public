'use strict';
const Obelisks=(()=>{
  // objMenu8_Create_0 stores price type, subtype and count for each claim.
  const rewards=[
    [5,0,100,15,0,5,12,0,5],
    [5,0,105,15,0,10,12,0,10],
    [5,0,110,15,0,20,12,0,20],
    [5,0,115,21,0,1],
    [5,0,120,16,0,5,9,3,5],
    [5,0,125,12,0,25,9,13,10],
    [5,0,130,9,9,15],
    [5,0,140,12,0,25,21,0,2],
    [5,0,150,13,0,1,9,11,50],
    [5,0,160,16,0,10,17,2,1],
    [5,0,170,12,0,50,9,13,20],
    [5,0,180,21,0,4],
    [5,0,190,13,0,1],
    [5,0,200,9,7,25],
    [5,0,210,16,0,15,17,0,2],
    [5,0,220,12,0,60,21,0,6],
    [5,0,230,9,8,50],
    [5,0,240,23,0,100,9,13,30],
    [5,0,250,14,0,1,17,1,1],
    [5,0,275,16,0,20],
    [5,0,300,12,0,80],
    [5,0,325,15,0,200,21,0,10],
    [5,0,350,12,0,100,9,13,40],
    [5,0,375,9,8,30],
    [5,0,400,16,0,25,17,1,1],
    [5,0,425,17,2,2],
    [5,0,450,12,0,125,9,8,50],
    [5,0,475,15,0,250],
    [5,0,500,21,0,15],
    [5,0,550,16,0,30,24,0,10],
    [5,0,600,13,0,2],
    [5,0,650,15,0,300,17,2,1],
    [5,0,700,23,0,150],
    [5,0,800,12,0,225,9,9,250],
    [5,0,900,16,0,35],
    [5,0,1000,15,0,400,21,0,20],
    [5,0,1250,9,17,50,17,7,2],
    [5,0,1500,12,0,250],
    [5,0,1750,9,16,5],
    [5,0,2000,16,0,40,17,0,3],
    [5,0,2250,9,15,20,23,0,400],
    [5,0,2500,12,0,300],
    [5,0,2750,9,19,30],
    [5,0,3000,15,0,600],
    [5,0,3250,16,0,45,17,3,4],
    [5,0,3500,9,20,5,21,0,25],
    [5,0,3750,12,0,500],
    [5,0,4000,15,0,800],
    [5,0,4250,9,16,10,23,0,600],
    [5,0,4500,16,0,50],
    [5,0,5000,12,0,750,17,1,2],
    [5,0,5500,9,20,10,21,0,35],
    [5,0,6000,9,17,200],
    [5,0,7000,9,15,50,23,0,2000],
    [5,0,8000,16,0,55,24,0,25],
    [5,0,10000,12,0,900,17,6,4],
    [5,0,12500,15,0,1500],
    [5,0,15000,9,19,75,21,0,60],
    [5,0,20000,12,0,1100,23,0,5000],
    [5,0,30000,16,0,60,14,0,1],
    [5,0,60000,9,26,5],
    [5,0,90000,9,25,15,17,8,3],
    [5,0,120000,9,26,10],
    [5,0,150000,12,0,10000,21,0,500],
    [5,0,180000,16,0,65,17,0,5],
    [5,0,210000,9,23,25],
    [5,0,240000,9,22,15,17,10,3],
    [5,0,270000,12,0,50000],
    [5,0,300000,9,26,25,17,9,4],
    [5,0,1000000,16,0,70],
    [5,0,2500000,12,0,100000,17,2,5],
    [5,0,4000000,9,23,50],
    [5,0,5500000,9,22,25,17,8,5],
    [5,0,7000000,12,0,250000],
    [5,0,8500000,16,0,75]
  ];
  const gates=[[1,"Bomb Workshop"],[4,"Skill Tree"],[10,"Challenges"],[12,"Mining Contracts"],[15,"Cards"],[17,"Pets"],[19,"Veins, Statues and World Monuments"],[23,"Stargazing"],[30,"Archaeology"],[37,"Fishing"],[70,"Arcanist"]];
  const unlocks={"1":"Workshop","2":"Drone Suits","3":"New Upgrades","4":"Skill-Tree","5":"New Upgrades","6":"Drone Suit","7":"New Upgrades","8":"Tier 2 Artifacts","9":"New Upgrades","10":"Challenges","11":"New Upgrades","12":"Contracts","13":"New Upgrades","14":"Tier 3 Artifacts","15":"Cards","17":"Pets","18":"Drone Fuel","19":"Construct and Tier 4 Artifacts","20":"New World 2 Upgrades","21":"New World 2 Upgrades","22":"New World 2 Upgrades","23":"Stargazing","24":"New Upgrades","25":"New Upgrades","26":"New Upgrades","27":"New Upgrades","28":"New Upgrades","29":"New Upgrades","30":"Archaeology","31":"New Upgrades","32":"New Upgrades","33":"New Upgrades","34":"New Upgrades","35":"Platinum Statues","36":"New Upgrades","37":"Fishing","38":"New Upgrades","39":"New Upgrades","40":"New Upgrades","41":"New Upgrades","42":"World 3 Monument","64":"World 4 Monument and Drone Suit","66":"Archaeology Ascension","70":"Arcanist"};
  const effects=[
    "Frogger Drone Enhancement",
    "Leprechaun Pet Cap +2",
    "Super Stonks Chance +2%",
    "Unlock Item: Golden Strawberries",
    "Galactic Floor Chance +3%",
    "Golden Lootfrog Chance +2%",
    "Draco and Orion Star Cap +5",
    "Lootbug Banked Cap 1.20x",
    "Bear Drone Cap +10",
    "Tier 2 Dock Power +25%",
    "Rainbow Void Portal Chance +5%",
    "Mr Nibbles Pet Cap +2",
    "Unlock Golden Primal Meat",
    "Gleaming Vein Chance +5%",
    "Scorpio Star Cap +40",
    "Unlock Bomb: Golden Veinmorpher",
    "Ultra Stonks Chance +2%",
    "Unlock Item: Golden Lollipop",
    "Unlock Spell: Radiancy (Ob70)",
    "Galactic Portal Chance +3%",
    "Party Wizard Chance +3%",
    "Unlock Spell: Prismism",
    "Unlock Item: Golden Lasagna",
    "Drone Exp Multi 1.30x",
    "Void Portal Chance +7.50%",
    "Wizard Loot Multi +10%",
    "Mana Cap +35%, Mana Regen +15%",
    "Unlock Spell: Party Fever",
    "Infernal Card Multi +5%",
    "Arcanist Spell Power +10%"
  ];
  function menus(level,legacy){
    return gates.map(([threshold,name])=>{
      const required=legacy&&threshold===19?0:threshold;
      return {required,name,open:level>=required};
    });
  }
  function claims(start,end){
    const amounts=new Map();
    for(const row of rewards.slice(start,end)){
      for(let i=0;i<row.length;i+=3){
        const key=row[i]+'.'+row[i+1];
        amounts.set(key,(amounts.get(key)??0)+row[i+2]);
      }
    }
    return [...amounts].map(([key,count])=>[names[key]??'Reward '+key,count]);
  }
  // The next tier only rolls if the previous tier triggered.
  function hitTable(model,s,boss){
    let raw=Math.max(0,s.pickaxe_damage-boss.armor),left=1;
    const table=new Map();
    function add(p){
      const damage=model.gameRound(raw,s.obelisk_level);
      if(p>0)table.set(damage,(table.get(damage)||0)+p);
    }
    for(const tier of ['','super_','ultra_','omega_']){
      const chance=model.prob(s['pickaxe_'+tier+'crit_chance']);
      add(left*(1-chance));
      left*=chance;
      if(!left)break;
      raw*=s['pickaxe_'+tier+'crit_damage'];
    }
    add(left);
    return Array.from(table,([damage,p])=>({damage,p})).sort((a,b)=>a.damage-b.damage);
  }
  function bounds(model,s,boss){
    const outcomes=hitTable(model,s,boss);
    const hits=Math.floor(boss.timer*s.pickaxe_attack_speed_per_second);
    const coverage=hit=>hits*hit/boss.hp;
    return {hits,min:coverage(outcomes[0]?.damage),max:coverage(outcomes.at(-1)?.damage),
      mean:coverage(model.attack(s,'pickaxe',boss.armor).hit)};
  }

  // Build relative binomial masses outward from the mode. Starting at
  // zero successes would underflow for long fights. Cache per trial count.
  function binomial(n,p){
    const mode=Math.floor((n+1)*p),q=1-p;
    const below=[],cdf=[1];
    let mass=1;
    for(let i=mode;i>0&&mass>1e-16;i--){
      mass*=i*q/((n-i+1)*p);
      below.push(mass);
    }
    mass=1;
    for(let i=mode;i<n&&mass>1e-16;i++){
      mass*=(n-i)*p/((i+1)*q);
      cdf.push(mass);
    }
    const start=mode-below.length,weights=below.reverse().concat(cdf);
    for(let i=1;i<weights.length;i++)weights[i]+=weights[i-1];
    const total=weights.at(-1);
    return u=>{
      let lo=0,hi=weights.length-1;
      while(lo<hi){
        const mid=(lo+hi)>>1;
        if(weights[mid]<u*total)lo=mid+1;
        else hi=mid;
      }
      return start+lo;
    };
  }

  function fight(model,s,boss,atLeast){
    const rows=hitTable(model,s,boss);
    const hits=Math.floor(boss.timer*s.pickaxe_attack_speed_per_second);
    if(!rows.length||!Number.isSafeInteger(hits)||hits<1||!(boss.hp>0)||
       !rows.every(r=>Number.isFinite(r.damage)&&Number.isFinite(r.p)))return null;
    const safe=model.requiredDamage(s,boss,(stats,target)=>hitTable(model,stats,target)[0].damage);
    const possible=model.requiredDamage(s,boss,(stats,target)=>hitTable(model,stats,target).at(-1).damage);
    const result={safe,possible,hits,trials:0};
    const low=rows[0].damage,high=rows.at(-1).damage;
    if(low*hits>=boss.hp)return {...result,win:1};
    if(high*hits<boss.hp)return {...result,win:0};
    if(hits>100000)return {...result,win:null};
    if(rows.length===2){
      let lo=1,hi=hits;
      while(lo<hi){
        const mid=Math.floor((lo+hi)/2);
        if(mid*high+(hits-mid)*low>=boss.hp)hi=mid;
        else lo=mid+1;
      }
      return {...result,win:atLeast(lo,rows[1].p,hits),needed:lo};
    }
    // Draw the count of each outcome among attacks left, conditioning on
    // earlier outcomes being absent. A fixed sequence keeps comparisons stable.
    const trials=16384;
    let seed=713413,wins=0;
    function uniform(){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return (seed+.5)/4294967296;
    }
    const samplers=rows.slice(0,-1).map(({p},index)=>{
      const chance=p/rows.slice(index).reduce((sum,r)=>sum+r.p,0);
      const cache=new Map();
      return n=>{
        if(!cache.has(n))cache.set(n,binomial(n,chance));
        return cache.get(n)(uniform());
      };
    });
    for(let i=0;i<trials;i++){
      let left=hits,damage=0;
      for(let j=0;j<samplers.length;j++){
        const count=samplers[j](left);
        damage+=count*rows[j].damage;
        left-=count;
      }
      if(damage+left*high>=boss.hp)wins++;
    }
    return {...result,trials,wins,win:wins/trials};
  }
  function roadmap(model,s,target){
    const rows=[];
    for(let i=s.obelisk_level;i<target;i++){
      const scenario={...s,obelisk_level:i};
      const boss=model.obelisk(scenario,i);
      const needed=model.requiredDamage(scenario,boss);
      rows.push({level:i+1,needed,covered:scenario.pickaxe_damage>=needed});
    }
    return rows;
  }
  const slots=[
    {kind:'veins',first:0,last:15,base:250e9},
    {kind:'stars',first:0,last:11,base:1e9},
    {kind:'stars',first:12,last:16,base:1e9}
  ];
  function cost(level,slot,variance){
    if(!Number.isInteger(level)||level<0||level>=effects.length)return null;
    const base=slots[slot].base*1.9**level;
    const price=factor=>Math.floor(base*factor+.5);
    return {low:price(.85),high:price(1.15),
      rolled:variance>=.85&&variance<=1.15?price(variance):null};
  }
  const names={
    "5.0": "Gems",
    "9.3": "Primal Meat",
    "9.7": "Strawberries",
    "9.8": "Charge Magnet",
    "9.9": "Chaos Totem",
    "9.11": "Eye Of Newt",
    "9.12": "Skill Bit",
    "9.13": "Blue Cow",
    "9.14": "Hamburger",
    "9.15": "Starfruit",
    "9.16": "Rainbow Lollipop",
    "9.17": "Sushi",
    "9.18": "Lasagna",
    "9.19": "Ice Cream",
    "9.20": "Yummy Pizza",
    "9.22": "Lootbug Lantern",
    "9.23": "Frogspawn",
    "9.24": "Forbidden Sushi",
    "9.25": "Gold Flake Steak",
    "9.26": "Cosmic Candy",
    "9.27": "Buttery Lobster",
    "9.28": "Frogurt",
    "12.0": "Relic Chests",
    "13.0": "Mythic Chests",
    "14.0": "Divine Chests",
    "15.0": "Item Chests",
    "16.0": "Gifts",
    "17.0": "Gem Sticker",
    "17.1": "Banked Freebies Sticker",
    "17.2": "Banked Lootbugs Sticker",
    "17.3": "Relic Sticker",
    "17.6": "Cherry Charge Sticker",
    "17.7": "Sushi Sticker",
    "17.8": "Steak Sticker",
    "17.9": "Candy Sticker",
    "17.10": "Frogspawn Sticker",
    "21.0": "Skill Points",
    "23.0": "Fuel",
    "24.0": "Lucky Tokens"
};
  return {bounds,fight,effects,slots,cost,menus,claims,roadmap,rewards,unlocks,names};
})();
if(typeof module!=='undefined')module.exports=Obelisks;
