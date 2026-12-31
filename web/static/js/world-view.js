'use strict';
const researchKeys=[
  ...Array.from({length:20},(_,i)=>'vein'+i),
  ...Array.from({length:86},(_,i)=>'bar'+i).filter(key=>Research.rows.some((_,i)=>
    [false,true].some(mode=>Research.costs(i,mode).amounts.some(([k])=>k===key))))
];
function researchName(key){
  if(key==='gems')return 'Gems';
  if(key.startsWith('bar'))return Progression.materials[Number(key.slice(3))]+' bars';
  return Telescope.veins[Number(key.slice(4))]+' veins';
}
const researchFields=[['Gems available',0],['Gems to reserve',0],['Legacy unlock (0 or 1)',0],
  ...researchKeys.map(key=>[researchName(key),0])];
function initResearch(controls){
  const stock=add(controls.parentElement,'details');
  const summary=add(stock,'summary','Veins and bars in stock');
  summary.id='research-summary';
  const inner=add(stock,'div','','inputs');
  for(const label of [...controls.children].slice(3))inner.append(label);
  const choices=add(controls.parentElement,'div','','inputs');
  controls.before(choices);
  function choose(label,id,options){
    const select=add(add(choices,'label',label),'select');
    select.id=id;
    for(const [text,value] of options)select.add(new Option(text,value));
  }
  const zones=Telescope.veins.map((name,i)=>[(i+1)+' / '+name,i+1]);
  choose('Unlock through','research-zone',[['Next zone',-1],['Keep current',0],...zones]);
  choose('Double through','research-double',[['Keep current',0],['Next zone',-1],...zones]);
  choose('Include monuments through','research-world',[['None',0],['World 2',2],['World 3',3],['World 4',4]]);
}
function importResearch(v,fill){
  fill('research',[v.gems,null,v.legacy??0,...researchKeys.map(key=>key.startsWith('bar')?
    v[Progression.materials[Number(key.slice(3))]]??0:v.veins[Number(key.slice(4))]??0)]);
}
function drawResearch(s,values,{card,n}){
  const [gems,reserve,legacy,...materials]=values;
  const stock={gems};
  researchKeys.forEach((key,i)=>stock[key]=materials[i]);
  const current=s.vein_researched_array,bonus=s.vein_2x_spawn_array;
  const target=(key,count)=>$(key).value==='-1'?Math.min(count+1,21):Number($(key).value);
  const result=Research.plan(s,target('research-zone',current),target('research-double',bonus),
    Number($('research-world').value),stock,reserve,legacy,Worlds.monuments);
  if(!result||![0,1].includes(legacy))return card('Check inputs','Use a compatible research export and 0 or 1 for the legacy unlock.',[]);
  const {steps,budget,goal,doubled,wins,locked}=result;
  const inputs=progressFields('research').slice(3);
  const keys=new Set(budget.map(item=>item.key));
  inputs.forEach((input,i)=>input.parentElement.hidden=!keys.has(researchKeys[i]));
  $('research-summary').parentElement.hidden=!steps.length;
  const missing=budget.filter(item=>item.missing>0);
  const info=card('Research route','Totals include every intermediate zone and selected monument. Double spawn requires the normal unlock. Stock is used once across the route.',[
    ['Unlocked',current+' to '+goal+' / 21'],['Double spawn',bonus+' to '+doubled+' / 21'],
    ['Additional victories',wins],['World gate',locked?'Include World '+locked+' or higher':'Covered'],
    ['Gems to spend',budget.find(item=>item.key==='gems')?.cost??0],
    ['Materials below target',missing.length],['Plan',!steps.length?'Already covered':locked||wins?'Progress required':missing.length?'Stock required':'Budget covered']]);
  add(info,'a','Compare vein spawn rates').href='#veins';
  if(!steps.length)return;
  card('Still needed','Gem reserves are excluded from available stock. Future rewards are excluded.',
    missing.length?missing.map(r=>[researchName(r.key),r.missing]):[['Remaining cost',0]]);
  const needs=missing.filter(r=>r.key.startsWith('vein'));
  if(needs.length){
    const links=card('Estimate collection time','Choose a shortage to set the zone and target units. Check the card multiplier for each zone.',[]);
    for(const r of needs){
      const link=add(links,'a',researchName(r.key)+' / '+n(r.missing));
      link.href='#veins';
      link.onclick=()=>{
        $('veins-pick').value=Number(r.key.slice(4));
        progressFields('veins')[1].value=r.missing;
      };
      add(links,'br');
    }
  }
  for(const step of steps){
    const name=step.build?'World '+step.world+' monument':(step.double?'Double ':'Unlock ')+Telescope.veins[step.i];
    card(name,step.build?'Build to enter this world.':'Requires World '+step.world+'.',
      step.amounts.map(([key,cost])=>[researchName(key),n(cost)]));
  }
}
const worldPages={research:'Vein research',monuments:'World monuments',worldquests:'World 4 quests'};
const monumentIds=Worlds.monuments.flatMap(m=>m.veins);
const worldInputs={
  research:researchFields,
  monuments:[['Gems available',0],['Gems to reserve',0],...monumentIds.map(i=>[Telescope.veins[i]+' veins',0])],
  worldquests:[['Highest floor unlocked',-1,-1],['Pishalvite bars',-1,-1],['Eridanus card tier',-1,-1],
    ['Lowest Wonderland ore card tier',-1,-1],['Turbanite card tier',-1,-1],['Project through quest',30]]
};
function importWorlds(v,fill){
  importResearch(v,fill);
  const cards=v.cardLevels;
  const tiers=cards.Ore.slice(66,70);
  fill('monuments',[v.gems,null,...monumentIds.map(i=>v.veins[i]??0)]);
  fill('worldquests',[v.unlockedFloor??-1,v.Pishalvite??-1,cards.Star[18]??-1,
    tiers.every(Number.isInteger)?Math.min(...tiers):-1,cards.Ore[77]??-1]);
}
function drawWorlds(id,values,s,{card,n,pct}){
  if(!Number.isInteger(s.worlds_unlocked)||s.worlds_unlocked<1||s.worlds_unlocked>4)
    return card('World progress','Load an export with a valid world count.',[]);
  if(id==='research')return drawResearch(s,values,{card,n});
  if(id==='worldquests')return drawWorldQuests(values,s,{card,n,pct});
  const [gems,reserve,...amounts]=values;
  const stock=Object.fromEntries(monumentIds.map((id,j)=>[id,amounts[j]]));
  const plan=Worlds.route(s,gems,reserve,stock,progressInventory?.legacy===1);
  const next=plan.find(m=>!m.built);
  card('World '+s.worlds_unlocked,'The budget includes earlier unbuilt monuments. The forecast assumes you claim each new victory reward once. Vein costs are per resource.',[
    ['Next monument',next?'World '+next.world:'All built'],['Available after reserve',Math.max(0,gems-reserve)],
    ['Remaining gem cost',plan.at(-1).spent],['Gem shortfall through World 4',plan.at(-1).missingGems]]);
  for(const m of plan){
    const ready=!m.missingGems&&!m.victories&&m.missing.every(x=>x===0);
    const status=m.built?'Built':next!==m?'Build World '+(m.world-1)+' first':ready?'Requirements met':'Requirements outstanding';
    const rows=[['Obelisk requirement',m.level],['Gems',m.gems]];
    if(!m.built){
      const claims=Obelisks.rewards.slice(s.obelisk_level,m.gate).reduce((sum,row)=>sum+row[2],0);
      rows.push(['Wins to meet gates',m.victories],['Cumulative gem shortfall',m.missingGems],
        ['New victory rewards through '+m.gate,claims],
        ['Still short after claiming',Math.max(0,m.missingGems-claims)]);
      const locked=m.veins.filter((v,j)=>m.missing[j]>0&&v>=s.vein_researched_array);
      if(locked.length)rows.push(['Research needed',locked.map(v=>Telescope.veins[v]).join(', ')]);
    }
    m.veins.forEach((v,j)=>rows.push([Telescope.veins[v]+' veins',n(m.each)+(m.built?'':m.missing[j]?' / short '+n(m.missing[j]):' / covered')]));
    const panel=card('World '+m.world+' / '+status,m.gate!==m.level?'Construction opens at victory 19 unless the legacy unlock applies.':'',rows);
    if(!m.built){
      const link=add(panel,'a','Budget research and monument together');
      link.href='#research';
      link.onclick=()=>{
        $('research-zone').value=0;
        $('research-double').value=0;
        $('research-world').value=m.world;
        const inputs=progressFields('research');
        inputs[0].value=gems;
        inputs[1].value=reserve;
        monumentIds.forEach(i=>inputs[3+researchKeys.indexOf('vein'+i)].value=stock[i]);
      };
      add(panel,'br');
      const fight=add(panel,'a','View victory '+m.gate);
      fight.href='#obelisk';
      fight.onclick=()=>{progressFields('obelisk')[0].value=m.gate;};
      for(const v of m.veins){
        if(stock[v]>=m.each)continue;
        add(panel,'br');
        const link=add(panel,'a','View '+Telescope.veins[v]+' spawn rates');
        link.href='#veins';
        link.onclick=()=>{$('veins-pick').value=v;};
      }
    }
  }
}
function drawWorldQuests(values,s,{card,n,pct}){
  const [floor,bars,eridanus,wonderland,turbanite,target]=values;
  const done=s.world_4_quest_progress;
  if(![done,target].every(x=>Number.isInteger(x)&&x>=0&&x<=30)||!Number.isFinite(s.current_floor))
    return card('Quest progress','Use an export with floor and quest progress and a target from 0 to 30.',[]);
  if(![eridanus,wonderland,turbanite].every(v=>Number.isInteger(v)&&v<=4)||!Number.isInteger(floor))
    return card('Check inputs','Use whole floor numbers and card tiers from 0 to 4. Use -1 for unknown values.',[]);
  const manual={floor,bars,eridanus,wonderland,turbanite};
  const speed=Worlds.speed(s,target);
  const list=Worlds.quests.map((_,i)=>Worlds.status(s,manual,i));
  const next=list[done];
  const saved=progressInventory;
  const pending=saved?.questDone===1&&saved.questCount===done&&next?.active;
  card('World 4 / '+done+' of 30','Progress advances in order. A matching stat alone does not confirm a quest reward.',[
    ['Status',!next?'Complete':s.worlds_unlocked<4?'Build the World 4 monument':pending?'Ready to claim in imported save':'Quest '+(done+1)],
    ...(next?[['Next objective',next.quest],['Reward',next.reward]]:[])]);
  card('World 4 game speed','The penalty applies from floor 103. Projections hold all other bonuses constant and remove the current penalty once.',[
    ['Exported speed',n(s.game_speed_multi)+'x'],['Without penalty',n(speed.base)+'x'],
    ['World 4 penalty',pct(1-Worlds.factor(done))],['At current progress in World 4',n(speed.current)+'x'],
    ['After '+target+' quests',n(speed.projected)+'x'],
    ...Worlds.milestones.map(m=>['Quest '+m,pct(Worlds.factor(m))+' of normal speed'])]);
  function progress(row){
    if(row.complete)return 'Completed';
    if(row.kind==='frog')return 'Catch while active';
    if(row.remaining===null)return 'Unknown';
    if(row.kind==='prestige')return row.remaining?'Unlock '+n(row.remaining)+' more floors':'Prestige while active';
    return row.remaining?n(row.value)+' / '+n(row.min):'Threshold met';
  }
  for(let start=0;start<list.length;start+=5){
    const rows=[];
    list.slice(start,start+5).forEach((row,j)=>{
      rows.push([(start+j+1)+'. '+row.quest,progress(row)],['Reward',row.reward]);
    });
    const block=card('Quests '+(start+1)+' to '+(start+5),start===0?'Prestige checks the highest unlocked floor. Frog quests require a catch during that quest.':'',rows);
    list.slice(start,start+5).forEach((row,j)=>{
      if(row.complete||!row.remaining)return;
      const number=start+j+1;
      if(row.kind==='pet'){
        petLevelLink(block,Worlds.quests[number-1][4],row.min);
        add(block,'br');
      }
      if(row.kind==='petQuest'){
        petLink(block,14,row.min);
        add(block,'br');
      }
      if(row.kind==='research'){
        const link=add(block,'a','Quest '+number+' / plan vein research');
        link.href='#research';
        link.onclick=()=>{
          $('research-zone').value=row.min;
          $('research-double').value=0;
          $('research-world').value=4;
        };
        add(block,'br');
      }
      if(row.kind==='statues'||row.kind==='gilded'){
        const levels=Statues.read(s,2);
        if(!levels)return;
        const count=row.remaining+(row.kind==='gilded'?levels.filter(v=>v===0).length:0);
        const link=add(block,'a','Quest '+number+' / budget '+count+(count===1?' build':' builds'));
        link.href='#statues';
        link.onclick=()=>{
          $('statues-pick').value=18+levels.indexOf(Math.min(...levels));
          progressFields('statues')[1].value=count;
        };
        add(block,'br');
      }
    });
  }
}
