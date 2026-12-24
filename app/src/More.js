import { useState } from 'react';
import { Image, Platform, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { Banner, Foot } from './Banner';
import { ADDRESS, GIFTS, HADITH, LINKS, MAP, MOTTO, NOTICES, WEBSITE } from './content';
import { Tag } from './Events';
import * as notify from './notify';
import { NAMES, longDate } from './times';
import { themed, useLook } from './theme';
import { Button, Card, Choice, Header, Icon, Note, T, Tap, ios, web } from './ui';

const Page = ({ title, onBack, children }) => (
  <View style={{ flex: 1 }}>
    <Header title={title} onBack={onBack} />
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: ios ? 120 : 24, gap: 12 }}>{children}</ScrollView>
  </View>
);

const link = name => LINKS.find(l => l.name === name).href;
// `go` opens a screen here. `href` opens a page outside the app, and shows an arrow pointing out.
const MENU = [
  ['Prayer & community', [
    { icon: 'events', name: 'Full prayer timetable', go: ['times', 'Month'] },
    { icon: 'bell', name: 'Prayer reminders', go: ['reminders'] },
    { icon: 'live', name: 'Listen live', go: ['live'] },
    { icon: 'news', name: 'Announcements', go: ['notices'] },
    { icon: 'p0', name: 'Fajr Challenge', href: link('Fajr Challenge') },
  ]],
  ['Madrasah', [
    { icon: 'book', name: 'Join madrasah', href: link('Join madrasah') },
    { icon: 'people', name: 'Parent portal', href: link('Parent portal') },
  ]],
  ['The masjid', [
    { icon: 'build', name: 'The New Masjid-e-Salaam', go: ['build'] },
    { icon: 'card', name: 'Membership', href: link('Membership') },
    { icon: 'pin', name: 'Find us', sub: ADDRESS, href: MAP },
    { icon: 'web', name: 'Website', href: WEBSITE },
  ]],
];
const LOOK = { Auto: 'auto', Light: 'light', Dark: 'dark' };

function Item({ icon, name, sub, go, href, open, last }) {
  const { C, s } = useS();
  return (
    <Tap label={sub ? `${name}, ${sub}` : name} accessibilityHint={href && 'Opens outside the app'} {...(href ? web(href) : { onPress: () => open(...go) })} style={[s.item, !last && s.line]}>
      <View style={s.tile}><Icon n={icon} size={20} color={C.icon} /></View>
      <View style={{ flex: 1 }}><T s="strong" style={s.name}>{name}</T>{sub && <T style={s.sub}>{sub}</T>}</View>
      <Icon n={href ? 'out' : 'on'} size={href ? 20 : 17} color={C.soft} />
    </Tap>
  );
}

export default function More({ open, news }) {
  const { C, s } = useS(), { choice, setChoice } = useLook();
  const heading = name => <T accessibilityRole="header" s="bold" style={s.heading}>{name}</T>;
  return (
    <View style={{ flex: 1 }}>
      <Banner news={news} open={open} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 2, paddingBottom: ios ? 112 : 16 }}>
        {MENU.map(([name, items]) => <View key={name}>{heading(name)}{items.map((item, i) => <Item key={item.name} {...item} open={open} last={i === items.length - 1} />)}</View>)}
        {heading('This app')}
        <View style={[s.item, s.line]}>
          <View style={s.tile}><Icon n="look" size={20} color={C.icon} /></View>
          <T s="strong" numberOfLines={1} style={[s.name, { flex: 1 }]}>Display</T>
          <View style={{ width: 204, flexDirection: 'row' }}><Choice slim options={Object.keys(LOOK)} value={Object.keys(LOOK).find(k => LOOK[k] === choice)} onChange={k => setChoice(LOOK[k])} /></View>
        </View>
        <Item icon="info" name="About this prototype" go={['about']} open={open} last />
        <Foot />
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
  heading: { fontSize: 13, lineHeight: 18, letterSpacing: 1.3, textTransform: 'uppercase', color: C.soft, marginTop: 20, marginBottom: 4 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 56, paddingVertical: 8 },
  tile: { width: 38, height: 38, borderRadius: 11, backgroundColor: C.chip, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 17 },
  sub: { fontSize: 14, lineHeight: 19 },
  list: { paddingVertical: 2 },
  switch: { flexDirection: 'row', alignItems: 'center', minHeight: 58 },
  line: { borderBottomWidth: 1, borderBottomColor: C.rule },
  photo: { height: 300, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: C.line },
  // Taller than its frame and pinned to the bottom, so the whole building shows and only sky is cut.
  fill: { position: 'absolute', bottom: 0, left: 0, width: '100%', height: 380 },
}));
