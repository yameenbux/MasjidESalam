// A colour idea only: the home screen in black, dark grey, bone brown, white and the masjid's gold. The app itself is not changed.
// Usage: NODE_PATH=$(npm root -g) node render.js <built one-page app>
const { chromium } = require('playwright'), fs = require('fs'), vm = require('vm');
const K = '#101010', G = '#1E1E1E', BR = '#8B704E', AU = '#CC9A3E', LIT = '#E8BE6A', W = '#FFFFFF';
let app = fs.readFileSync(process.argv[2], 'utf8');
const swap = (a, b) => { if (!a.test(app)) throw Error('not found ' + a); app = app.replace(a, b); };
swap(/\{navy:'#16264A',ink:'#0B1428',brass:'#CC9A3E',white:'#fff',lit:'#F0C877'\}/, `{navy:'${K}',ink:'${K}',brass:'${AU}',white:'#fff',lit:'${LIT}'}`);
const seg = (look, set) => { const i = app.indexOf(look + ":Object.assign({},s,{"), j = app.indexOf('})', i); let t = app.slice(i, j); for (const [k, v] of Object.entries(set)) { const r = new RegExp(`([{,]${k}:)[^,}]+`); if (!r.test(t)) throw Error(k); t = t.replace(r, `$1'${v}'`); } app = app.slice(0, i) + t + app.slice(j); };
seg('light', { bg: '#F4F3F1', heroButton: G, heroLine: '#3A3A3A', heroChoice: G, heroSoft: '#E4E2DF', soft: '#55524E', icon: BR, line: '#E2DFDA', rule: '#CFCAC2', next: BR, feature: G, note: '#F8F0E1', noteLine: '#E3CB9C', chip: '#ECE5DB', tabIcon: BR, off: '#BDB8B0' });
seg('dark', { heroButton: G, heroLine: '#3A3A3A', heroChoice: G, heroSoft: '#CFCBC5', soft: '#CFCBC5', card: G, line: '#363432', rule: '#3F3C38', edge: '#CFCBC5', tint: '#2A2A2A', next: LIT, feature: G, note: '#2E271C', noteLine: BR, chip: '#3A3126', bar: G, off: '#6B6762' });
// Listen live becomes the brown card; the rest of the navy left in the drawing goes black.
{ const i = app.indexOf('_e.ListenBar=function'), j = app.indexOf('__d(', i); let t = app.slice(i, j); const n = t.replace(/(bar:\{[^{}]*backgroundColor:)\w+\.ink/, `$1'${BR}'`).replace(/(bar:\{[^{}]*borderColor:)[^,}]+/, `$1'${BR}'`).replace('color:t.heroSoft', "color:'#fff'"); if (n === t) throw Error('listen'); app = app.slice(0, i) + n + app.slice(j); }
app = app.replace(/#16264A/g, K).replace(/#0B1428/g, K);
let w = fs.readFileSync(__dirname + '/../widgets/render.js', 'utf8'); w = w.slice(0, w.indexOf('// `node render.js parts')).replace(/__dirname/g, JSON.stringify(__dirname + '/../widgets'));
const widgets = new Function('require', w + ';return { css, light: medium("light",402,170), dark: medium("dark",402,170) }')(require);
const tint = t => [['#16264A', K], ['#0B1428', K], ['#132041', G], ['#31426A', '#3A3A3A'], ['#4A5570', '#55524E'], ['#BCC5D8', '#CFCBC5'], ['#2B2A37', '#2E271C'], ['#F0C877', LIT], ['#DFE4EF', '#E4E2DF']].reduce((s, [a, b]) => s.replaceAll(a, b), t);
const bar = eval('(()=>{const W="#fff";return ' + fs.readFileSync(__dirname + '/../../app/scripts/phone-pictures.js', 'utf8').match(/bar = (`[\s\S]*?`);/)[1] + '})()');
(async () => { const b = await chromium.launch(); fs.writeFileSync('/tmp/colour-idea.html', app);
  const shoot = async look => { const c = await b.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, colorScheme: look, userAgent: 'iPhone', timezoneId: 'Europe/London' }), p = await c.newPage();
    await (await c.newCDPSession(p)).send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 62, bottom: 34, left: 0, right: 0 } });
    await p.goto('file:///tmp/colour-idea.html?at=2026-12-22T15:15'); await p.getByText('Fajr ends').first().waitFor(); await p.waitForTimeout(600); const s = await p.screenshot(); await p.mouse.move(200, 500); await p.mouse.wheel(0, 2000); await p.waitForTimeout(600); const s2 = await p.screenshot(); await c.close(); return [s, s2].map(x => x.toString('base64')); };
  const [L, D] = await Promise.all([shoot('light'), shoot('dark')]); fs.unlinkSync('/tmp/colour-idea.html');
  const ph = (i, dark) => `<div class=ph><div class=scr><img src="data:image/png;base64,${i}"><div class=d></div>${bar}<div class=hb style="background:${dark ? '#fff' : K}"></div></div></div>`;
  const p = await b.newPage({ viewport: { width: 1500, height: 1238 }, deviceScaleFactor: 2 });
  await p.setContent(`<!doctype html><meta charset=utf-8><style>${tint(widgets.css)} body{background:#EBE8E3!important;margin:0;padding:60px 0 0!important;display:block!important}.row{display:flex!important;justify-content:center;gap:52px}
  .ph{background:#050506;padding:11px;border-radius:73px;box-shadow:0 0 0 3px #4b4d53,0 24px 50px #0003}.scr{position:relative;width:402px;height:874px;border-radius:62px;overflow:hidden}.scr img{width:100%;display:block}.d{position:absolute;left:153.67px;top:14px;width:94.67px;height:36.67px;border-radius:19px;background:#000}.ph .t,.ph .i{position:absolute;color:#fff}.ph .t{left:54px;top:21px;font:600 17px/22px Inter}.ph .i{right:36px;top:26px}.hb{position:absolute;bottom:8px;left:131px;width:140px;height:5px;border-radius:3px}
  .sw{display:flex;gap:18px;align-items:center}.sw div{width:62px;text-align:center;font:500 12px/16px Inter;color:#333}.sw b{display:block;height:62px;border-radius:14px;margin-bottom:7px;border:1px solid #0002}</style>
  <div class=row>${ph(L[0])}${ph(L[1])}${ph(D[0], 1)}</div><div class=row style="margin-top:52px;align-items:center">${tint(widgets.light)}<div class=sw>${[['Brown', BR], ['Black', K], ['Grey', G], ['White', W], ['Gold', AU]].map(([n, c]) => `<div><b style="background:${c}"></b>${n}</div>`).join('')}</div>${tint(widgets.dark)}</div>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400); await p.screenshot({ path: __dirname + '/brown-black-gold.png' }); await b.close(); })().catch(e => { console.error(String(e).slice(0, 500)); process.exit(1); });
