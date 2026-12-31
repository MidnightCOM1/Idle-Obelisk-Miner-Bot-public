const test=require('node:test');
const assert=require('node:assert/strict');
const {lootAll,lootSchedule}=require('../web/static/js/game-models.js');
const s={lootbug_bank_cap:16,lootbug_triple_chance:35,lootbug_golden_chance:6,
  game_speed_multi:2,lootbug_spawn_rate:1};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-12,a+' vs '+b);

test('one partial roll for the entire bank, plus visible bugs',()=>{
  const b=lootAll(s,16,3,0);
  assert.deepEqual(b.outcomes.map(x=>x.total),[29,31]);
  near(b.outcomes[0].weight,.4);
  near(b.mean,30.2);
  near(b.gold,27.2*.06);
  near(b.offers,30.2-b.gold);
  near(b.any,1-.4*.94**26-.6*.94**28);
  assert.equal(lootAll(s,16,3,1).any,1);
  assert.equal(lootAll(s,0,3,0).any,0);
  assert.equal(lootAll(s,0,3,1).offers,2);
});
test('exact boundaries include the last slot and first overflow',()=>{
  const plan=seconds=>lootSchedule(s,seconds/3600,15,3,0,600,50);
  assert.equal(plan(299).bank,15);
  assert.equal(plan(300).bank,16);
  assert.equal(plan(899).lost,0);
  assert.equal(plan(900).lost,1);
  assert.equal(plan(0).overflow,900);
  assert.equal(plan(0).goal.seconds,0);
});
test('target chooses the first reachable whole bank',()=>{
  for(const t of [0,5,35,100])for(const target of [1,50,80,95,100]){
    const stats={...s,lootbug_triple_chance:t};
    const plan=lootSchedule(stats,1,0,3,0,0,target);
    const first=Array.from({length:17},(_,i)=>i).find(i=>lootAll(stats,i,3,0).any>=target/100);
    assert.deepEqual(plan.goal,first===undefined?null:{bank:first,seconds:first*600});
  }
  assert.equal(lootSchedule({...s,lootbug_golden_chance:99},1,0,3,0,0,100).goal,null);
  const gold={...s,lootbug_golden_chance:100};
  assert.equal(lootAll(gold,0,0,0).any,0);
  assert.equal(lootAll(gold,1,0,0).any,1);
});
test('reject invalid bank, visible counts, clocks and incomplete stats',()=>{
  for(const args of [[17,3,0],[.5,3,0],[1,1,2],[-1,0,0]])assert.equal(lootAll(s,...args),null);
  assert.equal(lootSchedule(s,1,1,3,0,1200,90),null);
  assert.equal(lootSchedule(s,1,1,3,0,0,0),null);
  assert.equal(lootAll({},0,0,0),null);
});

const {lootPools,lootChoices}=require('../web/static/js/game-models.js');
const exported={...s,obelisk_level:40,vein_researched_array:8,stars_regular_upgrades_array:[6],
  workshop_array:[0,0,0,0,0,0,1],lootbug_gem_cost_reduction:2};

test('pool weights switch at unlock and pre-buff auto-catch thresholds',()=>{
  const ready=lootPools(exported,1,1,75),early=lootPools({...exported,obelisk_level:9,
    stars_regular_upgrades_array:[0]},0,0,100);
  assert.deepEqual(ready.free.map(x=>x.weight),[30,35,5,15,15,20,20,25,0]);
  assert.deepEqual(ready.premium.map(x=>x.weight),[24,10,14,24,4,20,0,26,0,8,11]);
  assert.deepEqual(ready.premium.map(x=>x.price),[13,13,13,13,13,13,13,23,23,23,33]);
  assert.deepEqual(early.premium.map(x=>x.weight),[24,10,18,24,4,0,0,0,0,0,0]);
  const mid=lootPools({...exported,obelisk_level:10},0,0,74.99);
  assert.deepEqual(mid.premium.map(x=>x.weight),[24,10,18,24,4,0,20,16,20,0,0]);
  assert.equal(lootPools(exported,1,2,70),null);
  assert.equal(lootPools(exported,1,1,-1),null);
});
test('reward chances separate known visible gold and random banked rolls',()=>{
  const pools=lootPools(exported,1,1,100),b=lootAll(exported,1,3,1);
  const c=lootChoices(exported,b,3,1,pools),p=11/141;
  const miss=q=>.65*(1-q)+.35*(1-q)**3;
  near(c.bonus[10].any,1-(1-p)*miss(p*.06));
  near(c.paid[10].any,1-(1-p)**2*miss(p*.94));
  near(c.paid[10].cost,b.offers*p*33);
  for(const [pool,total] of [[c.free,b.mean],[c.bonus,b.gold],[c.paid,b.offers]])
    near(pool.reduce((acc,x)=>acc+x.units,0),total);
  near(c.buyAll,b.offers*(96*13+34*23+11*33)/141);
  const allGold=lootChoices(exported,lootAll(exported,0,3,3),3,3,pools);
  assert.equal(allGold.buyAll,0);
  assert.equal(allGold.paid[0].any,0);
  assert.ok(allGold.bonus[0].any>0);
});

const {lootBudget}=require('../web/static/js/game-models.js');
test('gem budget mixes batch sizes and gold without double-counting offers',()=>{
  const pools=lootPools(exported,1,1,100),b=lootAll(exported,16,3,0);
  const c=lootChoices(exported,b,3,0,pools);
  const all=lootBudget(exported,b,3,0,pools,500);
  near(all.mean,c.buyAll);
  assert.equal(all.max,31*33);
  assert.deepEqual([all.median,all.p90,all.p95],[484,540,557]);
  assert.ok(all.over>.3466&&all.over<.3467);
  const upgraded={...exported,lootbug_golden_chance:7};
  const better=lootBudget(upgraded,lootAll(upgraded,16,3,0),3,0,pools,500);
  assert.deepEqual([better.median,better.p90,better.p95],[480,537,553]);
  assert.ok(better.over>.3117&&better.over<.3119);
  for(const [q,price] of [[.5,all.median],[.9,all.p90],[.95,all.p95]]){
    assert.ok(lootBudget(exported,b,3,0,pools,price).over<=1-q);
    assert.ok(lootBudget(exported,b,3,0,pools,price-1).over>1-q);
  }
  const fish=lootBudget(exported,b,3,0,pools,32,new Set(['Fishing ticks']));
  near(fish.over,c.paid[10].any);
  near(fish.zero,1-fish.over);
  near(fish.mean,c.paid[10].cost);
  near(fish.shortfall,fish.mean/fish.over-32);
});
test('small batch matches explicit enumeration including zeros and exact budget',()=>{
  const stats={...s,lootbug_golden_chance:50,lootbug_triple_chance:0};
  const pools={premium:[{name:'A',weight:1,p:.5,price:10},{name:'B',weight:1,p:.5,price:20}]};
  const batch=lootAll(stats,1,2,1);
  // One visible paid roll, one visible gold, one banked roll that can become gold.
  const costs=[10,10,20,30,20,20,30,40];
  for(const budget of [0,10,19,20,30,40]){
    const b=lootBudget(stats,batch,2,1,pools,budget);
    const high=costs.filter(v=>v>budget);
    near(b.over,high.length/costs.length);
    near(b.shortfall,high.length?high.reduce((n,c)=>n+c-budget,0)/high.length:0);
    assert.equal(b.max,40);
    assert.equal(b.median,20);
  }
});
test('empty, all golden, invalid budget and excessively large manual scenarios',()=>{
  const stats={...exported,lootbug_golden_chance:100},pools=lootPools(stats,1,1,100);
  const batch=lootAll(stats,16,3,3);
  const free=lootBudget(stats,batch,3,3,pools,0);
  assert.equal(free.zero,1);
  assert.equal(free.over,0);
  assert.equal(free.max,0);
  assert.equal(lootBudget(exported,lootAll(exported,1,3,0),3,0,pools,0,new Set()).zero,1);
  assert.equal(lootBudget(stats,batch,3,3,pools,.5),null);
  assert.equal(lootBudget(stats,lootAll(stats,0,1001,0),1001,0,pools,1),null);
});

const {lootTarget}=require('../web/static/js/game-models.js');
const {atLeast}=require('../web/static/js/card-rolls.js');
const target=(settings,need,kind='credit',chance=1,stats=s)=>lootTarget(stats,1,settings,need,kind,chance,atLeast);
test('challenge credit includes visible gold twice and excludes gem purchases',()=>{
  const visible=target([0,3,1,0],4);
  assert.deepEqual(visible.now,{min:4,max:4,hit:1});
  assert.equal(visible.certain.seconds,0);
  assert.equal(target([0,3,1,0],5).now.hit,0);
  const single=target([1,0,0,0],2);
  near(single.now.hit,.35+.65*.06);
  assert.equal(single.now.min,1);
  assert.equal(single.now.max,6);
  assert.deepEqual(target([0,0,0,100],0).certain,{bank:0,seconds:0});
});
test('reward count target agrees with all three single reward pools',()=>{
  const stats={...s,obelisk_level:40,vein_researched_array:8,workshop_array:Array(7).fill(1),
    stars_regular_upgrades_array:[1],lootbug_gem_cost_reduction:2};
  const pools=lootPools(stats,1,1,100),b=lootAll(stats,5,3,1);
  const choices=lootChoices(stats,b,3,1,pools);
  for(const kind of ['free','bonus','paid'])for(const row of choices[kind])
    near(target([5,3,1,0],1,kind,row.p,stats).now.hit,row.any);
});
test('two matching bonuses need both the known and newly rolled golden bugs',()=>{
  const stats={...s,lootbug_triple_chance:0,lootbug_golden_chance:20};
  near(target([1,3,1,0],2,'bonus',.5,stats).now.hit,.05);
  near(target([1,3,1,0],3,'paid',.5,stats).now.hit,.1);
  assert.equal(target([1,3,1,0],2,'free',0,stats).median,null);
  assert.equal(target([1,3,1,0],2,'free',.5,stats).certain,null);
});
test('first bank respects elapsed time and certainty uses the minimum outcome',()=>{
  const r=target([1,3,0,600],10);
  assert.deepEqual(r.certain,{bank:5,seconds:2100});
  assert.equal(r.median.bank,4);
  assert.equal(r.high.bank,5);
  assert.equal(target([0,0,0,0],1,'bonus',1,{...s,lootbug_golden_chance:99}).certain,null);
  assert.equal(target([0,3,2,0],1.2),null);
  assert.equal(target([0,3,2,0],1,'other'),null);
});
