import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import table from './timetable.json';
import { MONTHS, NAMES, addDays, ampm, clock, day, key, longDate, next } from './times';
import { themed } from './theme';
import { Card, Choice, F, Header, Icon, Note, Row, T, Tap, ios } from './ui';

const SAMPLE = 'Sample times. These are the 2026 times, shown until the app has the timetable for this year.';

export default function Times({ now, open, start }) {
  const { C, s } = useS();
  const [view, setView] = useState(start || 'Day'), [show, setShow] = useState('Jama\u2018ah'), [offset, setOffset] = useState(0);
  const month = view === 'Month';
  const date = month ? new Date(now.getFullYear(), now.getMonth() + offset, 1) : addDays(now, offset);
  const d = day(table, date), n = next(table, now);
  const move = by => setOffset(offset + by);
  const change = v => { setView(v); setOffset(0); };
  return (
    <View style={{ flex: 1 }}>
      <Header title="Prayer times"><View style={{ marginTop: 8 }}><Choice hero options={['Day', 'Month']} value={view} onChange={change} /></View></Header>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: ios ? 120 : 24, gap: 12 }}>
        <View style={s.date}>
          <Tap label={month ? 'Previous month' : 'Previous day'} onPress={() => move(-1)} style={s.arrow}><Icon n="back" /></Tap>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <T s="h2">{month ? `${MONTHS[date.getMonth()]} ${date.getFullYear()}` : longDate(date)}</T>
            {!month && d.hijri && <T>{d.hijri}</T>}
          </View>
          <Tap label={month ? 'Next month' : 'Next day'} onPress={() => move(1)} style={s.arrow}><Icon n="on" /></Tap>
        </View>
        {offset !== 0 && <Tap onPress={() => setOffset(0)} style={s.today}><T s="strong">Back to {month ? 'this month' : 'today'}</T></Tap>}
        {d.sample && <Note>{SAMPLE}</Note>}

        {month ? <Month date={date} now={now} show={show} setShow={setShow} /> : <>
          {d.ramadan && <Note><T s="bold">Sehri ends {clock(d.ramadan.sehri)} am</T>{'     '}<T s="bold">Iftar {clock(d.ramadan.iftar)} pm</T></Note>}
          <Card style={{ paddingVertical: 6 }}>
            <View style={[s.row, s.line, { minHeight: 40 }]}><View style={{ flex: 1 }} /><T style={s.cell}>Begins</T><T s="bold" style={s.cell}>Jama‘ah</T></View>
            {NAMES.map((name, i) => {
              const on = offset === 0 && !n.tomorrow && n.i === i, c = on && { color: C.onAccent };
              return (
                <View key={name + on}>
                  <View accessible accessibilityLabel={`${name} begins ${clock(d.begins[i])}, jama\u2018ah ${clock(d.jamaah[i])} ${ampm(d.jamaah[i])}`} style={[s.row, on ? s.on : i < 4 && s.line]}>
                    <Icon n={`p${i}`} color={on ? C.accentIcon : C.icon} />
                    <T s="strong" style={[{ flex: 1, fontSize: 18 }, c]}>{name}</T>
                    <T style={[s.cell, { fontSize: 18 }, c]}>{clock(d.begins[i])}</T>
                    <T s="bold" style={[s.cell, { fontSize: 20 }, c]}>{clock(d.jamaah[i])}</T>
                  </View>
                  {i === 0 && <View style={s.rise}><Icon n="sunrise" size={22} color={C.brass} /><T s="bold">Sunrise {clock(d.sunrise)}</T><T>Fajr ends</T></View>}
                </View>
              );
            })}
          </Card>
          <Card style={{ paddingVertical: 2 }}><Row icon="bell" title="Remind me before jama‘ah" sub="Choose which prayers" onPress={() => open('reminders')} last /></Card>
          <T>Jama‘ah times may change if the masjid needs to. Islamic dates depend on the moon sighting.</T>
        </>}
      </ScrollView>
    </View>
  );
}

function Month({ date, now, show, setShow }) {
  const { C, s } = useS();
  const count = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  return <>
    <Choice options={['Jama\u2018ah', 'Begins']} value={show} onChange={setShow} />
    <Card style={{ paddingHorizontal: 6, paddingVertical: 6 }}>
      <View style={[s.mrow, s.line]}><T maxFontSizeMultiplier={1.05} style={s.mday} />{NAMES.map(x => <T key={x} maxFontSizeMultiplier={1.05} s="strong" style={s.mcell}>{x}</T>)}</View>
      {Array.from({ length: count }, (_, i) => {
        const d = day(table, addDays(date, i)), on = key(d.date) === key(now), friday = d.date.getDay() === 5;
        return (
          <View key={`${key(d.date)}${on}`} style={[s.mrow, friday && { backgroundColor: C.note }, on && { backgroundColor: C.accent }]}>
            <T maxFontSizeMultiplier={1.05} s="strong" style={[s.mday, on && { color: C.onAccent }]}>{i + 1} {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][d.date.getDay()]}</T>
            {(show === 'Begins' ? d.begins : d.jamaah).map((t, j) => <T key={j} maxFontSizeMultiplier={1.05} style={[s.mcell, { color: on ? C.onAccent : C.text }]}>{clock(t)}</T>)}
          </View>
        );
      })}
    </Card>
  </>;
}

const useS = themed(C => ({
  date: { flexDirection: 'row', alignItems: 'center' },
  arrow: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  today: { alignSelf: 'center', minHeight: 44, justifyContent: 'center', paddingHorizontal: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 8 },
  line: { borderBottomWidth: 1, borderBottomColor: C.line },
  on: { backgroundColor: C.accent, borderRadius: 13 },
  cell: { width: 74, textAlign: 'right' },
  rise: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 38, marginVertical: 6, borderRadius: 19, backgroundColor: C.note, borderWidth: 1, borderColor: C.noteLine },
  mrow: { flexDirection: 'row', alignItems: 'center', minHeight: 36, borderRadius: 9 },
  mday: { width: 52, paddingLeft: 6, fontSize: 15 },
  mcell: { flex: 1, textAlign: 'center', fontSize: 15 },
}));
