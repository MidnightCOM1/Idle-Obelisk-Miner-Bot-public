'use strict';
// objMenu17Statues_Create_0, setWorldQuests and checkWorld4Quests, Android v2.2.66.
const Worlds=(()=>{
  const monuments=[
    {world:2,level:17,gems:2000,veins:[0,1,2],each:2000},
    {world:3,level:42,gems:7500,veins:[8,9,10],each:750000},
    {world:4,level:64,gems:1000000,veins:[13,14,15],each:1e15}
  ];
  function route(s,gems,reserve,stock,legacy){
    let spent=0;
    return monuments.map(m=>{
      const built=s.worlds_unlocked>=m.world;
      if(!built)spent+=m.gems;
      const gate=m.world===2&&!legacy?19:m.level;
      return {...m,built,gate,spent,missingGems:built?0:Math.max(0,spent+reserve-gems),
        victories:Math.max(0,gate-s.obelisk_level),
        missing:m.veins.map(i=>Math.max(0,m.each-stock[i]))};
    });
  }
  // The final text-only daily challenge has no verified completion handler.
  const quests=[
    ["Prestige On Floor 104 or above","World 4 Speed Modifier -10%","prestige",104],
    ["Research Wonderland Veins","Rainbow Floor Chance +3%","research",17],
    ["Catch a Golden Frog","Golden Frog Chance +1%","frog"],
    ["Own 2.5e+28 Pishalvite Bars","World 4 Speed Modifier -10%","bars",2.5000000000000002e+28,68],
    ["Unlock Eridanus Star","Novagiant Combo Multi +10%","star",1,18],
    ["Build a World 4 Statue","Rainbow Portal Chance +1%","statues",1],
    ["Earn and Gild Eridanus Star Card","World 4 Speed Modifier -10%","eridanus",2,18],
    ["Build 2nd World 4 Statue","Prismatic Floor Chance +1%","statues",2],
    ["Gild All Wonderland Ore Cards","Elixir Drone Grade Cap +5","ore",2,66,67,68,69],
    ["Research Pirate Veins","Vein Income Multi 1.10x","research",18],
    ["Reach Butterfly Pet Level 5","Lootfrog 10x Spawn Chance +0.25%","pet",5,14],
    ["Prestige On Floor 112 or above","World 4 Speed Modifier -10%","prestige",112],
    ["Reach Prism Drone Grade 10","Galactic Rainbow Floor Chance +2%","prism",10,9],
    ["Build 4th World 4 Statue","Unlock: Golden Yummy Pizza","statues",4],
    ["Reach Butterfly Pet level 10","World 4 Speed Modifier -10%","pet",10,14],
    ["Research Arabian Veins","Rainbow Vein Chance +6%","research",19],
    ["Prestige on Floor 120","All Floor Multi +5%","prestige",120],
    ["Catch a Big Frog","Big Lootfrog Multi +10%","frog"],
    ["Build 6th World 4 Statue","Butterfly Pet Level Cap +5","statues",6],
    ["Polychrome Eridanus Star Card","Unlock Item: Cosmic Candy (G)","eridanus",3,18],
    ["Build 9th World 4 Statue","Lootbug Banked Cap +15","statues",9],
    ["Earn Turbanite Infernal Ore Card","Infernal Card Multi +2%","ore",4,77],
    ["Unlock Lynx Star","World 4 Speed Modifier -10%","star",1,19],
    ["Unlock Vulpecula Star","Star Radiant Multi +10%","star",1,20],
    ["Reach Rhino Pet Level 3","Essence Shiny Chance +1%","pet",3,15],
    ["Reach Butterfly Pet Quest Level 8","Golden Frog Chance +1%","petQuest",8,14],
    ["Build 2nd World 4 Gilded Statue","Galactic Floor Multi +10%","gilded",2],
    ["Build 5th World 4 Gilded Statue","Bar Output Multi +10%","gilded",5],
    ["Reach Rhino Pet Level 10","Essence Super Shiny Chance +2%","pet",10,15],
    ["Build 9th World 4 Gilded Statue","Unlock Item: Bread (G)","gilded",9]
  ];
  const milestones=[1,4,7,12,15,23];
  const factor=count=>(2+milestones.filter(m=>count>=m).length)/10;
  function speed(s,target){
    const current=factor(s.world_4_quest_progress);
    const base=s.game_speed_multi/(s.current_floor>=103?current:1);
    return {base,current:base*current,projected:base*factor(target)};
  }
  function status(s,manual,index){
    const [quest,reward,kind,min,...ids]=quests[index];
    const [i]=ids;
    const values={
      research:s.vein_researched_array,bars:manual.bars,prestige:manual.floor,
      star:s.stars_star_level_array?.[i],eridanus:manual.eridanus,
      pet:s.pet_array?.[i],petQuest:s.pet_quest_array?.[i],prism:s.prism_fuel_grade,
      ore:i===77?manual.turbanite:manual.wonderland
    };
    if(kind==='gilded'||kind==='statues'){
      const tiers=Array.from({length:9},(_,j)=>s['statue_'+j+'_set3']);
      if(tiers.every(Number.isInteger))values[kind]=tiers.filter(v=>v>=(kind==='statues'?1:2)).length;
    }
    const value=values[kind],known=Number.isFinite(value)&&value>=0;
    const complete=index<s.world_4_quest_progress;
    const active=index===s.world_4_quest_progress&&s.worlds_unlocked===4;
    return {quest,reward,kind,min,complete,active,value:known?value:null,
      remaining:known?Math.max(0,min-value):null};
  }
  return {monuments,route,quests,milestones,factor,speed,status};
})();
if(typeof module!=='undefined')module.exports=Worlds;
