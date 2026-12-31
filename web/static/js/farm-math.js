'use strict';
// Averages, not reward guarantees. Input rates are percentages unless marked as multipliers.
const Farm = (() => {
  const p = x => Math.max(0, Math.min(1, (x || 0)/100));
  const factor = (chance,mult=1) => 1+p(chance)*(mult-1);
  function reward(s,hours,bank=0,collect=true){
    const speed=s.game_speed_multi;
    const interval=s.freebie_cooldown_seconds/speed;
    const incoming=3600*hours/interval;
    const used=collect ? bank+incoming : Math.min(s.freebie_bank_cap,bank+incoming);
    const refresh=p(s.freebie_refresh_chance);
    const claims=refresh<1 ? used/(1-refresh) : NaN;
    const rolls=claims*factor(s.freebie_5x_chance,5);
    // Super and Ultra require the preceding tier. Jackpot bonus rolls do not roll Stonks.
    const multiplier=(s.stonks_multi??1)*(1+p(s.super_stonks_chance)*
      ((s.super_stonks_multi??2)*factor(s.ultra_stonks_chance,s.ultra_stonks_multi)-1));
    const hits=claims*p(s.stonks_chance);
    // A refresh repeats the attempt until the pack is consumed.
    const miss=1-p(s.stonks_chance);
    const hitProbability=1-(((1-refresh)*miss)/(1-refresh*miss))**Math.floor(used);
    const bonus=200*hits*multiplier;
    const base=claims*s.freebie_gems_bonus;
    const lootSpawns=hours*3*speed*s.lootbug_spawn_rate;
    const looted=lootSpawns*factor(s.lootbug_triple_chance,3);
    return {interval,incoming,used,claims,rolls,hits,hitProbability,bonus,base,gems:base+bonus,
      fill:Math.max(0,s.freebie_bank_cap-bank)*interval,
      items:claims+20*hits*multiplier,extraRelics:10*hits*multiplier,
      lootSpawns,looted,gold:looted*p(s.lootbug_golden_chance)};
  }
  function craft(s,bulk=false){
    return [2,3,5,10,20,100].reduce((value,m)=>{
      const chance=s[m===2?'double_craft_chance':m===3?'triple_craft_chance':'craft_'+m+'x_chance']??0;
      const scale=m===10||m===100?10:1;
      return value*factor(bulk?chance:Math.floor(chance*scale)/scale,m);
    },s.bar_output_multi);
  }
  function offline(hours,founder,starLock,keeper,slots=1){
    const h=Math.min(hours,founder?24:12);
    return {h,ore:h*.92,bars:h*.92*.92,stars:h*.85*(starLock?1:Math.min(5,Math.max(0,slots))/5),veins:h*.85,
      items:h*.3*(keeper?2:1),relics:h*.1*(keeper?2:1)};
  }
  function train(nodes,budget,price=(row,l)=>Math.round(row.base*row.growth**l)){
    // For independent eligible upgrades with increasing marginal cost,
    // the cheapest next level maximizes level count. No automatic fork choices.
    const picks=nodes.map(n=>({...n,buy:0,spent:0}));
    let left=budget;
    while(true){
      let next=null,best=Infinity;
      for(const row of picks){
        if(!row.enabled || row.level+row.buy>=row.max)continue;
        const cost=price(row,row.level+row.buy);
        if(cost>0 && cost<=left && cost<best){best=cost;next=row;}
      }
      if(!next)break;
      left-=best;next.buy++;next.spent+=best;
    }
    return {left,picks,count:picks.reduce((n,r)=>n+r.buy,0)};
  }
  function dig(points,damage,crit,armor,goal){
    // Enumerate all legal base allocations. This compares one-hit expectations;
    // stamina and mods are reported separately from the damage proxy.
    let best=null,checked=0;
    for(let str=0;str<=Math.min(points,50);str++)
    for(let per=0;per<=Math.min(points-str,25);per++)
    for(let int=0;int<=Math.min(points-str-per,25);int++){
      const spare=points-str-per-int;
      if(spare>75)continue;
      const agi=Math.min(50,spare),luck=spare-agi;
      // Try both endpoints and the critical cap for the remaining points.
      const last=Math.min(25,spare);
      for(const l of new Set([luck,last,Math.max(luck,Math.min(last,Math.ceil(100-crit-spare)))])){
        const a=spare-l;
        const power=(damage+str)*(1+str/100);
        const resist=Math.max(0,armor-2*per)*Math.max(0,1-int*.03);
        const hit=Math.max(1,power-resist);
        const chance=p(crit+a+2*l);
        const score=hit*factor(chance*100,2+.03*str)*(goal==='xp'?1+.05*int:goal==='loot'?1+.04*per:1);
        checked++;
        if(!best||score>best.score)best={str,agi:a,per,int,luck:l,score,hit,chance};
      }
    }
    return {...best,checked};
  }
  return {p,factor,reward,craft,offline,train,dig};
})();
if(typeof module!=='undefined')module.exports=Farm;
