(() => {
  const form = document.getElementById('wifi-pair');
  const ip = document.getElementById('wifi-ip');
  const code = document.getElementById('wifi-code');
  const disconnect = document.getElementById('wifi-disconnect');
  const label = document.getElementById('wifi-status');
  let timer, pending = false;
  async function update(method = 'GET', body) {
    if (pending) return;
    pending = true;
    clearTimeout(timer);
    try {
      const response = await fetch('/api/companion', {
        method, cache: 'no-store', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(body)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Connection failed');
      if (!ip.value && document.activeElement !== ip) ip.value = data.host || '';
      form.style.display = data.paired ? 'none' : 'flex';
      disconnect.hidden = !data.paired;
      disconnect.style.display = data.paired ? '' : 'none';
      const s = data.signals || {};
      const details = [];
      if (s.hud) details.push('HUD detected');
      if (s.lootbug) details.push('Lootbug');
      if (s.freebie) details.push('Freebie');
      if (s.analysisMs != null) details.push(s.analysisMs + ' ms analysis');
      if (data.paused) details.push('Paused');
      label.textContent = !data.paired ? 'Enable Wi-Fi in Companion and enter the phone IP and session code.'
        : !Object.keys(s).length ? 'Waiting for phone'
        : !s.inputEnabled ? 'Enable game controls in Android Accessibility'
        : !s.gameVisible || !s.active ? 'Paired · Share the game and keep it visible'
        : [data.host, ...details].join(' · ');
    } catch (e) {
      label.textContent = e.message;
    } finally {
      pending = false;
      timer = setTimeout(() => update(), method === 'POST' ? 6000 : 3500);
    }
  }
  form.onsubmit = event => {
    event.preventDefault();
    if (pending) return;
    update('POST', {host: ip.value.trim(), code: code.value.trim()});
    code.value = '';
  };
  disconnect.onclick = () => update('DELETE', {});
  update();
})();
