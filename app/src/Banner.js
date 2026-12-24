import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, SvgXml } from 'react-native-svg';
import { CHARITY } from './content';
import { MARK } from './logo';
import { useBack } from './place';
import { themed } from './theme';
import { Icon, T, Tap, starRow } from './ui';

// The bell opens the announcements and counts the ones not read yet.
export function Bell({ news, open, style }) {
  const { C, s } = useS();
  return (
    <Tap label={news.length ? `Announcements, ${news.length} new` : 'Announcements'} hitSlop={6} onPress={() => open('notices')} style={[s.bell, style]}>
      <Icon n="bell" size={24} color={C.white} />
      {news.length > 0 && <View style={s.badge}><T allowFontScaling={false} s="bold" style={s.badgeText}>{news.length}</T></View>}
    </Tap>
  );
}

// Back, the logo and the bell across the top of a screen. It sits outside the scrolling part, so it never moves.
export function Banner({ news, open }) {
  const { C, s } = useS(), { top } = useSafeAreaInsets(), back = useBack();
  return (
    <View style={[s.banner, { paddingTop: top + 10 }]}>
      <Tap label="Back" onPress={back} hitSlop={8} style={s.bell}><Icon n="back" color={C.white} /></Tap>
      <View accessible accessibilityRole="image" accessibilityLabel="Masjid-e-Salaam, Bolton"><SvgXml xml={MARK} width={45} height={54} /></View>
      <Bell news={news} open={open} />
    </View>
  );
}

// The end of a page: one star from the pattern and the charity's details. `children` go above them.
const SHAPE = starRow(1, 36);
export function Foot({ children, end }) {
  const { C, s } = useS();
  return (
    <View style={s.foot}>
      <Svg width={30} height={30} viewBox="-15 -15 30 30" style={{ marginBottom: 8 }}><Path d={SHAPE} fill="none" stroke={C.brass} strokeWidth={1.4} /></Svg>
      {children && <T style={[s.footText, { marginBottom: 6, color: C.text }]}>{children}</T>}
      {CHARITY.map(t => <T key={t} style={s.footText}>{t}</T>)}
      {end}
    </View>
  );
}

const useS = themed(C => ({
  banner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: C.hero, paddingHorizontal: 16, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: C.heroLine },
  bell: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.heroChoice, borderWidth: 1, borderColor: C.heroLine, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: -5, right: -4, minWidth: 21, height: 21, paddingHorizontal: 5, borderRadius: 11, backgroundColor: C.brass, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 13, lineHeight: 17, color: C.ink },
  foot: { alignItems: 'center', marginTop: 22, marginBottom: 6 },
  footText: { fontSize: 13, lineHeight: 19, textAlign: 'center' },
}));
