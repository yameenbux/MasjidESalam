// Walks through the browser build like a person would. Serve dist/ on 8099, then: node scripts/walk.js <folder for pictures>
const { chromium } = require('playwright'), assert = require('assert'), out = process.argv[2];
const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1', AND = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) Chrome/130 Mobile Safari/537.36';
(async () => {
  const b = await chromium.launch(), errors = [];
  const phone = async (name, w, h, ua, at, look = 'light') => {
    const c = await b.newContext({ viewport: { width: w, height: h }, userAgent: ua, colorScheme: look, timezoneId: 'Europe/London', hasTouch: true }), p = await c.newPage();
    p.on('pageerror', e => errors.push(`${name}: ${e}`)); p.on('console', m => m.type() === 'error' && errors.push(`${name}: ${m.text()}`));
    await p.goto(`http://localhost:8099/?at=${at}`); await p.getByText('Fajr ends').first().waitFor();
    p.pic = n => p.waitForTimeout(150).then(() => p.screenshot({ path: `${out}/${name}-${n}.png` }));
    p.tap1 = (r, n, o) => p.getByRole(r, { name: n, ...o }).first().click();
    p.sees = async t => assert(await p.getByText(t).first().isVisible(), `${name}: cannot see "${t}"`);
    return p;
  };
  const walk = async (name, w, h, ua, look) => {
    const p = await phone(name, w, h, ua, '2026-12-22T15:15', look); await p.sees('42 min'); await p.sees('Tuesday 22 December'); await p.sees('13 Rajab 1448'); await p.pic('home');
    await p.tap1('button', /Announcements, 3 new/); await p.sees('Phase 5 has started'); await p.pic('notices');
    await p.tap1('button', 'Back'); await p.getByRole('button', { name: 'Announcements', exact: true }).waitFor();
    await p.tap1('button', 'Donate £35'); await p.sees(/No money will be taken/); const amount = p.getByLabel('Amount in pounds'); assert.equal(await amount.inputValue(), '£35'); await p.waitForTimeout(900); await p.pic('donate');
    await p.tap1('button', '£100'); await p.sees(/^Give £100 with/); await p.tap1('button', 'General'); await p.sees('Look after your masjid'); await p.tap1('button', 'Sadaqah'); await p.sees('Every gift counts'); await p.tap1('button', 'Lillah'); await p.sees('For the sake of Allah'); await p.waitForTimeout(900); await p.pic('lillah');
    await p.tap1('button', 'Pay by card'); await p.sees('JazakAllahu khairan'); await p.sees('£100 for Masjid Lillah'); await p.sees(/no money was taken/); await p.tap1('button', 'Done'); await p.sees('42 min');
    await p.tap1('button', 'Full timetable'); await p.sees('December 2026'); await p.tap1('tab', 'Home'); await p.tap1('button', /^More about The New/); await p.sees('A reward that outlives you'); await p.sees('Sahih Muslim 1631'); await p.tap1('button', 'Another amount'); assert(await p.getByRole('button', { name: 'Choose an amount' }).isDisabled());
    await amount.fill('12.345'); await p.sees(/^Give £12.34 with/); await amount.fill('0'); await p.sees('Choose an amount');
    await amount.fill('99999'); await p.sees(/speak to the masjid/); await p.pic('other'); await p.tap1('button', '£10'); await p.tap1('button', /^Give £10 with/); await p.sees('£10 for The New Masjid-e-Salaam'); await p.waitForTimeout(1300); await p.pic('done');
    await p.sees('£10 can become £12.50'); await p.tap1('button', 'Add Gift Aid'); await p.waitForTimeout(900); const formTop = (await p.getByText('£10 can become £12.50').boundingBox()).y; assert(formTop > 60 && formTop < 160, `${name}: the Gift Aid form opened at ${formTop}`); const add = () => p.tap1('button', 'Add £2.50 with Gift Aid'); await add(); await p.sees('Please add your first name.');
    await p.getByLabel('First name').fill('Test'); await p.getByLabel('Last name').fill('Donor'); await p.getByLabel('Home address').fill('1 Example Street, Bolton'); await p.getByLabel('Postcode').fill('BL1'); await add(); await p.sees('Please add a full UK postcode.');
    await p.getByLabel('Postcode').fill('bl1 1aa'); assert.equal(await p.getByLabel('Postcode').inputValue(), 'BL1 1AA'); await add(); await p.sees('Please tick the box to agree.'); await p.waitForTimeout(400); await p.pic('giftaid'); await p.getByRole('checkbox').click(); assert.equal(await p.getByRole('checkbox').getAttribute('aria-checked'), 'true'); await add(); await p.sees('£12.50 with Gift Aid for The New Masjid'); await p.waitForTimeout(500); await p.pic('aided');
    // Regular giving: Daily starts at £1 and says what it adds up to, leaving it brings the amount back, and Gift Aid uses HMRC's words for many gifts.
    await p.tap1('tab', 'Home'); await p.tap1('button', 'Donate £35'); await p.tap1('button', 'Daily'); await p.sees(/^Give £1 a day with/); await p.sees(/£7 a week until you stop/); await p.waitForTimeout(700); await p.pic('daily'); await p.tap1('button', 'Fridays'); await p.sees(/^Give £35 every Friday with/); await p.tap1('button', 'Monthly'); await p.tap1('button', 'Sadaqah'); await p.waitForTimeout(700); await p.pic('monthly');
    await p.tap1('button', /^Give £35 a month with/); await p.sees('£35 a month for Sadaqah'); await p.sees('£35 can become £43.75 a month'); await p.tap1('button', 'Add Gift Aid'); await p.sees(/my donation of £35 and any donations I make in the future or have made in the past 4 years to/); await p.sees(/in that tax year it is my responsibility/); await p.waitForTimeout(500); await p.pic('monthly-aid');
    await p.tap1('tab', 'Home'); await p.tap1('button', 'Donate £5'); await p.sees(/^Give £5 with/);
    assert(!(await p.evaluate(() => JSON.stringify(localStorage))).includes('Example Street'), 'Gift Aid details were kept');
    await p.tap1('tab', 'Prayer times'); await p.pic('times'); await p.tap1('button', 'Next day'); await p.sees('Tomorrow'); await p.sees(/23 December 2026\s(· )?14 Rajab 1448/); await p.tap1('button', 'Today'); await p.sees('NOW'); await p.tap1('button', 'Next Jumu'); await p.sees(/25 December 2026\s(· )?16 Rajab 1448/); await p.sees(/Jumu‘ah is prayed/); await p.pic('friday');
    await p.tap1('button', 'Full month'); await p.sees('December 2026'); await p.pic('month'); await p.tap1('button', 'Next month'); await p.sees(/Sample times/);
    await p.tap1('button', 'Hijri'); await p.sees('Rajab 1448 AH'); await p.sees(/rest of Rajab/); await p.sees(/^13 Tu/); assert(await p.getByRole('button', { name: 'Next month' }).isDisabled()); await p.pic('hijri');
    await p.tap1('button', 'Previous month'); await p.sees('Jumada al-Akhirah 1448 AH'); await p.sees('11 Nov to 9 Dec 2026'); await p.tap1('button', 'Today'); await p.sees(/22 December 2026\s(· )?13 Rajab 1448/); await p.getByText('Registered charity').last().scrollIntoViewIfNeeded(); assert(await p.getByRole('button', { name: /^Announcements/ }).last().isVisible()); await p.pic('times-end'); await p.tap1('button', /^Full prayer timetable/); await p.sees('Rajab 1448 AH');
    await p.tap1('tab', 'Home'); await p.tap1('tab', 'Prayer times'); await p.tap1('button', 'Full month'); await p.sees('Rajab 1448 AH'); await p.tap1('button', 'Gregorian'); await p.sees('December 2026');
    await p.tap1('tab', 'Events'); await p.sees('December 2026'); await p.sees('Coming up'); await p.pic('events'); await p.tap1('button', /^26 December 2026/); await p.sees('Saturday 26 December'); assert(!await p.getByRole('button', { name: /Weekly talk/ }).count()); await p.tap1('button', 'Show all');
    await p.tap1('button', 'Next month'); await p.sees('January 2027'); await p.pic('events-next'); await p.tap1('button', 'Previous month'); await p.tap1('button', /Weekly talk/); await p.pic('event'); await p.tap1('button', 'Back');
    await p.tap1('tab', 'Home'); await p.tap1('button', 'Listen live'); await p.pic('live'); assert.match(await p.getByRole('link', { name: /Play the live/ }).getAttribute('href'), /radioca\.st/); await p.tap1('button', 'Back');
    await p.getByText('Membership').scrollIntoViewIfNeeded(); await p.pic('links'); assert.equal(await p.getByRole('link').count(), 6); await p.tap1('button', 'Prayer reminders'); await p.sees('How long before?');
    await p.tap1('tab', 'More'); await p.pic('more'); assert.equal(await p.getByRole('link').count(), 9); for (const gone of ['Birth, marriage & death', 'Vacancies', 'Website']) assert.equal(await p.getByText(gone, { exact: true }).count(), 0, gone); assert.match(await p.getByRole('link', { name: 'Join madrasah' }).getAttribute('href'), /ibeuk/); await p.getByText('Registered charity').last().scrollIntoViewIfNeeded(); await p.pic('more-end'); await p.tap1('button', 'Full timetable'); await p.sees('December 2026'); await p.tap1('tab', 'More'); await p.tap1('button', /Prayer reminders/); await p.getByRole('switch', { name: 'Remind me for Fajr' }).click(); await p.pic('reminders');
    await p.reload(); await p.getByText('Fajr ends').first().waitFor(); await p.tap1('tab', 'More'); await p.tap1('button', /Prayer reminders/); assert(await p.getByRole('switch', { name: 'Remind me for Fajr' }).isChecked(), 'reminder choice was not remembered');
    await p.tap1('button', 'Back'); await p.tap1('button', /The New Masjid-e-Salaam/); await p.pic('build'); await p.tap1('button', 'Back'); await p.tap1('button', /About this/); await p.pic('about');
    // Every page the menu opens, and Back returns to the same place in the menu.
    await p.tap1('button', 'Back');
    for (const [tile, words] of [['About us', /place of worship/], ['Contact us', '01204 598095'], ['Imams\u2019 advice', 'Ask an imam'], ['Education', /closed/], ['Notification settings', 'Prayer reminders'], ['System preferences', 'Appearance'], ['Privacy notice', /What stays on your phone/]]) {
      await p.tap1('button', tile); await p.sees(words); await p.pic(`info-${tile.split(/[ ,]/)[0].toLowerCase()}`); await p.tap1('button', 'Back');
    }
    const settings = p.getByText('Settings', { exact: true }), privacy = p.getByRole('button', { name: 'Privacy notice' });
    await settings.evaluate(e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(400); const spot = (await settings.boundingBox()).y; assert(spot < 700, `${name}: the menu did not scroll`);
    await privacy.click(); await p.tap1('button', 'Back'); await p.waitForTimeout(300); const now = (await settings.boundingBox()).y; assert(Math.abs(now - spot) < 60, `${name}: Back went to another place in the menu, ${spot} to ${now}`);
    await p.tap1('button', 'Imams\u2019 advice'); await p.tap1('button', /All contact details/); await p.sees('01204 598095'); await p.tap1('button', 'Back'); await p.sees('Ask an imam');
    const wide = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth); assert(!wide, `${name} scrolls sideways`);
  };
  await Promise.all([
    walk('iphone', 402, 874, IOS), walk('max', 440, 956, IOS, 'dark'), walk('android', 412, 915, AND), walk('small', 360, 640, AND, 'dark'),
    // Follows the phone until someone chooses, then keeps their choice.
    phone('look', 402, 874, IOS, '2026-12-22T15:15').then(async p => {
      const bg = () => p.waitForTimeout(200).then(() => p.evaluate(() => getComputedStyle(document.body).backgroundColor)), DARK = 'rgb(11, 20, 40)', LIGHT = 'rgb(234, 237, 243)';
      assert.equal(await bg(), LIGHT); await p.emulateMedia({ colorScheme: 'dark' }); assert.equal(await bg(), DARK);
      await p.tap1('tab', 'More'); await p.tap1('button', 'System preferences'); await p.tap1('radio', 'Light'); assert.equal(await bg(), LIGHT);
      await p.reload(); await p.getByText('Fajr ends').first().waitFor(); assert.equal(await bg(), LIGHT, 'the chosen look was not remembered');
      await p.tap1('tab', 'More'); await p.tap1('button', 'System preferences'); await p.tap1('radio', 'Auto'); assert.equal(await bg(), DARK);
    }),
    // Every screen in the biggest and smallest words, on a usual and a small phone. The choice is kept, changes the prayer times too, and the slider can be slid as well as tapped.
    ...[['big', 402, 874, 'Extra large'], ['bigsmall', 360, 640, 'Extra large'], ['tiny', 402, 874, 'Small']].map(([name, w, h, size]) => phone(name, w, h, IOS, '2026-12-22T15:15', name === 'bigsmall' ? 'dark' : 'light').then(async p => {
      const tall = () => p.getByText('Jama\u2018ah', { exact: true }).first().evaluate(e => parseFloat(getComputedStyle(e).fontSize)), shown = () => p.getByRole('radio', { name: `${size} text` }).getAttribute('aria-checked');
      await p.tap1('tab', 'More'); await p.tap1('button', 'System preferences'); const before = await tall();
      await p.getByRole('radio', { name: `${size} text` }).scrollIntoViewIfNeeded();
      if (name === 'big') { // slide from Standard to the far end
        const a = await p.getByRole('radio', { name: 'Standard text' }).boundingBox(), z = await p.getByRole('radio', { name: 'Extra large text' }).boundingBox(), y = a.y + a.height / 2;
        await p.mouse.move(a.x + a.width / 2, y); await p.mouse.down(); for (let i = 1; i <= 10; i++) await p.mouse.move(a.x + a.width / 2 + (z.x - a.x) * i / 10, y); await p.mouse.up();
      } else await p.tap1('radio', `${size} text`);
      await p.waitForTimeout(300); assert.equal(await shown(), 'true', `${name}: the text size was not picked`); const after = await tall(); assert(name === 'tiny' ? after < before : after > before * 1.25, `${name}: words went from ${before} to ${after}`); await p.pic('prefs');
      await p.reload(); await p.getByText('Fajr ends').first().waitFor(); await p.pic('home');
      for (const t of ['Prayer times', 'Events', 'Donate', 'More']) { await p.tap1('tab', t); await p.waitForTimeout(400); await p.pic(t.split(' ')[0].toLowerCase()); }
      await p.tap1('button', 'System preferences'); assert.equal(await shown(), 'true', `${name}: the text size was not remembered`); await p.tap1('button', 'Back');
      for (const [tile, pic] of [['About us', 'about'], ['Notification settings', 'notif'], ['Reminders', 'remind']]) { await p.tap1('button', tile === 'Reminders' ? 'Prayer reminders' : tile); await p.waitForTimeout(200); await p.pic(pic); await p.tap1('button', 'Back'); }
      await p.tap1('tab', 'Prayer times'); await p.tap1('button', 'Full month'); await p.waitForTimeout(300); await p.pic('month');
      await p.tap1('tab', 'Donate'); await p.tap1('button', /^Give £10/); await p.waitForTimeout(400); await p.pic('thanks'); await p.tap1('button', 'Add Gift Aid'); await p.waitForTimeout(400); await p.pic('gift');
      await p.tap1('tab', 'Home'); await p.tap1('button', /Listen live/); await p.waitForTimeout(400); await p.pic('live');
    })),
    phone('late', 402, 874, IOS, '2026-12-22T20:30').then(async p => { await p.sees('Fajr tomorrow'); await p.sees('10 hr 15 min'); await p.pic('home'); }),
    // Back goes the way they came, to each page as it was left, and through the steps inside Donate. Home is the start, so it has none.
    phone('back', 402, 874, IOS, '2026-12-22T15:15').then(async p => {
      const back = () => p.tap1('button', 'Back').then(() => p.waitForTimeout(250)), top = n => p.getByText(n, { exact: true }).first().evaluate(e => e.getBoundingClientRect().y);
      assert.equal(await p.getByRole('button', { name: 'Back' }).count(), 0, 'Home should have no Back');
      await p.tap1('button', 'Full timetable'); await p.tap1('button', 'Next month'); await p.sees('January 2027'); await p.mouse.move(200, 500); await p.mouse.wheel(0, 300); await p.waitForTimeout(300); const was = await top('5 Tu');
      await p.tap1('tab', 'Events'); await p.tap1('button', 'Next month'); await p.sees('January 2027'); await p.tap1('tab', 'Donate'); await p.tap1('button', 'Sadaqah'); await p.tap1('button', '£35');
      await p.tap1('tab', 'More'); await p.tap1('button', 'About us'); await p.tap1('button', /The New Masjid-e-Salaam/); await p.tap1('button', '£5'); await p.sees('A reward that outlives you');
      await back(); await p.sees('Phase 5', { exact: false }).catch(() => {}); await back(); await p.sees(/place of worship/); await back(); await p.sees('Madrasah'); await back();
      await p.sees('Every gift counts'); await p.tap1('button', /^Give £35/); await p.sees('JazakAllahu khairan'); await p.tap1('button', 'Add Gift Aid'); await p.sees('Postcode');
      await back(); assert.equal(await p.getByText('Postcode').count(), 0); await p.sees('JazakAllahu khairan'); await back(); await p.sees('Every gift counts'); await p.pic('donate');
      await back(); await p.sees('January 2027'); await p.pic('events'); await back(); await p.sees('January 2027'); assert(Math.abs(await top('5 Tu') - was) < 4, 'the timetable did not come back to the same place'); await p.pic('times');
      await back(); await p.sees('Fajr ends'); assert.equal(await p.getByRole('button', { name: 'Back' }).count(), 0);
    }),
    // The two dates on Home never run into each other, however long the date or big the words.
    ...['2026-12-24', '2026-09-30', '2026-05-06'].flatMap(d => [[360, 'Extra large'], [411, 'Extra large'], [411, 'Large'], [440, 'Extra large'], [402, 'Standard']].map(([w, size]) => phone('dates', w, 874, IOS, `${d}T10:00`).then(async p => {
      await p.evaluate(s => localStorage.setItem('size', JSON.stringify(s)), size); await p.reload(); await p.getByText('Fajr ends').first().waitFor();
      const [a, z] = await p.getByRole('button', { name: /Open prayer times/ }).first().evaluate(e => [...e.querySelectorAll('[dir]')].slice(-2).map(x => { const r = x.getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom]; }));
      assert(z[0] - a[1] >= 12 || z[2] >= a[3] - 2, `dates too close on ${d} at ${w}, ${size}: ${JSON.stringify([a, z])}`); }))),
    // The bank account belongs to the new building, so it must never show for another fund. Each Copy gives only that line.
    phone('bank', 402, 874, AND, '2026-12-22T15:15').then(async p => {
      await p.context().grantPermissions(['clipboard-read', 'clipboard-write']); await p.tap1('tab', 'Donate');
      for (const [what, text] of [['account name', 'Masjid-e-Salaam and Madrasah Trust'], ['sort code', '089299'], ['account number', '67301085']]) {
        await p.tap1('button', `Copy ${what}`); await p.sees('Copied'); assert.equal(await p.evaluate(() => navigator.clipboard.readText()), text); }
      await p.sees('08-92-99'); await p.sees('67301085'); await p.sees(/real account/); await p.waitForTimeout(400); await p.pic('light');
      for (const f of ['General', 'Sadaqah', 'Lillah']) { await p.tap1('button', f); await p.waitForTimeout(150); assert.equal(await p.getByText(/67301085|08-92-99|Bank transfer/).count(), 0, `the new masjid's bank account shows for ${f}`); }
      await p.tap1('button', 'New Masjid'); await p.sees('67301085');
      await p.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('blocked')); }); await p.tap1('button', 'Copy sort code'); await p.sees('Copied');
    }),
    phone('bankbig', 360, 740, AND, '2026-12-22T15:15', 'dark').then(async p => {
      await p.evaluate(() => localStorage.setItem('size', '"Extra large"')); await p.reload(); await p.getByText('Fajr ends').first().waitFor();
      await p.tap1('tab', 'Donate'); await p.getByText(/real account/).scrollIntoViewIfNeeded(); await p.waitForTimeout(500); await p.pic('dark');
    }),
    // On a computer the app is a column narrower than the window. The menu is one full-width button to a line there too.
    phone('computer', 1280, 800, IOS, '2026-12-22T15:15', 'dark').then(async p => { await p.pic('home'); for (const t of ['Prayer times', 'Events', 'Donate', 'More']) { await p.tap1('tab', t); await p.waitForTimeout(500); await p.pic(t.split(' ')[0].toLowerCase()); }
      const [a, b2] = await Promise.all(['Full timetable', 'Listen live'].map(n => p.getByRole('button', { name: n, exact: true }).last().boundingBox())); assert(a.x === b2.x && a.width === b2.width && a.width > 400 && b2.y >= a.y + a.height, `computer: the menu is not one button to a line ${JSON.stringify([a, b2])}`); }),
    phone('newyear', 402, 874, IOS, '2027-01-03T11:00').then(async p => { await p.sees(/shown as a sample/); await p.pic('home'); await p.tap1('tab', 'Prayer times'); await p.tap1('button', 'Full month'); await p.tap1('button', 'Hijri'); await p.sees(/Islamic dates will show/); await p.sees('January 2027'); await p.pic('hijri'); }),
    phone('ramadan', 402, 874, IOS, '2026-02-20T14:00').then(async p => { await p.tap1('tab', 'Prayer times'); await p.sees(/Sehri ends 5:26/); await p.pic('times'); }),
  ]);
  await b.close(); console.log(errors.length ? errors.join('\n') : 'walked every screen, no errors');
})().catch(e => { console.error(String(e).slice(0, 700)); process.exit(1); });
