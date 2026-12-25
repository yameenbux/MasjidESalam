// Makes the picture booklet from mockups/app-screens. Run: NODE_PATH=$(npm root -g) node booklet.js
const { chromium } = require('playwright'), fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const HERE = __dirname, PICS = path.join(HERE, '../mockups/app-screens'), OUT = HERE + '/Masjid-e-Salaam App Booklet.pdf', tmp = fs.mkdtempSync(os.tmpdir() + '/booklet-');
const NAMES = ['Home', 'Home, further down', 'Prayer times', 'Full month timetable', 'Events', 'Donate', 'Donate, bank transfer', 'Donate, monthly', 'Thank you', 'Gift Aid', 'The New Masjid-e-Salaam', 'Listen live', 'Announcements', 'Prayer reminders', 'More', 'More, further down', 'More, the end', 'About us', 'Contact us', 'Imams’ advice', 'Education', 'Notification settings', 'System preferences', 'Privacy notice'];
const files = fs.readdirSync(PICS).filter(f => f.endsWith('.png')).sort(), data = (f, type) => `data:${type};base64,${fs.readFileSync(f).toString('base64')}`;
if (files.length !== NAMES.length) throw Error(`${files.length} pictures but ${NAMES.length} names`);
const font = (n, f) => `@font-face{font-family:${n};src:url(${data(path.join(HERE, '../app/assets', f), 'font/ttf')})}`;
(async () => {
  const pages = files.map((f, i) => { const j = `${tmp}/${i}.jpg`; execFileSync('convert', [path.join(PICS, f), '-quality', '91', '-sampling-factor', '4:4:4', j]);
    return `<section><h2>${NAMES[i]}</h2><img src="${data(j, 'image/jpeg')}"><i></i><footer>${i + 1}</footer></section>`; });
  const logo = fs.readFileSync(path.join(HERE, '../brand/logo/svg/masjid-stacked-reversed.svg'), 'utf8').replace(/<\?xml.*?\?>/, '');
  const html = `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><title>Masjid-e-Salaam App Booklet</title><style>${font('Head', 'fonts/Belleza-Lining.ttf')}${font('Body', 'fonts/Hanken-Regular.ttf')}
  @page{size:210mm 297mm;margin:0}*{margin:0;box-sizing:border-box}body{font-family:Body;color:#20325C;-webkit-print-color-adjust:exact}section{position:relative;width:210mm;height:297mm;overflow:hidden;break-after:page;background:#DDE2EC}section:last-child{break-after:auto}
  h2{font:400 31pt/1 Head;text-align:center;padding-top:27mm}section>img{position:absolute;left:0;top:50mm;width:210mm;display:block}html{background:#DDE2EC}i{position:absolute;left:0;top:249.3mm;width:210mm;height:6.7mm;background:linear-gradient(#DDE2EC00,#DDE2EC 85%)}footer{position:absolute;bottom:13mm;left:0;right:0;text-align:center;font-size:10pt}
  .cover{background:#20325C;color:#fff;text-align:center}.cover svg{display:block;width:92mm;height:auto;margin:62mm auto 0}.cover h1{font:400 38pt/1.15 Head;margin-top:26mm}.cover p{font-size:13pt;color:#EAEDF3;margin-top:5mm}.cover footer{bottom:20mm;font-size:11pt;color:#EAEDF3}
  </style></head><body><section class="cover">${logo}<h1>Your app, screen by screen</h1><p>Each screen in light and dark</p><footer>December 2026 &nbsp;&middot;&nbsp; Made by MasjidOne</footer></section>${pages.join('')}</body></html>`;
  const b = await chromium.launch(), p = await b.newPage(); await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.pdf({ path: OUT, preferCSSPageSize: true, printBackground: true }); await b.close(); fs.rmSync(tmp, { recursive: true });
})().catch(e => { console.error(String(e).slice(0, 600)); process.exit(1); });
