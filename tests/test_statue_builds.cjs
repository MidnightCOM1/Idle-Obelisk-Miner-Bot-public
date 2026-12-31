'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const S=require('../web/static/js/statues');
function scenario(set,levels,worlds_unlocked=4,obelisk_level=75){
  return {worlds_unlocked,obelisk_level,...Object.fromEntries(levels.map((v,i)=>['statue_'+i+'_set'+(set+1),v]))};
}
const same=v=>Array(9).fill(v);
test('all 72 build prices have the correct resource dimensions and valid material IDs',()=>{
  let total=0;
  S.caps.forEach((cap,set)=>{
    for(let tier=0;tier<cap;tier++)for(let j=0;j<9;j++){
      const items=S.price(set,tier,j);
      assert.equal(items.length,set===0&&tier<2?3:6);
      assert.equal(items.at(-1).kind,'gems');
      for(const row of items){
        assert.ok(Number.isFinite(row.cost)&&row.cost>0);
        if(row.kind!=='gems')assert.ok(row.id>=0&&row.id<{star:23,vein:21,bar:86}[row.kind]);
      }
      total++;
    }
    assert.deepEqual(S.price(set,cap,0),[]);
  });
  assert.equal(total,72);
  assert.deepEqual(S.price(0,0,0).map(x=>x.cost),[500,10000000,300]);
  assert.deepEqual(S.price(0,1,0).map(x=>x.cost),[Math.floor(500*1.3**9),Math.floor(1e7*1.45**9),1200]);
  assert.deepEqual(S.price(2,0,0).map(x=>x.key),['bar66','bar67','bar68','star8','vein16','gems']);
  assert.equal(S.price(2,1,8).at(-1).cost,18000000);
});
test('a platinum target among six remaining slots uses ascending gem prices',()=>{
  const s=scenario(0,[3,2,2,3,2,2,2,3,2]);
  const p=S.plan(s,0,4,3);
  assert.deepEqual(p.candidates,[1,2,4,5,6,8]);
  assert.equal(p.nextChance,1/6);
  assert.equal(p.chance,.5);
  assert.equal(p.mean,3.5);
  assert.equal(p.guaranteed,6);
  assert.equal(p.maxGems,23250);
  assert.ok(Math.abs(p.expectedGems-77000/6)<1e-8);
  assert.equal(p.totals.find(item=>item.key==='gems').cost,10500);
  assert.equal(p.actions[0].items.at(-1).cost,3250);
  assert.equal(S.plan(s,0,0,6).guaranteed,null);
});
test('a higher statue waits for the next tier and gates are checked at each step',()=>{
  const s=scenario(0,[1,2,2,2,2,2,2,2,2],2,34);
  const p=S.plan(s,0,1,2);
  assert.equal(p.nextChance,0);
  assert.equal(p.chance,1/9);
  assert.equal(p.guaranteed,10);
  assert.equal(p.actions[1].gate,'Victory 35');
  assert.equal(S.affordable(p,()=>Infinity).count,1);
  assert.equal(S.plan({...s,obelisk_level:35},0,1,2).actions[1].gate,null);
  assert.equal(S.plan(scenario(1,same(0),2),1,0,1).actions[0].gate,'World 3 monument');
  assert.equal(S.plan(scenario(2,same(1),4,69),2,1,1).actions[0].gate,'Victory 70');
  assert.equal(S.plan(scenario(2,same(1),4,70),2,1,1).actions[0].gate,null);
  assert.equal(S.plan(scenario(2,same(2)),2,1,1).actions.length,0);
});
test('stock is spent in order and the early construction exception is optional',()=>{
  const s=scenario(0,same(0),1,17);
  assert.ok(S.plan(s,0,2,3).actions[0].gate);
  const p=S.plan(s,0,2,3,true);
  const result=S.affordable(p,item=>item.kind==='gems'?699:Infinity);
  assert.equal(result.count,1);
  assert.equal(result.item.kind,'gems');
  assert.equal(S.affordable(p,item=>item.kind==='gems'?1200:Infinity).count,3);
});
