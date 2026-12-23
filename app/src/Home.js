import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { ClipPath, Defs, Image as SvgImage, Path, SvgXml } from 'react-native-svg';
import LOGO from './logo';
import { ListenBar } from './Live';
import { LINKS } from './content';
import table from './timetable.json';
import { NAMES, ampm, clock, longDate, next, span } from './times';
import { themed } from './theme';
import { Brass, F, Glow, Icon, T, Tap, ios, web } from './ui';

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

const UNDER = 20; // how far the dark top carries on behind the prayer card

export default function Home({ now, open, news }) {
  const { C, s } = useS();
  const { top } = useSafeAreaInsets(), { width } = useWindowDimensions();
  const gap = Math.max(0, 24 - top); // the status bar's own space is kept outside the scrolling page
  const [weekday, ...date] = longDate(now).split(' ');
  const n = next(table, now), d = n.today;
  const k = Math.min(1, (Math.min(width, 430) - 32) / 338); // shrink the arch on narrow phones
  const time = `${clock(n.time)} ${ampm(n.time)}`;
  return (
    <View style={{ flex: 1, paddingTop: top, backgroundColor: C.hero }}>
    <ScrollView style={C.hero !== 'transparent' && { backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: ios ? 112 : 20 }} bounces={false} overScrollMode="never">
      <View style={[s.hero, { paddingTop: gap + 66 }]}>
        <View style={[s.logo, { top: gap + (ios ? 0 : 4) }]} accessible accessibilityRole="image" accessibilityLabel="Masjid-e-Salaam, Bolton">
          <SvgXml xml={LOGO} width={77.8} height={90} />
        </View>
        <View style={[s.when, { top: gap + 12 }]} accessible>
          <T maxFontSizeMultiplier={1.1} s="h2" style={s.whenDay}>{weekday}</T>
          <T maxFontSizeMultiplier={1.1} s="h2" style={s.whenDay}>{date.join(' ')}</T>
          <T maxFontSizeMultiplier={1.1} style={s.whenIslamic}>{d.hijri || 'Sample times'}</T>
        </View>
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

      <View style={{ paddingHorizontal: 16, marginTop: -UNDER }}>
        <View style={s.today}>
          <View style={s.band}>
            <Brass />
            {news.length ? (
              <Tap label={`Announcements, ${news.length} new`} hitSlop={4} onPress={() => open('notices')} style={s.bandRow}>
                <Icon n="bell" size={20} color={C.ink} />
                <T maxFontSizeMultiplier={1.1} s="strong" numberOfLines={1} style={s.bandText}>{news[0].title}</T>
                <View style={s.count}><T maxFontSizeMultiplier={1.1} s="bold" style={s.countText}>{news.length} new</T></View>
              </Tap>
            ) : <>
              <Tap label="Today’s prayer times" hitSlop={4} onPress={() => open('times')} style={s.bandRow}><T maxFontSizeMultiplier={1.1} s="strong" style={s.bandText}>Today’s prayer times</T></Tap>
              <Tap label="Announcements" hitSlop={4} onPress={() => open('notices')} style={s.bandBell}><Icon n="bell" size={20} color={C.ink} /></Tap>
            </>}
          </View>
          <Tap label="Open prayer times" onPress={() => open('times')}>
          <View style={s.cols}>
          {NAMES.map((name, i) => {
            const on = i === n.i && !n.tomorrow;
            return (
              <View key={name + on} style={s.col}>
                {on && <View style={s.halo}><Glow id="next" spots={[[48, 48, 48, 0.48]]} /></View>}
                <T maxFontSizeMultiplier={1.05} s={on ? 'bold' : undefined} style={s.cell}>{name}</T>
                <View style={s.sun}><Icon n={`p${i}`} size={30} color={on ? C.next : C.soft} /></View>
                <T maxFontSizeMultiplier={1.05} style={[s.cell, on && { color: C.text }]}>{clock(d.begins[i])}</T>
                <T maxFontSizeMultiplier={1.05} s="bold" style={[s.cell, { fontSize: 18 }]}>{clock(d.jamaah[i])}</T>
              </View>
            );
          })}
          </View>
          <T style={s.cap}>Begins, then <T s="bold">jama‘ah</T></T>
          </Tap>
        </View>
        <View style={s.rise}><Icon n="sunrise" size={22} color={C.brass} /><T s="bold">Sunrise {clock(d.sunrise)}</T><T>Fajr ends</T></View>
        {d.sample && <T style={{ marginTop: 8 }}>These are the 2026 times, shown as a sample until the app has the new timetable.</T>}

        <ListenBar open={open} />

        <View style={s.give}>
          <Glow id="give" spots={[[40, 130, 190, 0.3]]} />
          <Tap label="About the new masjid" onPress={() => open('build')}>
            <Svg width={110} height={112.75}>
              <Defs><ClipPath id="arch"><Path d={FRAME_D} /></ClipPath></Defs>
              <SvgImage href={require('../assets/new-masjid.jpg')} width={110} height={112.75} preserveAspectRatio="xMidYMax slice" clipPath="url(#arch)" />
              <Path d={FRAME_D} fill="none" stroke={C.brass} strokeWidth={2.5} strokeLinejoin="round" clipPath="url(#arch)" />
            </Svg>
          </Tap>
          <View style={{ flex: 1, paddingVertical: 12 }}>
            <T s="h2" style={{ fontSize: width < 385 ? 17.5 : 20 }} numberOfLines={1} adjustsFontSizeToFit>Build our new masjid</T>
            <T numberOfLines={1} adjustsFontSizeToFit>Phase 5 goal: £550,000</T>
            <View style={s.amounts}>
              {[10, 20, 50].map(a => <Tap key={a} label={`Donate £${a}`} onPress={() => open('donate', a)} style={s.amount}><T maxFontSizeMultiplier={1.05} s="bold" style={{ color: C.onAccent }}>£{a}</T></Tap>)}
              <Tap label="Donate another amount" onPress={() => open('donate', 'other')} style={[s.amount, s.other]}><T maxFontSizeMultiplier={1.05} s="bold" numberOfLines={1}>Other</T></Tap>
            </View>
          </View>
        </View>

        <T s="h2" accessibilityRole="header" style={{ marginTop: 18, marginBottom: 8 }}>Quick links</T>
        <View style={s.links}>
          {LINKS.map(l => (
            <Tap key={l.name} label={l.name} {...(l.href ? web(l.href) : { onPress: () => open(l.go, l.what) })} style={s.link}>
              <Glow id="link" spots={[[104, 104, 84, 0.3]]} />
              <T maxFontSizeMultiplier={1.1} s="h2" style={s.linkName}>{l.name}</T>
              <View style={s.linkFoot}><Icon n={l.icon} color={C.icon} /><Icon n="on" size={16} color={C.soft} /></View>
            </Tap>
          ))}
        </View>
      </View>
    </ScrollView>
    </View>
  );
}

const useS = themed(C => ({
  hero: { alignItems: 'center', backgroundColor: C.hero, paddingBottom: UNDER },
  logo: { position: 'absolute', left: 18 },
  when: { position: 'absolute', right: 18, maxWidth: 156, alignItems: 'flex-end' },
  whenDay: { fontSize: 18, lineHeight: 24, color: C.white },
  whenIslamic: { fontSize: 15, lineHeight: 21, color: C.heroSoft, textAlign: 'right' },
  gate: { width: 338, height: 280, transformOrigin: 'top left', alignItems: 'center', paddingTop: 78 },
  salam: { fontFamily: F.arabic, fontSize: 24, lineHeight: 42, color: C.brass, writingDirection: 'rtl' },
  name: { fontFamily: F.head, fontSize: 29, lineHeight: 34, color: C.white },
  timeRow: { flexDirection: 'row', alignItems: 'flex-end', paddingLeft: 32 },
  time: { fontFamily: F.head, fontSize: 80, lineHeight: 84, letterSpacing: -2.5, color: C.white },
  ampm: { fontFamily: F.head, fontSize: 25, lineHeight: 32, marginBottom: 11, marginLeft: 5, color: C.white },
  left: { fontSize: 19, lineHeight: 25, color: C.heroSoft },
  today: { borderRadius: 20, overflow: 'hidden', backgroundColor: C.card, borderWidth: 1, borderColor: C.line },
  band: { flexDirection: 'row', height: 40, borderRadius: 18, overflow: 'hidden' },
  bandRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 9, paddingLeft: 14, paddingRight: 9 },
  bandText: { flex: 1, color: C.ink },
  bandBell: { width: 48, alignItems: 'center', justifyContent: 'center' },
  count: { backgroundColor: C.ink, borderRadius: 12, paddingHorizontal: 9, height: 24, justifyContent: 'center' },
  countText: { color: C.white, fontSize: 14, lineHeight: 18 },
  cols: { flexDirection: 'row', padding: 6, paddingBottom: 0 },
  col: { flex: 1, alignItems: 'center', paddingTop: 8, paddingBottom: 6 },
  sun: { width: 30, height: 30, marginVertical: 8 },
  halo: { position: 'absolute', left: '50%', marginLeft: -48, top: 6, width: 96, height: 96 },
  cell: { fontSize: 16, lineHeight: 23, zIndex: 1 },
  cap: { textAlign: 'center', fontSize: 15, lineHeight: 21, paddingTop: 2, paddingBottom: 9 },
  rise: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 9, minHeight: 42, borderRadius: 21, backgroundColor: C.note, borderWidth: 1, borderColor: C.noteLine },
  give: { flexDirection: 'row', gap: 12, marginTop: 11, paddingHorizontal: 12, borderRadius: 20, overflow: 'hidden', backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'flex-end' },
  links: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  link: { flexGrow: 1, flexBasis: '30%', height: 104, padding: 11, borderRadius: 16, overflow: 'hidden', backgroundColor: C.card, borderWidth: 1, borderColor: C.line, justifyContent: 'space-between' },
  linkName: { fontSize: 16.5, lineHeight: 21 },
  linkFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  amounts: { flexDirection: 'row', gap: 6, marginTop: 8 },
  amount: { flex: 1, height: 44, borderRadius: 22, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' },
  other: { flex: 1.3, backgroundColor: C.card, borderWidth: 1, borderColor: C.edge },
}));
