'use strict';
const $ = id => document.getElementById(id);
const stamp = t => new Date(t * 1000).toLocaleString('de-DE');
const stickers = {
  0:'10x Gems from Gifts', 1:'Banked Freebies', 2:'Banked Lootbugs',
  3:'10x Relics from Gifts', 4:'10x Bits from Gifts', 7:'10x Sushi from Gifts'
};
const storageKey = 'iom.stats.reference.v1';
let current, reference, busy = false;
try { reference = JSON.parse(localStorage.getItem(storageKey)); } catch {}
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
        const name = k === 'stickers_array' && stickers[i] ? stickers[i] :
          title(k.replace(/_array$/, '')) + ' ' + i;
        rows.push({key:k+'['+i+']', group, name, value});
      });
    } else rows.push({key:k, group, name:title(k), value:v});
  }
  return rows.sort((a,b) => a.key.localeCompare(b.key,'en',{numeric:true}));
}

function render() {
  const base = reference?.stats ? new Map(fields(reference).map(r=>[r.key,r.value])) : null;
  document.body.classList.toggle('comparing', !!base);
  $('changes').disabled = !base;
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
  for (const {key,name,value,group:g} of all) {
    const old = base?.get(key);
    if ((group && g!==group) || !(key+' '+name).toLowerCase().includes(q)) continue;
    if (base && $('changes').checked && old === value) continue;
    const row = add(body,'tr','');
    add(add(row,'td',name),'small',key);
    if (base) add(row,'td',format(old));
    add(row,'td',format(value));
    if (base) {
      const d = typeof old==='number' && typeof value==='number' ? value-old : null;
      const change = d===null ? (old===undefined?'New':old===value?'—':'Changed') :
        (d>0?'+':'')+format(d);
      add(row,'td',change,d>0?'gain':d<0?'loss':'');
    }
  }
  $('count').textContent = body.childElementCount+' / '+all.length;
  $('empty').hidden = !!body.childElementCount;
  $('empty').textContent = 'No matching stats.';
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
  const old = $('group').value;
  $('group').replaceChildren(new Option('All groups',''));
  for (const g of new Set(fields(data).map(r=>r.group))) $('group').add(new Option(title(g),g));
  $('group').value = old;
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

$('keep').onclick = () => {
  if (!current || (reference && !confirm('Replace your reference with the latest game export?'))) return;
  try {
    localStorage.setItem(storageKey,JSON.stringify(current));
    reference = current;
    $('keep').disabled = true;
    $('changes').checked = false;
    render();
  } catch { $('reference').textContent = 'Browser storage unavailable.'; }
};
$('export').onclick = () => refresh(true);
for (const id of ['query','group','changes']) $(id).oninput = render;
refresh();
setInterval(()=>{if (!document.hidden) refresh();},5000);
