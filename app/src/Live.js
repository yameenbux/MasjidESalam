import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { RADIO } from './content';
import { STREAM, supported, toggle, useLive } from './live';
import table from './timetable.json';
import { NAMES, clock, next } from './times';
import { themed } from './theme';
import { Card, Header, Icon, Key, Row, T, Tap, ios, web } from './ui';
import { Wave } from './Wave';

const LABEL = { off: 'Live from the masjid', connecting: 'Connecting', on: 'You are connected', failed: 'Could not connect' };
const HINT = {
  off: 'Tap to hear the masjid wherever you are.', connecting: 'This can take a few seconds.',
  on: 'It is quiet between prayers. Leave it on and you will hear the masjid when it starts.',
  failed: 'Check your internet, then tap to try again.',
};

// For each state, the words on the home screen and how tall the sound wave is.
const BAR = { off: ['Hear the masjid at home', 0.7], connecting: ['Connecting', 0.25], on: ['You are connected', 1], failed: ['Could not connect', 0.1] };

export default function Live({ now, onBack, open }) {
  const { C, s } = useS();
  const state = useLive(), n = next(table, now), on = state === 'on' || state === 'connecting';
  const link = supported ? { onPress: toggle } : web(STREAM);
  return (
    <View style={{ flex: 1 }}>
      <Header title="Listen live" onBack={onBack} />
      <ScrollView contentContainerStyle={{ paddingBottom: ios ? 120 : 24 }} bounces={false}>
        <View style={s.hero}>
          <Key label={on ? 'Stop the live broadcast' : 'Play the live broadcast'} {...link} style={s.ring}>
            <View key={state} style={s.play}><Icon n={on ? 'stop' : 'play'} size={42} color={C.ink} fill={C.ink} /></View>
          </Key>
          <Wave level={BAR[state][1]} color={C.brass} height={56} style={s.wave} />
          <T s="h1" accessibilityLiveRegion="polite" style={{ textAlign: 'center' }}>{LABEL[state]}</T>
          <T style={s.hint}>{supported ? HINT[state] : 'Tap to open the broadcast. It is quiet between prayers.'}</T>
        </View>
        <View style={{ padding: 16, gap: 12 }}>
          {!n.today.sample && <Card style={s.next}><Icon n={`p${n.i}`} /><T style={{ flex: 1 }}>Next jama‘ah{n.tomorrow ? ' tomorrow' : ''}</T><T s="bold" style={{ fontSize: 18 }}>{NAMES[n.i]} {clock(n.time)}</T></Card>}
          <Card style={{ paddingVertical: 2 }}><Row icon="bell" title="Remind me before jama‘ah" sub="So you do not miss the start" onPress={() => open('reminders')} last /></Card>
          <T style={{ textAlign: 'center' }}>Radio receiver: <T s="strong">{RADIO}</T></T>
        </View>
      </ScrollView>
    </View>
  );
}

// The player on the home screen. The button plays and stops, the rest opens the Listen live page.
export function ListenBar({ open }) {
  const { C, s } = useS();
  const state = useLive(), on = state === 'on' || state === 'connecting', [words, level] = BAR[state];
  const room = Math.min(useWindowDimensions().width - 307, 120); // what the longest words leave, so the wave stays put when they change
  const link = supported ? { onPress: toggle } : web(STREAM);
  return (
    <View style={s.bar}>
      <Key label={on ? 'Stop the live broadcast' : 'Play the live broadcast'} hitSlop={8} {...link} style={s.chip}><Icon n={on ? 'stop' : 'play'} size={27} color={C.ink} fill={C.ink} /></Key>
      <Tap label={`Listen live. ${words}`} fade={0.9} onPress={() => open('live')} style={s.open}>
        <View style={{ flex: 1 }}><T s="h2" style={{ color: C.white, fontSize: 22.5, lineHeight: 25 }}>Listen live</T><T accessibilityLiveRegion="polite" style={{ color: C.heroSoft, lineHeight: 21 }}>{words}</T></View>
        {room > 40 && <Wave level={level} color={C.brass} style={{ width: room }} />}
      </Tap>
    </View>
  );
}

// While it plays, every screen without a player of its own can still stop it.
export function PlayingBar({ open, style }) {
  const { C, s } = useS();
  if (useLive() !== 'on') return null;
  return (
    <View style={[s.playing, style]}>
      <Tap label="Open listen live" onPress={() => open('live')} style={s.playingText}><Icon n="live" size={20} color={C.brass} /><T s="strong" style={{ color: C.white }}>Listening to the masjid</T></Tap>
      <Tap label="Stop the live broadcast" onPress={toggle} style={s.stop}><Icon n="stop" color={C.white} fill={C.white} /></Tap>
    </View>
  );
}

const useS = themed(C => ({
  hero: { backgroundColor: C.hero, alignItems: 'center', paddingTop: 18, paddingBottom: 28, paddingHorizontal: 24, gap: 6 },
  ring: { width: 124, height: 124, borderRadius: 62, borderWidth: 2, borderColor: 'rgba(221,170,46,.55)', padding: 8 },
  play: { flex: 1, borderRadius: 70, backgroundColor: C.brass, alignItems: 'center', justifyContent: 'center' },
  wave: { alignSelf: 'stretch', marginTop: 18, marginBottom: 10 },
  hint: { color: C.heroSoft, textAlign: 'center', maxWidth: 300, minHeight: 46 },
  next: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  bar: { flexDirection: 'row', alignItems: 'center', marginTop: 11, paddingLeft: 12, borderRadius: 20, backgroundColor: C.ink, borderWidth: 1, borderColor: C.hero === 'transparent' ? C.heroLine : C.ink },
  chip: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.brass, alignItems: 'center', justifyContent: 'center' },
  open: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14, paddingLeft: 12, paddingRight: 16, paddingVertical: 12 },
  playing: { flexDirection: 'row', alignItems: 'center', height: 48, backgroundColor: C.tint, borderWidth: 1, borderColor: C.heroLine, paddingLeft: 16, paddingRight: 4 },
  playingText: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, height: 48 },
  stop: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
}));
