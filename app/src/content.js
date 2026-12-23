// Words the masjid will change. Anything marked `example` is made up to show the layout, and the app says so.
import { addDays } from './times';

export const ADDRESS = '4 Ramsey Street, Bolton';
export const WEBSITE = 'https://www.masjidesalaam.com';
export const FUNDS = [['New masjid', 'Phase 5 of the building work'], ['Masjid Lillah', 'The day-to-day running of the masjid']];

// From masjidesalaam.com and the 2026 timetable.
export const NOTICES = [
  { id: 'phase5', title: 'Phase 5 has started', body: 'Alhamdulillah, phases 1 to 4 of the new masjid are finished. Phase 5 begins the blockwork and brickwork on every part of the building.' },
  { id: 'parking', title: 'Please park with care', body: 'Please do not park your car in Hawarden Street or Kimberley Road.' },
  { id: 'times', title: 'Jama\u2018ah times can change', body: 'The masjid may alter jama\u2018ah times if it needs to. Changes will be announced here.' },
];

const nextOn = (now, weekday) => addDays(now, (weekday - now.getDay() + 7) % 7 || 7);
export const events = now => [
  { id: 'e1', date: nextOn(now, 5), time: 'After \u2018Isha', title: 'Weekly talk', place: 'at the masjid', body: 'A short talk for the whole community, with time for questions at the end.' },
  { id: 'e2', date: nextOn(now, 6), time: '10:30 am', title: 'New masjid open morning', place: 'at the masjid', body: 'See how the building work is going and ask the committee your questions.' },
  { id: 'e3', date: addDays(nextOn(now, 0), 7), time: '2:00 pm', title: 'Getting ready for Ramadan', place: 'at the masjid', body: 'Practical advice for the month ahead, for adults and older children.' },
].map(e => ({ ...e, example: true })).sort((a, b) => a.date - b.date);
