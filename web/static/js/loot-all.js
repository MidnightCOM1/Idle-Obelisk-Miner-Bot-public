(() => {
  const $ = id => document.getElementById(id);
  const open = $('loot-options'), dialog = $('loot-dialog');
  const error = $('loot-error'), choices = $('loot-choices'), budget = $('loot-limit');
  const url = '/api/loot-all';
  function badge(data) {
    open.hidden = false;
    open.textContent = Object.keys(data.selected).length ? 'Loot-All · Auto-buy ON' : 'Loot-All · Settings';
  }
  async function load() {
    const response = await fetch(url);
    if (!response.ok) throw Error('Loot-All settings unavailable');
    const data = await response.json();
    badge(data);
    return data;
  }
  load().catch(() => {});
  open.onclick = async () => {
    try {
      const data = await load();
      const last = await fetch('/api/rewards').then(r=>r.ok?r.json():{}).catch(()=>({}));
      $('loot-last').hidden=!last.observed;
      $('loot-last').textContent=last.observed ? 'Last scan · '+new Date(last.observed*1000).toLocaleString() : '';
      error.textContent = '';
      choices.replaceChildren();
      $('loot-discount').textContent = data.discount == null
        ? 'Waiting for an in-game stats export. Automatic purchases are blocked.'
        : 'Stats export: '+data.discount+' gems off per unit. Prices must match the game.';
      for (const [key, [title, price]] of Object.entries(data.offers)) {
        const row = document.createElement('div'), label = document.createElement('label');
        const box = document.createElement('input'), cap = document.createElement('input');
        row.className = 'loot-line';
        box.type = 'checkbox';
        box.value = key;
        box.checked = Object.hasOwn(data.selected, key);
        const unit = price - (data.discount ?? 0);
        const description = document.createElement('span');
        description.textContent = title;
        const hint = document.createElement('small');
        hint.textContent = data.discount == null ? 'Awaiting stats' : unit+' gems each';
        const seen=last.rows?.[key];
        if(seen) hint.textContent+=' · Last: '+seen.quantity+' × '+seen.price+' = '+seen.total;
        description.append(hint);
        label.append(box, description);
        cap.type = 'number';
        cap.min = 1;
        cap.max = 999;
        cap.required = true;
        cap.setAttribute('aria-label',title+' maximum gems');
        cap.value = data.selected[key] ?? unit;
        const count = document.createElement('input');
        count.type = 'number';
        count.min = 1;
        count.max = 99;
        count.required = true;
        count.setAttribute('aria-label',title+' maximum quantity per window');
        count.value = data.quantities?.[key] ?? 1;
        box.onchange = () => { cap.disabled = count.disabled = !box.checked; };
        box.onchange();
        row.append(label, count, cap);
        choices.append(row);
      }
      const manual = $('loot-manual-list');
      manual.replaceChildren();
      for (const [title, price] of Object.values(data.manual ?? {}).sort((a,b) => a[1]-b[1])) {
        const item = document.createElement('li');
        const cost = document.createElement('span');
        cost.textContent = data.discount == null ? price+' base gems' : (price-data.discount)+' gems';
        item.append(title, cost);
        manual.append(item);
      }
      $('loot-manual').hidden = !manual.childElementCount;
      const capped = $('loot-capped');
      capped.checked = data.limit !== null;
      budget.value = data.limit ?? 0;
      capped.onchange = () => { budget.disabled = !capped.checked; };
      capped.onchange();
      $('loot-used').textContent = data.reserved+' gems reserved today, including unconfirmed attempts. Resets at local midnight.';
      function preview(){
        const checked=[...choices.querySelectorAll('input:checked')];
        let bound=0;
        for(const box of checked){
          const [qty, price]=box.closest('.loot-line').querySelectorAll('input[type=number]');
          bound+=qty.valueAsNumber*price.valueAsNumber;
        }
        const remaining=capped.checked?Math.max(0,budget.valueAsNumber-data.reserved):Infinity;
        $('loot-preview').textContent=!checked.length?'Free rewards only · No gems spent':
          !Number.isFinite(bound)||Number.isNaN(remaining)?'Check your limits':
          checked.length+' selected · Up to '+Math.min(bound,remaining)+' gems this run · '+
          (capped.checked?remaining+' left today':'No daily limit');
      }
      $('loot-form').oninput=preview;
      preview();
      dialog.showModal();
    } catch (e) { showToast(e.message,true); }
  };
  $('loot-close').onclick = () => dialog.close();
  $('loot-off').onclick = () => {
    for (const box of choices.querySelectorAll('input:checked')) box.click();
    $('loot-capped').checked = true;
    budget.disabled = false;
    budget.value = 0;
    budget.dispatchEvent(new Event("input",{bubbles:true}));
  };
  $('loot-form').onsubmit = async event => {
    event.preventDefault();
    const selected = {}, quantities = {};
    for (const box of choices.querySelectorAll('input:checked')) {
      const [count, cap] = box.closest('.loot-line').querySelectorAll('input[type=number]');
      quantities[box.value] = count.valueAsNumber;
      selected[box.value] = cap.valueAsNumber;
    }
    const limit = $('loot-capped').checked ? budget.valueAsNumber : null;
    if (Object.keys(selected).length) {
      if (limit === 0) { error.textContent = 'Enter a positive daily gem budget.'; return; }
      const prompt = limit === null
        ? 'Allow repeated purchases of the checked offers WITHOUT a daily bot budget? This may spend all your gems.'
        : 'Allow the bot to spend up to '+limit+' gems per day on the checked Loot-All offers?';
      if (!confirm(prompt)) return;
    }
    try {
      const response = await fetch(url, {method:'POST',
        headers:{'Content-Type':'application/json','X-Loot-All':'settings'},
        body:JSON.stringify({limit, selected, quantities})});
      if (!response.ok) throw Error();
      badge(await response.json());
      dialog.close();
      showToast('Loot-All settings saved');
    } catch { error.textContent = 'Could not save settings. Check the limits and connection.'; }
  };
})();
