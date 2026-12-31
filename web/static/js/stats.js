'use strict';
const $ = id => document.getElementById(id);
const stamp = t => new Date(t * 1000).toLocaleString('de-DE');
// In-game export order. Rates are percentage points per sticker.
function gift(name, reward, unlock = 'Default') {
  return {name, effect:'10x '+reward+' from Gifts', step:0.5, max:75, unlock};
}
const stickers = [
  gift('Gem','Gems'),
  {name:'Freebie', effect:'Banked Freebies', step:1, max:150, unlock:'Default', flat:true},
  {name:'Lootbug', effect:'Banked Lootbugs', step:1, max:150, unlock:'Default', flat:true},
  gift('Relic','Relics'),
  gift('Skill Bit','Bits'),
  gift('Fuel','Fuel'),
  gift('Cherry','Charges','World 3 unlocked'),
  gift('Sushi','Sushi','Defeat Obelisk 37'),
  gift('Steak','Steak','Golden Ore Chance without items ≥ 3%'),
  gift('Candy','Candy','Defeat Obelisk 60'),
  gift('Frogspawn','Frogspawn','Buy Black Hole Level 1'),
  {name:'Golden Frog', effect:'Gold Frog Chance', step:0.02, max:3, unlock:'Buy Black Hole Level 1'}
];

function stickerDetails(cell, sticker, count) {
  const {step, max, effect, flat, unlock} = sticker;
  const bonus = n => '+' + format(n) + (flat ? '' : '%');
  if (Number.isSafeInteger(count) && count >= 0) {
    const currentBonus = Math.min(max, count * step);
    add(cell,'span',bonus(currentBonus)+' '+effect, 'sticker-bonus'+(count ? ' gain' : ''));
  }
  add(cell,'small',bonus(step)+' each · Max '+bonus(max)+' · Unlock: '+unlock,'sticker-info');
}

const storageKey = 'iom.stats.reference.v1';
let current, reference, busy = false;
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved?.stats && Number.isFinite(saved.exported)) reference = saved;
} catch {}
const format = v => typeof v === 'boolean' ? (v ? 'Yes' : 'No') :
  v == null ? '—' : v.toLocaleString('en-US', {maximumSignificantDigits:12});
const title = k => k.replaceAll('_',' ').replace(/\b[a-z]/g, c => c.toUpperCase());

function add(parent, tag, text, cls='') {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = cls;
  parent.append(node);
  return node;
}

function fields(data) {
  const rows = [];
  for (const [k,v] of Object.entries(data.stats)) {
    const group = k.split('_')[0];
    if (Array.isArray(v)) {
      v.forEach((value,i) => {
        const sticker = k === 'stickers_array' ? stickers[i] : null;
        const name = sticker ? sticker.name :
          title(k.replace(/_array$/, '')) + ' ' + i;
        rows.push({key:k+'['+i+']', group, name, value, sticker});
      });
    } else rows.push({key:k, group, name:title(k), value:v});
  }
  return rows.sort((a,b) => a.key.localeCompare(b.key,'en',{numeric:true}));
}

function render() {
  const base = reference?.stats ? new Map(fields(reference).map(r=>[r.key,r.value])) : null;
  document.body.classList.toggle('comparing', !!base);
  $('changes').disabled = !current;
  $('changes-hint').hidden = !!base;
  if (base) {
    $('reference').textContent = reference.version+' · '+stamp(reference.exported)+' · Stored in this browser';
    $('keep').textContent = 'Replace reference';
  }
  if (!current) return;
  const q = $('query').value.toLowerCase().trim();
  const group = $('group').value;
  const body = $('rows');
  body.replaceChildren();
  const all = fields(current);
  if (base) {
    const keys = new Set(all.map(row=>row.key));
    for (const row of fields(reference)) {
      if (!keys.has(row.key)) all.push({...row, value:undefined});
    }
  }
  for (const {key,name,value,group:g,sticker} of all) {
    const old = base?.get(key);
    if ((group && g!==group) || ![key,name,sticker?.effect,sticker?.unlock].join(' ').toLowerCase().includes(q)) continue;
    if (base && $('changes').checked && old === value) continue;
    const row = add(body,'tr','');
    const cell = add(row,'td',name);
    if (sticker) stickerDetails(cell, sticker, value);
    add(cell,'small',key);
    if (base) add(row,'td',format(old));
    add(row,'td',format(value));
    if (base) {
      const d = typeof old==='number' && typeof value==='number' ? value-old : null;
      const change = d===null ? (old===undefined?'New':value===undefined?'Removed':old===value?'—':'Changed') :
        (d>0?'+':'')+format(d);
      add(row,'td',change,d>0?'gain':d<0?'loss':'');
    }
  }
  $('count').textContent = body.childElementCount+' / '+all.length;
  $('empty').hidden = !!body.childElementCount;
  $('empty').textContent = $('changes').checked && base
    ? (current.exported===reference.exported
      ? 'This export is the reference. Changes will appear after the next import.'
      : 'No changes match the current filters.')
    : 'No matching stats.';
}

function update(data) {
  current = data;
  $('date').textContent = data.version+' · '+stamp(data.exported)+' · '+Object.keys(data.stats).length+' stats';
  $('cards').replaceChildren();
  for (const [key,label] of Object.entries({obelisk_level:'Obelisk level',current_floor:'Floor',
    game_speed_multi:'Game speed',bomb_capacity:'Bomb capacity',freebie_bank_cap:'Freebie capacity'})) {
    if (data.stats[key] == null) continue;
    const tile = add($('cards'),'article','');
    add(tile,'small',label);
    add(tile,'strong',format(data.stats[key])+(key==='game_speed_multi'?'×':''));
  }
  const old = $('group').value || (!$('group').options.length && location.hash === '#stickers' ? 'stickers' : '');
  $('group').replaceChildren(new Option('All groups',''));
  const groups = new Set([...fields(data), ...(reference ? fields(reference) : [])].map(r=>r.group));
  for (const g of groups) $('group').add(new Option(title(g),g));
  $('group').value = groups.has(old) ? old : '';
  render();
}

async function refresh(manual=false) {
  if (busy) return;
  busy = true;
  try {
    const response = await fetch('/api/live-stats',manual ?
      {method:'POST',headers:{'X-Stats-Request':'export'}} : {});
    if (!response.ok) throw Error();
    const {data,status,due,enabled} = await response.json();
    $('status').textContent = (manual && enabled?'Export requested':status) +
      (enabled && !manual && due>Date.now()/1000?' · Next check '+stamp(due):'');
    $('export').disabled = !enabled || status==='Exporting' || manual;
    if (data.stats && current?.exported!==data.exported) update(data);
    $('keep').disabled = !current || current.exported===reference?.exported;
  } catch {
    $('status').textContent = 'Connection unavailable. Retrying…';
    $('export').disabled = true;
  } finally { busy = false; }
}

function keepReference(filter = false) {
  if (!current || (reference && !confirm('Replace your reference with the latest game export?'))) return;
  try {
    localStorage.setItem(storageKey,JSON.stringify(current));
    reference = current;
    $('keep').disabled = true;
    $('changes').checked = filter;
    update(current);
  } catch {
    $('changes').checked = false;
    $('reference').textContent = 'Browser storage unavailable. Could not save a reference.';
  }
}
$('keep').onclick = () => keepReference();
$('changes').oninput = () => {
  if ($('changes').checked && !reference) keepReference(true);
  else render();
};
$('export').onclick = () => refresh(true);
for (const id of ['query','group']) $(id).oninput = render;
refresh();
setInterval(()=>{if (!document.hidden) refresh();},5000);
