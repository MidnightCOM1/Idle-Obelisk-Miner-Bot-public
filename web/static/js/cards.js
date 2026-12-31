'use strict';
const Cards=(()=>{
  const tiers=['Missing','Regular','Gilded','Polychrome','Infernal'];
  const legendary=[
    ['Rainbow Trout','Rainbow floor',1.25,1.5,2],
    ["Dune's Eelworm",'Golden portal',1.4,1.8,2.4],
    ['Glacial Shellstealer','Rainbow vein',1.3,1.6,2],
    ['Megalodon','Star supernova',1.35,1.7,2.25],
    ['Radioactive Slug','Bomb damage and XP',4,6,12],
    ['Cthulhu','Divine relic cap',1,2,4],
    ['Glimmering Geoduck','Banked Freebie cap',1.14,1.28,1.52],
    ['Laviathan','Bar output',1.4,1.8,2.4],
    ['Storm Serpent','Super Stonks multiplier',1.14,1.28,1.56],
    ['Melting Gibbous','Freebie gems',1.1,1.2,1.3],
    ['Blackened Basker','Super Stonks chance',.15,.3,.6]
  ];
  function lego(i,level,infernal){
    const base=i===5||i===10?0:1;
    if(level===0)return base;
    if(level===4)return base?1+(legendary[i][4]-1)*infernal:Math.ceil(legendary[i][4]*infernal);
    return legendary[i][level+1];
  }
  function poly(s,pack,bar=0){
    const skin=s.pet_skin_set_b_array?.[8]?1+.02*(1+(s.pet_quest_array?.[8]??0)):1;
    const bonus=pack?1.15:1;
    return {
      Ore:(4+.15*(s.stars_star_level_array?.[16]??0)+.05*(s.regular_upgrades_array?.[70]??0))*
        (s.fishing_legendary_tribute_levels_array?.[6]>=3?1.3:1)*bonus*skin,
      Bar:4+bar,
      Fish:(4+.08*(s.fishing_upgrades_array?.[16]??0)+.1*(s.fishing_enhance_array?.[14]??0))*bonus
    };
  }
  function effect(level,p,i){
    return [1,1.5,2,p,1+(p-1)*i][level];
  }
  function gradeCap(s,i,level,extra,w4,inventory){
    const rows=[['Base',10]];
    const add=(name,value)=>{if(value>0)rows.push([name,value]);};
    const skill=s.skill_tree_nodes_array??[],idol=s.idols_array??[],ch=s.challenge_upgrades_array??[];
    const tribute=s.fishing_legendary_tribute_levels_array??[],notice=s.fishing_notices_array??[];
    const quest=j=>s.pet_skin_set_b_array?.[j]?1+(s.pet_quest_array?.[j]??0):0;
    if(s.void_fuel_grade>=15)add('Dionysus',idol[12]);
    if(tribute[10]>=2)add('Blackened Basker tribute',5);
    add('Drone card',[0,2,5,10,10][level]);
    if([1,2,4,5].includes(i))add('Phoenix',s.stars_star_level_array?.[17]);
    if([6,7].includes(i))add('Super Stars',2*s.stars_super_star_upgrades_array?.[11]);
    const statue=[null,[8,1],null,[6,0],[7,2],null,null,[4,1],null,[4,2],[4,3]][i];
    if(statue&&w4)add('World 4 statues',w4[statue[0]][statue[1]]);
    switch(i){
      case 0:if(s.black_hole_level>=9)add('Black hole',10);break;
      case 1:add('Skill tree',5*skill[62]);add('Pet skin',2*quest(7));add('Pet',3*s.pet_array?.[15]);break;
      case 2:add('Arcana exchange #33',2*inventory?.arcana?.exchange?.[32]);add('Fishing notice',25*notice[19]);if(s.statue_4_set2===3)add('Set 2 statue',25);break;
      case 3:add('Skill tree',2*skill[59]);break;
      case 4:add('Fishing notice',notice[16]);add('Workshop',s.workshop_array?.[31]);break;
      case 5:add('Coal upgrade',inventory?.coalGrades?.[0]);break;
      case 6:if(s.world_4_quest_progress>=9)add('World 4 quest 9',5);break;
      case 7:
        if(inventory?.generator>=20)add('Nyx',idol[14]);
        if(tribute[2]>=3)add('Glacial Shellstealer tribute',15);
        if(skill[64]>=1)add('Portal Schmortal',20);
        add('Call Of The Void',4*skill[57]);add('Coal upgrade',inventory?.coalGrades?.[1]);break;
      case 8:add('Pet skin',quest(12));break;
      case 9:
        if(s.prism_fuel_grade>=35&&idol[29]>0)add('Idol',5);
        add('Challenge',5*ch[39]);break;
      case 10:
        if(skill[65]>=1)add('Skill tree',3);
        if(ch[44]>=1)add('Challenge',3);break;
    }
    add('Additional cap',extra);
    return {rows,cap:rows.reduce((sum,r)=>sum+r[1],0)};
  }
  return {tiers,legendary,lego,poly,effect,gradeCap};
})();
if(typeof module!=='undefined')module.exports=Cards;

function cardScenario(s){
  const [pack,tier]=progressFields('cardbook').map(e=>e.valueAsNumber);
  const counts=progressFields('infernal').slice(0,Progression.categories.length).map(e=>e.valueAsNumber);
  if(![0,1].includes(pack)||!Number.isInteger(tier)||tier<0||tier>4||!Number.isFinite(s.infernal_card_multi)||
     counts.some((v,i)=>!Number.isInteger(v)||v<0||v>Progression.cardCaps[i]))return null;
  const scales=Object.fromEntries(Progression.infernal(s,counts).map(r=>[r.name,r.value]));
  const bar=tier>=3 ? .05*Math.min(300,s.idols_array?.[13]??0):0;
  return {poly:Cards.poly(s,pack,bar),scales};
}
function drawCards(s,card,n){
  const model=cardScenario(s);
  if(!model){card('Check inputs','Use 0 or 1 for the pack, tier 0 to 4, and valid collection counts under Infernal cards.',[]);return;}
  const {poly,scales}=model;
  const link=card('Card multipliers','Regular ×1.5 and Gilded ×2. Polychrome '+Progression.materials[45]+' bars activate Andromeda. Infernal previews hold collection counts fixed. Set non-exported counts in Infernal cards.',
    [...Object.entries(poly).map(([name,p])=>[name,'Poly ×'+n(p)+' · Infernal ×'+n(Cards.effect(4,p,scales[name]))]),
      ['Bomb','Poly ×3 · Final tier']]);
  add(link,'a','Edit Infernal counts').href='#infernal';
  add(link,'span',' · ');
  add(link,'a','Gilding costs').href='#gild';
  const reg=s.fishing_regular_card_array??[],legend=s.fishing_legendary_card_levels_array??[];
  const levels={...progressInventory?.cardLevels,Fish:reg,'Legendary fish':legend};
  card('Collection by tier','Regular · Gilded · Polychrome · Infernal. Missing cards are excluded from the owned total.',
    Object.entries(levels).map(([key,list])=>{
      const owned=Cards.tiers.slice(1).map((_,i)=>list.filter(v=>v===i+1).length);
      return [key+' · '+owned.reduce((a,b)=>a+b,0)+' / '+list.length,owned.join(' · ')];
    }));
  const bonus=scales['Legendary fish'];
  card('Legendary fish','Current → next card effect. Tribute levels are separate. Exported stats already include active effects.',
    Cards.legendary.map(([name,target],i)=>{
      const level=legend[i];
      if(!Cards.tiers[level])return [name,'Unknown'];
      const show=l=>([5,10].includes(i)?'+':'×')+n(Cards.lego(i,l,bonus))+(i===10?' pp':'');
      return [name+' · '+target+' · '+Cards.tiers[level],show(level)+(level<4?' → '+show(level+1):' · Max')];
    }));
  const fish=card('Fish by species','Each bonus affects its own species. Missing cards use ×1.',
    Tackle.species.map((name,i)=>[name+' · '+(Cards.tiers[reg[i]]??'Unknown'),
      Cards.tiers[reg[i]]?'×'+n(Cards.effect(reg[i],poly.Fish,scales.Fish)):'—']));
  add(fish,'a','Estimate fishing income').href='#docks';
  if(levels.Ore)card('Material cards','Current ore and bar multipliers by material.',
    Progression.materials.map((name,i)=>[name,['Ore','Bar'].map(key=>{
      const l=levels[key][i];
      return key+(Cards.tiers[l]?' ×'+n(Cards.effect(l,poly[key],scales[key])):' unknown');
    }).join(' · ')]));
  const targets=['Pickaxe and bomb damage','Golden floor','Coal capacity','Lootfrog loot','Vein income',
    'Star supergiant','Elixir critical','Void Drone base','Tier 2 dock','Prismatic floor','Galactic portal'];
  card('Infernal Drone previews','The grade cap rises by 2, 5, 10 and 10 across the four tiers. These extra effects apply only at Infernal.',
    Models.suits.map((name,i)=>[name+' · '+targets[i],i===9?'+'+n(scales.Drone)+' pp':
      '×'+n(1+[.45,.14,.06,.10,.11,.09,.07,.09,.11,1,.15][i]*scales.Drone)]));
}
