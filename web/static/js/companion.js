(() => {
  const el = key => document.getElementById('wifi-' + key);
  const ip = el('ip'), label = el('status'), show = el('show');
  let timer, clock, ticket, generation = 0;
  async function api(path = '', method = 'GET', body) {
    const response = await fetch('/api/companion' + path, {
      method, cache: 'no-store', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(body)
    });
    const data = await response.json();
    if (!response.ok) throw Object.assign(new Error(data.error || 'Connection failed'), {data});
    return data;
  }
  function stopScan() {
    ticket = null;
    clearTimeout(timer);
    clearInterval(clock);
    el('scan').hidden = true;
    el('image').removeAttribute('src');
    show.textContent = 'Show QR code';
    ip.readOnly = false;
    return ++generation;
  }
  function display(paired) {
    el('setup').hidden = paired;
    el('disconnect').style.display = paired ? '' : 'none';
  }
  function describe(data) {
    const s = data.signals || {};
    if (!data.paired) return 'Pair with IOM Companion on the same Wi-Fi network.';
    if (!Object.keys(s).length) return 'Waiting for phone';
    if (!s.inputEnabled) return 'Paired · Enable IOM Companion game controls in Android Accessibility.';
    if (!s.active || !s.gameVisible || !(s.ageMs >= 0 && s.ageMs <= 1500)) return 'Paired · Tap Share game window in Companion and keep Idle Obelisk Miner visible.';
    return [data.host, 'Paired', s.hud && 'HUD detected', s.lootbug && 'Lootbug',
      s.freebie && 'Freebie', s.analysisMs != null && s.analysisMs + ' ms analysis',
      data.paused && 'Paused · Ready to resume'].filter(Boolean).join(' · ');
  }
  async function update(method = 'GET', body) {
    const id = stopScan();
    try {
      const data = await api('', method, body);
      if (id !== generation) return;
      if (!ip.value && document.activeElement !== ip) ip.value = data.host || '';
      display(data.paired);
      label.textContent = describe(data);
    } catch (e) {
      if (id !== generation) return;
      if (!ip.value) ip.value = e.data?.host || '';
      display(Boolean(e.data?.paired));
      label.textContent = e.message;
    }
    timer = setTimeout(() => update(), method === 'POST' ? 7000 : 3500);
  }
  show.onclick = async () => {
    const id = stopScan();
    show.disabled = true;
    try {
      const qr = await api('/qr', 'POST', {host:ip.value.trim()});
      if (id !== generation) return;
      ticket = qr.id;
      el('image').src = 'data:image/png;base64,' + qr.image;
      el('scan').hidden = false;
      ip.readOnly = true;
      show.textContent = 'New QR code';
      label.textContent = 'Waiting for scan…';
      const until = Date.now() + 120000;
      function tick() {
        const left = Math.ceil((until - Date.now()) / 1000);
        if (left <= 0) {
          stopScan();
          label.textContent = 'Code expired. Request a new code.';
        } else el('expiry').textContent = 'Expires in ' + left + ' s';
      }
      tick();
      clock = setInterval(tick, 1000);
      async function check() {
        try {
          const data = await api('/qr/check', 'POST', {id:qr.id});
          if (id !== generation) return;
          if (data.paired) return update();
          label.textContent = data.reachable ? 'Phone found · Waiting for scan…'
            : 'Waiting for phone · Check Wi-Fi and the phone IP if you already scanned.';
          timer = setTimeout(check, 1300);
        } catch (e) {
          if (id === generation) { stopScan(); label.textContent = e.message; }
        }
      }
      timer = setTimeout(check, 1500);
    } catch (e) {
      if (id === generation) label.textContent = e.message;
    } finally { show.disabled = false; }
  };
  el('pair').onsubmit = event => {
    event.preventDefault();
    update('POST', {host:ip.value.trim(), code:el('code').value.trim()});
    el('code').value = '';
  };
  el('cancel').onclick = async () => {
    const current = ticket;
    const id = stopScan();
    try {
      await api('/qr', 'DELETE', {id:current});
    } catch (e) {
      if (id === generation) label.textContent = e.message;
    }
    if (id === generation) await update();
  };
  el('disconnect').onclick = () => update('DELETE', {});
  update();
})();
