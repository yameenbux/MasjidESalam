import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { ClipPath, Defs, Image as SvgImage, Path, SvgXml } from 'react-native-svg';
import LOGO from './logo';
import { ListenBar } from './Live';
import { LINKS } from './content';
import table from './timetable.json';
import { NAMES, ampm, clock, longDate, next, span } from './times';
import { C, F, Icon, T, Tap, ios, web } from './ui';

// The logo's outer arch: right half, x from the centre (1 = full), y in widths.
const ARCH = [[0, 0], [0.0403, 0.0277], [0.0623, 0.0417], [0.0856, 0.0552], [0.1102, 0.0683], [0.1359, 0.0809], [0.1626, 0.0932], [0.1903, 0.1051], [0.2189, 0.1167], [0.2483, 0.128], [0.2784, 0.1391], [0.309, 0.1499], [0.3402, 0.1606], [0.3718, 0.1712], [0.4036, 0.1817], [0.4357, 0.1921], [0.4678, 0.2025], [0.4999, 0.2129], [0.532, 0.2234], [0.5639, 0.234], [0.5954, 0.2448], [0.6266, 0.2557], [0.6573, 0.2669], [0.6874, 0.2783], [0.7168, 0.2901], [0.7454, 0.3022], [0.7731, 0.3148], [0.7998, 0.3277], [0.8253, 0.3412], [0.8496, 0.3553], [0.8726, 0.3699], [0.894, 0.3852], [0.9138, 0.4012], [0.932, 0.4178], [0.9482, 0.4352], [0.9624, 0.4533], [0.9745, 0.4722], [0.9885, 0.5021], [0.9971, 0.5339], [1, 0.5676]];
// Its outline from bottom left, over the point, to bottom right.
const arch = (w, h) => {
  const right = ARCH.map(([x, y]) => [w / 2 * (1 + x), y * w]);
  return [[0, h], ...right.map(([x, y]) => [w - x, y]).reverse(), ...right.slice(1), [w, h]];
};
const line = pts => 'M' + pts.map(p => p.map(n => n.toFixed(2)).join(' ')).join('L');
const length = pts => pts.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - pts[i][0], y - pts[i][1]), 0);
const GATE = arch(326, 272), GATE_D = line(GATE), GATE_LEN = length(GATE);
const FRAME_D = line(arch(110, 112.75)) + 'Z';

export default function Home({ now, open, unread }) {
  const { top } = useSafeAreaInsets(), { width } = useWindowDimensions();
  const n = next(table, now), d = n.today;
  const k = Math.min(1, (Math.min(width, 430) - 32) / 338); // shrink the arch on narrow phones
  const time = `${clock(n.time)} ${ampm(n.time)}`;
  return (
    <View style={{ flex: 1 }}>
    <ScrollView style={{ backgroundColor: C.cloud }} contentContainerStyle={{ paddingBottom: ios ? 112 : 20 }} bounces={false} overScrollMode="never">
      <View style={[s.hero, { paddingTop: Math.max(top, 24) + 66 }]}>
        <View style={[s.logo, { top: Math.max(top, 24) + (ios ? 0 : 4) }]} accessible accessibilityRole="image" accessibilityLabel="Masjid-e-Salaam, Bolton">
          <SvgXml xml={LOGO} width={77.8} height={90} />
        </View>
        <Tap label={unread ? `Announcements, ${unread} new` : 'Announcements'} onPress={() => open('notices')} style={[s.bell, { top: Math.max(top, 24) + 12, borderRadius: ios ? 22 : 15 }]}>
          <Icon n="bell" size={22} color={C.white} />
          {!!unread && <View style={s.dot} />}
        </Tap>
        <View style={{ width: 338 * k, height: 280 * k }}>
          <View style={[s.gate, { transform: [{ scale: k }] }]} accessible accessibilityLabel={`${NAMES[n.i]} jama\u2018ah ${n.tomorrow ? 'tomorrow ' : ''}at ${time}, in ${span(n.left)}`}>
            <Svg width={338} height={280} viewBox="-6 -8 338 280" style={StyleSheet.absoluteFill}>
              <Path d={GATE_D} fill="#fff" fillOpacity={0.05} stroke="#fff" strokeOpacity={0.16} strokeWidth={7} strokeLinejoin="round" />
              {n.done > 0.01 && <Path d={GATE_D} fill="none" stroke={C.brass} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={[n.done * GATE_LEN, GATE_LEN * 2]} />}
            </Svg>
            <T allowFontScaling={false} style={s.salam}>السَّلَامُ عَلَيْكُمْ</T>
            <T allowFontScaling={false} style={s.name}>{NAMES[n.i]}{n.tomorrow ? ' tomorrow' : ''}</T>
            <View style={s.timeRow}>
              <T allowFontScaling={false} style={s.time}>{clock(n.time)}</T>
              <T allowFontScaling={false} style={s.ampm}>{ampm(n.time)}</T>
            </View>
            <T allowFontScaling={false} style={s.left}>Jama‘ah in <T allowFontScaling={false} style={[s.left, { fontFamily: F.bold, color: C.white }]}>{span(n.left)}</T></T>
          </View>
        </View>
      </View>

      <View style={{ padding: 16, paddingTop: 14 }}>
        <T s="h2">{longDate(now)}</T>
        <View style={s.cap}>
          <T>{d.hijri || 'Sample times'}</T>
          <T>Begins and <T s="bold">jama‘ah</T></T>
        </View>
        <Tap label="Open prayer times" onPress={() => open('times')} style={s.today}>
          {NAMES.map((name, i) => {
            const on = i === n.i && !n.tomorrow, c = on ? C.white : C.navy;
            return (
              <View key={name + on} style={[s.col, on && { backgroundColor: C.navy }]}>
                <Icon n={`p${i}`} color={on ? C.brass : C.navy} />
                <T maxFontSizeMultiplier={1.05} style={[s.cell, on && { color: '#DFE4EF' }]}>{name}</T>
                <T maxFontSizeMultiplier={1.05} style={[s.cell, on && { color: '#DFE4EF' }]}>{clock(d.begins[i])}</T>
                <T maxFontSizeMultiplier={1.05} style={[s.cell, { fontFamily: F.bold, fontSize: 18, color: c }]}>{clock(d.jamaah[i])}</T>
              </View>
            );
          })}
        </Tap>
        <View style={s.rise}><Icon n="sunrise" size={22} color={C.brass} /><T s="bold">Sunrise {clock(d.sunrise)}</T><T>Fajr ends</T></View>
        {d.sample && <T style={{ marginTop: 8 }}>These are the 2026 times, shown as a sample until the app has the new timetable.</T>}

        <ListenBar open={open} />

        <View style={s.give}>
          <Tap label="About the new masjid" onPress={() => open('build')}>
            <Svg width={110} height={112.75}>
              <Defs><ClipPath id="arch"><Path d={FRAME_D} /></ClipPath></Defs>
              <SvgImage href={require('../assets/new-masjid.jpg')} width={110} height={112.75} preserveAspectRatio="xMidYMax slice" clipPath="url(#arch)" />
            </Svg>
          </Tap>
          <View style={{ flex: 1, paddingVertical: 12 }}>
            <T s="h2" style={{ fontSize: width < 385 ? 17.5 : 20 }} numberOfLines={1} adjustsFontSizeToFit>Build our new masjid</T>
            <T numberOfLines={1} adjustsFontSizeToFit>Phase 5 goal: £550,000</T>
            <View style={s.amounts}>
              {[10, 20, 50].map(a => <Tap key={a} label={`Donate £${a}`} onPress={() => open('donate', a)} style={s.amount}><T maxFontSizeMultiplier={1.05} s="bold" style={{ color: C.white }}>£{a}</T></Tap>)}
              <Tap label="Donate another amount" onPress={() => open('donate', 'other')} style={[s.amount, s.other]}><T maxFontSizeMultiplier={1.05} s="bold" numberOfLines={1}>Other</T></Tap>
            </View>
          </View>
        </View>

        <T s="h2" accessibilityRole="header" style={{ marginTop: 18, marginBottom: 8 }}>Quick links</T>
        <View style={s.links}>
          {LINKS.map(l => (
            <Tap key={l.name} label={l.name} {...(l.href ? web(l.href) : { onPress: () => open(l.go, l.what) })} style={s.link}>
              <View style={s.linkIcon}><Icon n={l.icon} /></View>
              <T maxFontSizeMultiplier={1.1} style={s.linkName}>{l.name}</T>
            </Tap>
          ))}
        </View>
      </View>
    </ScrollView>
    {/* Keeps the phone's own clock readable while the page scrolls. */}
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: top, backgroundColor: C.navy }} />
    </View>
  );
}

const s = StyleSheet.create({
  hero: { backgroundColor: C.navy, alignItems: 'center' },
  logo: { position: 'absolute', left: 18 },
  bell: { position: 'absolute', right: 18, width: 44, height: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,.09)', zIndex: 2 },
  dot: { position: 'absolute', top: 10, right: 11, width: 10, height: 10, borderRadius: 5, backgroundColor: C.brass, borderWidth: 2, borderColor: C.navy },
  gate: { width: 338, height: 280, transformOrigin: 'top left', alignItems: 'center', paddingTop: 78 },
  salam: { fontFamily: F.arabic, fontSize: 24, lineHeight: 42, color: C.brass, writingDirection: 'rtl' },
  name: { fontFamily: F.head, fontSize: 29, lineHeight: 34, color: C.white },
  timeRow: { flexDirection: 'row', alignItems: 'flex-end', paddingLeft: 32 },
  time: { fontFamily: F.head, fontSize: 80, lineHeight: 84, letterSpacing: -2.5, color: C.white },
  ampm: { fontFamily: F.head, fontSize: 25, lineHeight: 32, marginBottom: 11, marginLeft: 5, color: C.white },
  left: { fontSize: 19, lineHeight: 25, color: '#DFE4EF' },
  cap: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap' },
  today: { flexDirection: 'row', backgroundColor: C.white, borderRadius: 18, padding: 6, marginTop: 9 },
  col: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 13 },
  cell: { fontSize: 16, lineHeight: 23 },
  rise: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 7, minHeight: 38, borderRadius: 12, backgroundColor: C.sand, borderWidth: 1, borderColor: C.sandLine },
  give: { flexDirection: 'row', gap: 12, marginTop: 11, paddingLeft: 12, paddingRight: 12, borderRadius: 18, backgroundColor: C.white, alignItems: 'flex-end' },
  links: { flexDirection: 'row', flexWrap: 'wrap', backgroundColor: C.white, borderRadius: 18, paddingVertical: 8, paddingHorizontal: 4 },
  link: { width: '25%', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 2 },
  linkIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: C.cloud, alignItems: 'center', justifyContent: 'center' },
  linkName: { fontSize: 14, lineHeight: 18, textAlign: 'center', color: C.navy, maxWidth: 78 },
  amounts: { flexDirection: 'row', gap: 6, marginTop: 8 },
  amount: { flex: 1, height: 44, borderRadius: 11, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center' },
  other: { flex: 1.3, backgroundColor: C.white, borderWidth: 1.5, borderColor: C.navy },
});
