'use strict';
// Averages, not reward guarantees. Input rates are percentages unless marked as multipliers.
const Farm = (() => {
  const p = x => Math.max(0, Math.min(1, (x || 0)/100));
  const factor = (chance,mult=1) => 1+p(chance)*(mult-1);
  function reward(s,hours,bank=0,collect=true,first=null){
    const speed=s.game_speed_multi;
    const interval=s.freebie_cooldown_seconds/speed;
    // A supplied countdown is real time until the next pack. Thereafter
    // use whole cooldowns. Blank preserves the long-run rate forecast.
    const next=first??interval;
    const incoming=first===null?3600*hours/interval:
      (3600*hours<next?0:1+Math.floor((3600*hours-next)/interval));
    const timeFor=n=>n<=0?0:next+(n-1)*interval;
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
    const base=rolls*s.freebie_gems_bonus;
    const lootSpawns=hours*3*speed*s.lootbug_spawn_rate;
    const looted=lootSpawns*factor(s.lootbug_triple_chance,3);
    return {interval,incoming,used,claims,rolls,hits,hitProbability,bonus,base,gems:base+bonus,
      fill:timeFor(s.freebie_bank_cap-bank),timeFor,
      items:rolls+20*hits*multiplier,extraRelics:10*hits*multiplier,
      lootSpawns,looted,gold:looted*p(s.lootbug_golden_chance)};
  }
  // Each consumed pack contains a geometric number of claims. For a single
  // reward type, a refresh can contribute another hit even on the same pack.
  function stonksOdds(s,packs){
    const rates=[s.stonks_chance,s.freebie_refresh_chance,s.super_stonks_chance??0,s.ultra_stonks_chance??0];
    if(!Number.isSafeInteger(packs)||packs<0||!rates.every(x=>Number.isFinite(x)&&x>=0&&x<=100)
       ||rates[1]===100)return null;
    const [base,r,superRate,ultraRate]=rates.map(p);
    return [base,base*superRate,base*superRate*ultraRate].map(chance=>{
      const denominator=1-r+r*chance;
      const hit=chance/denominator;
      const logMiss=Math.log1p(-hit);
      const none=n=>n===0?1:Math.exp(n*logMiss);
      const one=packs===0?0:packs*none(packs-1)*(1-r)*chance/denominator**2;
      function required(target){
        if(!chance)return null;
        const n=Math.max(1,Math.ceil(Math.log1p(-target)/logMiss));
        if(!Number.isSafeInteger(n))return null;
        return n>1&&none(n-1)<=1-target?n-1:n;
      }
      return {chance,none:none(packs),one,multiple:Math.max(0,1-none(packs)-one),
        any:packs===0?0:-Math.expm1(packs*logMiss),median:required(.5),high:required(.9)};
    });
  }
  // Amount credited by a single claim. The three Stonks channels share
  // a tier roll, then make separate checks. Only one channel pays relics.
  function challengeRewards(s,id){
    const base=p(s.stonks_chance),superRate=p(s.super_stonks_chance),ultra=p(s.ultra_stonks_chance);
    const jackpot=p(s.freebie_5x_chance),rows=new Map();
    function add(amount,weight){
      if(!weight)return;
      const lo=Math.floor(amount),frac=amount-lo;
      rows.set(lo,(rows.get(lo)??0)+(1-frac)*weight);
      if(frac)rows.set(lo+1,(rows.get(lo+1)??0)+frac*weight);
    }
    if(id===89){
      const tier=superRate*ultra;
      add(0,1-tier);
      for(let i=0;i<=3;i++)add(i,tier*[1,3,3,1][i]*base**i*(1-base)**(3-i));
    }else{
      const mult=s.stonks_multi??1,crit=mult*(s.super_stonks_multi??2);
      const tiers=[[0,1-base],[mult,base*(1-superRate)],[crit,base*superRate*(1-ultra)],
        [crit*(s.ultra_stonks_multi??1),base*superRate*ultra]];
      for(const [m,w] of tiers){
        if(id===85)add(10*m,w);
        if(id===8){
          add(s.freebie_gems_bonus+200*m,w*(1-jackpot));
          add(5*s.freebie_gems_bonus+200*m,w*jackpot);
        }
      }
    }
    return [...rows].filter(([,w])=>w>0);
  }
  function freebieChallenge(s,id,need,packs){
    const cap={8:100,85:5000,89:5}[id];
    if(!cap||!Number.isInteger(need)||need<0||need>cap||!Number.isSafeInteger(packs)||packs<0||
       !(s.freebie_refresh_chance>=0&&s.freebie_refresh_chance<100)||
       !(s.stonks_chance>=0&&s.stonks_chance<=100)||
       (id===8&&(!Number.isSafeInteger(s.freebie_gems_bonus)||s.freebie_gems_bonus<0)))return null;
    const r=p(s.freebie_refresh_chance),rows=challengeRewards(s,id);
    if(!rows.length||rows.some(([v])=>!Number.isSafeInteger(v)||v<0))return null;
    const positive=rows.filter(([v])=>v>0);
    const mean=positive.reduce((a,[v,w])=>a+v*w,0)/(1-r);
    if(!need)return {mean,hit:1,median:0,high:0};
    if(!positive.length)return {mean,hit:0,median:null,high:null};
    const success=positive.length===rows.length?1:Math.min(1,positive.reduce((a,[,w])=>a+w,0));
    const h=success/(1-r+r*success),repeat=r*h;
    // Condition on packs with at least one positive claim. After each hit
    // we either hit again in this pack or move on to the next positive pack.
    // Collapse common units (e.g. 12, 24 and 600 relic chests).
    function gcd(a,b){return b?gcd(b,a%b):a;}
    const unit=positive.reduce((g,[v])=>gcd(g,v),0);
    need=Math.ceil(need/unit);
    const options=positive.map(([v,w])=>[Math.min(need,v/unit),w/success]);
    const step=Math.min(...options.map(([v])=>v));
    const max=Math.ceil(need/step),finish=[0];
    let prev=new Float64Array(need+1),now=new Float64Array(need+1);
    for(let k=1;k<max;k++){
      for(let j=1;j<=need;j++){
        let chance=0;
        for(const [v,w] of options)chance+=w*(j<=v?1:repeat*now[j-v]+(1-repeat)*prev[j-v]);
        now[j]=chance;
      }
      finish.push(Math.min(1,now[need]));
      [prev,now]=[now,prev];
    }
    finish.push(1);
    function reach(n){
      if(!n)return 0;
      if(h>=1)return finish[Math.min(n,max)];
      // Binomial mixture over the number of positive packs.
      // Sum the small tail directly to preserve rare multi-hit outcomes.
      const upper=n*h<max;
      let log=n*Math.log1p(-h),sum=0;
      for(let k=0;k<=n;k++){
        if(k>=max&&!upper)break;
        const mass=Math.exp(log);
        if(k>=max&&sum+mass===sum)break;
        sum+=mass*(upper?(finish[k]??1):1-finish[k]);
        log+=Math.log((n-k)*h/((k+1)*(1-h)));
      }
      return Math.max(0,Math.min(1,upper?sum:1-sum));
    }
    function required(q){
      let lo=0,hi=1;
      while(reach(hi)<q){
        if(hi===Number.MAX_SAFE_INTEGER)return null;
        hi=Math.min(hi*2,Number.MAX_SAFE_INTEGER);
      }
      while(hi-lo>1){
        const mid=lo+Math.floor((hi-lo)/2);
        if(reach(mid)>=q)hi=mid;else lo=mid;
      }
      return hi;
    }
    return {mean,hit:reach(packs),median:required(.5),high:required(.95)};
  }
  function craft(s,bulk=false){
    return [2,3,5,10,20,100].reduce((value,m)=>{
      const chance=s[m===2?'double_craft_chance':m===3?'triple_craft_chance':'craft_'+m+'x_chance']??0;
      const scale=m===10||m===100?10:1;
      return value*factor(bulk?chance:Math.floor(chance*scale)/scale,m);
    },s.bar_output_multi);
  }
  // Owned bars reduce an inventory target, but never a production objective.
  function craftBudget(s,cost,ore,need,mult,rate){
    if(![ore,need,rate].every(v=>Number.isFinite(v)&&v>=0)||
       !Number.isSafeInteger(cost)||cost<1||!Number.isFinite(mult)||mult<1)return null;
    const free=p(s.free_craft_chance);
    const perPaid=craft(s)*mult/(1-p(Math.floor(s.free_craft_chance)));
    const bulk=craft(s,true)*mult/(1-free);
    if(!(perPaid>0&&bulk>0&&Number.isFinite(perPaid+bulk)))return null;
    const paid=Math.floor(ore/cost),goal=Math.ceil(need);
    let crafts=Math.ceil(goal/bulk);
    // Compare the actual floored batch, including floating point boundaries.
    if(!Number.isSafeInteger(crafts))return null;
    if(crafts&&Math.floor((crafts-1)*bulk)>=goal)crafts--;
    if(Math.floor(crafts*bulk)<goal)crafts++;
    const needed=crafts*cost,short=Math.max(0,needed-ore);
    if(!Number.isSafeInteger(needed)||!Number.isFinite(paid*bulk))return null;
    return {paid,perPaid,bulk,crafts,needed,short,output:Math.floor(paid*bulk),
      over:Math.floor(crafts*bulk)-goal,seconds:short===0?0:rate?Math.ceil(short*3600/rate):Infinity};
  }
  function offline(hours,founder,starLock,keeper,slots=1){
    const h=Math.min(hours,founder?24:12);
    return {h,ore:h*.92,bars:h*.92*.92,stars:h*.85*(starLock?1:Math.min(5,Math.max(0,slots))/5),veins:h*.85,
      items:h*.3*(keeper?2:1),relics:h*.1*(keeper?2:1)};
  }
  // controllerOfflineNew_Alarm_0, v2.2.66. The two timers handle carry
  // differently. Only a whole Lootbug interval can spawn directly.
  function away(s,hours,packs,countdown,bugs,counter,visible,founder,tick=1){
    const speed=s.game_speed_multi,cooldown=s.freebie_cooldown_seconds,rate=s.lootbug_spawn_rate;
    const packCap=s.freebie_bank_cap,bugCap=s.lootbug_bank_cap;
    if(![packs,bugs,packCap,bugCap].every(v=>Number.isSafeInteger(v)&&v>=0)||
       packs>packCap||bugs>bugCap||![0,1].includes(visible)||
       ![speed,cooldown,rate,tick].every(v=>Number.isFinite(v)&&v>0)||
       ![hours,countdown,counter].every(Number.isFinite)||hours<0||hours>168||
       (countdown<0&&countdown!==-1)||countdown>cooldown||counter<0)return null;
    const credited=offline(hours,founder,false,false).h*3600;
    const elapsed=credited*speed,period=1200/rate;
    if(counter>=period||!Number.isFinite(period)||!Number.isFinite(elapsed))return null;
    const whole=value=>Math.floor(value+Math.min(1e-9,Number.EPSILON*8*value));
    const earned=whole(elapsed*tick/cooldown),events=whole(elapsed/period);
    if(![earned,events].every(Number.isSafeInteger))return null;
    const packSpace=packCap-packs,bugSpace=bugCap-bugs;
    const added=Math.min(earned,packSpace);
    const rest=Math.max(0,elapsed*tick-earned*cooldown);
    const left=added===packSpace?cooldown:Math.max(0,(countdown===-1?cooldown:countdown)-rest);
    const direct=Number(!visible&&events>0);
    const carry=whole((elapsed+counter)/period)-events;
    const incoming=events-direct+carry;
    const pending=Math.max(0,elapsed+counter-(events+carry)*period);
    const step=cooldown/(speed*tick);
    // With no visible bug the first full interval releases immediately.
    // The previous counter can still fill one slot before that interval.
    const bugTime=n=>n<=0?0:((n+Number(!visible))*period-counter)/speed;
    const early=!visible&&counter>0?(period-counter)/speed:null;
    const firstBugLoss=bugTime(bugSpace+1);
    return {credited,pack:{earned,added,total:packs+added,lost:earned-added,left,
        full:packSpace*step,firstLoss:(packSpace+1)*step},
      bug:{events,carry,direct,added:Math.min(incoming,bugSpace),
        total:bugs+Math.min(incoming,bugSpace),lost:Math.max(0,incoming-bugSpace),
        counter:pending,full:bugTime(bugSpace),firstLoss:firstBugLoss,
        earlyLoss:bugSpace===0?early:null,directAt:period/speed}};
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
  // A single online scenario, with no claims, firing or automatic refuels.
  // All times are offsets from the input snapshot, never wall-clock alarms.
  function checkIn(models,s,h,{packs,next,bugs,elapsed,bombs,watch,tick,fuel,lead,banksOnly=false,fromAway=false}){
    const banks=[],timers=[],missing=new Set(),speed=s.game_speed_multi;
    if(![speed,h].every(x=>Number.isFinite(x)&&x>0)||!Number.isFinite(lead)||lead<0)return null;
    const valid=x=>Number.isSafeInteger(x)&&x>=0;
    const horizon=h*3600;
    const cap=s.freebie_bank_cap,period=s.freebie_cooldown_seconds/speed;
    if(valid(packs)&&valid(cap)&&packs<=cap&&period>0&&Number.isFinite(period)&&
       (next===null||Number.isFinite(next)&&next>=0)){
      const r=reward(s,h,packs,false,next??period);
      banks.push({type:'packs',page:'rewards',full:r.fill,loss:r.timeFor(cap-packs+1),
        lost:Math.max(0,packs+r.incoming-cap),stock:packs,cap});
    }else missing.add(fromAway?'away':'rewards');
    const slots=s.lootbug_bank_cap,step=1200/s.lootbug_spawn_rate;
    if(valid(bugs)&&valid(slots)&&bugs<=slots&&Number.isFinite(step)&&elapsed>=0&&elapsed<step){
      const room=slots-bugs;
      banks.push({type:'bugs',page:'lootall',full:Math.max(0,(room*step-elapsed)/speed),
        loss:((room+1)*step-elapsed)/speed,lost:Math.max(0,Math.floor((elapsed+horizon*speed)/step)-room),
        stock:bugs,cap:slots});
    }else missing.add(fromAway?'away':'lootall');
    const [skin,itemTick,capacity]=bombs;
    for(const id of watch){
      const r=[0,1].includes(skin)&&valid(capacity)&&Number.isFinite(itemTick)&&itemTick>=0&&valid(bombs[3+id])?
        models.bombBank(s,id,h,bombs[3+id],skin,itemTick,capacity):null;
      if(r)banks.push({type:'bomb',id,page:'recharge',full:r.full,loss:r.firstLoss,lost:r.overflow,
        stock:r.stock,cap:r.cap});
      else missing.add('recharge');
    }
    for(const id of models.timedItems){
      const r=models.itemCoverage(s,id,h,0,tick===0?speed:tick);
      if(!r)missing.add('items');
      else if(r.left>0)timers.push({type:'item',id,page:'items',end:r.left});
    }
    models.timedBoosts.forEach((name,id)=>{
      const end=models.boostRuntime(s,id);
      if(!Number.isFinite(end)||end<0)missing.add('supplies');
      else if(end>0)timers.push({type:'buff',id,page:'supplies',end});
    });
    let unknownTanks=0;
    fuel.forEach(({active,seconds},id)=>{
      if(!active)return;
      if(!(Number.isFinite(seconds)&&seconds>0)){unknownTanks++;return;}
      timers.push({type:'fuel',id,page:'refuels',end:seconds/speed});
    });
    banks.sort((a,b)=>a.loss-b.loss);
    timers.sort((a,b)=>a.end-b.end);
    const deadline=Math.min(banks[0]?.loss??Infinity,banksOnly?Infinity:timers[0]?.end??Infinity);
    const safe=Number.isFinite(deadline)?Math.max(0,Math.ceil(deadline)-1):null;
    return {banks,timers,deadline,missing:[...missing],unknownTanks,safe,
      check:safe===null?null:Math.max(0,safe-Math.ceil(lead*60)),horizon};
  }
  return {p,factor,reward,stonksOdds,freebieChallenge,craft,craftBudget,offline,away,train,dig,checkIn};
})();
if(typeof module!=='undefined')module.exports=Farm;
