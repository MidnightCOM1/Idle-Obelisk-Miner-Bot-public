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
  // funReturnClearsToProgress uses screensUnlocked for both the tier
  // and the level argument. funIncreaseScreenCap resets excess progress.
  function descent(s,highest,target,progress,rate,hours,tutorial){
    const world=s.worlds_unlocked,multi=s.floor_clear_requirement_multi;
    const cap=[0,42,72,102,132][world];
    if(!Number.isInteger(world)||!cap||!(multi>0)||!Number.isFinite(multi)||
        !Number.isInteger(s.obelisk_level)||s.obelisk_level<0||
        ![highest,target,progress].every(Number.isSafeInteger)||
        ![0,1].includes(tutorial)||![rate,hours].every(v=>Number.isFinite(v)&&v>=0)||
        !Number.isSafeInteger(Math.floor(rate*hours))||progress<0)return null;
    const start=highest||s.current_floor,end=target||cap;
    if(!Number.isInteger(start)||start<1||start>cap||end<start||end>132)return null;
    const goal=Math.min(end,cap),steps=[];
    let total=0,reached=start;
    for(let floor=start;floor<goal;floor++){
      const base=tutorial?3:floor>=103?105:floor>=73?35:floor>=43?15:5;
      const required=gameRound(floor*base*multi,s.obelisk_level);
      if(!Number.isSafeInteger(required)||required<0)return null;
      const credited=floor===start?progress:0;
      const left=Math.max(0,required-credited);
      total+=left;
      if(!Number.isSafeInteger(total))return null;
      if(total<=Math.floor(rate*hours))reached=floor+1;
      steps.push({floor,base,required,credited,left,total,seconds:timeTo(total,rate)*3600});
    }
    return {start,goal,cap,blocked:end>cap,total,steps,reached,
      seconds:timeTo(total,rate)*3600,needed:timeTo(total,hours)};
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
  // funClickRock rolls triple drone damage before the pickaxe crit chain.
  // A contact is a successful hit on one rock, not an attack animation.
  function rockHits(s,hp,boost,contacts){
    const tiers=['','super_','ultra_','omega_'];
    if(![hp,boost,contacts,s.pickaxe_damage,s.drone_damage_percent,s.drone_triple_damage_chance,
      s.pickaxe_attack_speed_per_second,s.game_speed_multi,s.obelisk_level,
      ...tiers.flatMap(t=>['chance','damage'].map(k=>s['pickaxe_'+t+'crit_'+k]))]
      .every(x=>Number.isFinite(x)&&x>=0)||hp<1)return null;
    const base=s.pickaxe_damage*(1+boost/100),triple=prob(s.drone_triple_damage_chance);
    function profile(start,branches,rate){
      const rolls=[];
      function record(damage,p){
        if(p>0)rolls.push({damage:gameRound(damage,s.obelisk_level),p});
      }
      for(const [mult,weight] of branches){
        let damage=start*mult,left=weight;
        for(const t of tiers){
          const chance=prob(s['pickaxe_'+t+'crit_chance']);
          record(damage,left*(1-chance));
          left*=chance;
          damage*=s['pickaxe_'+t+'crit_damage'];
        }
        record(damage,left);
      }
      const sum=f=>rolls.reduce((total,row)=>total+row.p*f(row.damage),0);
      const mean=sum(d=>d),waste=sum(d=>Math.max(0,d-hp));
      const one=sum(d=>Number(d>=hp));
      const two=sum(d=>d>=hp?1:sum(e=>Number(d+e>=hp)));
      const low=Math.min(...rolls.map(r=>r.damage)),high=Math.max(...rolls.map(r=>r.damage));
      return {mean,waste,one:Math.min(1,one),two:Math.min(1,two),low,high,rate,dps:rate*mean,
        fastest:high?Math.ceil(hp/high):Infinity,slowest:low?Math.ceil(hp/low):Infinity};
    }
    const pick=profile(base,[[1,1]],s.pickaxe_attack_speed_per_second*s.game_speed_multi);
    const drone=profile(base*s.drone_damage_percent/100,[[1,1-triple],[3,triple]],contacts);
    const mixed=pick.dps+drone.dps;
    if(![mixed,pick.high,drone.high].every(Number.isFinite))return null;
    return {pick,drone,mixed,match:drone.mean?pick.dps/drone.mean:Infinity};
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
  // controllerFishing_Step_0 divides scaled dt by statGameSpeed.
  // Natural fishing ticks are based on real elapsed time.
  function fishingTicks(s,seconds){
    const base=seconds*60/s.fishing_tick_speed;
    return {base,ticks:base*factor(s.fishing_double_tick_chance,2)*
      factor(s.fishing_triple_tick_chance,3)*factor(s.fishing_5x_tick_chance,5)};
  }
  function fleet(s,count,capacity,fisher,cards,needs=null){
    if(!Number.isInteger(count)||count<1||count>11||![0,1].includes(fisher)||
       !Number.isInteger(capacity)||capacity<0||capacity>500||!Number.isInteger(s.fishing_drone_capacity)||
       capacity>s.fishing_drone_capacity||!Number.isInteger(s.obelisk_level)||
       ![s.fishing_rod_power,s.fishing_drone_power,s.fishing_drone_multiplier,
         s.fishing_tier2_dock_multi,s.fishing_income_multi,s.fishing_shiny_chance,s.fishing_shiny_multi,
         s.fishing_super_shiny_chance,s.fishing_super_shiny_multi].every(x=>Number.isFinite(x)&&x>=0)||
       !Array.isArray(cards)||cards.length<count*4||
       !cards.slice(0,count*4).every(x=>Number.isFinite(x)&&x>0)||
       (needs&&(!Array.isArray(needs)||needs.length!==44||!needs.every(x=>Number.isFinite(x)&&x>=0))))return null;
    const {ticks}=fishingTicks(s,3600);
    if(!(ticks>0&&Number.isFinite(ticks)))return null;
    const shiny=1+prob(s.fishing_shiny_chance)*(s.fishing_shiny_multi*
      factor(s.fishing_super_shiny_chance,s.fishing_super_shiny_multi)-1);
    if(!Number.isFinite(shiny)||!Number.isFinite(s.fishing_income_multi*shiny*ticks))return null;
    const rates=Array.from({length:count},(_,dock)=>{
      const fills=ticks/dockTicks(s,dock);
      const ratings=Array.from({length:4},(_,j)=>rating(dock,j,s.obelisk_level));
      return Array.from({length:fisher+1},(_,rod)=>Array.from({length:capacity+1},(_,drones)=>{
        const power=dockPower(s,dock,rod,drones);
        let total=0,hours=0;
        const species=ratings.map((r,j)=>{
          const index=dock*4+j,need=needs?.[index]??0;
          const rate=catchAverage(power/r).catchRate*fills*shiny*s.fishing_income_multi*cards[index];
          const wait=timeTo(need,rate);
          total+=rate;hours=Math.max(hours,wait);
          return {index,rate,need,wait};
        });
        return {dock,rod,drones,power,total,hours,species};
      }));
    });
    if(rates.some(options=>options.some(rows=>rows.some(row=>!Number.isFinite(row.total)))))return null;
    // For each exact drone and fisher count keep the best prefix. Additional
    // docks add income or take the maximum of the parallel completion times.
    let states=[{used:0,rod:0,total:0,hours:0,rows:[]}];
    const better=(a,b)=>!b||(needs?a.hours<b.hours:a.total>b.total);
    for(const options of rates){
      const next=[];
      for(const prev of states){
        for(let r=0;r<=fisher-prev.rod;r++){
          for(let d=0;d<=capacity-prev.used;d++){
            const row=options[r][d],used=prev.used+d,rod=prev.rod+r;
            const key=rod*(capacity+1)+used;
            const total=prev.total+row.total,hours=Math.max(prev.hours,row.hours);
            if(better({total,hours},next[key]))next[key]={used,rod,total,hours,rows:[...prev.rows,row]};
          }
        }
      }
      states=next.filter(Boolean);
    }
    const best=states.reduce((a,b)=>better(b,a)?b:a);
    const locked=needs?needs.flatMap((v,i)=>i>=count*4&&v>0?[i]:[]):[];
    if(locked.length)best.hours=Infinity;
    return {...best,locked,ticks};
  }
  function catchAverage(ratio){
    const whole=Math.floor(ratio);
    const extra=whole>=10?0:ratio-whole;
    const catchRate=Math.min(9.99,whole)+extra*(Math.min(9.99,whole+1)-Math.min(9.99,whole));
    return {catchRate,extra};
  }
  function fish(s,t,required,power,rating){
    const {ticks}=fishingTicks(s,t);
    const {catchRate,extra}=catchAverage(power/rating);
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
    let xp=0,covered=stored,later=0;
    const milestones=[];
    for(let i=level;i<level+steps;i++){
      xp+=gradeXP(index,i);
      // XP above the threshold carries over. Fuel already loaded never
      // changes duration, even when it spans several grade increases.
      const until=Math.max(0,xp-earned)/rate;
      const duration=suitSeconds(s,name,i)*s.game_speed_multi;
      const fills=Math.max(0,Math.ceil((until-covered)/duration-1e-10));
      covered+=fills*duration;
      later+=fills;
      milestones.push({grade:i+1,seconds:until/s.game_speed_multi,fills,refills:later});
    }
    const needed=Math.max(0,xp-earned),seconds=needed/rate;
    const extra=Math.max(0,seconds-stored);
    const refills=Math.max(0,Math.ceil(extra/(suitSeconds(s,name)*s.game_speed_multi)-1e-10));
    return {level,needed,next:gradeXP(index,level),seconds:seconds/s.game_speed_multi,refills,later,milestones,
      expectedCoal:refills*coal*(1-fuelSave(s)),worstCoal:refills*coal};
  }
  function coalCapacity(s,level){
    return Math.floor(1000*level*s.coal_capacity_multi+50*(level>=22?s.idols_array?.[21]??0:0));
  }
  // chance(savePercent * 10, 1000) compares a whole roll from 1 to 1000.
  function fuelSave(s){
    return Math.max(0,Math.min(1000,Math.floor(s.coal_fuel_save_chance*10+1e-10)))/1000;
  }
  function suitSeconds(s,name,grade=s[name+'_fuel_grade']){
    const base={bear:240,chain:220,midas:200,frogger:180,veinseeker:160,starburst:140,elixir:210,void:180,angler:120,prism:70,minotaur:65};
    return base[name]*(1+.05*grade)*s.coal_fuel_duration_multi/s.game_speed_multi;
  }
  function fuel(s,seconds,level,drones,perFill,baseSeconds){
    const cycles=Math.floor(seconds/s.coal_generation_seconds);
    const duration=baseSeconds*s.coal_fuel_duration_multi;
    const hourly=drones*perFill*(1-fuelSave(s))*3600/duration;
    return {cycles,produced:cycles*level,used:seconds*hourly/3600,
      breakEven:Math.ceil(hourly*s.coal_generation_seconds/3600)};
  }
  // A single refill checks stock first, then rolls whether to keep that
  // fuel. Covering N refills requires one plus paid uses among the first N-1.
  function refillStock(count,save,confidence,stock,atLeast){
    if(!count)return {target:0,expected:0,coverage:1};
    const coverage=available=>available<1?0:available>=count?1:
      atLeast(count-available,save,count-1);
    let lo=0,hi=count;
    while(hi-lo>1){
      const mid=Math.floor((hi+lo)/2);
      if(coverage(mid)>=confidence)hi=mid;
      else lo=mid;
    }
    return {target:hi,expected:count*(1-save),coverage:coverage(stock)};
  }
  function refuels(s,h,settings,atLeast){
    const {generator,coal,fuel,gems,reserve,elapsed,confidence,unit,bank,active}=settings;
    const speed=s.game_speed_multi,period=s.coal_generation_seconds;
    const horizon=h*3600*speed,cap=coalCapacity(s,generator);
    if(![generator,coal,fuel,gems,reserve,unit,cap,s.drone_count].every(v=>Number.isSafeInteger(v)&&v>=0)||
       generator<1||unit<1||!(s.obelisk_level>=18)||!(speed>0&&period>0&&horizon>0)||
       !Number.isFinite(period+horizon+s.coal_fuel_save_chance)||!(confidence>0&&confidence<1)||
       !(elapsed>=0&&elapsed<period)||active.length!==suits.length||bank.length!==suits.length||
       active.filter(Boolean).length>s.drone_count)return null;
    const save=fuelSave(s);
    const rows=[];
    let count=0;
    for(const [i,name] of suits.entries()){
      if(!active[i])continue;
      const duration=suitSeconds(s,name)*speed;
      const loaded=bank[i];
      if(!(duration>0&&loaded>=0&&Number.isFinite(duration+loaded)))return null;
      const missing=Math.max(0,horizon-loaded);
      const refills=Math.ceil(missing/duration-1e-10)||0;
      count+=refills;
      rows.push({name,loaded,duration,refills,remaining:Math.max(0,loaded+duration*refills-horizon)});
    }
    if(!Number.isSafeInteger(count)||count>1000000||!Number.isSafeInteger(Math.floor((horizon+elapsed)/period)))return null;
    const usable=Math.max(0,gems-reserve);
    const craftable=Math.min(Math.floor(coal/unit),Math.floor(usable/5));
    const odds=refillStock(count,save,confidence,fuel+craftable,atLeast);
    const craft=Math.max(0,odds.target-fuel);
    const short=Math.max(0,count-fuel);
    // Spend stored fuel first. In the no-save scenario craft one unit
    // exactly when needed. Apply completed generation cycles before each use.
    let cycles=0,balance=coal,overflow=0,crafted=0,stop=null;
    function generate(until){
      const done=Math.floor((until+elapsed)/period+1e-11);
      if(done>cycles){
        balance+=(done-cycles)*generator;
        overflow+=Math.max(0,balance-cap);
        balance=Math.min(balance,cap);
        cycles=done;
      }
    }
    const used=rows.map(()=>0);
    for(let k=0;k<count;k++){
      let i=-1,when=Infinity;
      for(let j=0;j<rows.length;j++){
        const r=rows[j];
        const due=r.loaded+used[j]*r.duration;
        if(used[j]<r.refills&&due<when){when=due;i=j;}
      }
      used[i]++;
      if(k<fuel)continue;
      generate(when);
      if(balance<unit||usable<(crafted+1)*5){
        stop={at:when/speed,name:rows[i].name,coal:Math.max(0,unit-balance),
          gems:Math.max(0,(crafted+1)*5-usable)};
        break;
      }
      balance-=unit;
      crafted++;
    }
    if(!stop)generate(horizon);
    return {rows,cap,count,save,craftable,odds,craft,short,usable,unit,stop,crafted,
      balance,cycles,overflow,produced:cycles*generator};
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
  // objFrog_Create_0, Android 2.2.66. Keep rare variants separate for the
  // amount breakdown, but sum mutually exclusive weights for an item target.
  const frogTable=[
    ['Gems',350,65,115],['Fuel',200,15,30],['Relic chests',250,12,24],
    ['Tier 2 items',40,4,8],['Lootbug Lantern',5,1,1],['Skill points',10,3,7],
    ['Sushi',40,3,5],['Blue Cow',30,4,10],['Frogspawn',2,1,1],
    ['Gems',20,170,330],['Relic chests',10,100,150],['Gems',10,1000,3000],
    ['Sushi',10,15,30],['Frogurt',1,1,1]
  ];
  const frogWeight=frogTable.reduce((sum,row)=>sum+row[1],0);
  function frogOdds(p,catches,confidence){
    return {p,hits:catches*p,atLeastOne:-Math.expm1(catches*Math.log1p(-p))||0,
      mean:p?1/p:Infinity,threshold:p===1?1:p?Math.ceil(Math.log1p(-confidence)/Math.log1p(-p)):Infinity};
  }
  function frogDrops(s,catches,confidence){
    const drops=new Map();
    for(const [name,weight,low,high] of frogTable){
      const row=drops.get(name)??{name,weight:0,variants:[]};
      row.weight+=weight;
      row.variants.push({low,high,...frogOdds(weight/frogWeight,catches,confidence)});
      drops.set(name,row);
    }
    const big=prob(s.lootfrog_big_chance);
    return [...Array.from(drops.values(),r=>({...r,...frogOdds(r.weight/frogWeight,catches,confidence)})),
      {name:'Golden',...frogOdds(prob(s.lootfrog_golden_chance),catches,confidence)},
      {name:'Big incl. Massive',...frogOdds(big,catches,confidence)},
      {name:'Massive',...frogOdds(big*prob(s.lootfrog_massive_chance),catches,confidence)}];
  }
  function progressReport(ref,current){
    if(!ref?.stats||!Number.isFinite(ref.exported))return {error:'Save a reference in the Stats viewer first.'};
    if(!current?.stats||!Number.isFinite(current.exported))return {error:'Refresh the latest game export.'};
    const hours=(current.exported-ref.exported)/3600;
    if(!Number.isFinite(hours)||hours<=0)return {error:'Refresh data after an export newer than your reference.'};
    const before=ref.stats,after=current.stats;
    function change(a,b){
      if(![a,b].every(v=>Number.isSafeInteger(v)&&v>=0))return null;
      const delta=b-a;
      return {start:a,end:b,delta,rate:delta<0?null:delta/hours};
    }
    const counter=key=>change(before[key],after[key]);
    const sets={};
    for(const key of ['stickers','relics','idols','pet','pet_quest','regular_upgrades','contracts','workshop',
      'gem_upgrades','skill_tree_nodes','challenge_upgrades','fishing_upgrades','stars_regular_upgrades']){
      const a=before[key+'_array'],b=after[key+'_array'];
      if(!Array.isArray(a)||!Array.isArray(b)||!a.length||a.length!==b.length)continue;
      const entries=b.map((value,i)=>change(a[i],value));
      if(entries.some(v=>!v))continue;
      const total=entries.reduce((sum,v)=>sum+v.delta,0);
      sets[key]={total,entries,rate:entries.some(v=>v.delta<0)?null:total/hours};
    }
    const frogs=counter('lootfrogs_caught'),gold=counter('golden_lootfrogs_caught');
    const goldenShare=frogs?.delta>0&&gold?.delta>=0&&gold.delta<=frogs.delta?gold.delta/frogs.delta:null;
    return {hours,sets,counter,frogs,gold,goldenShare,from:ref.exported,to:current.exported};
  }
  // Timed items in funSetItemInfo. Instant-use items have no coverage.
  const itemSeconds={0:90,1:120,2:150,3:180,4:90,5:120,6:150,7:180,9:150,10:90,11:120,
    13:600,14:600,15:800,16:1500,18:800,19:800,20:800,22:900,25:500,26:1200};
  const timedItems=Object.keys(itemSeconds).map(Number);
  function itemCoverage(s,id,hours,stock=0,tickSpeed=s.game_speed_multi){
    const active=s.item_uptime_array?.[id],base=itemSeconds[id]*s.item_duration_multi;
    if(![active,base,tickSpeed,hours].every(Number.isFinite)||active<0||base<1||tickSpeed<=0||
       hours<=0||!Number.isSafeInteger(stock)||stock<0)return null;
    // Blue Cow decrements only on even secondsPlayed. Assume steady speed.
    const drain=tickSpeed/(id===13?2:1);
    const left=active/drain;
    const target=hours*3600;
    const perUse=gameRound(base,s.obelisk_level);
    const needed=Math.max(0,Math.ceil((target*drain-active)/perUse));
    const withStock=(active+stock*perUse)/drain;
    return {id,left,stock,needed,short:Math.max(0,needed-stock),perUse:perUse/drain,
      withStock,gap:Math.max(0,target-withStock),coverage:Math.min(1,withStock/target)};
  }
  const bombSeconds={Basic:30,Chain:60,Plenty:110,Exp:120,MEGABOMB:120,Infinity:160,
    Transmuter:250,Gem:315,Cherry:330,Battery:345,D20:400,Founders:540,Veinmorpher:570};
  const bombNames=Object.keys(bombSeconds);
  // Current recharge already incorporates Chaos Totem and the Lootbug effect.
  // Integrate in real seconds, retaining partial progress across both cutoffs.
  function bombBank(s,id,hours,stock=0,skin=false,itemTick=0,capacity=0){
    const base=bombSeconds[bombNames[id]],cap=capacity||s.bomb_capacity;
    const speed=s.game_speed_multi,recharge=s.bomb_recharge_speed;
    const item=s.item_uptime_array?.[9]/(itemTick||speed),bug=boostRuntime(s,2);
    if(![base,hours,speed,recharge,cap].every(n=>Number.isFinite(n)&&n>0)||
      ![item,bug].every(n=>Number.isFinite(n)&&n>=0)||!Number.isSafeInteger(cap)||
      !Number.isSafeInteger(stock)||stock<0)return null;
    const seconds=hours*3600,space=Math.max(0,cap-stock);
    const factors=[[item,skin?2.3:2],[bug,10]].filter(([end])=>end>0).sort((a,b)=>a[0]-b[0]);
    const initial=recharge*speed/base;
    function earned(t){
      let sum=0,prev=0,perSecond=initial;
      for(const [until,mult] of factors){
        sum+=Math.max(0,Math.min(t,until)-prev)*perSecond;
        prev=until;
        perSecond/=mult;
      }
      return sum+Math.max(0,t-prev)*perSecond;
    }
    let rate=initial,start=0,full=space?Infinity:0,remaining=space;
    for(const [end,factor] of [...factors,[Infinity,1]]){
      const size=(end-start)*rate;
      if(remaining>0&&remaining<=size)full=start+remaining/rate;
      remaining-=size;
      start=end;
      rate/=factor;
    }
    const whole=Math.floor(earned(seconds)+1e-9);
    return {item,bug,cap,stock,initial,earned,steady:rate,full,whole,stored:stock+Math.min(space,whole),
      overflow:Math.max(0,whole-space),constant:Math.floor(initial*seconds+1e-9)};
  }
  function phoneInterval(wf){
    const steps=wf?.steps?.filter?.(step=>!step._disabled);
    if(wf?.inactive||!Number.isFinite(wf?.interval_s)||wf.interval_s<10||wf.interval_variance_pct||
       steps?.length!==3||steps[0].template!=='phone_bomb_closed'||steps[2].template!=='phone_bomb_open')return null;
    const branch=steps[1].branches?.[0];
    if(steps[1].type!=='if'||steps[1].branches?.length!==1||steps[1].else_steps?.length||
      branch?.condition?.kind!=='template_visible'||branch.condition.template!=='bomb_interface/mode/fireall_mode_tpl')return null;
    const sequence=['bomb_interface/gem_bomb_tpl','phone_cherry','bomb_interface/Battery_bomb_tpl','bomb_interface/D20_bomb_tpl']
      .flatMap(name=>[name,'phone_fire_all']);
    return branch.steps?.length===sequence.length&&sequence.every((name,i)=>{
      const step=branch.steps[i];
      return !step._disabled&&!step.optional&&step.type==='click_template'&&step.template===name&&step.clicks===(i%2?2:1);
    })?wf.interval_s:null;
  }
  // funBombAddRandomChargesMultiple excludes the source and redistributes
  // missing gem unlocks across Basic, Chain, Plenty, Exp and Infinity.
  function refillWeights(s,source,mega,transmuter,founders,elapsed,tick){
    if(![9,10].includes(source)||![mega,transmuter,founders].every(v=>v===0||v===1))return null;
    const missing=2-mega-transmuter;
    const unlocked=Array(13).fill(true);
    unlocked[4]=mega;
    unlocked[6]=transmuter;
    unlocked[11]=!!founders;
    unlocked[12]=s.skill_tree_nodes_array?.[33]>0;
    const early=[0,1,2,3,5];
    const weights=unlocked.map((active,i)=>!active||i===source?0:early.includes(i)?1+missing/5:1);
    const cow=s.item_uptime_array?.[13]-elapsed*tick/2;
    if(unlocked[12]&&founders&&cow>604800*s.game_speed_multi)weights[11]=.3;
    const total=weights.reduce((a,b)=>a+b,0);
    return weights.map(w=>w/total);
  }
  // Founder Lounge thresholds and supply rolls, Android 2.2.66.
  const founderPoints=[0,960,1440,2080,2880,3920,5360,7440,9920,12480,16000,21600,28800,40000];
  function founderBenefits(tier){
    const from=(start,base,step)=>tier<start?0:base+(tier-start)*step;
    return {
      minutes:tier?62-2*tier:null, double:from(2,12,6)/100, triple:from(7,16,8)/100,
      golden:from(11,10,2)/100, gemChance:from(12,.5,.25),
      transmuter:from(2,2,1), craft:from(3,2,1), plenty:from(4,2,1),
      lootbug:from(5,6,3), freebieCap:from(6,4,2), freebieGems:from(8,2,1),
      rainbow:from(9,1,1), speed:from(10,10,1), stonks:from(13,.25,0)
    };
  }
  function founderPlan(points,target,elapsed,hours){
    const max=founderPoints.length-1;
    if(![points,target].every(x=>Number.isSafeInteger(x)&&x>=0)||target>max||
      ![elapsed,hours].every(x=>Number.isFinite(x)&&x>=0))return null;
    const tier=founderPoints.findLastIndex(x=>points>=x);
    const goal=target||Math.min(max,tier+1);
    const current=founderBenefits(tier),future=founderBenefits(goal);
    const result={tier,goal,gap:Math.max(0,founderPoints[goal]-points),current,future};
    if(!tier)return result;
    const {minutes,double:d,triple:t,golden:g}=current;
    const total=hours*60+elapsed,cycles=Math.floor(total/minutes);
    if(!Number.isSafeInteger(cycles))return null;
    const rolls=[[1,(1-d)*(1-t)],[2,d*(1-t)],[3,t*(1-d)],[6,d*t]];
    const mean=(1+d)*(1+2*t);
    const noGold=rolls.reduce((sum,[count,p])=>sum+p*(1-g)**count,0);
    return {...result,cycles,rolls,mean,drops:mean*cycles,next:Math.max(0,minutes-elapsed),
      after:minutes-total%minutes,goldChance:g?1-Math.min(1,noGold)**cycles:0,
      sixChance:1-(1-d*t)**cycles};
  }
  // objSupplyDrop_Alarm_0. Rare checks precede the Golden multiplier.
  function founderLoot(s,r,stage,fishing,auto){
    const w=s.worlds_unlocked,o=s.obelisk_level,bh=s.black_hole_level;
    if(!r?.tier||![w,o,stage,bh].every(x=>Number.isSafeInteger(x)&&x>=0)||
      w<1||w>5||![0,1].includes(fishing)||!Number.isFinite(auto)||auto<0||
      ![s.vein_researched_array,s.workshop_array?.[6],s.stars_regular_upgrades_array?.[0]].every(Number.isFinite)||
      (fishing&&!(Number.isFinite(s.fishing_tick_speed)&&s.fishing_tick_speed>0)))return null;
    const g=r.current.golden,base=[],rare=[];
    function grant(name,normal,gold=normal*5){
      base.push({name,normal,gold,total:r.drops*((1-g)*normal+g*gold)});
    }
    function bonus(name,oneIn,amount){
      const miss=r.rolls.reduce((sum,[count,p])=>sum+p*(1-1/oneIn)**count,0);
      const total=r.drops*amount/oneIn;
      rare.push({name,oneIn,amount,total,chance:1-Math.min(1,miss)**r.cycles});
      return total;
    }
    grant('Gems',10*w);
    grant('Item chests',2*w);
    grant('Relic chests',w);
    grant('2× ore (min)',5*w);
    grant('2× game speed (min)',5*w);
    if(s.vein_researched_array>=1)grant('3× veins (min)',5*w);
    if(s.workshop_array[6]>=1)grant('Cherry charges',Math.max(50,5*o*w),Math.max(50,25*o*w));
    if(o>=18)grant('Fuel',w);
    if(s.stars_regular_upgrades_array[0]>=1){
      grant('2× stars (min)',4*w);
      if(auto<100)grant('Auto-catch (min)',8*w);
      else grant('3× XP (min)',5*w);
    }
    if(stage)grant('Archaeology ticks',50+3*stage);
    if(fishing){
      const ticks=150*w/(s.fishing_tick_speed/60);
      grant('Fishing ticks',gameRound(ticks,o),gameRound(5*ticks,o));
    }
    const factor=[0,1,2,4,25,100][w];
    const jackpot=99*100*7;
    const divine=bonus('Divine chest + 500 relic chests + 5,000 gems',jackpot,1);
    bonus('Mythic chest',2000,1);
    const extraRelics=bonus('Relic chests',500,(10+3*o)*factor);
    const extraGems=bonus('Gems',100,(50+10*o)*factor*(o>=70?3:1));
    bonus('Crackers',1234,10);
    bonus('Buttery Lobster',1500,5);
    if(bh>=1)bonus('Frogspawn',500,5);
    if(fishing)bonus('Sushi',750,100);
    if(o>=70)bonus('Frogurt',1111,10);
    if(o>=60)bonus('Cosmic Candy',1414,10);
    bonus('Sticker Pack',3333,1);
    return {base,rare,gems:base[0].total+extraGems+5000*divine,
      relics:base[2].total+extraRelics+500*divine};
  }
  function gemBomb(s,skins,founder,vip,uses){
    const rank=s.pet_quest_array?.[6],whaleB=s.pet_skin_set_b_array?.[6];
    const tribute=s.fishing_legendary_tribute_levels_array?.[6];
    const levels=Array.from({length:9},(_,i)=>s['statue_'+i+'_set3']);
    const skill=s.skill_tree_nodes_array?.[16];
    if(![skins,vip,rank,tribute,skill,whaleB,...levels].every(x=>Number.isSafeInteger(x)&&x>=0)||
      ![0,1].includes(founder)||vip>=founderPoints.length||!Number.isFinite(uses)||uses<0)return null;
    const whale=whaleB ? .1*(rank+1):0;
    const skinBonus=skins>=19?1:0;
    const vipBonus=founder?founderBenefits(vip).gemChance:0;
    const nature=levels.filter(x=>x>0).length*(levels[3]>=2 ? .05 : levels[3] ? .04 : 0);
    const multiplier=tribute>=3?1.25:1;
    const chance=(3+whale+skinBonus+vipBonus+nature)*multiplier;
    const gems=skill?uses*chance/100:0;
    return {unlocked:skill>0,whale,skinBonus,vipBonus,nature,multiplier,chance,gems,whaleXP:whaleB?gems:0};
  }
  function batteryCapacity(s,count){
    const multi=s.bomb_cap_multiplier;
    if(!(Number.isFinite(multi)&&multi>=1&&Number.isSafeInteger(s.bomb_capacity)))return null;
    const base=Math.round(s.bomb_capacity/multi);
    if(gameRound(base*multi,s.obelisk_level)!==s.bomb_capacity)return null;
    return gameRound((base+count)*multi,s.obelisk_level);
  }
  function rotationForecast(s,h,values){
    const [skin,tick,cap]=values;
    const [pool,interval,first,mega,transmuter,founders,skins,vip]=values.slice(-8);
    if(values.length!==11+bombNames.length||![0,1].includes(skin)||!Number.isSafeInteger(cap)||
       !values.every(x=>Number.isFinite(x)&&x>=0))return null;
    const rows=bombNames.map((_,i)=>bombBank(s,i,h,values[3+i],skin,tick,cap));
    const plus=rotation(s,rows,h,interval,first,pool,{mega,transmuter,founders,tick,fixedCap:cap>0});
    const refillGem=plus?gemBomb(s,skins,founders,vip,plus.rows[0].hits):null;
    return {rows,plus,refillGem};
  }
  function superStarCatches(s,clears){
    const events=clears*Math.min(1,s.star_spawn_rate/50)*prob(s.super_star_spawn_multi);
    const count=events*factor(s.super_star_triple_chance,3)*factor(s.super_star_10x_chance,10);
    const novagiants=count*starYield(s,'super_star').both;
    return {events,count,novagiants};
  }
  function rotation(s,banks,hours,interval,first,cherry,options=null){
    const free=s.bomb_free_chance/100,triple=s.bomb_cherry3x_chance/100;
    if(![free,triple,hours,interval,first].every(Number.isFinite)||free<0||free>=1||triple<0||triple>1||
       first<0||interval<10||hours<=0||hours>168||!Number.isSafeInteger(cherry)||cherry<0)return null;
    const ids=[7,8,9,10],end=hours*3600;
    if(ids.some(id=>!banks[id]))return null;
    const rows=ids.map(id=>({id,stock:banks[id].stock,spent:0,hits:0,bonus:0,blocked:0,empty:0,partial:0}));
    const workshop=s.workshop_array?.[11];
    if(options&&(!Number.isSafeInteger(workshop)||workshop<0||![options.mega,options.transmuter,options.founders].every(v=>v===0||v===1)))return null;
    let last=0,runs=0,produced=0,capGain=0,increases=0,batteryPool=0,d20Pool=0;
    const allocated=Array(13).fill(0);
    function refill(source,amount,time){
      const weights=refillWeights(s,source,options.mega,options.transmuter,options.founders,time,options.tick||s.game_speed_multi);
      weights.forEach((weight,i)=>{allocated[i]+=weight*amount;});
      for(const row of rows){
        const room=Math.max(0,banks[row.id].cap+capGain-row.stock);
        const share=amount*weights[row.id];
        row.stock+=Math.min(room,share);
        row.refilled=(row.refilled||0)+Math.min(room,share);
        if(share>=room)row.partial=0;
      }
    }
    function advance(time,fire){
      for(const row of rows){
        const bank=banks[row.id];
        const amount=row.partial+bank.earned(time)-bank.earned(last);
        const whole=Math.floor(amount+1e-9);
        const room=Math.max(0,bank.cap+capGain-row.stock);
        row.stock+=Math.min(whole,room);
        row.blocked+=Math.max(0,whole-room);
        row.partial=whole>=room?0:Math.max(0,amount-whole);
      }
      // Recharge all banks before distributing any same-run refills.
      if(fire)for(const row of rows){
        if(!row.stock){row.empty++;continue;}
        // fireAllBombs rolls fractional bonus uses once for each bank.
        const effective=row.stock/(1-free);
        row.spent+=row.stock;
        row.stock=0;
        row.hits+=effective;
        if(row.id===8){
          const extra=effective*(1+2*triple);
          cherry+=extra;
          produced+=extra;
        }else{
          const uses=effective+cherry;
          if(options&&row.id===9){
            increases+=uses/1000;
            const cap=batteryCapacity(s,Math.round(increases));
            if(cap!==null&&!options.fixedCap)capGain=cap-s.bomb_capacity;
            batteryPool+=2*uses;
            refill(9,2*uses,time);
          }
          if(options&&row.id===10){
            const amount=uses/20*(20+workshop);
            d20Pool+=amount;
            refill(10,amount,time);
          }
          row.hits+=cherry;
          row.bonus+=cherry;
          cherry=0;
        }
      }
      last=time;
    }
    for(let time=first;time<=end;time=first+runs*interval){
      advance(time,true);
      runs++;
    }
    advance(end,false);
    return {runs,rows,cherry,produced,capGain,increases,batteryPool,d20Pool,allocated};
  }
  return {rotationForecast,superStarCatches,rockHits,fuelSave,refillStock,refuels,fishingTicks,fleet,descent,founderLoot,founderPlan,founderPoints,gemBomb,refillWeights,batteryCapacity,rotation,phoneInterval,bombBank,bombNames,bombSeconds,itemCoverage,timedItems,progressReport,frogDrops,starYield,transmute,timedBoosts,boostRuntime,elixir,suits,gradeXP,gradePlan,coalCapacity,lootfrogs,requiredDamage,digXP,gameRound,floors,obelisk,suitSeconds,dockPower,dockTicks,rating,petOdds,chestRolls,prob,factor,attempts,chanceOf,timeTo,attack,variants,fish,sticker,fuel,trend};
})();
if(typeof module!=='undefined')module.exports=Models;
