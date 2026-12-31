const test=require('node:test');
const assert=require('node:assert/strict');
const {collectionGoal:goal}=require('../web/static/js/catalog.js');
const {frogDrops}=require('../web/static/js/game-models.js');
const {trialPlan}=require('../web/static/js/card-rolls.js');

test('World and statue checks use only their own sets and include higher levels',()=>{
  const s={worlds_unlocked:2};
  for(let i=0;i<9;i++){
    s['statue_'+i+'_set1']=i<4?3:1;
    s['statue_'+i+'_set2']=i<3?2:0;
    s['statue_'+i+'_set3']=2;
  }
  assert.equal(goal(38,s)[0][1],21);
  assert.equal(goal(55,s)[0][1],7);
  assert.equal(goal(75,s)[0][1],3);
  assert.deepEqual(goal(45,s)[0].slice(1),[2,2]);
  assert.deepEqual(goal(70,s)[0].slice(1),[2,3]);
  delete s.statue_0_set1;
  assert.equal(goal(55,s)[0][1],null);
  assert.equal(goal(75,s)[0][1],3);
});
test('Challenge import keeps distinct card categories and unknown counts',()=>{
  const inv={cardLevels:{Ore:Array(86).fill(2),Bar:Array(86).fill(1),Star:Array(23).fill(4),Misc:Array(51).fill(3)},
    artifacts:Array(25).fill(1)};
  inv.cardLevels.Ore[0]=4;
  inv.artifacts[12]=0;
  assert.deepEqual(goal(54,{},inv).map(row=>row[1]),[86,0]);
  assert.equal(goal(65,{},inv)[0][1],1);
  assert.equal(goal(63,{},inv)[0][1],23);
  assert.equal(goal(94,{},inv)[0][1],0);
  assert.equal(goal(12,{},inv)[0][1],14);
  inv.cardLevels.Ore[2]=null;
  assert.deepEqual(goal(54,{},inv).map(row=>row[1]),[null,0]);
  assert.deepEqual(goal(54,{}).map(row=>row[1]),[null,null]);
  assert.equal(goal(12,{}, {artifacts:[1]})[0][1],null);
});
test('Golden Big uses one joint catch, including Massive, and zero rate has no ETA',()=>{
  const s={lootfrog_golden_chance:10,lootfrog_big_chance:50,lootfrog_massive_chance:100};
  const joint=frogDrops(s,100,.95).find(row=>row.name.startsWith('Golden Big'));
  assert.equal(joint.p,.05);
  const plan=trialPlan(joint.p,1,100,0);
  assert.equal(plan.high.clears,joint.threshold);
  assert.equal(plan.high.seconds,Infinity);
  assert.equal(plan.hit,joint.atLeastOne);
  assert.equal(trialPlan(.1,0,0,0).high.seconds,0);
  assert.equal(trialPlan(.1,1,10.5,50),null);
});
