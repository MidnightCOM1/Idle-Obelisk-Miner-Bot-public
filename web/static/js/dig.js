'use strict';
// Android v2.2.66 funArchSetPlayerStats, funArchSetSkillDescriptions and funArchSetRegularUpgrades.
const Dig=(()=>{
  const upgrades=[
    {"id":0,"ascension":0,"name":"Max Stamina +2, Stamina Mod Chance +0.05%","stage":0,"cap":50,"currency":6,"base":300,"growth":1.05},
    {"id":1,"ascension":0,"name":"Archaeology Exp Gain +5%, Exp Mod Chance +0.05%","stage":0,"cap":25,"currency":6,"base":400,"growth":1.05},
    {"id":2,"ascension":0,"name":"Fragment Gain +2%, Loot Mod Chance +0.05%","stage":0,"cap":25,"currency":6,"base":500,"growth":1.05},
    {"id":3,"ascension":0,"name":"Unlock New Ability","stage":1,"cap":3,"currency":[0,1,2],"base":[0.1,0.75,1.5],"growth":1},
    {"id":4,"ascension":0,"name":"Flat Damage +1","stage":1,"cap":25,"currency":0,"base":0.5,"growth":1.2},
    {"id":5,"ascension":0,"name":"Armor Penetration +1","stage":2,"cap":25,"currency":0,"base":0.75,"growth":1.2},
    {"id":6,"ascension":0,"name":"Archaeology Exp Gain +2%","stage":3,"cap":25,"currency":0,"base":1,"growth":1.2},
    {"id":7,"ascension":0,"name":"Crit Chance +0.25%, Crit Damage +1%","stage":4,"cap":25,"currency":0,"base":2,"growth":1.2},
    {"id":8,"ascension":0,"name":"Max Stamina +2, Stamina Mod Chance +0.05%","stage":5,"cap":20,"currency":1,"base":2,"growth":1.2},
    {"id":9,"ascension":0,"name":"Flat Damage +2","stage":6,"cap":20,"currency":1,"base":3,"growth":1.2},
    {"id":10,"ascension":0,"name":"Loot Mod Gain +0.30x","stage":6,"cap":10,"currency":1,"base":4.5,"growth":1.2},
    {"id":11,"ascension":0,"name":"Enrage Damage/Crit Damage +2%, Enrage Cooldown -1s","stage":7,"cap":15,"currency":1,"base":6,"growth":1.2},
    {"id":12,"ascension":0,"name":"Flat Damage +2, Super Crit Chance +0.35%","stage":9,"cap":25,"currency":2,"base":3.5,"growth":1.2},
    {"id":13,"ascension":0,"name":"Archaeology Exp Gain +3%, Fragment Gain +2%","stage":10,"cap":20,"currency":2,"base":5,"growth":1.2},
    {"id":14,"ascension":0,"name":"Flurry Stamina Gain +1, Flurry Cooldown -1s","stage":11,"cap":10,"currency":2,"base":7.5,"growth":1.2},
    {"id":15,"ascension":0,"name":"Max Stamina +4, Stamina Mod Gain +1","stage":12,"cap":5,"currency":2,"base":25,"growth":1.2},
    {"id":16,"ascension":0,"name":"Strength Skill Buff: Flat Damage +0.2, Damage +0.1%","stage":13,"cap":5,"currency":0,"base":100,"growth":1.2},
    {"id":17,"ascension":0,"name":"Agility Skill Buff: Max Stamina +1, Mod Ch. +0.02%","stage":15,"cap":5,"currency":1,"base":50,"growth":1.2},
    {"id":18,"ascension":0,"name":"Archaeology Exp Gain +5%, Maximum Stamina +1%","stage":17,"cap":15,"currency":3,"base":7,"growth":1.2},
    {"id":19,"ascension":0,"name":"Armor Penetration +2%, Ability Cooldowns -1s","stage":18,"cap":10,"currency":3,"base":9,"growth":1.2},
    {"id":20,"ascension":0,"name":"Crit Damage +2%, Super Crit Damage +2%","stage":20,"cap":20,"currency":3,"base":12,"growth":1.2},
    {"id":21,"ascension":0,"name":"Quake Attacks +1, Quake Cooldown -2s","stage":20,"cap":10,"currency":3,"base":15,"growth":1.2},
    {"id":22,"ascension":0,"name":"Perception Skill Buff: Mod Ch. +0.01%, Armor Pen +1","stage":22,"cap":5,"currency":1,"base":150,"growth":1.2},
    {"id":23,"ascension":0,"name":"Intellect Skill Buff: Exp Gain +1%, Mod Ch. +0.01%","stage":24,"cap":5,"currency":2,"base":125,"growth":1.2},
    {"id":24,"ascension":0,"name":"Damage +2%, Armor Penetration +3","stage":26,"cap":20,"currency":4,"base":6,"growth":1.2},
    {"id":25,"ascension":0,"name":"Super Crit Chance +0.35%, Ultra Crit Chance +1%","stage":28,"cap":20,"currency":4,"base":10,"growth":1.2},
    {"id":26,"ascension":0,"name":"Exp Mod Gain +0.10x, Exp Mod Chance +0.10%","stage":30,"cap":20,"currency":4,"base":15,"growth":1.2},
    {"id":27,"ascension":0,"name":"Ability Instacharge Ch. +0.30%, Maximum Stamina +4","stage":32,"cap":20,"currency":4,"base":20,"growth":1.2},
    {"id":28,"ascension":0,"name":"Polychrome Archaeology Card Bonus +15%","stage":34,"cap":1,"currency":0,"base":10000,"growth":1.2},
    {"id":29,"ascension":0,"name":"Fragment Gain 1.25x","stage":36,"cap":1,"currency":1,"base":9000,"growth":1.2},
    {"id":30,"ascension":0,"name":"Stamina Mod Gain +2","stage":38,"cap":1,"currency":2,"base":8000,"growth":1.2},
    {"id":31,"ascension":0,"name":"All Mod Chances +1.50%","stage":40,"cap":1,"currency":3,"base":7000,"growth":1.2},
    {"id":32,"ascension":0,"name":"Exp Gain 2.00x, All Stat Point Caps +5","stage":42,"cap":1,"currency":4,"base":5000,"growth":1.2},
    {"id":33,"ascension":1,"name":"Stat Points +1","stage":4,"cap":5,"currency":0,"base":1.45,"growth":2},
    {"id":34,"ascension":1,"name":"Unlock Crosshair Fairies, Armor Penetration +3","stage":7,"cap":15,"currency":1,"base":7.5,"growth":1.35},
    {"id":35,"ascension":1,"name":"All Mod Chances +0.02%","stage":12,"cap":30,"currency":2,"base":35,"growth":1.2},
    {"id":36,"ascension":1,"name":"Flat Damage +3, Enrage Cooldown -1s","stage":21,"cap":5,"currency":3,"base":45,"growth":1.2},
    {"id":37,"ascension":1,"name":"Ultra Crit Damage +2%, Stamina Mod Chance +0.03%","stage":33,"cap":20,"currency":4,"base":35,"growth":1.2},
    {"id":38,"ascension":1,"name":"Strength Skill Buff: Damage +1%, Crit Damage +1%","stage":50,"cap":1,"currency":5,"base":2,"growth":1.2},
    {"id":39,"ascension":1,"name":"Gold Crosshair Chance +1%, Crosshair Auto-Tap Chance +1%","stage":55,"cap":5,"currency":5,"base":1.5,"growth":1.2},
    {"id":40,"ascension":1,"name":"Flat Damage +3, Ultra Crit Chance +0.50%","stage":60,"cap":5,"currency":5,"base":2.5,"growth":1.2},
    {"id":41,"ascension":1,"name":"Ability Instacharge +0.10%, Stamina Mod Chance +0.10%","stage":65,"cap":25,"currency":5,"base":5,"growth":1.2},
    {"id":42,"ascension":1,"name":"Damage +10%, Archaeology Exp Gain +10%","stage":70,"cap":5,"currency":5,"base":50,"growth":2},
    {"id":43,"ascension":1,"name":"Super Crit Damage +0.50%, Exp Mod Gain +2%","stage":85,"cap":40,"currency":3,"base":75,"growth":1.2},
    {"id":44,"ascension":1,"name":"Maximum Stamina +0.50%, Crosshair Auto-Tap Ch. +0.20%","stage":90,"cap":50,"currency":4,"base":95,"growth":1.2},
    {"id":45,"ascension":2,"name":"Gleaming Floor Chance +0.10%","stage":8,"cap":30,"currency":0,"base":20,"growth":1.2},
    {"id":46,"ascension":2,"name":"Unlock Ability Fairy, Loot Mod Gain +0.05x","stage":16,"cap":30,"currency":1,"base":100,"growth":1.35},
    {"id":47,"ascension":2,"name":"Buff Divinity: All Divinity Stats +0.20","stage":23,"cap":5,"currency":2,"base":500,"growth":1.2},
    {"id":48,"ascension":2,"name":"Gleaming Floor Multi +3%","stage":45,"cap":30,"currency":3,"base":250,"growth":1.2},
    {"id":49,"ascension":2,"name":"Corruption buff: Damage +0.2%, Mod Multis +0.02%","stage":72,"cap":10,"currency":4,"base":800,"growth":1.2},
    {"id":50,"ascension":2,"name":"All Mod Multipliers +2%","stage":92,"cap":10,"currency":5,"base":750,"growth":1.2}
  ];
  const blocks=[
    {"id":1,"name":"Dirt","hp":100,"armor":0,"xp":0.05,"baseFragments":0,"fragmentRarity":-1,"cardIds":[0,1,2,21]},
    {"id":2,"name":"Common","hp":250,"armor":5,"xp":0.15,"baseFragments":0.01,"fragmentRarity":0,"cardIds":[3,4,5,22]},
    {"id":3,"name":"Rare","hp":550,"armor":12,"xp":0.35,"baseFragments":0.01,"fragmentRarity":1,"cardIds":[6,7,8,23]},
    {"id":4,"name":"Epic","hp":1150,"armor":25,"xp":1,"baseFragments":0.01,"fragmentRarity":2,"cardIds":[9,10,11,24]},
    {"id":5,"name":"Legendary","hp":1950,"armor":50,"xp":3.5,"baseFragments":0.01,"fragmentRarity":3,"cardIds":[12,13,14,25]},
    {"id":6,"name":"Mythic","hp":3500,"armor":150,"xp":7.5,"baseFragments":0.01,"fragmentRarity":4,"cardIds":[15,16,17,26]},
    {"id":7,"name":"Divine","hp":25000,"armor":300,"xp":20,"baseFragments":0.01,"fragmentRarity":5,"cardIds":[18,19,20,27]}
  ];
  const cardNames=["Tier 1 Dirt","Tier 2 Dirt","Tier 3 Dirt","Tier 1 Common","Tier 2 Common","Tier 3 Common","Tier 1 Rare","Tier 2 Rare","Tier 3 Rare","Tier 1 Epic","Tier 2 Epic","Tier 3 Epic","Tier 1 Legendary","Tier 2 Legendary","Tier 3 Legendary","Tier 1 Mythic","Tier 2 Mythic","Tier 3 Mythic","Tier 1 Divine","Tier 2 Divine","Tier 3 Divine","Tier 4 Dirt","Tier 4 Common","Tier 4 Rare","Tier 4 Epic","Tier 4 Legendary","Tier 4 Mythic","Tier 4 Divine"];
  const currencies=[...blocks.slice(1).map(row=>row.name+' fragments'),'Gems'];
  const skills=['Strength','Agility','Perception','Intellect','Luck','Divinity','Corruption'];
  const buffs=[16,17,22,23,32,33,38,47,49];
  function attributes(level,points,u){
    const value=i=>u[i]??0;
    const cap=[50,50,25,25,25,10,10].map(v=>v+5*value(32));
    const available=level+value(33);
    const spent=points.reduce((a,b)=>a+b,0);
    const rows=[
      [['Flat damage',1+.2*value(16)],['Damage',1+.1*value(16)+value(38),'%'],['Crit damage',3+value(38),'%']],
      [['Max stamina',5+value(17)],['Crit chance',1,'%'],['Speed mod chance',.2+.02*value(17),'%']],
      [['Fragment gain',4,'%'],['Loot mod chance',.3+.01*value(22),'%'],['Armor penetration',2+value(22)]],
      [['XP gain',5+value(23),'%'],['XP mod chance',.3+.01*value(23),'%'],['Armor penetration',3,'%']],
      [['Crit chance',2,'%'],['All mod chances',.2,'%'],['Gold crosshair chance',.5,'%']],
      [['Flat damage',2+.2*value(47)],['Super crit chance',2+.2*value(47),'%'],['Crosshair auto-tap',2+.2*value(47),'%']],
      [['Damage',6+.2*value(49),'%'],['Max stamina',-3,'%'],['All mod multipliers',1+.02*value(49),'%']]
    ];
    const totals=new Map();
    rows.forEach((list,i)=>list.forEach(([label,v,unit=''])=>{
      const k=label+(unit?' (%)':'');
      totals.set(k,(totals.get(k)??0)+points[i]*v);
    }));
    return {cap,available,spent,rows,totals:[...totals]};
  }
  function ascension(index,level,highest){
    if(index>=2)return null;
    const requiredLevel=[90,100][index],requiredStage=[115,150][index];
    const levels=Math.max(0,requiredLevel-level),stages=Math.max(0,requiredStage-highest);
    return {requiredLevel,requiredStage,levels,stages,ready:levels===0&&stages===0};
  }
  function limit(row,level){
    return row.id<3?Math.min(row.cap,level+4):row.cap;
  }
  function price(row,l,a){
    if(row.id===3)return [row.currency[l],row.base[l]*Math.max(1,5*a)];
    const base=row.base*row.growth**l;
    return [row.currency,row.id<3?Math.floor((a>=1?25*a*base:Math.min(1000,base))+.5):base*Math.max(1,5*a)];
  }
  function plan(row,l,level,a,stage,stock){
    const cap=limit(row,level),totals=currencies.map(()=>0);
    const unlocked=a>=row.ascension&&stage>=row.stage;
    let affordable=0;
    for(let i=l;i<cap;i++){
      const [currency,amount]=price(row,i,a);
      totals[currency]+=amount;
      if(unlocked&&totals.every((v,k)=>v<=stock[k]))affordable++;
    }
    return {cap,unlocked,totals,affordable,next:l<cap?price(row,l,a):null};
  }
  function block(row,tier,stage,cardLevel=0,boost=false,round=Math.round){
    const c=[0,.1,.2,boost ? .5 : .35,boost ? .5 : .35][cardLevel];
    const n=Math.max(0,Math.min(9,Math.floor(stage/50)-1));
    const armorSteps=n-(stage>=150?1:0);
    return {bonus:c,hp:round(row.hp*(1-c)*3**(tier-1)*2**n),
      armor:round(row.armor*1.65**(tier-1)*1.5**armorSteps),
      xp:row.xp*(1+c)*3**(tier-1),fragments:row.baseFragments*(1+c)*2**(tier-1),
      card:row.cardIds[tier-1]};
  }
  // Standard attack path, controllerArchaeology_Step_0, Android 2.2.66.
  function strike(hp,armor,damage,pen,crit,round){
    if(![hp,armor,damage,pen,...crit].every(v=>Number.isFinite(v)&&v>=0)||
       hp<=0||crit.length!==6||crit.some((v,i)=>i%2&&v<1))return null;
    const defense=Math.max(0,armor-pen),raw=Math.max(0,damage-defense);
    let branch=1,power=raw;
    const rolls=[];
    for(let i=0;i<6;i+=2){
      const chance=Math.min(1,Math.floor(10*crit[i]+1e-8)/1000);
      if(branch&&chance<1)rolls.push([round(power),branch*(1-chance)]);
      branch*=chance;
      power*=crit[i+1];
    }
    if(branch)rolls.push([round(power),branch]);
    if(rolls.some(([hit])=>!Number.isSafeInteger(hit)))return null;
    const normal=round(raw),best=rolls.at(-1)[0],low=rolls[0][0];
    const sum=f=>rolls.reduce((total,[d,p])=>total+p*f(d),0);
    const one=sum(d=>Number(d>=hp)),two=sum(d=>sum(e=>Number(d+e>=hp)));
    // Expected attacks including overkill. Divide the state space by the
    // common damage unit. Solve the zero-damage self-loop algebraically.
    let mean=null;
    if(!best)mean=Infinity;
    else if(low===best)mean=Math.ceil(hp/best);
    else{
      const gcd=(a,b)=>b?gcd(b,a%b):a;
      const scale=rolls.reduce((g,[d])=>gcd(g,d),0),size=Math.ceil(hp/scale);
      if(size<=100000){
        const dp=new Float64Array(size+1),positive=sum(d=>Number(d>0));
        for(let i=1;i<=size;i++){
          let left=1;
          for(const [d,p] of rolls)if(d>0&&i>d/scale)left+=p*dp[i-d/scale];
          dp[i]=left/positive;
        }
        mean=dp[size];
      }
    }
    return {defense,normal,one,two,mean,best,low,
      hits:low?Math.ceil(hp/low):Infinity,fastest:best?Math.ceil(hp/best):Infinity};
  }
  // Keep only nondominated combinations after each available block.
  // Scores are integer units of the unscaled rewards for stable ties.
  function route(rows,stock,stamina,priority){
    if(rows.length!==stock.length||![...stock,stamina,priority].every(v=>Number.isSafeInteger(v)&&v>=0)||
       priority>rows.length||stock.reduce((a,b)=>a+b,0)>40)return null;
    const start={spent:0,score:0,focus:0,picks:stock.map(()=>0)};
    const better=(a,b)=>a.focus-b.focus||a.score-b.score;
    let frontier=[start],all=0;
    rows.forEach(({hits,xp,fragments},i)=>{
      if(!stock[i])return;
      all+=hits*stock[i];
      if(hits>stamina)return;
      const score=Math.round(xp*10000),focus=priority===i+1?Math.round(fragments*10000):0;
      for(let j=0;j<stock[i];j++){
        const next=frontier.slice();
        for(const candidate of frontier){
          const spent=candidate.spent+hits;
          if(spent>stamina)break;
          const picks=candidate.picks.slice();
          picks[i]++;
          next.push({spent,score:candidate.score+score,focus:candidate.focus+focus,picks});
        }
        next.sort((a,b)=>a.spent-b.spent||better(b,a));
        frontier=[];
        for(const item of next)if(!frontier.length||better(item,frontier.at(-1))>0)frontier.push(item);
      }
    });
    const best=frontier.at(-1);
    return {all,spent:best.spent,picks:best.picks,xp:best.score/10000};
  }
  // Distribution of credited seconds measured in ordinary drop equivalents.
  // A Golden roll replaces one ordinary grant with five. Build one cycle
  // first so doubled and tripled drops retain their shared cycle count.
  function supplyBank(plan,unit,needed){
    if(!plan||![unit,needed].every(v=>Number.isSafeInteger(v)&&v>=0))return null;
    const cycles=plan.tier?plan.cycles:0;
    if(!Number.isSafeInteger(cycles)||cycles<0||cycles>300||!Number.isSafeInteger(unit*cycles*30))return null;
    if(!cycles||!unit)return {cycles,min:0,max:0,mean:0,median:0,reliable:0,chance:Number(!needed)};
    const gold=plan.current.golden,weights=new Map();
    for(const [drops,prob] of plan.rolls){
      if(!prob)continue;
      let odds=[1];
      for(let j=0;j<drops;j++){
        odds=[...odds,0].map((p,k)=>p*(1-gold)+(odds[k-1]??0)*gold);
      }
      odds.forEach((p,k)=>{
        const units=drops+k*4;
        if(p)weights.set(units,(weights.get(units)??0)+prob*p);
      });
    }
    const low=Math.min(...weights.keys()),high=Math.max(...weights.keys());
    const min=low*cycles*unit,max=high*cycles*unit,mean=plan.drops*unit*(1+4*gold);
    // Keep the full distribution for the median and the 90% lower bound.
    const end=high*cycles;
    let current=new Float64Array(end+1),next=new Float64Array(end+1);
    current[0]=1;
    for(let i=0;i<cycles;i++){
      next.fill(0);
      for(const [step,p] of weights){
        for(let j=i*low;j<=i*high;j++)next[j+step]+=p*current[j];
      }
      [current,next]=[next,current];
    }
    let median=0,reliable=0,tail=0,chance=0;
    for(let j=end;j>=cycles*low;j--){
      tail+=current[j];
      if(j*unit>=needed)chance=tail;
      if(!median&&tail>=.5-1e-12)median=j*unit;
      if(!reliable&&tail>=.9-1e-12)reliable=j*unit;
    }
    return {cycles,min,max,mean,median,reliable,chance:needed<=min?1:Math.min(1,chance)};
  }
  function bank(start,goal,hours,cap,active,batch,updates){
    if(![start,goal].every(v=>Number.isFinite(v)&&v>=0&&v<=Number.MAX_SAFE_INTEGER-86400)||
       ![12,24].includes(cap)||![1,60].includes(batch)||![0,1].includes(active)||
       !(updates>0&&updates<=240&&hours>=0&&hours<=168))return null;
    const credit=active?Math.min(hours,cap)*3600:0,total=start+credit;
    const steps=Math.ceil(total/batch),needed=Math.max(0,goal-start);
    return {credit,total,steps,seconds:steps/updates,needed,short:Math.max(0,goal-total),
      sessions:needed===0?0:active?Math.ceil(needed/(3600*cap)):Infinity};
  }
  return {bank,supplyBank,strike,route,skills,buffs,ascension,attributes,upgrades,currencies,limit,price,plan,blocks,block,cardNames};
})();
if(typeof module!=='undefined')module.exports=Dig;
