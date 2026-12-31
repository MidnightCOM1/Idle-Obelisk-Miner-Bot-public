'use strict';
const Models = (() => {
  const prob = x => Math.min(1,Math.max(0,x/100));
  const factor = (chance,mult) => 1+prob(chance)*(mult-1);
  const attempts = (count,chance) => count/(1-prob(chance));
  const chanceOf = (n,p) => 1-(1-prob(p))**Math.floor(n);
  const timeTo = (goal,rate) => goal<=0?0:rate>0?goal/rate:Infinity;
  function digXP(level,target,progress){
    const xp=l=>Math.ceil(10*1.2**l);
    let total=0;
    for(let i=level+1;i<=target;i++)total+=xp(i);
    return {next:xp(level+1),left:Math.max(0,total-progress)};
  }
  function gameRound(x,level){
    const floor=Math.floor(x);
    if(level<=25)return x-floor===.5?floor+(floor%2):Math.round(x);
    return Math.floor(x+.5);
  }
  function floors(s,count){
    const rows=variants(s,'floor',count,['rainbow','galactic','prismatic']);
    return {gold:count*prob(s.golden_floor_chance),rows,
      average:factor(s.golden_floor_chance,s.golden_floor_multi)*rows.at(-1).average};
  }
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
      hit+=remaining*(1-chances[i])*gameRound(damage,s.obelisk_level);
      remaining*=chances[i];
      damage*=value(tier+'crit_damage');
    }
    return {hit:hit+remaining*gameRound(damage,s.obelisk_level),chain,omega:remaining};
  }
  function requiredDamage(s,boss){
    const hits=Math.floor(boss.timer*s.pickaxe_attack_speed_per_second);
    if(!(hits>0))return Infinity;
    let low=0,high=Math.ceil(boss.armor+boss.hp+1);
    // Find the first damage threshold that clears on mean damage, retaining hit rounding.
    for(let i=0;i<80;i++){
      const damage=Math.floor(low+(high-low)/2);
      if(damage===low||damage===high)break;
      const hit=attack({...s,pickaxe_damage:damage},'pickaxe',boss.armor).hit;
      if(hit*hits>=boss.hp)high=damage;
      else low=damage;
    }
    return high;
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
  function dockPower(s,dock,assigned,drones){
    const base=gameRound((assigned?s.fishing_rod_power:0)+drones*s.fishing_drone_power*s.fishing_drone_multiplier,s.obelisk_level);
    return dock>=6&&s.fishing_tier2_dock_multi>1?gameRound(base*s.fishing_tier2_dock_multi,s.obelisk_level):base;
  }
  function dockTicks(s,dock){
    const reduction=(s.fishing_enhance_array?.[10]??0)+(s.skill_tree_nodes_array?.[51]??0);
    let ticks=[5,8,12,16,22,30,40,50,60,70,80][dock];
    if(dock>=6)ticks-=reduction;
    if(dock===5)ticks-=2*(s.skill_tree_nodes_array?.[51]??0);
    if(s.fishing_legendary_tribute_levels_array?.[5]>=2)ticks=Math.floor(ticks*.9);
    return Math.max(1,ticks);
  }
  function rating(dock,species,level){
    const index=4*dock+species;
    return gameRound(10*1.7**index/3.5**dock,level)*10*(index>=24?1.5:1);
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
  const suits=['bear','chain','midas','frogger','veinseeker','starburst','elixir','void','angler','prism','minotaur'];
  function gradeXP(index,grade){
    return [2000,2500,3000,3500,4000,4500,5000,5500,22500,255000,765000][index]*(grade+1);
  }
  function gradePlan(s,index,steps,earned,stored,coal){
    const name=suits[index],level=s[name+'_fuel_grade'];
    const rate=s.coal_drone_exp_multi;
    let xp=0;
    for(let i=level;i<level+steps;i++)xp+=gradeXP(index,i);
    const needed=Math.max(0,xp-earned),seconds=needed/rate;
    // Fuel already banked keeps its original duration. A purchase now uses today's grade.
    const extra=Math.max(0,seconds-stored);
    const refills=Math.ceil(extra/(suitSeconds(s,name)*s.game_speed_multi));
    return {level,needed,next:gradeXP(index,level),seconds:seconds/s.game_speed_multi,refills,
      expectedCoal:refills*coal*(1-prob(s.coal_fuel_save_chance)),worstCoal:refills*coal};
  }
  function coalCapacity(s,level){
    return Math.floor(1000*level*s.coal_capacity_multi+50*(level>=22?s.idols_array?.[21]??0:0));
  }
  function suitSeconds(s,name){
    const base={bear:240,chain:220,midas:200,frogger:180,veinseeker:160,starburst:140,elixir:210,void:180,angler:120,prism:70,minotaur:65};
    return base[name]*(1+.05*s[name+'_fuel_grade'])*s.coal_fuel_duration_multi/s.game_speed_multi;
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
  // The Novagiant bonus is conditional on both rare rolls, including on Super Stars.
  function starYield(s,kind){
    const read=k=>s[kind+'_'+k];
    const nova=prob(read('supernova_chance')),giant=prob(read('supergiant_chance'));
    const a=read('supernova_multi'),b=read('supergiant_multi'),both=nova*giant;
    const mean=(1-nova)*(1-giant)+nova*(1-giant)*a+giant*(1-nova)*b+
      both*a*b*(s.novagiant_combo_multi??1);
    return {both,mean:mean*factor(read('radiant_chance'),read('radiant_multi'))};
  }
  function transmute(s,casts,rocks,size,oreFactor,barFactor,plenty){
    const chance=plenty?1:chanceOf(casts,s.bomb_trans_apply_bop_chance);
    const gold=plenty?0:prob(s.bomb_of_plenty_make_gold_chance);
    function branch(mult){
      const raw=oreFactor*s.ore_income_multi*mult;
      return {ore:gameRound(raw,s.obelisk_level)*size*rocks,
        bars:casts?Math.floor(raw*s.bomb_transmuter_multi*s.bar_output_multi*size*barFactor)*rocks:0};
    }
    const normal=branch(1),boosted=branch(s.bomb_of_plenty_multi);
    const golden=branch(s.bomb_of_plenty_multi*s.golden_ore_multi);
    const expected=key=>(1-chance)*normal[key]+chance*((1-gold)*boosted[key]+gold*golden[key]);
    return {normal,boosted,golden,chance,gold:chance*gold,ore:expected('ore'),bars:expected('bars')};
  }
  const timedBoosts=['Ore ×2','Vein spawns ×3','Bomb recharge ×10','Star spawns ×2','Star auto-catch 100%',
    'XP ×3','Coal ×3','Prestige points ×2','Super Star rate ×3','Fishing speed ×3','Golden ore multiplier ×3',
    'Fragments ×5','Fishing 5× tick chance +25%'];
  function boostRuntime(s,i){
    return s.lootbug_and_elixir_uptime_array?.[i]/([9,11,12].includes(i)?1:s.game_speed_multi);
  }
  function elixir(s,minutes){
    const base=60*minutes*(s.is_drone_elixir_equipped_and_fueled?1.6+.06*s.elixir_fuel_grade:1);
    const normal=gameRound(base,s.obelisk_level),crit=gameRound(base*s.elixir_crit_multi,s.obelisk_level);
    return {normal,crit,mean:normal+prob(s.elixir_crit_chance)*(crit-normal)};
  }
  function lootfrogs(s,spawns){
    const total=spawns*factor(s.lootfrog_triple_spawn_chance,3)*factor(s.lootfrog_10x_spawn_chance,10);
    const big=total*prob(s.lootfrog_big_chance),massive=big*prob(s.lootfrog_massive_chance);
    const sized=total-big+s.lootfrog_big_multi*(big-massive+massive*s.lootfrog_massive_multi);
    const loot=sized*s.lootfrog_loot_multi*factor(s.lootfrog_golden_chance,s.lootfrog_golden_multi);
    return {total,big,massive,golden:total*prob(s.lootfrog_golden_chance),loot};
  }
  return {starYield,transmute,timedBoosts,boostRuntime,elixir,suits,gradeXP,gradePlan,coalCapacity,lootfrogs,requiredDamage,digXP,gameRound,floors,obelisk,suitSeconds,dockPower,dockTicks,rating,petOdds,chestRolls,prob,factor,attempts,chanceOf,timeTo,attack,variants,fish,sticker,fuel,trend};
})();
if(typeof module!=='undefined')module.exports=Models;
