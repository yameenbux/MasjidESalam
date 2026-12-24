import { useState } from 'react';
import { Image, Platform, ScrollView, StyleSheet, Switch, View, useWindowDimensions } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { arch, line } from './arch';
import { Banner, Foot } from './Banner';
import { ADDRESS, GIFTS, HADITH, LINKS, MAP, MOTTO, NOTICES, WEBSITE } from './content';
import { Tag } from './Events';
import * as notify from './notify';
import { NAMES, longDate } from './times';
import { B, themed, useLook } from './theme';
import { Button, Card, Choice, Header, Icon, Key, Note, T, Tap, ios, starRow, web } from './ui';

const Page = ({ title, onBack, children }) => (
  <View style={{ flex: 1 }}>
    <Header title={title} onBack={onBack} />
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: ios ? 120 : 24, gap: 12 }}>{children}</ScrollView>
  </View>
);

const link = name => LINKS.find(l => l.name === name).href;
const LOOK = { Auto: 'auto', Light: 'light', Dark: 'dark' };
const GAP = 10;
// The three things people come here for most, as doorways in the masjid's wall. The middle one stands taller.
const DOORS = [
  { icon: 'events', name: 'Timetable', label: 'Full prayer timetable', go: ['times', 'Month'], tall: 138 },
  { icon: 'live', name: 'Listen live', go: ['live'], tall: 160, wide: 1.16 },
  { icon: 'bell', name: 'Reminders', label: 'Prayer reminders', go: ['reminders'], tall: 138 },
];
const SMALL = [
  { icon: 'news', name: 'Announcements', go: ['notices'] },
  { icon: 'pin', name: 'Find us', label: `Find us, ${ADDRESS}`, href: MAP },
  { icon: 'web', name: 'Website', href: WEBSITE },
];

// `go` opens a screen here. `href` opens a page outside the app, and shows an arrow pointing out.
const Press = ({ name, label = name, go, href, open, ...p }) => <Key label={label} accessibilityHint={href && 'Opens outside the app'} {...(href ? web(href) : { onPress: () => open(...go) })} {...p} />;
const Out = ({ color }) => <View style={{ position: 'absolute', top: 8, right: 8, opacity: 0.6 }}><Icon n="out" size={16} color={color} /></View>;
const Name = p => <T s="strong" maxFontSizeMultiplier={1.15} numberOfLines={1} {...p} />;

function Door({ width, tall, icon, name, ...p }) {
  const { C, s } = useS(), d = line(arch(width, tall)) + 'Z';
  return (
    <Press name={name} {...p} style={{ width, height: tall, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 15, gap: 9 }}>
      <Svg width={width} height={tall} viewBox={`-2 -2 ${width + 4} ${tall + 4}`} style={StyleSheet.absoluteFill}><Path d={d} fill={C.card} stroke={C.brass} strokeWidth={1.6} strokeLinejoin="round" /></Svg>
      <Icon n={icon} size={tall / 4.4} color={C.icon} />
      <Name style={s.door}>{name}</Name>
    </Press>
  );
}

// The pattern across the wall, faint enough to sit behind the doors.
const Wall = ({ width, height }) => (
  <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <Svg width={width} height={height} viewBox={`${-width / 2} 0 ${width} ${height}`}>
      {[-1, 0, 1, 2].map(row => <Path key={row} transform={`translate(0 ${row * 62 + 31})`} d={starRow(9, 62)} fill="none" stroke={B.brass} strokeOpacity={0.15} strokeWidth={1} />)}
    </Svg>
  </View>
);

export default function More({ open, news }) {
  const { C, s } = useS(), { choice, setChoice } = useLook(), { width } = useWindowDimensions();
  const door = (width - 32 - GAP * 2) / DOORS.reduce((sum, d) => sum + (d.wide || 1), 0);
  return (
    <View style={{ flex: 1 }}>
      <Banner news={news} open={open} />
      <ScrollView bounces={false} overScrollMode="never" contentContainerStyle={{ paddingBottom: ios ? 112 : 16 }}>
        <View style={s.wall}>
          <Wall width={width} height={190} />
          {DOORS.map(d => <Door key={d.name} {...d} width={door * (d.wide || 1)} open={open} />)}
        </View>

        <View style={s.tiles}>
          <Press name="The New Masjid-e-Salaam" go={['build']} open={open} style={s.build}>
            <Image source={require('../assets/new-masjid.jpg')} style={s.picture} />
            <Svg style={s.picture}><Defs><LinearGradient id="intophoto" x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor={B.navy} stopOpacity="1" /><Stop offset="0.42" stopColor={B.navy} stopOpacity="0" /></LinearGradient></Defs><Rect width="100%" height="100%" fill="url(#intophoto)" /></Svg>
            <T s="h2" maxFontSizeMultiplier={1.1} style={[s.buildName, { fontSize: Math.min(22, width / 18.3) }]}>The New{'\n'}Masjid-e-Salaam</T>
            <View style={s.see}><Name style={{ color: C.lit, fontSize: 15 }}>See the build</Name><Icon n="go" size={17} color={C.lit} /></View>
          </Press>

          <View style={s.row}>
            <View style={s.madrasah}>
              <View style={s.school}><T s="h2" accessibilityRole="header" maxFontSizeMultiplier={1.1}>Madrasah</T><View style={s.clay}><Icon n="book" size={19} color={C.white} /></View></View>
              <View style={{ gap: 7 }}>
                {[['Join', 'Join madrasah'], ['Parent portal', 'Parent portal']].map(([short, name]) => (
                  <Press key={name} name={name} href={link(name)} style={s.pill}><Name style={{ fontSize: 15 }}>{short}</Name><View style={{ opacity: 0.6 }}><Icon n="out" size={16} color={C.soft} /></View></Press>
                ))}
              </View>
            </View>
            <View style={{ flex: 1, gap: GAP }}>
              <Press name="Fajr Challenge" href={link('Fajr Challenge')} outer={{ flex: 1 }} style={s.side}>
                <Icon n="p0" size={26} color={C.icon} /><Name>Fajr Challenge</Name><Out color={C.soft} />
              </Press>
              <Press name="Membership" href={link('Membership')} outer={{ flex: 1 }} style={s.side}>
                <Icon n="card" size={26} color={C.icon} /><Name>Membership</Name><Out color={C.soft} />
              </Press>
            </View>
          </View>

          <View style={s.strip}>
            {SMALL.map((i, n) => (
              <Press key={i.name} {...i} open={open} outer={[{ flex: 1 }, n > 0 && s.split]} style={s.small}>
                <Icon n={i.icon} size={23} color={C.icon} /><Name style={{ fontSize: Math.min(14, width / 28.5), lineHeight: 18 }}>{i.name}</Name>{i.href && <Out color={C.soft} />}
              </Press>
            ))}
          </View>

          <View style={s.look}>
            <Icon n="look" size={21} color={C.icon} /><Name style={{ flex: 1 }}>Display</Name>
            <View style={{ width: 204, flexDirection: 'row' }}><Choice slim options={Object.keys(LOOK)} value={Object.keys(LOOK).find(k => LOOK[k] === choice)} onChange={k => setChoice(LOOK[k])} /></View>
          </View>
        </View>
        <Foot />
        <Tap label="About this prototype" onPress={() => open('about')} style={s.about}><Name style={{ fontSize: 14 }}>About this prototype</Name></Tap>
      </ScrollView>
    </View>
  );
}

export const Notices = ({ onBack }) => (
  <Page title="Announcements" onBack={onBack}>
    {NOTICES.map(n => <Card key={n.id} style={{ gap: 4 }}><T s="h2" style={{ fontSize: 22.5 }}>{n.title}</T><T>{n.body}</T></Card>)}
    <TryIt />
  </Page>
);

function TryIt() {
  const [said, say] = useState('');
  if (!notify.supported) return null;
  const go = async () => say(await notify.sample().catch(() => false) ? 'Lock your phone now. It will arrive in about 5 seconds.' : 'Notifications are turned off for this app. You can turn them on in your phone\u2019s settings.');
  return <Card style={{ gap: 10 }}>
    <T s="h2" style={{ fontSize: 22.5 }}>See one arrive</T>
    <T accessibilityLiveRegion="polite" s={said ? 'strong' : undefined}>{said || 'Announcements also come to people\u2019s phones. Send yourself a sample.'}</T>
    <Button quiet title="Send me a sample" onPress={go} />
  </Card>;
}

const BEFORE = { 'At jama\u2018ah': 0, '10 min': 10, '20 min': 20 };
export function Reminders({ prefs, setPrefs, onBack }) {
  const { C, s } = useS();
  const [blocked, setBlocked] = useState(false);
  const flip = async (i, v) => {
    if (v && notify.supported && !(await notify.allowed(true))) return setBlocked(true);
    setBlocked(false);
    setPrefs({ ...prefs, on: prefs.on.map((x, j) => (j === i ? v : x)) });
  };
  return (
    <Page title="Prayer reminders" onBack={onBack}>
      {!notify.supported && <Note>Reminders work in the installed app. In a browser you can only see this screen.</Note>}
      {blocked && <Note>Notifications are turned off for this app. Turn them on in your phone’s settings, then come back.</Note>}
      <Card style={s.list}>
        {NAMES.map((n, i) => (
          <View key={n} style={[s.switch, i < 4 && s.line]}>
            <T s="strong" style={{ flex: 1, fontSize: 18 }}>{n}</T>
            <Switch accessibilityLabel={`Remind me for ${n}`} value={prefs.on[i]} onValueChange={v => flip(i, v)} trackColor={{ true: C.accent, false: C.off }} thumbColor={C.white} {...(Platform.OS === 'web' && { activeThumbColor: C.white })} />
          </View>
        ))}
      </Card>
      <T s="h2">How long before?</T>
      <Choice options={Object.keys(BEFORE)} value={Object.keys(BEFORE).find(k => BEFORE[k] === prefs.before)} onChange={k => setPrefs({ ...prefs, before: BEFORE[k] })} />
      <T>Reminders are set for the next 10 days each time you open the app, and work without internet.</T>
    </Page>
  );
}

export const Build = ({ onBack, open }) => (
  <Page title="The New Masjid-e-Salaam" onBack={onBack}>
    <View style={useS().s.photo}><Image source={require('../assets/new-masjid.jpg')} accessibilityLabel="Design picture of The New Masjid-e-Salaam at night" resizeMode="cover" style={useS().s.fill} /></View>
    <Card style={{ gap: 10 }}>
      <T s="h2">{MOTTO}</T>
      <T>“{HADITH[0]}” <T s="strong">{HADITH[1]}</T></T>
      <View style={{ flexDirection: 'row', gap: 8 }}>{GIFTS.map(a => <Button key={a} title={`£${a}`} style={{ flex: 1 }} onPress={() => open('donate', a)} />)}</View>
      <Button title="Another amount" quiet onPress={() => open('donate', 'other')} />
    </Card>
    <Card style={{ gap: 2 }}>
      <T s="h2" style={{ marginBottom: 6 }}>Phase 5 goal: £550,000</T>
      {[1, 2, 3, 4].map(p => <T key={p}>Phase {p}: <T s="strong">finished</T></T>)}
      <T>Phase 5: <T s="bold">blockwork and brickwork, happening now</T></T>
    </Card>
  </Page>
);

export const Event = ({ e, onBack }) => (
  <Page title={e.title} onBack={onBack}>
    <Card style={{ gap: 8 }}><T s="h2">{longDate(e.date)}</T><T s="strong">{e.time}, {e.place}</T><T>{e.body}</T><Tag /></Card>
  </Page>
);

export const About = ({ onBack }) => (
  <Page title="About this prototype" onBack={onBack}>
    <Card style={{ gap: 8 }}>
      <T s="h2">This works</T>
      <T>Prayer times, the countdown and Islamic dates, from the masjid’s own 2026 timetable.</T>
      <T>Listen live, which is the masjid’s own broadcast. The links to the masjid’s website are real too.</T>
      <T>Prayer reminders and the sample announcement, in the installed app.</T>
    </Card>
    <Card style={{ gap: 8 }}>
      <T s="h2">This is only an example</T>
      <T>The events are made up. Donations and Gift Aid show the steps, but no money is taken and nothing you type is kept.</T>
      <T>From 1 January, the app shows the 2026 times as a sample until it has the masjid’s 2027 timetable. Reminders stop until then too, so nobody is reminded at the wrong time.</T>
    </Card>
    <T>Made by MasjidOne for the committee of Masjid-e-Salaam, Bolton.</T>
  </Page>
);

const useS = themed(C => ({
  wall: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: GAP, paddingTop: 14, paddingBottom: 16, backgroundColor: C.hero, overflow: 'hidden', borderBottomWidth: 1, borderBottomColor: C.heroLine },
  door: { fontSize: 15, lineHeight: 20 },
  tiles: { paddingHorizontal: 16, paddingTop: 14, gap: GAP },
  row: { flexDirection: 'row', gap: GAP },
  build: { height: 124, borderRadius: 20, overflow: 'hidden', backgroundColor: B.navy, padding: 16, justifyContent: 'space-between' },
  picture: { position: 'absolute', right: 0, bottom: 0, width: 200, height: 205.4 },
  buildName: { color: C.white, lineHeight: 26 },
  see: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  madrasah: { flex: 1.08, minHeight: 156, borderRadius: 20, overflow: 'hidden', backgroundColor: C.card, borderWidth: 1, borderColor: C.line, padding: 11, justifyContent: 'space-between' },
  school: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 3 },
  clay: { width: 32, height: 32, borderRadius: 10, backgroundColor: B.clay, alignItems: 'center', justifyContent: 'center' },
  pill: { minHeight: 44, borderRadius: 13, backgroundColor: C.quiet, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 13, paddingRight: 10 },
  side: { flexGrow: 1, minHeight: 73, borderRadius: 20, overflow: 'hidden', backgroundColor: C.card, borderWidth: 1, borderColor: C.line, padding: 13, paddingLeft: 14, justifyContent: 'space-between' },
  strip: { flexDirection: 'row', borderRadius: 20, backgroundColor: C.card, borderWidth: 1, borderColor: C.line },
  split: { borderLeftWidth: 1, borderLeftColor: C.line },
  small: { minHeight: 72, alignItems: 'center', justifyContent: 'center', gap: 6 },
  look: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 6, minHeight: 48 },
  about: { alignSelf: 'center', minHeight: 44, paddingHorizontal: 14, justifyContent: 'center' },
  list: { paddingVertical: 2 },
  switch: { flexDirection: 'row', alignItems: 'center', minHeight: 58 },
  line: { borderBottomWidth: 1, borderBottomColor: C.rule },
  photo: { height: 300, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: C.line },
  // Taller than its frame and pinned to the bottom, so the whole building shows and only sky is cut.
  fill: { position: 'absolute', bottom: 0, left: 0, width: '100%', height: 380 },
}));
