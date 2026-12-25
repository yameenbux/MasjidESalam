// Words the masjid will change. Anything marked `example` is made up to show the layout, and the app says so.
import { addDays, key } from './times';

export const ADDRESS = '4 Ramsey Street, Bolton';
export const WEBSITE = 'https://www.masjidesalaam.com';
export const RADIO = '462.275 MHz';
export const MAP = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Masjid-e-Salaam, ${ADDRESS}`)}`;
// Phone: the charity register. Email and the madrasah's number: the masjid's own registration page.
export const PHONE = '01204 598095', EMAIL = 'info@masjidesalaam.com', MADRASAH_PHONE = '07877 393789';
export const call = n => `tel:${n.replace(/ /g, '')}`, mail = subject => `mailto:${EMAIL}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;
export const HISTORY = 'https://www.youtube.com/watch?v=KSiOdKI2EjA';
export const SOCIAL = [
  { icon: 'youtube', name: 'YouTube', href: 'https://www.youtube.com/@masjidesalaam' },
  { icon: 'facebook', name: 'Facebook', href: 'https://www.facebook.com/283231108686357' },
  { icon: 'x', name: 'X', href: 'https://x.com/masjidesalaam_1' },
];
// Home-screen shortcuts: `go` opens a screen here, `href` opens the masjid's own page.
export const LINKS = [
  { icon: 'bell', name: 'Prayer reminders', go: 'reminders' },
  { icon: 'pin', name: 'Find us', href: MAP },
  { icon: 'p0', name: 'Fajr Challenge', href: 'https://salaah.masjidesalaam.com' },
  { icon: 'book', name: 'Join madrasah', href: 'https://registrations.ibeuk.org/masjidesalaam' },
  { icon: 'people', name: 'Parent portal', href: `${WEBSITE}/index.php/parent-portal` },
  { icon: 'card', name: 'Membership', href: `${WEBSITE}/index.php/payment-donate` },
];
export const money = n => `£${n % 1 ? n.toFixed(2) : n.toLocaleString('en-GB')}`;

// The new masjid's appeal. The motto rests on the hadith of ongoing charity, shown in full on its page.
export const MOTTO = 'A reward that outlives you', GIFTS = [5, 10, 35];
export const HADITH = ['When a man dies, his acts come to an end, but three, recurring charity, or knowledge (by which people) benefit, or a pious child, who prays for him.', 'Sahih Muslim 1631'];
// `line` is the headline on the Donate page.
export const FUNDS = [
  { name: 'The New Masjid-e-Salaam', short: 'New Masjid', line: MOTTO, sub: 'Phase 5 of the building work' },
  { name: 'the General fund', short: 'General', line: 'Look after your masjid', sub: 'Bills, upkeep and the day-to-day running' },
  { name: 'Sadaqah', short: 'Sadaqah', line: 'Every gift counts', sub: 'Voluntary charity, in any amount' },
  { name: 'Masjid Lillah', short: 'Lillah', line: 'For the sake of Allah', sub: 'A gift to support the masjid and its work' },
];
// How often a gift is taken. `per` finishes "£10 …". Daily gifts have their own, smaller amounts.
export const OFTEN = [
  { name: 'One-off', per: '' }, { name: 'Daily', per: ' a day', amounts: [1, 2, 5, 10] }, { name: 'Fridays', per: ' every Friday' }, { name: 'Monthly', per: ' a month' },
];

// From masjidesalaam.com and the 2026 timetable.
export const NOTICES = [
  { id: 'phase5', title: 'Phase 5 has started', body: 'Alhamdulillah, phases 1 to 4 of the new masjid are finished. Phase 5 begins the blockwork and brickwork on every part of the building.' },
  { id: 'parking', title: 'Please park with care', body: 'Please do not park your car in Hawarden Street or Kimberley Road.' },
  { id: 'times', title: 'Jama\u2018ah times can change', body: 'The masjid may alter jama\u2018ah times if it needs to. Changes will be announced here.' },
];

// Two months back to four months ahead, so the calendar has something in it whichever way people look.
export function events(now) {
  const out = [], add = (date, time, title, body) => out.push({ id: `${title}${key(date)}`, date, time, title, body, place: 'at the masjid', example: true });
  for (let m = -2; m <= 4; m++) {
    const first = new Date(now.getFullYear(), now.getMonth() + m, 1), days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const nth = (weekday, n) => addDays(first, (weekday - first.getDay() + 7) % 7 + 7 * (n - 1));
    for (let n = 1; nth(5, n).getMonth() === first.getMonth(); n++) add(nth(5, n), 'After \u2018Isha', 'Weekly talk', 'A short talk for the whole community, with time for questions at the end.');
    add(nth(3, 2), '11:00 am', 'Sisters\u2019 morning', 'A relaxed morning for sisters of all ages, with tea and a short reminder.');
    const last = addDays(first, days - 1);
    add(addDays(last, -((last.getDay() + 1) % 7)), '10:30 am', 'New masjid open morning', 'See how the building work is going and ask the committee your questions.');
  }
  return out.sort((a, b) => a.date - b.date);
}

// The trust's name and number on the Charity Commission register.
export const TRUST = 'Masjid-e-Salaam and Madrasah Trust';
// From the masjid's own banner, sent by the committee for the new building only. Never show it for another fund.
export const BANK = [['Account name', TRUST], ['Sort code', '08-92-99'], ['Account number', '67301085']];
export const CHARITY = [`${TRUST}, Bolton`, 'Registered charity 1081944'];
