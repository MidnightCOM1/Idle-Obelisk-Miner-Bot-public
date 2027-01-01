const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {test} = require('node:test');
const vm = require('node:vm');

const source = readFileSync(join(__dirname, '../web/static/js/companion.js'), 'utf8');
const flush = () => new Promise(resolve => setImmediate(resolve));

async function setup(...responses) {
  const elements = {}, requests = [], timers = new Map();
  const element = id => elements[id] ||= {
    value: '', style: {}, removeAttribute(name) { delete this[name]; }
  };
  vm.runInNewContext(source, {
    document: {getElementById: element},
    fetch: async (url, opts) => {
      requests.push([url, opts.method, opts.body && JSON.parse(opts.body)]);
      const data = responses.shift();
      return {ok: !data.error, json: async () => data};
    },
    setTimeout(fn, ms) { timers.set(ms, fn); return ms; },
    clearTimeout(ms) { timers.delete(ms); },
    setInterval() {}, clearInterval() {}
  });
  await flush();
  return {el: name => element('wifi-' + name), requests, timers};
}

test('QR succeeds, clears its image and reports only current signals', async () => {
  const signals = {hud:true, active:true, inputEnabled:true, gameVisible:true, ageMs:20};
  const data = {paired:true, host:'192.168.0.10', paused:true, signals};
  const {el, timers} = await setup({host:data.host}, {id:'abc', image:'png'},
    {paired:true}, data, {...data, signals:{...signals, ageMs:2000}});
  await el('show').onclick();
  assert.equal(el('scan').hidden, false);
  await timers.get(1500)();
  assert.equal(el('image').src, undefined);
  assert.match(el('status').textContent, /Ready to resume/);
  await timers.get(3500)();
  assert.doesNotMatch(el('status').textContent, /Ready to resume|HUD detected/);
});

test('lost phone retains a way to disconnect and re-pair', async () => {
  const {el, requests} = await setup({paired:true, error:'Phone unavailable'}, {paired:false});
  assert.equal(el('disconnect').style.display, '');
  await el('disconnect').onclick();
  assert.equal(requests[1][1], 'DELETE');
  assert.equal(el('setup').hidden, false);
});

test('cancelling a QR targets only its own ticket', async () => {
  const {el, requests, timers} = await setup({host:'192.168.0.10'}, {id:'abc', image:'png'},
    {ok:true}, {paired:false});
  await el('show').onclick();
  await el('cancel').onclick();
  assert.deepEqual(requests[2], ['/api/companion/qr', 'DELETE', {id:'abc'}]);
  assert.equal(timers.has(1500), false);
  assert.equal(el('ip').readOnly, false);
});
