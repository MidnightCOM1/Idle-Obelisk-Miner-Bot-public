'use strict';
const Models = (() => {
  const prob = x => Math.min(1,Math.max(0,x/100));
  const factor = (chance,mult) => 1+prob(chance)*(mult-1);
  const attempts = (count,chance) => count/(1-prob(chance));
  const chanceOf = (n,p) => 1-(1-prob(p))**Math.floor(n);
  const timeTo = (goal,rate) => goal<=0?0:rate>0?goal/rate:Infinity;
  function obelisk(s,level){
    const L=Math.max(0,Math.min(75,Math.floor(level)));
    const extra=Math.max(0,L-59),growth=2.8**Math.min(60,L);
    return {hp:Math.floor(100000*growth*30**extra),
      armor:L===0?5:Math.floor(10*growth*9.5**extra*s.obelisk_armor_reduction),
      timer:30*s.obelisk_timer_add,gems:L<60?50+10*L:25000*(L-59)};
  }
  function attack(s,kind,armor=0){
    const value = name=>s[kind+'_'+name];
    let chain=1;
    const chances=[];
    for(const tier of ['omega_','ultra_','super_','']){
      const p=prob(value(tier+'crit_chance'));
      chain=1-p+p*value(tier+'crit_damage')*chain;
      chances.unshift(p);
    }
    let damage=Math.max(0,value('damage')-armor),remaining=1,hit=0;
    for(const [i,tier] of ['','super_','ultra_','omega_'].entries()){
      hit+=remaining*(1-chances[i])*Math.round(damage);
      remaining*=chances[i];
      damage*=value(tier+'crit_damage');
    }
    return {hit:hit+remaining*Math.round(damage),chain,omega:remaining};
  }
  function variants(s,type,count,names){
    let p=1,bonus=1,average=1;
    return names.map(name=>{
      const key=name+'_'+type;
      p*=prob(s[key+'_chance']);
      const mult=s[key+'_multi'];
      average+=p*bonus*(mult-1);
      bonus*=mult;
      return {name,count:p*count,average,bonus};
    });
  }
  // v2.2.66 controllerFishing_Create_0, four consecutive species per dock.
  function dockTicks(s,dock,reduction=0){
    let ticks=[5,8,12,16,22,30,40,50,60,70,80][dock];
    if(dock>=6)ticks-=reduction;
    if(dock===5)ticks-=2*(s.skill_tree_nodes_array?.[51]??0);
    if(s.fishing_legendary_tribute_levels_array?.[5]>=2)ticks=Math.floor(ticks*.9);
    return Math.max(1,ticks);
  }
  function rating(dock,species){
    const index=4*dock+species;
    return Math.round(10*1.7**index/3.5**dock)*10*(index>=24?1.5:1);
  }
  function petOdds(level,base,boost,skin){
    const denominator=Math.max(1,Math.round(base*Math.max(1,level)/(Math.max(1,boost)*(1+skin/100))));
    return {denominator,median:denominator===1?1:Math.ceil(Math.log(.5)/Math.log1p(-1/denominator))};
  }
  function fish(s,t,required,power,rating){
    const ticks=t*60/s.fishing_tick_speed*factor(s.fishing_double_tick_chance,2)*
      factor(s.fishing_triple_tick_chance,3)*factor(s.fishing_5x_tick_chance,5);
    const ratio=power/rating,whole=Math.floor(ratio);
    const extra=whole>=10?0:ratio-whole;
    const catchRate=Math.min(9.99,whole)+extra*(Math.min(9.99,whole+1)-Math.min(9.99,whole));
    return {ticks,catchRate,extra,cycles:ticks/required,catches:ticks/required*catchRate};
  }
  function chestRolls(s){
    const level=s.gem_upgrades_array?.[2];
    return Number.isFinite(level)?1+level:s.chest_items_bonus;
  }
  function sticker(index,count){
    const unit=index===1||index===2?1:index===11?.02:.5;
    return {value:unit*Math.min(150,count),remaining:Math.max(0,150-count),percent:unit!==1};
  }
  function fuel(s,seconds,level,drones,perFill,baseSeconds){
    const cycles=Math.floor(seconds/s.coal_generation_seconds);
    const duration=baseSeconds*s.coal_fuel_duration_multi;
    const hourly=drones*perFill*(1-prob(s.coal_fuel_save_chance))*3600/duration;
    return {cycles,produced:cycles*level,used:seconds*hourly/3600,
      breakEven:Math.ceil(hourly*s.coal_generation_seconds/3600)};
  }
  function trend(start,end,hours,target){
    const rate=(end-start)/hours;
    return {rate,daily:24*rate,eta:timeTo(target-end,rate)};
  }
  return {obelisk,dockTicks,rating,petOdds,chestRolls,prob,factor,attempts,chanceOf,timeTo,attack,variants,fish,sticker,fuel,trend};
})();
if(typeof module!=='undefined')module.exports=Models;
