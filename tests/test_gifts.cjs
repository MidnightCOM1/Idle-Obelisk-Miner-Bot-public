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
