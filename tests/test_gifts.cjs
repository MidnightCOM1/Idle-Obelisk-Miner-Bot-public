const test=require('node:test');
const assert=require('node:assert/strict');
const G=require('../web/static/js/gifts.js');
const base={worlds_unlocked:2,obelisk_level:41,black_hole_level:0,
  item_uptime_array:{18:20},golden_ore_chance:10,stickers_array:[14,18,14,6,4,0,0,3,0,0,0,0]};
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-10,x+' vs '+y);
test('Sticker unlocks use pre-item ore chance, world, obelisk and Black Hole',()=>{
  assert.equal(G.beforeItems(base),0);
  assert.equal(G.pool(base).size,7);
  assert.equal(G.pool({...base,obelisk_level:36}).size,6);
  assert.equal(G.pool({...base,obelisk_level:37}).size,7);
  const end={...base,worlds_unlocked:3,obelisk_level:60,black_hole_level:23,golden_ore_chance:23};
  assert.equal(G.beforeItems(end),3);
  assert.equal(G.pool(end).size,12);
  assert.equal(G.pool(end,2.99).size,11);
});
test('Packs draw three times, allow duplicates and retain capped types',()=>{
  const r=G.packs(base,1,1,2);
  near(r.chance,3*6/343+1/343);
  assert.equal(r.draws,3);
  assert.equal(r.total,3);
  near(r.newTypes,1-(6/7)**3);
  const capped=G.packs({...base,stickers_array:Array(12).fill(150)},30,1,1);
  assert.equal(capped.size,7);
  assert.equal(capped.total,0);
  assert.equal(capped.high,0);
  const locked=G.packs(base,50,8,1);
  assert.equal(locked.high,Infinity);
  assert.equal(locked.chance,0);
});
test('Pack confidence thresholds are minimal and effective gains saturate',()=>{
  const r=G.packs(base,0,0,150);
  for(const [packs,confidence] of [[r.high,.95],[r.median,.5]]){
    assert.ok(G.packs(base,packs,0,150).chance>=confidence);
    assert.ok(G.packs(base,packs-1,0,150).chance<confidence);
  }
  assert.equal(G.packs(base,1e6,0,150).entries[0].useful,136);
  const one=G.packs({...base,stickers_array:Array(12).fill(149)},1,2,7);
  near(one.total,7*(1-(6/7)**3));
});
test('Golden Gifts have one of five rewards, without chained openings',()=>{
  const g=G.golden(5);
  near(g.any,1-.8**5);
  assert.deepEqual(g.rows.map(r=>r.expected),[1,5,5,100,3]);
  near(G.golden(0).any,0);
});

test('Set completion counts duplicate draws and only currently eligible gaps',()=>{
  const counts=Array(12).fill(0);
  counts.fill(150,0,4);
  const s={...base,stickers_array:counts};
  const calc=n=>G.packs(s,n,0,1).coverage;
  const r=calc(1);
  near(r.complete,6/343);
  near(r.any,1-(4/7)**3);
  assert.equal(calc(0).complete,0);
  assert.equal(calc(1e12).complete,1);
  for(const [limit,p] of [[r.median,.5],[r.high,.95]]){
    assert.ok(calc(limit).complete>=p);
    assert.ok(calc(limit-1).complete<p);
  }
  counts.fill(1);
  for(const n of [0,5])assert.deepEqual(calc(n),{complete:1,any:0,median:0,high:0});
});
test('Delaying openings dilutes current targets and adds both Black Hole types',()=>{
  const r=G.packs(base,1,11,1);
  const frogs=r.unlocks.find(u=>u.requirement==='Black Hole 1');
  assert.deepEqual(frogs.added,['Frogspawn','Golden Frog']);
  assert.equal(frogs.after,9);
  near(frogs.chance,1-(8/9)**3);
  near(frogs.currentSet,frogs.chance);
  near(frogs.expandedSet,6/729);
  assert.ok(frogs.currentSet<r.coverage.complete);
  assert.equal(r.unlocks.find(u=>u.requirement==='World 3').chance,0);
  assert.equal(r.unlocks.some(u=>u.requirement==='Obelisk 37'),false);
  const all={...base,worlds_unlocked:3,obelisk_level:60,black_hole_level:1};
  assert.deepEqual(G.packs(all,1,0,1,3).unlocks,[]);
});
test('Golden Gifts need five distinct outcomes in the batch',()=>{
  assert.equal(G.golden(4).coverage.complete,0);
  const c=G.golden(5).coverage;
  near(c.complete,120/5**5);
  assert.equal(c.median,10);
  assert.equal(c.high,21);
  assert.equal(G.golden(Number.MAX_SAFE_INTEGER).coverage.complete,1);
});

const opts={count:100,regular:true,gilded:true,fishing:true,ascension:0};
test('Ordinary gift rolls conserve probability and use the last successful override',()=>{
  for(const obelisk_level of [0,3,29,30,36,37,59,60,64,70]){
    for(const black_hole_level of [0,1]){
      const p=G.odds({...base,obelisk_level,black_hole_level},true,true);
      near(p.reduce((a,b)=>a+b),1);
      near(p[15],1/2500);
      near(p[22],(1-1/2500)/2000);
      near(p[21],(1-1/2500)*(1-1/2000)/200);
      assert.equal(p[19]>0,obelisk_level>=30&&obelisk_level<=59);
      assert.equal(p[25]>0,black_hole_level>=1);
      assert.equal(p[32]>0,obelisk_level>=70);
    }
  }
});
test('Unavailable skins move to the replacement rewards',()=>{
  const p=G.odds(base,true,true),q=G.odds(base,false,false);
  near(q[13],p[13]+p[21]);
  near(q[23],p[22]);near(q[21]+q[22],0);
});
test('Normal and fallback branches use distinct sticker rolls and truncated bounds',()=>{
  const r=G.ordinary({...base,stickers_array:Array(12).fill(200)},opts);
  const c=id=>r.cases.find(row=>row.id===id);
  assert.deepEqual([c(1).min,c(1).max],[85,171]);
  near(c(1).boost,.75);
  near(c(1).multi,1.1*(1+49/2500)*7.75);
  assert.equal(c(6).name,'Item Chest');
  assert.equal(c(6).boost,0);
  assert.equal(c(21).multi,1);
  near(r.rewards.reduce((sum,row)=>sum+row.p,0),1);
  const gems=r.rewards.find(row=>row.name==='Gems');
  near(gems.p,c(1).p+c(8).p+c(13).p);
  near(gems.hit,1-(1-gems.p)**100);
});
test('Gift totals accumulate small hits independently of the best drop',()=>{
  const {cases}=G.ordinary(base,opts);
  const p=G.odds(base,true,true)[21];
  const r=G.giftGoal(cases,'Miner Skin',2,3);
  near(r.total,3*p*p*(1-p)+p**3);
  assert.equal(r.single,0);
  assert.equal(r.max,1);
  assert.equal(G.giftGoal(cases,'Miner Skin',2,1).total,0);
  assert.equal(G.giftGoal(cases,'Gems',1,0).total,0);
  assert.equal(G.giftGoal(cases,'Gems',0,1),null);
  assert.equal(G.giftGoal(cases,'Frogspawn',1,50),null);
  assert.equal(G.giftGoal(cases,'Gems',3000,100).total,null);
});
test('Gift thresholds preserve floor mass, bonus stacking and quantile boundaries',()=>{
  const {cases}=G.ordinary({...base,obelisk_level:12},opts);
  const fuel=cases.find(c=>c.id===17);
  near(G.giftGoal(cases,'Fuel',30,1).per,fuel.p);
  near(G.giftGoal(cases,'Fuel',31,1).per,fuel.p*(1-12/21*.95*(1-1/2500)));
  const gem=cases.find(c=>c.id===1);
  const maximum=gem.max*1500;
  near(G.giftGoal([gem],'Gems',maximum,1).per,gem.p*gem.boost/20/2500/(gem.max-gem.min+1));
  const plan=G.giftGoal(cases,'Gems',200,100);
  for(const [amount,q] of [[plan.median,.5],[plan.reliable,.95]]){
    assert.ok(G.giftGoal(cases,'Gems',amount,100).single>=q);
    assert.ok(G.giftGoal(cases,'Gems',amount+1,100).single<q);
  }
});
test('Gift convolution agrees with exhaustive pairs including crossing the goal exactly',()=>{
  const {cases}=G.ordinary(base,opts);
  const p=1/2500;
  const plan=G.giftGoal(cases,'DIVINE Chest',1,100);
  for(const [count,q] of [[plan.half,.5],[plan.high,.95]]){
    assert.ok(1-(1-p)**count>=q);
    assert.ok(1-(1-p)**(count-1)<q);
  }
  const outcomes=[[0,1-p],[1,p*.95*(1-p)],[3,p*.05*(1-p)],[50,p*.95*p],[150,p*.05*p]];
  for(const target of [1,2,3,4,50,51,100,150,300,301]){
    let expected=0;
    for(const [a,x] of outcomes)for(const [b,y] of outcomes)if(a+b>=target)expected+=x*y;
    near(G.giftGoal(cases,'DIVINE Chest',target,2).total,expected);
  }
});
test('All gift ranges remain finite across world and obelisk gates',()=>{
  const ids=new Set();
  for(const obelisk_level of [1,30,37,60,64,70]){
    const s={...base,obelisk_level,worlds_unlocked:obelisk_level>=37?3:1,black_hole_level:1,bomb_capacity:3270};
    for(const flag of [false,true]){
      const result=G.ordinary(s,{...opts,fishing:flag,regular:flag,gilded:flag,ore:flag?3:0});
      for(const row of result.cases){
        ids.add(row.id);
        assert.ok(Number.isInteger(row.min)&&row.min>=0&&row.max>=row.min);
      }
      assert.ok(result.rewards.every(row=>Number.isFinite(row.expected)&&row.expected>=0));
    }
  }
  assert.equal(ids.size,33);
});
