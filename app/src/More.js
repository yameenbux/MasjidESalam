import { useState } from 'react';
import { Image, Platform, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { Banner } from './Banner';
import { ADDRESS, GIFTS, HADITH, MAP, MOTTO, NOTICES, WEBSITE } from './content';
import { Tag } from './Events';
import * as notify from './notify';
import { NAMES, longDate } from './times';
import { themed, useLook } from './theme';
import { Button, Card, Choice, Header, Note, Row, T, ios } from './ui';

const Page = ({ title, onBack, banner, children }) => (
  <View style={{ flex: 1 }}>
    {banner || <Header title={title} onBack={onBack} />}
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: ios ? 120 : 24, gap: 12 }}>{children}</ScrollView>
  </View>
);

const LOOK = { Auto: 'auto', Light: 'light', Dark: 'dark' };
export default function More({ open, news }) {
  const { s } = useS(), { choice, setChoice } = useLook();
  return (
    <Page banner={<Banner news={news} open={open} />}>
      <Card style={s.list}>
        <Row icon="live" title="Listen live" sub="Hear the masjid at home" onPress={() => open('live')} />
        <Row icon="bell" title="Announcements" sub="News from the masjid" onPress={() => open('notices')} />
        <Row icon="times" title="Prayer reminders" sub="Choose which prayers" onPress={() => open('reminders')} />
        <Row icon="build" title="The New Masjid-e-Salaam" sub="How the building is going" onPress={() => open('build')} last />
      </Card>
      <Card style={s.list}>
        <Row icon="pin" title="Find us" sub={ADDRESS} href={MAP} />
        <Row icon="web" title="Website" sub="masjidesalaam.com" href={WEBSITE} last />
      </Card>
      <Card style={{ gap: 10 }}>
        <View><T s="h2" style={{ fontSize: 22.5 }}>Light or dark</T><T>Auto matches your phone’s own setting.</T></View>
        <Choice options={Object.keys(LOOK)} value={Object.keys(LOOK).find(k => LOOK[k] === choice)} onChange={k => setChoice(LOOK[k])} />
      </Card>
      <Card style={s.list}><Row icon="info" title="About this prototype" sub="What works and what is an example" onPress={() => open('about')} last /></Card>
    </Page>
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
  list: { paddingVertical: 2 },
  switch: { flexDirection: 'row', alignItems: 'center', minHeight: 58 },
  line: { borderBottomWidth: 1, borderBottomColor: C.line },
  photo: { height: 300, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: C.line },
  // Taller than its frame and pinned to the bottom, so the whole building shows and only sky is cut.
  fill: { position: 'absolute', bottom: 0, left: 0, width: '100%', height: 380 },
}));
