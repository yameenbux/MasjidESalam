import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, SvgXml } from 'react-native-svg';
import { CHARITY } from './content';
import { WIDE } from './logo';
import { themed } from './theme';
import { Icon, T, Tap } from './ui';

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

// The logo and bell across the top of a screen. It sits outside the scrolling part, so it never moves.
export function Banner({ news, open }) {
  const { s } = useS(), { top } = useSafeAreaInsets();
  return (
    <View style={[s.banner, { paddingTop: top + 10 }]}>
      <View accessible accessibilityRole="image" accessibilityLabel="Masjid-e-Salaam, Bolton"><SvgXml xml={WIDE} width={226} height={52.9} /></View>
      <Bell news={news} open={open} />
    </View>
  );
}

// The end of a page: the star and the charity's details. `children` go above them.
const STAR = 'M12.00 0.50L13.76 7.75L20.13 3.87L16.25 10.24L23.50 12.00L16.25 13.76L20.13 20.13L13.76 16.25L12.00 23.50L10.24 16.25L3.87 20.13L7.75 13.76L0.50 12.00L7.75 10.24L3.87 3.87L10.24 7.75Z';
export function Foot({ children }) {
  const { C, s } = useS();
  return (
    <View style={s.foot}>
      <Svg width={18} height={18} viewBox="0 0 24 24"><Path d={STAR} fill={C.brass} /></Svg>
      {children && <T style={[s.footText, { marginTop: 6, marginBottom: 6, color: C.text }]}>{children}</T>}
      {CHARITY.map(t => <T key={t} style={s.footText}>{t}</T>)}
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
