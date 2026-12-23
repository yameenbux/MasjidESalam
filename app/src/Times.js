import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import table from './timetable.json';
import { ARABIC, DAYS, MONTHS, NAMES, addDays, ampm, clock, current, day, hijriMonths, key, longDate } from './times';
import { useSaved } from './store';
import { themed } from './theme';
import { Card, Choice, F, Header, Icon, Note, Row, Section, T, Tap, ios } from './ui';

const ISLAMIC = hijriMonths(table), CALENDARS = ['Gregorian', 'Hijri'];
// The table's rows, with sunrise in its place after Fajr: [name, Arabic, which prayer].
const ROWS = NAMES.flatMap((n, i) => [[n, ARABIC[i], i], ...(i ? [] : [['Sunrise', 'الشروق', -1]])]);
const VIEWS = ['Today', 'Next Jumu\u2018ah', 'Full month'];
const short = d => `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;
const SAMPLE = 'Sample times. These are the 2026 times, shown until the app has the timetable for this year.';

export default function Times({ now, open, start }) {
  const { C, s } = useS();
  const [view, setView] = useState(start === 'Month' ? VIEWS[2] : VIEWS[0]), [show, setShow] = useState('Jama\u2018ah'), [offset, setOffset] = useState(0);
  const [calendar, setCalendar] = useSaved('calendar', 'Gregorian');
  const month = view === VIEWS[2], hijri = calendar === 'Hijri';
  // Which Islamic month today is in. -1 once we are past the timetable; then the Gregorian month shows, with a note.
  const thisMonth = ISLAMIC.findIndex(m => now >= m.from && now < addDays(m.from, m.days));
  const im = month && hijri && thisMonth >= 0 ? ISLAMIC[thisMonth + offset] : null;
  const date = im ? im.from : month ? new Date(now.getFullYear(), now.getMonth() + offset, 1) : addDays(now, offset);
  const d = day(table, date), at = offset === 0 && !month ? current(d, now) : { on: -1, soon: -1 };
  const friday = (5 - now.getDay() + 7) % 7; // days until Friday, 0 on the day itself
  // `view` is the button lit up. Moving off a day with the arrows leaves none lit, unless it lands on today.
  const move = by => { setOffset(offset + by); if (!month) setView(offset + by === 0 ? VIEWS[0] : ''); };
  const change = v => { setView(v); setOffset(v === VIEWS[1] ? friday : 0); };
  const swap = v => { setCalendar(v); if (month) setOffset(0); };
  const first = !!im && !ISLAMIC[thisMonth + offset - 1], last = !!im && !ISLAMIC[thisMonth + offset + 1];
  const count = im ? im.days : new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate(), end = addDays(date, count - 1);
  // The chosen calendar leads and the other sits under it.
  const lead = im ? im.name : month ? `${MONTHS[date.getMonth()]} ${date.getFullYear()}` : hijri && d.hijri ? d.hijri : longDate(date);
  const under = im ? `${short(date)} to ${short(end)} ${end.getFullYear()}`
    : month ? [...new Set([d, day(table, end)].map(x => x.hijri?.replace(/^\d+ | \d+ AH$/g, '')).filter(Boolean))].join(' and ')
    : hijri && d.hijri ? longDate(date) : d.hijri;
  return (
    <View style={{ flex: 1 }}>
      <Header title="Prayer times"><View style={{ marginTop: 8 }}><Choice hero options={CALENDARS} value={calendar} onChange={swap} /></View></Header>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: ios ? 120 : 24, gap: 12 }}>
        <View style={s.date}>
          <Tap label={month ? 'Previous month' : 'Previous day'} disabled={first} onPress={() => move(-1)} style={[s.arrow, first && s.off]}><Icon n="back" size={22} /></Tap>
          <View style={s.day}>
            <T s="h2" accessibilityRole="header" maxFontSizeMultiplier={1.15} style={s.lead}>{lead}</T>
            {!!under && <T maxFontSizeMultiplier={1.15} style={s.under}>{under}</T>}
          </View>
          <Tap label={month ? 'Next month' : 'Next day'} disabled={last} onPress={() => move(1)} style={[s.arrow, last && s.off]}><Icon n="on" size={22} /></Tap>
        </View>
        <View style={s.pills}>
          {VIEWS.map(v => <Tap key={v + (v === view)} selected={v === view} onPress={() => change(v)} hitSlop={{ top: 4, bottom: 4 }} style={[s.pill, v === view && s.lit]}><T s="strong" maxFontSizeMultiplier={1.15} style={[{ fontSize: 15 }, v === view && { color: C.onAccent }]}>{v}</T></Tap>)}
        </View>
        {d.sample && <Note>{SAMPLE}{hijri && ' Islamic dates will show then too.'}</Note>}

        {month ? <Month date={date} count={count} hijri={!!im} now={now} show={show} setShow={setShow} /> : <>
          {d.ramadan && <Note><T s="bold">Sehri ends {clock(d.ramadan.sehri)} am</T>{'     '}<T s="bold">Iftar {clock(d.ramadan.iftar)} pm</T></Note>}
          {date.getDay() === 5 && <Note>On Fridays, Jumu‘ah is prayed in place of Zuhr. Its time will show here once confirmed.</Note>}
          <View>
            <Section title={offset === 0 ? 'Today' : offset === 1 ? 'Tomorrow' : offset === -1 ? 'Yesterday' : DAYS[date.getDay()]} tag="Beginning & jama‘ah" />
            <Card style={s.table}>
              <View style={[s.row, { minHeight: 34 }]}><T maxFontSizeMultiplier={1.05} style={[s.top, { flex: 1 }]}>PRAYER</T><T maxFontSizeMultiplier={1.05} style={[s.top, s.cell]}>BEGINNING</T><T maxFontSizeMultiplier={1.05} style={[s.top, s.cell]}>JAMA‘AH</T></View>
              {ROWS.map(([name, arabic, i], k) => {
                const sun = i < 0, on = !sun && at.on === i, soon = !sun && at.soon === i, begins = sun ? d.sunrise : d.begins[i];
                const time = m => `${clock(m)} ${ampm(m)}`;
                return (
                  <View key={name + on + soon} accessible accessibilityLabel={sun ? `Sunrise ${time(begins)}, Fajr ends` : `${name}${on ? ', now' : soon ? ', next' : ''}, begins ${time(begins)}, jama\u2018ah ${time(d.jamaah[i])}`} style={[s.row, k > 0 && s.line, on && s.on]}>
                    {on && <View style={s.edge} />}
                    <View style={{ flex: 1 }}>
                      <View style={s.name}>
                        <T s="strong" maxFontSizeMultiplier={1.15} style={[{ fontSize: 17.5 }, sun && { color: C.soft }]}>{name}</T>
                        {(on || soon) && <View style={[s.badge, { backgroundColor: on ? C.brass : C.chip }]}><T s="bold" maxFontSizeMultiplier={1.05} style={[s.badgeText, on && { color: C.ink }]}>{on ? 'NOW' : 'NEXT'}</T></View>}
                      </View>
                      <T maxFontSizeMultiplier={1.05} style={s.arabic}>{arabic}</T>
                    </View>
                    <T maxFontSizeMultiplier={1.05} style={[s.cell, s.time]}>{time(begins)}</T>
                    {sun ? <T maxFontSizeMultiplier={1.05} style={[s.cell, { color: C.rule }]}>—</T> : <T s="bold" maxFontSizeMultiplier={1.05} style={[s.cell, s.time]}>{time(d.jamaah[i])}</T>}
                  </View>
                );
              })}
            </Card>
          </View>
          <Card style={{ paddingVertical: 2 }}><Row icon="bell" title="Remind me before jama‘ah" sub="Choose which prayers" onPress={() => open('reminders')} last /></Card>
          <T>Jama‘ah times may change if the masjid needs to. Islamic dates depend on the moon sighting.</T>
        </>}
        {im?.cut && <Note>The rest of {im.name.replace(/ \d+ AH$/, '')} will show once the app has the {end.getFullYear() + 1} timetable.</Note>}
      </ScrollView>
    </View>
  );
}

function Month({ date, count, hijri, now, show, setShow }) {
  const { C, s } = useS();
  return <>
    <Choice options={['Jama\u2018ah', 'Begins']} value={show} onChange={setShow} />
    <Card style={{ paddingHorizontal: 6, paddingVertical: 6 }}>
      <View style={[s.mrow, { borderBottomWidth: 1, borderBottomColor: C.line }]}><T maxFontSizeMultiplier={1.05} style={s.mday} />{NAMES.map(x => <T key={x} maxFontSizeMultiplier={1.05} s="strong" style={s.mcell}>{x}</T>)}</View>
      {Array.from({ length: count }, (_, i) => {
        const d = day(table, addDays(date, i)), on = key(d.date) === key(now), friday = d.date.getDay() === 5;
        return (
          <View key={`${key(d.date)}${on}`} style={[s.mrow, hijri && { minHeight: 50 }, friday && { backgroundColor: C.note }, on && { backgroundColor: C.accent }]}>
            <T maxFontSizeMultiplier={1.05} s="strong" style={[s.mday, on && { color: C.onAccent }]}>{hijri ? parseInt(d.hijri, 10) : i + 1} {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][d.date.getDay()]}{hijri && <T maxFontSizeMultiplier={1.05} style={[s.other, { color: on ? C.onAccent : C.soft }]}>{`\n${short(d.date)}`}</T>}</T>
            {(show === 'Begins' ? d.begins : d.jamaah).map((t, j) => <T key={j} maxFontSizeMultiplier={1.05} style={[s.mcell, { color: on ? C.onAccent : C.text }]}>{clock(t)}</T>)}
          </View>
        );
      })}
    </Card>
  </>;
}

const useS = themed(C => ({
  date: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  arrow: { width: 44, height: 44, borderRadius: 14, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  day: { flex: 1, alignItems: 'center', paddingVertical: 7, borderRadius: 14, backgroundColor: C.card, borderWidth: 1, borderColor: C.line },
  lead: { fontSize: 20.5, lineHeight: 26, textAlign: 'center' },
  under: { fontSize: 14.5, lineHeight: 20, textAlign: 'center' },
  off: { opacity: 0.35 },
  other: { fontSize: 13, lineHeight: 17 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: { minHeight: 36, justifyContent: 'center', paddingHorizontal: 15, borderRadius: 18, backgroundColor: C.card, borderWidth: 1, borderColor: C.line },
  lit: { backgroundColor: C.accent, borderColor: C.accent },
  table: { paddingHorizontal: 6, paddingTop: 6, paddingBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 60, paddingHorizontal: 12 },
  line: { borderTopWidth: 1, borderTopColor: C.line },
  on: { backgroundColor: C.note, borderRadius: 12, overflow: 'hidden', borderTopColor: C.note },
  edge: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, backgroundColor: C.brass },
  top: { fontSize: 12.5, letterSpacing: 0.8 },
  cell: { width: 82, textAlign: 'right' },
  time: { fontSize: 16.5 },
  name: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: { paddingHorizontal: 8, borderRadius: 10, minHeight: 19, justifyContent: 'center' },
  badgeText: { fontSize: 11, lineHeight: 15, letterSpacing: 0.6 },
  arabic: { fontFamily: F.arabic, fontSize: 15, lineHeight: 24, alignSelf: 'flex-start' },
  mrow: { flexDirection: 'row', alignItems: 'center', minHeight: 36, borderRadius: 9 },
  mday: { width: 52, paddingLeft: 6, fontSize: 15 },
  mcell: { flex: 1, textAlign: 'center', fontSize: 15 },
}));
