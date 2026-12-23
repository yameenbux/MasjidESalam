import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { ClipPath, Defs, Image as SvgImage, Path, SvgXml } from 'react-native-svg';
import LOGO from './logo';
import { ListenBar } from './Live';
import { CHARITY, LINKS, GIFTS, MOTTO } from './content';
import table from './timetable.json';
import { NAMES, ampm, clock, longDate, next, span } from './times';
import { themed } from './theme';
import { Brass, F, Icon, Key, Stars, T, Tap, ios, web } from './ui';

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
const SLOP = { top: 6, bottom: 9, left: 3, right: 3 }; // the donation buttons look slim but still take a full-size tap
const STAR_D = 'M12.00 0.50L13.76 7.75L20.13 3.87L16.25 10.24L23.50 12.00L16.25 13.76L20.13 20.13L13.76 16.25L12.00 23.50L10.24 16.25L3.87 20.13L7.75 13.76L0.50 12.00L7.75 10.24L3.87 3.87L10.24 7.75Z';
const FRAME_D = line(arch(110, 112.75)) + 'Z';

const UNDER = 20; // how far the dark top carries on behind the prayer card

// A heading with a line running on beside it, so each part of the page has a clear start.
function Section({ title, tag }) {
  const { s } = useS();
  return <View style={s.section}><T s="h2" accessibilityRole="header">{title}</T><View style={s.beside} />{tag && <T maxFontSizeMultiplier={1.1} style={s.tag}>{tag}</T>}</View>;
}

export default function Home({ now, open, news }) {
  const { C, s } = useS();
  const { top } = useSafeAreaInsets(), { width } = useWindowDimensions();
  const gap = Math.max(0, 24 - top); // the status bar's own space is kept outside the scrolling page
  const n = next(table, now), d = n.today;
  const date = longDate(now), islamic = d.hijri ? d.hijri.replace(' AH', '') : 'Sample times';
  const tall = date.length * 9.6 + islamic.length * 8.4 > width - 76; // too long for one line, so the Islamic date goes underneath
  const k = Math.min(1, (Math.min(width, 430) - 32) / 338); // shrink the arch on narrow phones
  const z = Math.max(0.94, Math.min(1.08, width / 402)), cell = { fontSize: 15 * z, lineHeight: 20 * z }; // prayer times grow and shrink with the screen
  const time = `${clock(n.time)} ${ampm(n.time)}`;
  return (
    <View style={{ flex: 1, paddingTop: top, backgroundColor: C.hero }}>
    <ScrollView style={C.hero !== 'transparent' && { backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: ios ? 112 : 20 }} bounces={false} overScrollMode="never">
      <View style={[s.hero, { paddingTop: gap + 66 }]}>
        <View style={[s.logo, { top: gap + (ios ? 0 : 4) }]} accessible accessibilityRole="image" accessibilityLabel="Masjid-e-Salaam, Bolton">
          <SvgXml xml={LOGO} width={77.8} height={90} />
        </View>
        <Tap label={news.length ? `Announcements, ${news.length} new` : 'Announcements'} hitSlop={6} onPress={() => open('notices')} style={[s.bell, { top: gap + 14 }]}>
          <Icon n="bell" size={24} color={C.white} />
          {news.length > 0 && <View style={s.badge}><T allowFontScaling={false} s="bold" style={s.badgeText}>{news.length}</T></View>}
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

      <View style={{ paddingHorizontal: 16, marginTop: -UNDER }}>
        <Tap label={`${date}, ${islamic}. Open prayer times`} onPress={() => open('times')} style={[s.band, tall && s.tall]}>
          <Brass />
          <T maxFontSizeMultiplier={1.1} s="h2" style={s.date}>{date}</T>
          <T maxFontSizeMultiplier={1.1} s="strong" style={{ color: C.ink }}>{islamic}</T>
        </Tap>
        <Section title="Today" tag="Beginning & jama‘ah" />
        <Tap label="Open prayer times" onPress={() => open('times')} style={s.today}>
        <View style={s.cols}>
        {NAMES.map((name, i) => {
          const on = i === n.i && !n.tomorrow;
          return (
            <View key={name + on} style={[s.col, i === 3 && { flex: 1.2 }, on && s.colOn]}>
              <T maxFontSizeMultiplier={1.05} s={on ? 'bold' : undefined} style={cell}>{name}</T>
              <View style={s.sun}><Icon n={`p${i}`} size={24 * z} color={on ? C.next : C.soft} /></View>
              <T maxFontSizeMultiplier={1.05} style={[cell, on && { color: C.text }]}>{clock(d.begins[i])}</T>
              <T maxFontSizeMultiplier={1.05} s="bold" style={[cell, { fontSize: 16.5 * z }]}>{clock(d.jamaah[i])}</T>
            </View>
          );
        })}
        </View>
        </Tap>
        <View style={s.rise}><Icon n="sunrise" size={17} color={C.brass} /><T s="bold" style={s.riseText}>Sunrise {clock(d.sunrise)}</T><T style={s.riseText}>Fajr ends</T></View>
        <Tap label="Full timetable" onPress={() => open('times', 'Month')} hitSlop={{ top: 4, bottom: 8, left: 12, right: 12 }} style={s.full}><T s="bold" style={s.fullText}>Full timetable</T><Icon n="on" size={15} color={C.text} /></Tap>
        <View style={s.rule} />
        {d.sample && <T style={{ marginTop: 8 }}>These are the 2026 times, shown as a sample until the app has the new timetable.</T>}

        <ListenBar open={open} />

        <View style={s.give}>
          <Stars over={C.feature} />
          <Tap label="About The New Masjid-e-Salaam" onPress={() => open('build')}>
            <Svg width={86} height={88.15} viewBox="0 0 110 112.75">
              <Defs><ClipPath id="arch"><Path d={FRAME_D} /></ClipPath></Defs>
              <SvgImage href={require('../assets/new-masjid.jpg')} width={110} height={112.75} preserveAspectRatio="xMidYMax slice" clipPath="url(#arch)" />
              <Path d={FRAME_D} fill="none" stroke={C.brass} strokeWidth={3} strokeLinejoin="round" clipPath="url(#arch)" />
            </Svg>
          </Tap>
          <View style={{ flex: 1, paddingVertical: 9 }}>
            <T s="strong" style={{ fontSize: Math.min(13.5, (width - 160) / 14), lineHeight: 17, color: C.lit }} numberOfLines={1} adjustsFontSizeToFit>The New Masjid-e-Salaam</T>
            <T s="h2" style={{ fontSize: Math.min(20, (width - 160) / 11), lineHeight: 24, color: C.white }} numberOfLines={1} adjustsFontSizeToFit>{MOTTO}</T>
            <View style={s.amounts}>
              {GIFTS.map(a => <Tap key={a} label={`Donate £${a}`} onPress={() => open('donate', a)} hitSlop={SLOP} style={s.amount}><T maxFontSizeMultiplier={1.05} s="bold" style={{ fontSize: 15, lineHeight: 19, color: C.lit }}>£{a}</T></Tap>)}
              <Tap label="More about The New Masjid-e-Salaam, and other amounts" onPress={() => open('build')} hitSlop={SLOP} style={s.go}><Icon n="go" size={18} color={C.ink} /></Tap>
            </View>
          </View>
        </View>

        <Section title="Quick links" />
        <View style={s.links}>
          {LINKS.map(l => (
            <Key key={l.name} label={l.name} {...(l.href ? web(l.href) : { onPress: () => open(l.go, l.what) })} outer={s.linkPlace} style={s.link}>
              <Icon n={l.icon} size={21} color={C.icon} />
              <T s="strong" maxFontSizeMultiplier={1.3} numberOfLines={2} style={[s.linkName, { fontSize: Math.max(12, Math.min(13, width / 30.5)) }]}>{l.name}</T>
            </Key>
          ))}
        </View>

        <View style={s.foot}>
          <Svg width={18} height={18} viewBox="0 0 24 24"><Path d={STAR_D} fill={C.brass} /></Svg>
          {CHARITY.map(t => <T key={t} style={s.footText}>{t}</T>)}
        </View>
      </View>
    </ScrollView>
    </View>
  );
}

const useS = themed(C => ({
  hero: { alignItems: 'center', backgroundColor: C.hero, paddingBottom: UNDER },
  logo: { position: 'absolute', left: 18 },
  bell: { position: 'absolute', right: 16, width: 46, height: 46, borderRadius: 23, backgroundColor: C.heroChoice, borderWidth: 1, borderColor: C.heroLine, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: -5, right: -4, minWidth: 21, height: 21, paddingHorizontal: 5, borderRadius: 11, backgroundColor: C.brass, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 13, lineHeight: 17, color: C.ink },
  gate: { width: 338, height: 280, transformOrigin: 'top left', alignItems: 'center', paddingTop: 78 },
  salam: { fontFamily: F.arabic, fontSize: 24, lineHeight: 42, color: C.brass, writingDirection: 'rtl' },
  name: { fontFamily: F.head, fontSize: 33, lineHeight: 36, marginTop: -9, marginBottom: 4, color: C.white },
  timeRow: { flexDirection: 'row', alignItems: 'flex-end', paddingLeft: 32, marginTop: -8, marginBottom: 11 },
  time: { fontFamily: F.head, fontSize: 84, lineHeight: 84, letterSpacing: -1.5, color: C.white },
  ampm: { fontFamily: F.head, fontSize: 28, lineHeight: 32, marginBottom: 6, marginLeft: 5, color: C.white },
  left: { fontSize: 19, lineHeight: 25, color: C.heroSoft },
  today: { borderRadius: 20, backgroundColor: C.card, borderWidth: 1, borderColor: C.line },
  band: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 42, paddingHorizontal: 16, borderRadius: 21, overflow: 'hidden' },
  tall: { flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center', paddingVertical: 7 },
  date: { fontSize: 20.5, lineHeight: 26, color: C.ink },
  cols: { flexDirection: 'row', padding: 5 },
  col: { flex: 1, alignItems: 'center', paddingVertical: 5, borderRadius: 15, borderWidth: 2, borderColor: 'transparent' },
  sun: { marginVertical: 4 },
  colOn: { borderColor: C.brass, backgroundColor: C.note },
  section: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14, marginBottom: 7, paddingHorizontal: 4 },
  beside: { flex: 1, height: 1, marginTop: 3, backgroundColor: C.rule },
  tag: { fontSize: 14, lineHeight: 19, marginTop: 3 },
  full: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', gap: 2, minHeight: 32, marginTop: 3, paddingHorizontal: 4 },
  fullText: { fontSize: 14, lineHeight: 19 },
  rule: { height: 1, marginTop: 5, marginBottom: 2, marginHorizontal: 4, backgroundColor: C.rule },
  rise: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 7, minHeight: 28, borderRadius: 14, backgroundColor: C.note, borderWidth: 1, borderColor: C.noteLine },
  riseText: { fontSize: 14, lineHeight: 19 },
  give: { flexDirection: 'row', gap: 12, marginTop: 11, paddingHorizontal: 12, borderRadius: 20, overflow: 'hidden', backgroundColor: C.feature, borderWidth: 1, borderColor: C.brass, alignItems: 'flex-end' },
  links: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  linkPlace: { flexGrow: 1, flexBasis: '30%' },
  foot: { alignItems: 'center', marginTop: 22, marginBottom: 6 },
  footText: { fontSize: 13, lineHeight: 19, textAlign: 'center' },
  link: { flexGrow: 1, minHeight: 68, paddingVertical: 9, paddingHorizontal: 3, gap: 7, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, boxShadow: '0 2px 5px rgba(11, 20, 40, 0.09)' },
  linkName: { lineHeight: 16, textAlign: 'center' },
  amounts: { flexDirection: 'row', gap: 6, marginTop: 6 },
  amount: { flex: 1, height: 32, borderRadius: 16, backgroundColor: C.feature, borderWidth: 1, borderColor: C.brass, alignItems: 'center', justifyContent: 'center' },
  go: { width: 32, height: 32, borderRadius: 16, backgroundColor: C.brass, alignItems: 'center', justifyContent: 'center' },
}));
