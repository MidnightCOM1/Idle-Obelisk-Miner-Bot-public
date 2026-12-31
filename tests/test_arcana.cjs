const test=require('node:test');
const assert=require('node:assert/strict');
const A=require('../web/static/js/arcana.js');

test('Spell tables cover all spells and each upgrade budget ends at ten',()=>{
  assert.equal(A.spells.length,13);
  A.spells.forEach((row,i)=>{
    const start=A.spell(i,{},0,0,0,0,0,0);
    assert.equal(start.active,row.active);
    assert.equal(start.prices.length,10);
    assert.equal(start.mean,50);
    assert.equal(start.toCap,63750);
    assert.equal(A.spell(i,{},50,10,3,1,1,72).toCap,0);
    assert.equal(A.spell(i,{},50,10,3,1,1,72).prices.length,0);
    assert.ok(A.gate(i,{}));
  });
});
test('Spell level, purchased upgrade and card contribute independently',()=>{
  const r=A.spell(0,{},10,2,2,0,0,0);
  assert.ok(Math.abs(r.active-15*1.5*1.1*1.2)<1e-8);
  assert.equal(r.duration,330);
  assert.equal(r.prices[0],3125);
  assert.equal(r.mean,Math.floor(550/1.1));
  assert.ok(Math.abs(A.spell(2,{black_hole_level:30},0,0,0,0,0,0).active-27.5)<1e-8);
});
test('Free casts bypass resource constraints and the smaller rune stack limits paid casts',()=>{
  const b=A.budget(0,20,2,[100,3],7);
  assert.equal(b.available,5);
  assert.deepEqual(b.costs.at(-1),{name:'Brine',cost:1,total:5,missing:2});
  assert.equal(A.budget(12,0,4,[0,0,0,0,0],3).costs[0].total,0);
});
test('Altar rewards round once, with both travel legs and pauses',()=>{
  const a=A.altar(0,{game_speed_multi:2},[1,10,1],3,0,0,5,0);
  assert.equal(a.cycle,62);
  assert.equal(a.reward,4);
  assert.equal(a.consumption,3600/62*2);
  assert.equal(A.altars.filter(r=>r.unlockRunes).length,5);
});
test('Orb requirements accumulate across upgrades sharing a currency',()=>{
  assert.deepEqual(A.shop(0,[0,0,0]).totals,[350,0,0,0,0,0]);
  assert.deepEqual(A.shop(3,[24,9,9]).totals,[0,7,8,47,0,0]);
  for(let i=0;i<7;i++)assert.ok(A.shop(i,A.caps).totals.every(v=>v===0));
});

const scenario={stock:100,seconds:0,exchange:0,card:1,flow:{active:25,passive:15},target:115,hours:1};
test('Mana recovery respects exact capacity and real time',()=>{
  const base=A.mana({},scenario);
  assert.equal(base.cap,115);
  assert.equal(base.ready,900);
  assert.equal(base.full,900);
  assert.equal(base.waste,45);
  assert.deepEqual(A.mana({game_speed_multi:4},scenario),base);
  const production=s=>A.altar(0,{game_speed_multi:s},[1,2,3],0,0,0,0,0);
  assert.deepEqual(production(1),production(5));
});
test('Manaflow expires during recovery and cannot refill above the cap',()=>{
  const r=A.mana({},{...scenario,seconds:240,target:116});
  assert.equal(r.nowHour,75);
  assert.equal(r.baseHour,60);
  assert.equal(r.full,840);
  assert.equal(r.ready,Infinity);
  assert.equal(r.waste,46);
});
test('Wizard timer continues to cycle after banking the last reset',()=>{
  const r=A.wizard(3,30,14,900,15,[100,149,0,0,0,0]);
  assert.equal(r.count,9);
  assert.equal(r.interval,3600);
  assert.equal(r.next,2700);
  assert.equal(r.full,2700);
  assert.equal(r.bank,15);
  assert.equal(r.lost,14);
  assert.equal(r.after,2700);
  assert.deepEqual(r.gaps,[0,1,150,150,150]);
  assert.deepEqual(r.unlocked,[true,true,false,false,false,false]);
});
test('Wizard costs aggregate duplicate currencies and preserve unknowns',()=>{
  const cost={name:'White',key:'10-0',amount:3,stock:5};
  assert.equal(A.offer([cost]).state,'Affordable');
  assert.equal(A.offer([cost,cost]).state,'Shortfall');
  assert.equal(A.offer([{...cost,stock:null}]).state,'Check in game');
  assert.equal(A.offer([{amount:5}]).state,'Incomplete');
});

test('Exchange menu IDs are unique, cover the save and honor previous-row caps',()=>{
  const ids=A.exchange.map(r=>r.id);
  assert.deepEqual(ids.slice(0,13),[0,1,12,2,3,4,5,6,10,11,7,8,9]);
  assert.deepEqual(ids.slice().sort((a,b)=>a-b),Array.from({length:36},(_,i)=>i));
  A.exchange.forEach((row,i)=>{
    if(i)assert.ok(row.previous<=A.exchange[i-1].cap);
    const plan=A.route(i,0,Array(36).fill(0),{});
    assert.equal(plan.steps.at(-1).to,row.cap);
    assert.ok(plan.budget.every(c=>c.total>0&&A.currencies.some(r=>r.key===c.key)));
  });
});
test('Wizard slots rotate runes while refresh uses a linear item cost',()=>{
  const levels=Array(36).fill(0);
  const slots=A.route(0,3,levels,{'8-0':2500,'8-1':2499,'8-2':2500});
  assert.equal(slots.affordable,1);
  assert.deepEqual(slots.budget.map(b=>b.missing),[0,1,0]);
  const essence=A.route(2,1,levels,{'9-13':3000});
  assert.equal(essence.count,4);
  assert.equal(essence.affordable,3);
  assert.equal(essence.budget[0].total,3000);
  assert.equal(essence.budget[1].total,1e13);
  assert.equal(A.route(2,2,levels,{}),null);
});
test('Exchange route loads the saved ID and rounds each price before aggregation',()=>{
  const levels=Array(36).fill(0);
  levels[8]=5;
  levels[9]=6;
  const route=A.route(12,0,levels,{'7-1':1000});
  assert.equal(route.count,9);
  assert.equal(route.next.amount,1907);
  assert.deepEqual(route.budget,[{key:'7-1',total:49214,missing:48214}]);
  levels[9]=15;
  assert.equal(A.route(12,0,levels,{}).count,0);
  assert.equal(A.route(12,0,levels,{}).next,null);
});
test('Shared resources are consumed in route order',()=>{
  const plan=A.route(35,0,Array(36).fill(0),{});
  const stock=Object.fromEntries(plan.budget.map(c=>[c.key,c.total]));
  assert.equal(A.route(35,0,Array(36).fill(0),stock).affordable,plan.count);
  stock['7-3']-=1;
  const short=A.route(35,0,Array(36).fill(0),stock);
  assert.equal(short.affordable,plan.count-1);
  assert.equal(short.budget.find(c=>c.key==='7-3').missing,1);
});

const minePlan=(order,target,levels,stock={})=>A.route(order,target,levels,stock,Math.round,A.mining);
test('Essence mine routes stop before the placeholder and keep the original ID order',()=>{
  const levels=Array(34).fill(0);
  assert.deepEqual(A.mining.map(r=>r.id),Array.from({length:34},(_,i)=>({10:14,14:10,32:33,33:32}[i]??i)));
  assert.equal(A.blocks.length,4);
  assert.equal(minePlan(0,4,levels),null);
  assert.deepEqual(minePlan(0,0,levels).budget.map(b=>[b.key,b.total]),[['8-0',1000],['8-1',5000],['8-2',20000]]);
  A.mining.forEach((row,i)=>{
    const plan=minePlan(i,0,levels);
    assert.ok(plan.budget.every(c=>c.total>0&&A.mineCurrencies.some(r=>r.key===c.key)));
    if(i)assert.ok(row.previous<=A.mining[i-1].cap);
  });
});
test('Linear, geometric and swapped-ID orb prices share balances',()=>{
  const levels=Array(34).fill(0);
  const a=minePlan(2,3,levels,{'10-0':53});
  assert.equal(a.count,6);
  assert.equal(a.affordable,5);
  assert.equal(a.budget[0].total,123);
  levels[10]=1;
  levels[13]=3;
  levels[14]=6;
  assert.equal(minePlan(14,0,levels).next.amount,40);
  assert.equal(minePlan(10,0,levels).next.amount,9);
});
test('Essence armor, regeneration, cards and nested critical rolls',()=>{
  const l=Array(34).fill(0);
  const soft=A.mineCombat(0,l,0);
  assert.equal(soft.hit,7);
  assert.equal(soft.net,3);
  assert.equal(soft.clear,1000/3);
  assert.equal(A.mineCombat(3,l,0).clear,Infinity);
  assert.equal(A.mineCombat(3,l,10).hit,5);
  l[4]=3;
  assert.equal(A.mineCombat(0,l,0).crit,0);
  l[4]=4;l[8]=2;l[33]=4;
  const r=A.mineCombat(0,l,0);
  assert.equal(r.crit,.01);
  assert.equal(r.superCrit,.0001);
  assert.ok(Math.abs(r.ultraCrit-.000001)<1e-12);
});
test('Shiny bonuses accumulate only on successive successful rolls',()=>{
  const levels=Array(34).fill(0);
  levels[10]=2;
  const params={pack:0,runic:0,extra:50,superExtra:50,ultraExtra:50,card:4};
  const r=A.mineLoot(2,levels,{},params);
  assert.equal(r.min,3);
  assert.equal(r.max,9);
  assert.equal(r.ultra,.125);
  assert.equal(r.mean,6+3/2+5/4+7/8);
  assert.equal(A.mineLoot(2,levels,{},{...params,extra:0}).mean,6);
});
