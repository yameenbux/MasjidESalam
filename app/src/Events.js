import { ScrollView, StyleSheet, View } from 'react-native';
import { events } from './content';
import { MONTHS, longDate } from './times';
import { C, Card, Header, Icon, Note, T, Tap, ios } from './ui';

export const Tag = () => <View style={s.tag}><T s="strong" style={{ fontSize: 14, lineHeight: 20 }}>Example</T></View>;

export default function Events({ now, open }) {
  return (
    <View style={{ flex: 1 }}>
      <Header title="Events" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: ios ? 120 : 24, gap: 12 }}>
        <Note>These are examples to show the layout. The masjid adds its own events here.</Note>
        {events(now).map(e => (
          <Tap key={e.id} label={`${e.title}, ${longDate(e.date)}, ${e.time}`} onPress={() => open('event', e)}>
            <Card style={s.card}>
              <View style={s.date}><T s="h2" style={{ color: C.white, fontSize: 24 }}>{e.date.getDate()}</T><T s="strong" style={{ color: C.white, fontSize: 14, lineHeight: 18 }}>{MONTHS[e.date.getMonth()].slice(0, 3)}</T></View>
              <View style={{ flex: 1, gap: 2 }}><T s="h2" style={{ fontSize: 20 }}>{e.title}</T><T>{longDate(e.date).split(' ')[0]}, {e.time.replace('After', 'after')}</T><Tag /></View>
              <Icon n="on" size={18} color={C.soft} />
            </Card>
          </Tap>
        ))}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  date: { width: 60, height: 68, borderRadius: 14, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center' },
  tag: { alignSelf: 'flex-start', backgroundColor: C.cloud, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, marginTop: 4 },
});
