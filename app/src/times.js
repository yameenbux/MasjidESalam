// All prayer-time logic. Pure, so `npm test` can check it. Times are minutes after midnight, from the masjid's timetable.
export const NAMES = ['Fajr', 'Zuhr', '\u2018Asr', 'Maghrib', '\u2018Isha'];
export const ARABIC = ['الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء'];
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const HIJRI = { mhr: 'Muharram', saf: 'Safar', raw: 'Rabi\u2018 al-Awwal', rak: 'Rabi\u2018 al-Thani', jaw: 'Jumada al-Ula', jak: 'Jumada al-Akhirah', rjb: 'Rajab', sbn: 'Sha\u2018ban', rmd: 'Ramadan', shw: 'Shawwal', dqd: 'Dhul Qa\u2018dah', dhi: 'Dhul Hijjah' };

const two = n => String(n).padStart(2, '0');
export const key = d => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const at = (d, mins) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, mins);
export const clock = m => `${(Math.floor(m / 60) + 11) % 12 + 1}:${two(m % 60)}`;
export const ampm = m => (m < 720 ? 'am' : 'pm');
export const longDate = d => `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
export const span = m => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} hr${m % 60 ? ` ${m % 60} min` : ''}`);

/* One day. The masjid has not published 2027 yet, so a date outside the timetable shows the same date
   from the year we have, marked `sample`, and the screens say so. 29 February borrows the 28th. */
export function day(table, date) {
  let row = table[key(date)], sample = false;
  if (!row) {
    sample = true;
    const year = Object.keys(table)[0].slice(0, 4), md = key(date).slice(5);
    row = table[`${year}-${md}`] || table[`${year}-02-28`];
  }
  const [hd, hm, fajr, sunrise, zuhr, asr, isha, ...jamaah] = row;
  const month = HIJRI[hm.toLowerCase().replace(/[^a-z]/g, '').slice(0, 3)];
  // The Islamic year starts with Muharram, which falls in June 2026.
  const hijriYear = month === 'Muharram' || date.getMonth() > 5 || (date.getMonth() === 5 && date.getDate() > 20) ? 1448 : 1447;
  return {
    date, sample, sunrise, jamaah,
    begins: [fajr, zuhr, asr, jamaah[3], isha],
    hijri: sample ? null : `${hd} ${month} ${hijriYear} AH`,
    // The timetable says sehri ends 10 minutes before Fajr begins.
    ramadan: !sample && month === 'Ramadan' ? { sehri: fajr - 10, iftar: jamaah[3] } : null,
  };
}

/* The next jama'ah, and how far we are from the last one to it (0 to 1). */
export function next(table, now) {
  const today = day(table, now), mins = now.getHours() * 60 + now.getMinutes();
  const found = today.jamaah.findIndex(t => t > mins), tomorrow = found < 0, i = tomorrow ? 0 : found;
  const target = tomorrow ? day(table, addDays(now, 1)) : today;
  const last = tomorrow || i ? today : day(table, addDays(now, -1));
  // Real dates, not sums, so the nights the clocks change come out right.
  const to = at(target.date, target.jamaah[i]), from = at(last.date, last.jamaah[tomorrow || !i ? 4 : i - 1]);
  const left = Math.round((to - at(now, mins)) / 6e4), gap = (to - from) / 6e4;
  return { i, tomorrow, time: target.jamaah[i], left, done: 1 - left / gap, today };
}

/* The prayer whose time it is now, and the next one to begin today. -1 when there is none: between sunrise and Zuhr it is no prayer's time. */
export function current(d, now) {
  const mins = now.getHours() * 60 + now.getMinutes(), begun = d.begins.filter(t => t <= mins).length;
  return { on: begun === 1 && mins >= d.sunrise ? -1 : begun - 1, soon: begun < 5 ? begun : -1 };
}

/* Reminders for the coming days: [{ i, when }], soonest first. iPhones keep only 64 waiting, so we stay under it. */
export function reminders(table, now, on, before, days = 10) {
  const out = [];
  for (let n = 0; n < days; n++) {
    const d = day(table, addDays(now, n));
    if (d.sample) break; // never remind anyone at a time the masjid has not published
    d.jamaah.forEach((t, i) => { const when = at(d.date, t - before); if (on[i] && when > now) out.push({ i, t, when}); });
  }
  return out.slice(0, 60);
}

/* The Islamic months the timetable covers: [{ name: 'Rajab 1448 AH', from, days, cut }]. `cut` means the
   timetable stops before the month does, which we say rather than guess the rest. */
export function hijriMonths(table) {
  const out = [];
  for (const k of Object.keys(table).sort()) {
    const [y, m, d] = k.split('-').map(Number), date = new Date(y, m - 1, d);
    const [, n, name] = day(table, date).hijri.match(/^(\d+) (.*)$/), last = out[out.length - 1];
    if (last && last.name === name) { last.days++; last.cut = +n < 29; } else out.push({ name, from: date, days: 1, cut: +n < 29 });
  }
  return out;
}
