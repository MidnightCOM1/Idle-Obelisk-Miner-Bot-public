'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const C=require('../web/static/js/cards');
const R=require('../web/static/js/card-rolls');
const P=require('../web/static/js/progression');
const S=require('../web/static/js/statues');

test('roll table spans all 421 cards and skips non-rolling tiers',()=>{
  let total=0;
  const s={pet_array:Array(16).fill(10),pet_levelup_chance_multi:1};
  for(const [key,size] of Object.entries(R.sizes)){
    total+=size;
    for(let i=0;i<size;i++){
      for(const level of [0,2,3]){
        const d=R.denominator(key,i,level,s);
        if(key==='Bomb'&&level===3)assert.equal(d,null);
        else assert.ok(Number.isFinite(d)&&d>0,key+' '+i+' '+level);
      }
      for(const level of [1,4])assert.equal(R.denominator(key,i,level,s),null);
    }
    assert.equal(R.denominator(key,size,0,s),null);
  }
  assert.equal(total,421);
  assert.equal(R.denominator('Ore',25,0),5e6);
  assert.equal(R.denominator('Ore',26,0),2e7);
  assert.equal(R.denominator('Bar',78,3),5e43);
  assert.equal(R.denominator('Drone',9,2),196605);
  assert.equal(R.denominator('Fish',24,3),2e11);
  assert.equal(R.denominator('Star',22,3),2e14);
  assert.equal(R.denominator('Vein',16,0),3.5e14);
  assert.equal(R.denominator('Misc',50,2),75);
});

test('rare events retain precision and guarantees allow zero rolls',()=>{
  assert.equal(R.estimate(1,1,0).hit,0);
  assert.equal(R.estimate(1,1,1).hit,1);
  assert.equal(R.estimate(2.9,1,2).hit,.75);
  assert.ok(R.estimate(5e43,1,1000).hit>0);
  assert.equal(R.estimate(2,1,1).high,5);
});

test('Infernal eligibility distinguishes tribute, active idols and unavailable coal',()=>{
  const s={fishing_legendary_tribute_levels_array:{7:2},idols_array:{24:1,34:0}};
  assert.equal(P.gate(s,'Ore')[0],true);
  assert.equal(P.gate(s,'Fish')[0],false);
  assert.equal(P.gate(s,'Arch')[0],false);
  assert.equal(P.gate(s,'Misc')[0],null);
  assert.equal(P.gate(s,'Drone')[0],null);
  assert.equal(P.gate(s,'Drone',{coalGate:1})[0],true);
});

test('legendary card scaling and species multipliers use distinct effects',()=>{
  assert.equal(C.legendary.length,11);
  assert.equal(C.lego(0,0,2),1);
  assert.equal(C.lego(0,4,2),3);
  assert.equal(C.lego(5,4,1.3),6);
  assert.equal(C.lego(10,4,2),2);
  const p=C.poly({fishing_upgrades_array:{16:5},fishing_enhance_array:{14:6}},1,.5);
  assert.equal(p.Fish,5.75);
  assert.equal(p.Bar,4.5);
  assert.equal(C.effect(4,p.Fish,2),10.5);
  assert.equal(C.effect(1,p.Fish,2),1.5);
});

test('suit caps use world four statues, cards, tributes and optional coal',()=>{
  const s={void_fuel_grade:15,idols_array:{12:2,14:4},fishing_legendary_tribute_levels_array:{2:3,10:2},
    stars_star_level_array:{17:3},skill_tree_nodes_array:{57:1,64:1}};
  const w=S.compare([0,0,0,0,2,0,1,0,1],2,0,0).before;
  const cap=i=>C.gradeCap(s,i,2,0,w,null).cap;
  assert.equal(cap(1),10+2+5+5+3+30);
  assert.equal(cap(3),10+2+5+5+3);
  assert.equal(cap(7),10+2+5+5+30+15+20+4);
  assert.equal(C.gradeCap(s,7,2,3,w,{generator:20,coalGrades:[0,1]}).cap,cap(7)+8);
  assert.equal(cap(10),10+2+5+5+1);
});

test('Leto requires the Leprechaun skin and applies only to owned A skins',()=>{
  const s={pet_levelup_chance_multi:1,pet_skin_set_a_array:{1:1},regular_upgrades_array:{69:20},idols_array:{8:5}};
  assert.equal(R.skinBonus(s),17);
  s.pet_skin_set_a_array[9]=1;
  assert.equal(R.skinBonus(s),22);
  assert.equal(R.denominator('Pet',1,3,s),Math.round(4000/1.22));
  assert.equal(R.denominator('Pet',0,3,s),75e6);
});

test('shard projection handles both tails, guaranteed hits and scarce rolls',()=>{
  assert.equal(R.atLeast(2,1,1),0);
  assert.equal(R.atLeast(10,1,10),1);
  assert.ok(Math.abs(R.atLeast(2,.5,3)-.5)<1e-14);
  assert.ok(Math.abs(R.atLeast(2,.5,4)-.6875)<1e-14);
  assert.ok(R.atLeast(10,1e-20,100)>0);
  assert.equal(R.atLeast(10,.5,10000),1);
  assert.ok(Math.abs(R.atLeast(1,1e-10,1e10)-R.estimate(1e10,1,1e10).hit)<1e-14);
});

test('Infernal gates use owned active idols and distinguish missing levels from zero',()=>{
  const idols_array=Array(37).fill(0);
  const levels=[],s={idols_array,fishing_legendary_tribute_levels_array:levels};
  const gate=(key,v)=>P.gate(s,key,v)[0];
  assert.equal(gate('Misc',{generator:30}),false);
  assert.equal(gate('Arch'),false);
  idols_array[24]=idols_array[34]=1;
  assert.equal(gate('Misc',{generator:-1}),null);
  assert.equal(gate('Misc',{generator:29}),false);
  assert.equal(gate('Misc',{generator:30}),true);
  assert.equal(gate('Arch'),null);
  levels[9]=3;
  assert.equal(gate('Arch'),true);
  levels[9]=2;
  assert.equal(gate('Arch'),null);
  levels[10]=2;
  assert.equal(gate('Arch'),false);
  levels[10]=3;
  assert.equal(gate('Arch'),true);
  assert.equal(gate('Drone',{coalGate:-1}),null);
  assert.equal(gate('Drone',{coalGate:0}),false);
  assert.equal(gate('Star'),null);
  assert.equal(P.gate({},'Arch')[0],null);
});
