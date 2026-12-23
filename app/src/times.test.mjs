import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as T from './times.js';
const t = JSON.parse(readFileSync(new URL('./timetable.json', import.meta.url)));
const D = (y, m, d, h = 0, min = 0) => new Date(y, m - 1, d, h, min);

test('matches the approved design: 22 December, 3:15 pm', () => {
  const n = T.next(t, D(2026, 12, 22, 15, 15));
  assert.equal(T.NAMES[n.i], 'Maghrib');
  assert.equal(T.clock(n.time), '3:57');
  assert.equal(n.left, 42);
  assert.ok(Math.abs(n.done - 30 / 72) < 1e-9);
  assert.equal(n.today.hijri, '13 Rajab 1448 AH');
  assert.equal(T.clock(n.today.sunrise), '8:25');
});
test('after Isha it moves to tomorrow\u2019s Fajr, and before Fajr it is today\u2019s', () => {
  const a = T.next(t, D(2026, 12, 22, 20, 0)), b = T.next(t, D(2026, 12, 22, 2, 0));
  assert.deepEqual([a.i, a.tomorrow, a.left], [0, true, 645]);
  assert.deepEqual([b.i, b.tomorrow, b.left], [0, false, 285]);
  assert.ok(b.done > 0 && b.done < 1);
});
test('on the minute, it moves on', () => assert.equal(T.next(t, D(2026, 12, 22, 15, 57)).i, 4));
test('every minute-step of the year gives a sane countdown', () => {
  for (let d = 0; d < 365; d++) for (let h = 0; h < 24; h++) {
    const n = T.next(t, new Date(2026, 0, 1 + d, h, 7));
    assert.ok(n.left > 0 && n.left < 900 && n.done >= 0 && n.done < 1, `${d} ${h} ${n.left} ${n.done}`);
  }
});
test('every Islamic month name is known, and the year turns at Muharram', () => {
  for (const k in t) assert.ok(!T.day(t, new Date(`${k}T12:00`)).hijri.includes('undefined'), k);
  const first = Object.keys(t).find(k => t[k][1] === 'Mhrm'), d = new Date(`${first}T12:00`);
  assert.match(T.day(t, d).hijri, /^1 Muharram 1448/);
  assert.match(T.day(t, T.addDays(d, -1)).hijri, /Dhul Hijjah 1447/);
});
test('2027 is marked as sample and shows no Islamic date', () => {
  const d = T.day(t, D(2027, 1, 3));
  assert.deepEqual([d.sample, d.hijri], [true, null]);
  assert.ok(T.day(t, D(2028, 2, 29)).sample);
});
test('Ramadan shows sehri and iftar', () => {
  const d = T.day(t, D(2026, 2, 20));
  assert.equal(T.clock(d.ramadan.sehri), '5:26');
  assert.equal(d.ramadan.iftar, d.jamaah[3]);
});
test('reminders: only chosen prayers, only the future, and never over the iPhone limit', () => {
  const now = D(2026, 12, 22, 15, 15);
  const r = T.reminders(t, now, [0, 0, 0, 1, 0], 10, 3);
  assert.deepEqual(r.map(x => T.key(x.when)), ['2026-12-22', '2026-12-23', '2026-12-24']);
  assert.equal(r[0].when.getHours() * 60 + r[0].when.getMinutes(), 947);
  const all = T.reminders(t, D(2026, 7, 1, 9), [1, 1, 1, 1, 1], 0, 20);
  assert.equal(all.length, 60);
  assert.ok(all.every(x => x.when > D(2026, 7, 1, 9)));
});
test('no reminders from sample times', () => assert.ok(T.reminders(t, D(2026, 12, 30), [1, 1, 1, 1, 1], 0, 10).every(x => x.when < D(2027, 1, 1))));
test('the night the clocks go forward is an hour shorter', { skip: process.env.TZ !== 'Europe/London' }, () => {
  const n = T.next(t, D(2026, 3, 28, 23, 0));
  assert.equal(n.left, 60 + n.time - 60);
});
test('which prayer it is now, and which begins next', () => {
  const c = (h, m) => { const now = D(2026, 12, 22, h, m), x = T.current(T.day(t, now), now); return [x.on, x.soon]; };
  assert.deepEqual([c(3, 0), c(7, 0), c(8, 25), c(12, 12), c(15, 15), c(15, 57), c(23, 0)], [[-1, 0], [0, 1], [-1, 1], [1, 2], [2, 3], [3, 4], [4, -1]]);
});
test('durations read naturally', () => assert.deepEqual([42, 60, 135].map(T.span), ['42 min', '1 hr', '2 hr 15 min']));
test('Islamic months run on from each other, 29 or 30 days, and only the last is cut short', () => {
  const m = T.hijriMonths(t);
  assert.equal(m.length, 13);
  assert.deepEqual([m[12].name, T.key(m[12].from), m[12].days, m[12].cut], ['Rajab 1448 AH', '2026-12-10', 22, true]);
  assert.equal(m[2].name, 'Ramadan 1447 AH');
  m.slice(1, 12).forEach((x, i) => { assert.ok([29, 30].includes(x.days) && !x.cut, x.name); assert.equal(T.key(T.addDays(x.from, x.days)), T.key(m[i + 2].from)); });
  assert.equal(m.reduce((n, x) => n + x.days, 0), 365);
});
