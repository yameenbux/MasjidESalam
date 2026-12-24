import { useFonts } from 'expo-font';
import * as Splash from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { AppState, BackHandler, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Donate from './Donate';
import Events from './Events';
import Home from './Home';
import Live, { PlayingBar } from './Live';
import More, { About, Build, Event, Notices, Reminders } from './More';
import * as Info from './Info';
import { Preferences } from './Preferences';
import Times from './Times';
import { NOTICES } from './content';
import * as notify from './notify';
import { useSaved } from './store';
import table from './timetable.json';
import { LookProvider, themed, useLook } from './theme';
import { Glow, Icon, T, Tap, ios } from './ui';

Splash.preventAutoHideAsync().catch(() => {});
const TABS = [['home', 'Home'], ['times', 'Prayer times'], ['events', 'Events'], ['donate', 'Donate'], ['more', 'More']];

// In a browser, ?at=2026-12-22T15:15 shows the app at another time, for checking and for pictures.
const pretend = Platform.OS === 'web' && new URLSearchParams(window.location.search).get('at');
const clockNow = () => (pretend ? new Date(pretend) : new Date());

function useNow() {
  const [now, set] = useState(clockNow);
  useEffect(() => {
    let timer;
    const tick = () => { clearTimeout(timer); set(clockNow()); timer = setTimeout(tick, 60050 - (Date.now() % 60000)); }; // on each new minute
    tick();
    const sub = AppState.addEventListener('change', s => s === 'active' && tick());
    return () => { clearTimeout(timer); sub.remove(); };
  }, []);
  return now;
}

function Shell() {
  const { C, s } = useS();
  const { look } = useLook(), now = useNow(), { bottom } = useSafeAreaInsets();
  const [tab, setTab] = useState('home'), [page, setPage] = useState(null), [gift, setGift] = useState(null), [view, setView] = useState(null);
  const [prefs, setPrefs, ready] = useSaved('reminders', { on: [false, false, false, false, false], before: 10 });
  const [read, setRead, readReady] = useSaved('read', []);
  const today = now.toDateString();
  useEffect(() => { if (ready) notify.schedule(table, prefs).catch(() => {}); }, [ready, prefs, today]);

  const open = useCallback((where, what) => {
    if (TABS.some(([id]) => id === where)) {
      setPage(null); setTab(where);
      setView(where === 'times' ? what : null);
      if (where === 'donate' && what) setGift({ amount: what });
    } else setPage(from => ({ where, what, from })); // `from` is where Back returns to
    if (where === 'notices') setRead(NOTICES.map(n => n.id));
  }, []);
  const back = useCallback(() => setPage(p => p?.from ?? null), []);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (page) return back(), true;
      if (tab !== 'home') return setTab('home'), true;
      return false;
    });
    return () => sub.remove();
  }, [page, tab]);

  const news = readReady ? NOTICES.filter(n => !read.includes(n.id)) : [];
  const p = page && {
    live: <Live now={now} open={open} onBack={back} />, notices: <Notices onBack={back} />, build: <Build onBack={back} open={open} />, about: <About onBack={back} />,
    reminders: <Reminders prefs={prefs} setPrefs={setPrefs} onBack={back} />, event: <Event e={page.what} onBack={back} />,
  }[page.where];
  const Screen = page && !p && { ...Info, Preferences }[page.where];
  const screen = { home: <Home now={now} open={open} news={news} />, times: <Times now={now} open={open} news={news} start={view} />, events: <Events now={now} open={open} news={news} />, donate: <Donate start={gift} open={open} news={news} />, more: <More open={open} news={news} /> };
  return (
    <View style={s.app}>
      <StatusBar style="light" />
      {look === 'dark' && <Glow id="screen" spots={[[0, 0, 340, 0.2], [430, 560, 320, 0.16]]} />}
      <View style={{ flex: 1 }}>{p || (Screen ? <Screen now={now} open={open} onBack={back} /> : screen[tab])}</View>
      {(page ? page.where !== 'live' : tab !== 'home') && <PlayingBar open={open} style={ios && { position: 'absolute', left: 16, right: 16, bottom: Math.max(bottom - 8, 14) + 70, borderRadius: 24 }} />}
      <View accessibilityRole="tablist" style={ios ? [s.pill, { bottom: Math.max(bottom - 8, 14) }] : [s.bar, { paddingBottom: bottom + 8 }]}>
        {TABS.map(([id, name]) => {
          const on = tab === id;
          return (
            <Tap key={id} label={name} selected={on} accessibilityRole="tab" onPress={() => open(id)} style={[s.tab, id === 'times' && { flex: 1.25 }, ios && on && s.pillOn]}>
              {/* `key`: Android squares off the corners if this view gains its colour after it is first drawn. */}
              <View key={String(on)} style={!ios && [s.mark, on && s.markOn]}><Icon n={id} color={on ? C.tabIcon : C.soft} fill={on && id === 'home' ? C.tabIcon : 'none'} /></View>
              <T maxFontSizeMultiplier={1.1} numberOfLines={1} s={on ? 'bold' : undefined} style={s.label}>{name}</T>
            </Tap>
          );
        })}
      </View>
    </View>
  );
}

export default () => <LookProvider><App /></LookProvider>;

function App() {
  const { ready } = useLook();
  const [loaded, failed] = useFonts({
    'Belleza-Lining': require('../assets/fonts/Belleza-Lining.ttf'), 'Hanken-Regular': require('../assets/fonts/Hanken-Regular.ttf'),
    'Hanken-SemiBold': require('../assets/fonts/Hanken-SemiBold.ttf'), 'Hanken-Bold': require('../assets/fonts/Hanken-Bold.ttf'), Amiri: require('../assets/fonts/Amiri.ttf'),
  });
  const go = (loaded || failed) && ready;
  useEffect(() => { if (go) Splash.hideAsync().catch(() => {}); }, [go]);
  return go ? <SafeAreaProvider><Shell /></SafeAreaProvider> : null;
}

const useS = themed(C => ({
  app: { flex: 1, backgroundColor: C.bg, width: '100%', maxWidth: Platform.OS === 'web' ? 480 : undefined, alignSelf: 'center', overflow: 'hidden' },
  pill: { position: 'absolute', left: 16, right: 16, height: 62, flexDirection: 'row', padding: 4, borderRadius: 31, backgroundColor: C.bar, borderWidth: 1, borderColor: C.line, shadowColor: '#000', shadowOpacity: C.bar === C.white ? 0.16 : 0.4, shadowRadius: 16, shadowOffset: { width: 0, height: 6 } },
  bar: { flexDirection: 'row', backgroundColor: C.bar, borderTopWidth: 1, borderTopColor: C.line, paddingTop: 8 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 27, minHeight: 52 },
  pillOn: { backgroundColor: C.chip },
  mark: { width: 58, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  markOn: { backgroundColor: C.chip },
  label: { fontSize: 12, lineHeight: 16 },
}));
