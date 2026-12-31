'use strict';
// Menu effects from funStatueGetDesc and its two set variants, v2.2.66.
// A row is [label, unit, regular, gilded, platinum, optional count source].
const Statues=(()=>{
  const names=[
    'Rhythm Awareness Slaying Appetite Friendship Hygiene Artistry Randomness Childhood',
    'Craftmanship Propulsion Safety Ignition Warmth Feline Affluence Eastwood Soprano',
    'Comfort Timekeeping Combat Nature Semblance Crochet Antagonism Fallacy Rodentia'
  ].map(s=>s.split(' '));
  const effects=[
    [
      [['Pickaxe damage','×',3,5,8],['Vein income','%',10,15,20],['Floor requirement','%',0,0,-25]],
      [['Bomb damage','×',3,5,8],['Transmuter','×+',1,2,4],['Bomb ultra crit','%',0,0,20]],
      [['Prestige points','×',2,3,5],['Artifact cap','',1,2,3],['Pet cap','',0,0,1]],
      [['Bomb capacity','×',1.3,1.5,1.75],['Freebie bank','',1,2,3],['Fuel duration','%',0,0,15]],
      [['Gems per freebie','',1,2,4],['Golden floor multiplier','%',10,15,20],['Freebie Skill Bit','%',0,0,1]],
      [['Workshop cap','',2,3,4],['Gem upgrade cap','',1,2,4]],
      [['Freebie jackpot','%',3,5,8],['Rainbow floor','%',0.5,1,1.5],['Freebie refresh','%',0,0,1]],
      [['Vein spawn rate','%',30,50,75],['Golden vein','%',3,5,10],['Rainbow vein','%',0,0,5]],
      [['Contract cap','',1,2,4],['Ore price','%',15,20,25],['Rainbow floor','%',0,0,1]]
    ],[
      [['Pickaxe damage','×',4,25,125],['Gem upgrade cap','',1,2,3],['Fish income','×',0,1.25,1.4]],
      [['Bomb damage','×',4,25,125],['Workshop cap','',1,2,3],['Golden vein multiplier','×',0,1.25,1.5]],
      [['Golden ore','%',3,5,8],['Golden ore multiplier','%',25,35,55],['Rainbow floor','%',1,2,4]],
      [['100× craft','%',0.5,1,2.5],['Galactic floor','%',2,4,6],['Golden Transmuter','unlock',0,0,1]],
      [['Supergiant multipliers','%',35,55,85],['Supernova multipliers','×+',2,3,5],['Midas cap','',0,0,25]],
      [['Pet level chance','%',10,15,25],['Pet cap','',1,2,3],['Nagini cap','',0,0,5]],
      [['Triple contract','%',10,15,25],['10× contract','%',1,2,4],['Contract cap','',1,2,3]],
      [['Lootbug and freebie banks','',2,4,8],['Freebie cooldown','s',-30,-45,-60],['XP','×',0,10,100]],
      [['Floor multipliers','%',15,25,40],['Freebie gifts','%',0.5,0.75,1],['100× gift','odds',50000,35000,25000]]
    ],[
      [['Damage','%',50,65,0,'owned'],['Floor multiplier','%',1,1.15,0,'skins'],['Scorpio and Capricorn caps','',20,30],['Prismatic floor','%',0,1,0,'gilded']],
      [['Radiant stars','%',0.25,0.3,0,'owned'],['Radiant multipliers','%',20,30],['Hercules cap','',20,30],['Eridanus cap','',0,2,0,'gilded']],
      [['Stonks','%',0.01,0.012,0,'owned'],['Stonks multipliers','%',10,15],['Ultra Stonks','%',2,3],['Star multiplier','%',0,3,0,'gilded']],
      [['Gem Bomb gem chance','%',0.04,0.05,0,'owned'],['Rainbow veins','%',10,15],['Workshop cap','',4,4],['Super shiny essence','%',0,1,0,'gilded']],
      [['Rainbow portal','%',0.5,0.6,0,'owned'],['Void Drone cap','',20,30],['Prism Drone cap','',5,10],['Minotaur cap','',0,1,0,'gilded']],
      [['Golden ore','%',3,4,0,'owned'],['Galactic floor','%',5,8],['Prismatic floor','%',3,5],['Galactic portal','%',0,1,0,'gilded']],
      [['Frogger cap','',1,2,0,'owned'],['Golden frog','%',0.25,0.35,0,'owned'],['Golden frog multiplier','%',5,6,0,'owned'],['Floor multiplier','%',0,3,0,'gilded']],
      [['Prismatic floor multiplier','%',10,12,0,'owned'],['Freebie gems','',3,5,0,'owned'],['Veinseeker cap','',5,6,0,'owned'],['Radiant stars','%',0,1,0,'gilded']],
      [['Pickaxe damage','%',60,80,0,'owned'],['Chain Drone cap','',10,12,0,'owned'],['Radiant Super Stars','%',1,1.2,0,'owned'],['Infernal card multiplier','%',0,1,0,'gilded']]
    ]
  ];
  function read(s,set){
    const levels=names[set].map((_,i)=>s['statue_'+i+'_set'+(set+1)]);
    return levels.every(v=>Number.isInteger(v)&&v>=0&&v<=3)?levels:null;
  }
  function count(levels){
    return [1,2,3].map(t=>levels.filter(v=>v>=t).length);
  }
  function compare(levels,set,index,skins){
    const max=set===2?2:3;
    const projected=levels.slice();
    if(projected[index]<max)projected[index]++;
    function values(state){
      const [owned,gilded]=count(state);
      return effects[set].map((list,i)=>list.map(row=>{
        if(!state[i])return 0;
        // get_statue_effect_w4 only branches on >0 and >1.
        const scale=row[5]?{owned,gilded,skins}[row[5]]:1;
        return Number((row[1+Math.min(state[i],max)]*scale).toFixed(6));
      }));
    }
    const before=values(levels),after=values(projected),rows=[];
    effects[set].forEach((list,i)=>list.forEach(([label,unit],j)=>{
      const from=before[i][j],to=after[i][j];
      if((index===i&&(from||to))||from!==to)rows.push({name:names[set][i],label,unit,from,to});
    }));
    return {rows,before,level:levels[index],next:projected[index]};
  }
  return {names,read,count,compare};
})();
if(typeof module!=='undefined')module.exports=Statues;
