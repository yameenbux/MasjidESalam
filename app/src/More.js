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
import { Button, Card, Choice, Header, Icon, Key, Note, T, Tap, ios, web } from './ui';

const Page = ({ title, onBack, children }) => (
  <View style={{ flex: 1 }}>
    <Header title={title} onBack={onBack} />
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: ios ? 120 : 24, gap: 12 }}>{children}</ScrollView>
  </View>
);

const link = name => LINKS.find(l => l.name === name).href;
const LOOK = { Auto: 'auto', Light: 'light', Dark: 'dark' };
const GAP = 10;
// Every tile is the same size and shape, two to a line. `go` opens a screen here, `href` opens a page outside the app.
const MENU = [
  ['Prayer', [
    { icon: 'events', name: 'Full timetable', go: ['times', 'Month'] },
    { icon: 'bell', name: 'Reminders', label: 'Prayer reminders', go: ['reminders'] },
    { icon: 'live', name: 'Listen live', go: ['live'] },
    { icon: 'p0', name: 'Fajr Challenge', href: link('Fajr Challenge') },
  ]],
  ['Madrasah', [
    { icon: 'book', name: 'Join madrasah', href: link('Join madrasah') },
    { icon: 'people', name: 'Parent portal', href: link('Parent portal') },
  ]],
  ['The masjid', [
    { icon: 'news', name: 'Announcements', go: ['notices'] },
    { icon: 'card', name: 'Membership', href: link('Membership') },
    { icon: 'pin', name: 'Find us', label: `Find us, ${ADDRESS}`, href: MAP },
    { icon: 'web', name: 'Website', href: WEBSITE },
  ]],
];
const NICHE = line(arch(38, 42)) + 'Z';

function Tile({ icon, name, label = name, go, href, open, width }) {
  const { C, s } = useS();
  return (
    <Key label={label} accessibilityHint={href && 'Opens outside the app'} {...(href ? web(href) : { onPress: () => open(...go) })} outer={{ width }} style={s.tile}>
      <View style={s.niche}>
        <Svg width={38} height={42} style={StyleSheet.absoluteFill}><Path d={NICHE} fill={C.chip} /></Svg>
        <Icon n={icon} size={20} color={C.icon} />
      </View>
      <T s="strong" maxFontSizeMultiplier={1.2} numberOfLines={2} style={[s.name, { fontSize: Math.min(15.5, (width - 66) / 7.4) }]}>{name}</T>
    </Key>
  );
}

export default function More({ open, news }) {
  const { C, s } = useS(), { choice, setChoice } = useLook(), { width } = useWindowDimensions();
  const heading = name => <T s="h2" accessibilityRole="header" maxFontSizeMultiplier={1.2} style={s.heading}>{name}</T>;
  return (
    <View style={{ flex: 1 }}>
      <Banner news={news} open={open} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: ios ? 112 : 16 }}>
        <Key label="The New Masjid-e-Salaam" onPress={() => open('build')} style={s.build}>
          <Image source={require('../assets/new-masjid.jpg')} style={s.picture} />
          <Svg style={s.picture}><Defs><LinearGradient id="intophoto" x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor={B.navy} stopOpacity="1" /><Stop offset="0.42" stopColor={B.navy} stopOpacity="0" /></LinearGradient></Defs><Rect width="100%" height="100%" fill="url(#intophoto)" /></Svg>
          <T s="h2" maxFontSizeMultiplier={1.1} style={[s.buildName, { fontSize: Math.min(22, width / 18.3) }]}>The New{'\n'}Masjid-e-Salaam</T>
          <View style={s.see}><T s="strong" maxFontSizeMultiplier={1.1} style={{ color: C.lit, fontSize: 15 }}>See the build</T><Icon n="go" size={17} color={C.lit} /></View>
        </Key>
        {MENU.map(([name, items]) => (
          <View key={name}>
            {heading(name)}
            <View style={s.grid}>{items.map(i => <Tile key={i.name} {...i} open={open} width={(width - 32 - GAP) / 2} />)}</View>
          </View>
        ))}
        <View style={s.look}>
          <T s="h2" maxFontSizeMultiplier={1.2} style={{ flex: 1, fontSize: 21 }}>Display</T>
          <View style={{ width: 204, flexDirection: 'row' }}><Choice slim options={Object.keys(LOOK)} value={Object.keys(LOOK).find(k => LOOK[k] === choice)} onChange={k => setChoice(LOOK[k])} /></View>
        </View>
        <Foot />
        <Tap label="About this prototype" onPress={() => open('about')} style={s.about}><T s="strong" style={{ fontSize: 14 }}>About this prototype</T></Tap>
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
  heading: { fontSize: 21, lineHeight: 26, marginTop: 15, marginBottom: 7 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
  tile: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 60, paddingHorizontal: 9, paddingVertical: 8, borderRadius: 16, backgroundColor: C.card, borderWidth: 1, borderColor: C.line },
  niche: { width: 38, height: 42, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 6 },
  name: { flex: 1, lineHeight: 20 },
  build: { height: 116, borderRadius: 20, overflow: 'hidden', backgroundColor: B.navy, padding: 15, justifyContent: 'space-between' },
  picture: { position: 'absolute', right: 0, bottom: 0, width: 190, height: 195.1 },
  buildName: { color: C.white, lineHeight: 26 },
  see: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  look: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14, minHeight: 44 },
  about: { alignSelf: 'center', minHeight: 44, paddingHorizontal: 14, justifyContent: 'center' },
  list: { paddingVertical: 2 },
  switch: { flexDirection: 'row', alignItems: 'center', minHeight: 58 },
  line: { borderBottomWidth: 1, borderBottomColor: C.rule },
  photo: { height: 300, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: C.line },
  // Taller than its frame and pinned to the bottom, so the whole building shows and only sky is cut.
  fill: { position: 'absolute', bottom: 0, left: 0, width: '100%', height: 380 },
}));
