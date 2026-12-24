// The pages behind the More menu. `Wait` marks what only the masjid can tell us, so nothing here is made up in its name.
import { Linking, Platform, View } from 'react-native';
import { ADDRESS, EMAIL, HISTORY, LINKS, MADRASAH_PHONE, MAP, PHONE, TRUST, WEBSITE, call, mail } from './content';
import { Page, TryIt } from './More';
import { useLook } from './theme';
import { Button, Card, Choice, Note, Row, T } from './ui';

const link = name => LINKS.find(l => l.name === name).href;
const Part = ({ title, children }) => <Card style={{ gap: 6 }}><T s="h2" accessibilityRole="header" style={{ fontSize: 22.5 }}>{title}</T>{children}</Card>;
const Rows = ({ items }) => <Card style={{ paddingVertical: 2 }}>{items.map((r, i) => <Row key={r.title} tile {...r} last={i === items.length - 1} />)}</Card>;
const Wait = ({ children }) => <Note><T s="bold">Needed from the masjid: </T>{children}</Note>;
const reach = (open, subject) => [
  { icon: 'phone', title: 'Call the masjid', sub: PHONE, href: call(PHONE) },
  { icon: 'mail', title: 'Email the masjid', sub: EMAIL, href: mail(subject) },
  { icon: 'info', title: 'All contact details', onPress: () => open('Contact') },
];

export const AboutUs = ({ open, onBack }) => (
  <Page title="About us" onBack={onBack}>
    <Part title="Masjid-e-Salaam, Bolton">
      <T>A place of worship on Ramsey Street, with a madrasah for children.</T>
      <T>It is run by {TRUST}, a registered charity since August 2000, number 1081944.</T>
    </Part>
    <Rows items={[
      { icon: 'youtube', title: 'Watch our history', sub: 'A 4-minute film on YouTube', href: HISTORY },
      { icon: 'build', title: 'The New Masjid-e-Salaam', sub: 'Phase 5 is happening now', onPress: () => open('build') },
      { icon: 'web', title: 'Our website', href: WEBSITE },
    ]} />
    <Wait>a few lines about the masjid in its own words, and the names of the imams if it would like them shown.</Wait>
  </Page>
);

export const Contact = ({ onBack }) => (
  <Page title="Contact us" onBack={onBack}>
    <Rows items={[
      { icon: 'phone', title: 'Call the masjid', sub: PHONE, href: call(PHONE) },
      { icon: 'mail', title: 'Email the masjid', sub: EMAIL, href: mail() },
      { icon: 'cap', title: 'Call the madrasah', sub: MADRASAH_PHONE, href: call(MADRASAH_PHONE) },
      { icon: 'pin', title: 'Find us', sub: ADDRESS, href: MAP },
    ]} />
    <Wait>a check that these are the right numbers and email, and when someone is there to answer.</Wait>
  </Page>
);

export const Imams = ({ open, onBack }) => (
  <Page title="Imams’ advice" onBack={onBack}>
    <Part title="Ask an imam"><T>For questions about your faith, family or daily life. Please leave out private details until you are speaking to someone.</T></Part>
    <Rows items={reach(open, 'A question for the imam')} />
    <Wait>who answers questions, when they are free, and whether a sister can speak to an alimah.</Wait>
  </Page>
);

export const Education = ({ onBack }) => (
  <Page title="Education" onBack={onBack}>
    <Part title="Madrasah"><T>Applications for the 2026/27 school year are <T s="bold">closed</T>. To ask about places, call or email the madrasah.</T></Part>
    <Rows items={[
      { icon: 'phone', title: 'Call the madrasah', sub: MADRASAH_PHONE, href: call(MADRASAH_PHONE) },
      { icon: 'mail', title: 'Email', sub: EMAIL, href: mail('Madrasah') },
      { icon: 'people', title: 'Parent portal', href: link('Parent portal') },
      { icon: 'book', title: 'Application page', href: link('Join madrasah') },
    ]} />
    <Wait>class times, ages and fees, and any classes for adults.</Wait>
  </Page>
);

const phone = () => Linking.openSettings().catch(() => {});
export const Notifications = ({ open, onBack }) => (
  <Page title="Notification settings" onBack={onBack}>
    <Rows items={[
      { icon: 'bell', title: 'Prayer reminders', sub: 'Choose the prayers and how long before', onPress: () => open('reminders') },
      { icon: 'news', title: 'Announcements', sub: 'Read the latest from the masjid', onPress: () => open('notices') },
      ...(Platform.OS === 'web' ? [] : [{ icon: 'prefs', title: 'Phone settings', sub: 'Allow or stop notifications', onPress: phone }]),
    ]} />
    {Platform.OS === 'web' && <Note>Notifications work in the installed app, not in a browser.</Note>}
    <TryIt />
  </Page>
);

const LOOK = { Auto: 'auto', Light: 'light', Dark: 'dark' };
export function Preferences({ onBack }) {
  const { choice, setChoice } = useLook();
  return (
    <Page title="System preferences" onBack={onBack}>
      <Part title="Display">
        <T style={{ marginBottom: 6 }}>Auto follows your phone, so it turns dark when your phone does.</T>
        <Choice options={Object.keys(LOOK)} value={Object.keys(LOOK).find(k => LOOK[k] === choice)} onChange={k => setChoice(LOOK[k])} />
      </Part>
      <Part title="Text size"><T>The app follows the text size you have set on your phone.</T></Part>
      {Platform.OS !== 'web' && <Button quiet title="Open phone settings" onPress={phone} />}
    </Page>
  );
}

export const Privacy = ({ onBack }) => (
  <Page title="Privacy notice" onBack={onBack}>
    <Part title="What stays on your phone"><T>Your display choice, your prayer reminders and which announcements you have read. They are not sent to anyone.</T></Part>
    <Part title="What we don’t collect"><T>You don’t need an account. The app does not ask for your location, contacts or microphone, and it does not track you.</T></Part>
    <Part title="Donations and Gift Aid"><T>In this prototype no money is taken, and anything you type is forgotten when you leave the page.</T></Part>
    <Part title="Other services"><T>Listen live connects to the masjid’s broadcast provider. Links to websites, maps and social media open outside the app and have their own privacy notices.</T></Part>
    <Wait>approval of the final notice. It must be updated before launch, because real donations and Gift Aid mean keeping names and addresses.</Wait>
  </Page>
);
