'use strict';
const arcanaPages={spells:'Spell casting',altars:'Rune production',altarshop:'Altar upgrades'};
const altarLevels=[['Capacity (0–25)',0],['Travel (0–10)',0],['Craft (0–10)',0]];
const runeStock=Arcana.altars.slice(0,5).map(r=>[r.name+' runes',0]);
const arcanaInputs={
  spells:[['Spell level (0–50)',0],['Upgrade (0–10)',0],['Spell card (0–3)',0],['Active seconds',0],
    ['Planned casts',10,1],['Mana',100],['Free casts',0],...runeStock,
    ['Pack #49 (0/1)',0],['Exchange #28',0],['Obelisk rewards claimed',0]],
  altars:[...altarLevels,['Rune card (0–3)',0],['Essence in stock',0],['Pack #45 (0/1)',0],
    ['Exchange #10',0],['Exchange #36',0],['Prismism passive (%)',0],...runeStock],
  altarshop:[...altarLevels,...Arcana.orbs.map(name=>[name+' orbs',0])]
};
function initArcana(id,controls){
  const isSpell=id==='spells';
  const pick=add(add(controls,'label',isSpell?'Spell ':'Altar '),'select');
  pick.id=id+'-pick';
  (isSpell?Arcana.spells:Arcana.altars).forEach((r,i)=>pick.add(new Option(r.name+(!isSpell&&i>=5?' (locked)':''),i)));
  controls.prepend(pick.parentElement);
  pick.oninput=()=>fillArcana(id,false);
  add(controls.parentElement,'p','Preview only. The stats export omits Arcana progress. Changing selection reloads its levels from imported progress or resets them to zero. Pack and exchange numbers start at 1.');
}
function fillArcana(id,all){
  const i=Number($(id+'-pick').value),v=progressInventory,a=v?.arcana;
  const inputs=progressFields(id);
  const set=(index,value)=>inputs[index].value=value??0;
  if(id==='spells'){
    [a?.level[i],a?.spell[i],v?.cardLevels.Spell[i],a?.active[i]].forEach((x,j)=>set(j,x));
    if(all)[a.mana,a.free,...a.runes,a.pack48,a.exchange[27],a.claimed].forEach((x,j)=>set(5+j,x));
  }else{
    for(let j=0;j<3;j++)set(j,a?.altar[i*3+j]);
    if(id==='altarshop'){
      if(all)a.orbs.forEach((x,j)=>set(3+j,x));
      return;
    }
    set(3,v?.cardLevels.Rune[i]);
    set(4,a?.essence[[0,0,1,1,2,3,4][i]]);
    if(all){
      const prism=a.started&&stats.black_hole_level>=22?
        Arcana.spell(4,stats,a.level[4]??0,a.spell[4]??0,v.cardLevels.Spell[4]??0,
          a.pack48??0,a.exchange[27]??0,a.claimed??0).passive:0;
      [a.pack44,a.exchange[9],a.exchange[35],prism,...a.runes].forEach((x,j)=>set(5+j,x));
    }
  }
}
function drawArcana(id,x,s,{card,n,pct,eta}){
  const i=Number($(id+'-pick').value),a=progressInventory?.arcana;
  const warning=()=>add($(id+'-results'),'p','Check level caps, card tiers and whole-number counts.');
  if(x.some((v,j)=>!(id==='spells'&&[3,5].includes(j)||id==='altars'&&j===8)&&!Number.isSafeInteger(v)))return warning();
  const status=a?.started===0?'Arcana not started · preview':a?.started?'Arcana started':'Unlock not verified';
  if(id==='spells'){
    const [level,u,tier,active,count,mana,free]=x;
    if(level>50||u>10||tier>3||x[12]>1)return warning();
    const r=Arcana.spells[i],args=x.slice(12);
    const calc=upgrade=>Arcana.spell(i,s,level,upgrade,tier,...args);
    const b=calc(u),next=u<10?calc(u+1):null;
    const plan=Arcana.budget(i,mana,free,x.slice(7,12),count);
    const bonus=k=>'+'+n(b[k])+'%'+(next?' → +'+n(next[k])+'%':'');
    card(r.name,status+'. Effects show current → next paid upgrade. Passive bonuses require an unlocked spell.',[
      ['Unlock condition',Arcana.gate(i,s,progressInventory)],['Auto-cast skill',s.skill_tree_nodes_array?.[69]?'Learned':'Check node 70'],
      [r.activeLabel,bonus('active')],[r.passiveLabel+' (passive)',bonus('passive')],
      ['Game seconds / cast',n(b.duration)+(next?' → '+n(next.duration):'')],
      ['Active time left (real)',eta(active/s.game_speed_multi)]]);
    card('Manual casts','No regeneration or auto-cast scheduling. Costs show per cast, planned total and shortfall.',[
      ['Casts covered by stock',plan.available],['Planned',count],
      ...plan.costs.map(c=>[c.name,[c.cost,c.total,c.missing].map(n).join(' / ')]),
      ['Coverage with affordable casts',eta((active+Math.min(count,plan.available)*b.duration)/s.game_speed_multi)]]);
    const currency=Arcana.altars[r.currency].name;
    const total=b.prices.reduce((v,k)=>v+k,0);
    card('Upgrade · '+currency+' runes','Separate budget from casts. Prices rounded per level.',[
      ['Next level',b.prices[0]??'Max'],['To upgrade 10',total],['Missing to max',Math.max(0,total-x[7+r.currency])]]);
    const chance=1/b.mean;
    card('Spell experience','Estimates assume independent rolls with unchanged bonuses. The mean to cap accounts for each level.',level===50?[['Level','Max']]:[
      ['Per cast',pct(chance)],['At least one level in planned casts',pct(-Math.expm1(count*Math.log1p(-chance)))],
      ['Mean casts to next',b.mean],['Casts for 95%',Math.max(1,Math.ceil(Math.log(.05)/Math.log1p(-chance)))],
      ['Mean casts to level 50',b.toCap]]);
    return;
  }
  const r=Arcana.altars[i],levels=x.slice(0,3);
  if(levels.some((v,j)=>v>Arcana.caps[j]))return warning();
  const state=!r.unlockRunes?'Locked in this build':a?.unlocked>i?'Unlocked':status;
  if(id==='altarshop'){
    const shop=Arcana.shop(i,levels);
    shop.rows.forEach(({orb,price,total},j)=>card(['Capacity','Travel','Craft'][j]+' · '+Arcana.orbs[orb],state,[
      ['Level',levels[j]+' / '+Arcana.caps[j]],['Next cost',price||'Max'],['To cap',total]]));
    card('Combined orb budget','Total / shortfall across all three upgrades for '+r.name+'.',
      shop.totals.flatMap((v,j)=>v?[[Arcana.orbs[j],n(v)+' / '+n(Math.max(0,v-x[j+3]))]]:[]));
    return;
  }
  if(x[3]>3||x[5]>1)return warning();
  const calc=l=>Arcana.altar(i,s,l,x[3],...x.slice(5,9));
  const b=calc(levels),cycles=Math.floor(x[4]/b.load);
  card(r.name+' · '+r.essence+' essence',state+'. Assumes a fresh, unpaused cycle. Tick boundaries may change timing.',[
    ['Essence / load',b.load],['Runes / reward',b.reward],['Round trip (game seconds)',b.cycle],
    ['Runes / real hour',b.hour],['Essence / real hour',b.consumption],
    ['Full loads in stock',cycles],['Runes from stock',cycles*b.reward],
    ['Time to last reward',eta(cycles*b.cycle/s.game_speed_multi)]]);
  card('Next upgrade','Change in runes per real hour with continuous supply. Capacity increases essence use.',
    ['Capacity','Travel','Craft'].map((name,j)=>[name,levels[j]===Arcana.caps[j]?'Max':
      calc(levels.map((v,k)=>v+Number(j===k))).hour-b.hour]));
  card('Unlock cost',state+'. Required / missing runes for this step only.',
    !r.unlockRunes?[['Availability','Locked']]:!r.unlockRunes.length?[['First altar','No rune cost']]:
    r.unlockRunes.flatMap((v,j)=>v?[[Arcana.altars[j].name,n(v)+' / '+n(Math.max(0,v-x[j+9]))]]:[]));
}
