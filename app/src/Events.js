import { StyleSheet, View } from 'react-native';
import { Scroll, useKept } from './place';
import { events } from './content';
import table from './timetable.json';
import { MONTHS, day, key, longDate } from './times';
import { themed } from './theme';
import { Banner } from './Banner';
import { Card, Icon, T, Tap, ios } from './ui';

export const Tag = ({ many }) => <View style={useS().s.tag}><T s="strong" style={{ fontSize: 14, lineHeight: 20 }}>{many ? 'Examples' : 'Example'}</T></View>;

export default function Events({ now, open, news }) {
  const { C, s } = useS();
  const all = events(now), today = key(now);
  // Open on the month of the next event, so the first thing you see is never an empty calendar.
  const [month, setMonth] = useKept('month', () => { const d = (all.find(e => key(e.date) >= today) || { date: now }).date; return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [picked, setPicked] = useKept('picked', null);
  const inMonth = all.filter(e => key(e.date).slice(0, 7) === key(month).slice(0, 7));
  const days = new Set(inMonth.map(e => e.date.getDate()));
  const coming = inMonth.filter(e => key(e.date) >= today);
  const list = picked ? inMonth.filter(e => key(e.date) === picked) : coming.length ? coming : inMonth;
  const move = by => { setPicked(null); setMonth(new Date(month.getFullYear(), month.getMonth() + by, 1)); };
  const name = `${MONTHS[month.getMonth()]} ${month.getFullYear()}`;
  // The Islamic months this one covers, while the timetable has them.
  const islamic = [1, 28].map(d => day(table, new Date(month.getFullYear(), month.getMonth(), d)).hijri?.replace(/^\d+ | \d+ AH$/g, ''));
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = [...Array(month.getDay()).fill(0), ...Array.from({ length: count }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(0);
  return (
    <View style={{ flex: 1 }}>
      <Banner news={news} open={open} />
      <Scroll contentContainerStyle={{ padding: 16, paddingBottom: ios ? 120 : 24, gap: 12 }}>
        <Card style={{ padding: 10 }}>
          <View style={s.head}>
            <Tap label="Previous month" onPress={() => move(-1)} style={s.arrow}><Icon n="back" /></Tap>
            <View style={{ flex: 1, alignItems: 'center' }}><T s="h2" accessibilityRole="header">{name}</T>{!!islamic[0] && <T maxFontSizeMultiplier={1.05} style={{ lineHeight: 20, textAlign: 'center' }}>{[...new Set(islamic)].join(' and ')}</T>}</View>
            <Tap label="Next month" onPress={() => move(1)} style={s.arrow}><Icon n="on" /></Tap>
          </View>
          <View style={s.week}>{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <T key={d} maxFontSizeMultiplier={1.1} style={s.dow}>{d}</T>)}</View>
          {Array.from({ length: cells.length / 7 }, (_, w) => (
            <View key={w} style={s.week}>
              {cells.slice(w * 7, w * 7 + 7).map((d, i) => {
                if (!d) return <View key={i} style={s.cell} />;
                const id = key(new Date(month.getFullYear(), month.getMonth(), d)), has = days.has(d), on = id === picked, isToday = id === today;
                return (
                  <Tap key={i} disabled={!has} selected={on} label={`${d} ${name}${isToday ? ', today' : ''}${has ? ', event' : ''}`} onPress={() => setPicked(on ? null : id)} style={s.cell}>
                    <View key={`${on}${isToday}`} style={[s.day, isToday && s.today, on && s.on]}><T maxFontSizeMultiplier={1.1} s={has || isToday ? 'bold' : undefined} style={[s.num, on && { color: C.onAccent }]}>{d}</T></View>
                    <View style={[s.dot, has && !on && { backgroundColor: C.brass }]} />
                  </Tap>
                );
              })}
            </View>
          ))}
          <View style={s.key}><View style={[s.dot, { backgroundColor: C.brass, marginTop: 0 }]} /><T>Event</T><View style={s.ring} /><T>Today</T></View>
        </Card>
        <View style={s.title}>
          <T s="h2" style={{ flex: 1 }}>{picked ? longDate(list[0].date) : coming.length ? 'Coming up' : inMonth.length ? 'Earlier' : `Nothing on in ${MONTHS[month.getMonth()]}`}</T>
          {picked ? <Tap onPress={() => setPicked(null)} hitSlop={12}><T s="strong">Show all</T></Tap> : !!list.length && <Tag many />}
        </View>
        {list.map(e => (
          <Tap key={e.id} label={`${e.title}, ${longDate(e.date)}, ${e.time}`} onPress={() => open('event', e)}>
            <Card style={s.card}>
              <View style={s.date}><T s="h2" style={{ color: C.onAccent, fontSize: 27 }}>{e.date.getDate()}</T><T s="strong" style={{ color: C.onAccent, fontSize: 14, lineHeight: 18 }}>{MONTHS[e.date.getMonth()].slice(0, 3)}</T></View>
              <View style={{ flex: 1, gap: 2 }}><T s="h2" style={{ fontSize: 22.5 }}>{e.title}</T><T>{longDate(e.date).split(' ')[0]}, {e.time.replace('After', 'after')}</T></View>
              <Icon n="on" size={18} color={C.soft} />
            </Card>
          </Tap>
        ))}
        <T>These events are examples. The masjid adds its own here.</T>
      </Scroll>
    </View>
  );
}

const useS = themed(C => ({
  head: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: C.line },
  arrow: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  week: { flexDirection: 'row' },
  dow: { flex: 1, textAlign: 'center', fontSize: 14, lineHeight: 24 },
  cell: { flex: 1, height: 48, alignItems: 'center' },
  day: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  today: { borderWidth: 1.5, borderColor: C.accent },
  on: { backgroundColor: C.accent },
  num: { fontSize: 16, lineHeight: 20 },
  dot: { width: 6, height: 6, borderRadius: 3, marginTop: -2 },
  key: { flexDirection: 'row', alignItems: 'center', alignSelf: 'center', gap: 8, marginTop: 4, height: 38, paddingHorizontal: 18, borderRadius: 19, borderWidth: 1, borderColor: C.line },
  ring: { width: 14, height: 14, borderRadius: 7, borderWidth: 1.5, borderColor: C.accent, marginLeft: 12 },
  title: { flexDirection: 'row', alignItems: 'center', minHeight: 32, marginTop: 4 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12 },
  date: { width: 56, height: 62, borderRadius: 14, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' },
  tag: { alignSelf: 'flex-start', backgroundColor: C.chip, borderRadius: 11, paddingHorizontal: 8, paddingVertical: 2 },
}));
