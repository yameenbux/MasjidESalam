import * as Haptics from 'expo-haptics';
import { useRef } from 'react';
import { Animated, Linking, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { B, themed, useLook } from './theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, G as Group, LinearGradient, Path, Pattern, RadialGradient, Rect, Stop } from 'react-native-svg';

export const F = { head: 'Belleza-Lining', body: 'Hanken-Regular', semi: 'Hanken-SemiBold', bold: 'Hanken-Bold', arabic: 'Amiri' };
// The iPhone look, or the Android look. In a browser, follow the phone it is running on.
export const ios = Platform.OS === 'ios' || (Platform.OS === 'web' && !/Android/i.test(navigator.userAgent));

const G = {
  home: 'M4 11 12 4l8 7v8.5a1 1 0 0 1-1 1h-4.5V15h-5v5.5H5a1 1 0 0 1-1-1Z',
  times: 'M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0ZM12 7v5l3.2 2',
  events: 'M7 5.5h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3ZM4 10.5h16M8.5 3v4M15.5 3v4',
  donate: 'M12 20S4 15.5 4 9.6A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 8 2.2C20 15.5 12 20 12 20Z',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  bell: 'M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7ZM10 20.5h4',
  out: 'M8 16l8-8M9.5 8H16v6.5',
  back: 'm15 5-7 7 7 7', on: 'm9 5 7 7-7 7', go: 'M5 12h14M13 6l6 6-6 6', tick: 'm5 12.5 4.5 4.5L19 7.5',
  pin: 'M12 21s-6.5-6.3-6.5-11a6.5 6.5 0 0 1 13 0c0 4.7-6.5 11-6.5 11ZM14.3 10a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 1 1 4.6 0Z',
  web: 'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM4 12h16M12 4c3 3 3 13 0 16-3-3-3-13 0-16Z',
  build: 'M4 20h16M6 20V11c0-3 4-4 6-7 2 3 6 4 6 7v9M10 20v-5a2 2 0 0 1 4 0v5',
  news: 'M4 10v4h3l7 4V6l-7 4ZM17.5 9.5a4 4 0 0 1 0 5M7.500 14l1.200 5',
  live: 'M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4',
  play: 'M9 6.5v11l8.5-5.500Z', stop: 'M8 8h8v8H8Z',
  book: 'M12 6.500C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.500V5c-3-.5-6 0-8 1.500ZM12 6.500v13',
  people: 'M12.5 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM2.5 19.500c.5-4 3-6 6.5-6s6 2 6.5 6M15.5 4.800a3.5 3.5 0 0 1 0 6.400M18 14.200c2 .9 3.2 2.7 3.5 5.3',
  card: 'M5.5 5h13A2.5 2.5 0 0 1 21 7.500v9a2.5 2.5 0 0 1-2.5 2.500h-13A2.5 2.5 0 0 1 3 16.500v-9A2.5 2.5 0 0 1 5.5 5ZM3 9.500h18M7 15h4',
  look: 'M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0ZM12 3.5v17M12 8l6.5-2.500M12 12h8.500M12 16l6.5 2.5',
  phone: 'M8.200 4H5.500A1.500 1.500 0 0 0 4 5.600C4.500 13.500 10.500 19.500 18.400 20a1.500 1.500 0 0 0 1.600-1.500v-2.700l-4-1.500-1.700 1.900a12 12 0 0 1-6-6L10.200 8.500Z',
  mail: 'M5.500 5.500h13A2 2 0 0 1 20.500 7.500v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM4 7l8 6 8-6',
  chat: 'M12 4.500c4.700 0 8.500 3.200 8.500 7.200s-3.800 7.200-8.500 7.200c-1 0-2-.1-2.900-.4L4.500 20l1.200-3.700A6.600 6.600 0 0 1 3.500 11.700c0-4 3.800-7.200 8.500-7.200Z',
  cap: 'M12 5 2.500 9.500 12 14l9.500-4.500ZM6.500 11.500V16c1.500 1.700 3.500 2.500 5.500 2.500s4-.8 5.500-2.500v-4.500M21.500 9.500V15',
  shield: 'M12 3.500 19 6v5.500c0 4.500-3 7.700-7 9-4-1.300-7-4.500-7-9V6ZM9 12l2.200 2.200L15.200 10',
  prefs: 'M4 8h8M17 8h3M4 16h3M12 16h8M17 8a2.500 2.500 0 1 1-5 0 2.500 2.500 0 1 1 5 0ZM12 16a2.500 2.500 0 1 1-5 0 2.500 2.500 0 1 1 5 0Z',
  youtube: 'M6.500 5.500h11a4 4 0 0 1 4 4v5a4 4 0 0 1-4 4h-11a4 4 0 0 1-4-4v-5a4 4 0 0 1 4-4ZM10.300 9.300v5.400l4.500-2.700Z',
  facebook: 'M16.500 3.500H14A4 4 0 0 0 10 7.500V10H7.500v3.500H10v7h3.500v-7h2.600l.6-3.500h-3.200V8a1 1 0 0 1 1-1h2Z',
  x: 'M4.500 4.500h3.800l11.200 15h-3.800ZM18.800 4.500l-6 6.500M10.800 13.200 5 19.500',
  info: 'M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0ZM12 11v5M12 8h.01',
  // Fajr: light before the sun is up. Zuhr: high sun. Asr: low sun. Maghrib: going down. Isha: moon and star.
  p0: 'M2.5 16.5h19M6.5 20.3h11M6.5 16.5a5.5 5.5 0 0 1 11 0M12 5v2.6M4.4 8.8 6 10.4M19.6 8.8 18 10.4',
  p1: 'M16.2 12a4.2 4.2 0 1 1-8.4 0 4.2 4.2 0 1 1 8.4 0M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M5.5 18.5l1.4-1.4M17.1 6.9l1.4-1.4',
  p2: 'M2.5 20.3h19M17.7 12.4a3.7 3.7 0 1 1-7.4 0 3.7 3.7 0 1 1 7.4 0M14 4.4v1.8M5.8 12.4h1.8M20.4 12.4h1.2M8.3 6.7l1.3 1.3M19.7 6.7l-1.3 1.3',
  p3: 'M2.5 18.5h19M7 18.5a5 5 0 0 1 10 0M12 3.5v6M9.5 7.3 12 9.8l2.5-2.5M4.6 11.4l1.5 1.3M19.4 11.4l-1.5 1.3',
  p4: 'M19.5 14.8A8 8 0 1 1 10 4.3a6.6 6.6 0 0 0 9.5 10.5ZM17.6 3.4v4M15.6 5.4h4',
  sunrise: 'M2.5 18.5h19M7 18.5a5 5 0 0 1 10 0M12 9.8v-6M9.5 6 12 3.5 14.5 6M4.6 11.4l1.5 1.3M19.4 11.4l-1.5 1.3',
};
export function Icon({ n, size = 24, color, fill = 'none' }) {
  const { C } = useU();
  return <Svg width={size} height={size} viewBox="0 0 24 24" style={{ position: 'relative' }}><Path d={G[n]} stroke={color || C.text} fill={fill} strokeWidth={n === 'more' ? 3.2 : 1.8} strokeLinecap="round" strokeLinejoin="round" /></Svg>;
}

// Text grows with the phone's own text size and the one chosen in System preferences, up to a third bigger, so the layout holds.
// The app does the sum itself, so both work the same way. `allowFontScaling={false}` is for words drawn to fit a shape.
export function T({ s, style, maxFontSizeMultiplier: most = 1.3, allowFontScaling = true, ...p }) {
  const { s: t } = useT(), { grow } = useLook(), k = allowFontScaling ? Math.min(most, grow) : 1, all = [t.body, t[s], style];
  if (k !== 1) { const { fontSize, lineHeight } = StyleSheet.flatten(all); all.push({ fontSize: fontSize * k, lineHeight: lineHeight * k }); }
  return <Text {...p} allowFontScaling={false} style={all} />;
}
const useT = themed(C => ({
  body: { fontFamily: F.body, fontSize: 16, lineHeight: 23, color: C.soft, includeFontPadding: false },
  h1: { fontFamily: F.head, fontSize: 31, lineHeight: 38, color: C.white },
  h2: { fontFamily: F.head, fontSize: 24, lineHeight: 30, color: C.text },
  strong: { fontFamily: F.semi, color: C.text },
  note: { color: C.text },
  bold: { fontFamily: F.bold, color: C.text },
}));

export const Tap = ({ label, selected, style, fade = 0.65, children, ...p }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={selected === undefined ? undefined : { selected }} {...p}
    style={({ pressed }) => [style, pressed && { opacity: fade }]}>{children}</Pressable>
);

// The small tap a real button gives. Android uses its own key tap, so it follows the phone's touch feedback setting. Browsers on iPhone can't do this, only the installed app can.
export const buzz = () => (Platform.OS === 'android' ? Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Virtual_Key) : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))?.catch(() => {});

// A button that sinks when held and taps back when pressed. It answers on the press, not the touch, so scrolling past it stays silent. `outer` places it, `style` draws it.
export function Key({ outer, onPress, ...p }) {
  const size = useRef(new Animated.Value(1)).current;
  const to = (toValue, speed) => () => Animated.spring(size, { toValue, speed, bounciness: toValue === 1 ? 8 : 0, useNativeDriver: Platform.OS !== 'web' }).start();
  return <Animated.View style={[outer, { transform: [{ scale: size }] }]}>
    <Tap {...p} onPressIn={to(0.94, 60)} onPressOut={to(1, 24)} onPress={() => { buzz(); onPress?.(); }} />
  </Animated.View>;
}

export function Button({ title, quiet, style, disabled, ...p }) {
  const { C, s: u } = useU();
  return <Tap disabled={disabled} {...p} style={[u.button, quiet && u.quiet, disabled && u.quiet, disabled && { borderColor: C.line }, style]}>
    <T s="bold" style={{ fontSize: 17, color: disabled ? C.soft : quiet ? C.text : C.onAccent }}>{title}</T>
  </Tap>;
}

// A soft brass light behind the screens and in the corner of a card. `id` must be different for each size.
export const Glow = ({ id, spots }) => (
  <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <Svg width="100%" height="100%">
      <Defs>{spots.map(([x, y, size, strength], i) => <RadialGradient key={i} id={id + i} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={size}><Stop offset="0" stopColor={B.brass} stopOpacity={strength} /><Stop offset="1" stopColor={B.brass} stopOpacity="0" /></RadialGradient>)}</Defs>
      {spots.map((_, i) => <Rect key={i} width="100%" height="100%" fill={`url(#${id + i})`} />)}
    </Svg>
  </View>
);

// A row of the pattern's eight-pointed stars, joined by a line, as one path. Each takes `tile` across, and the middle one sits at 0,0.
export const starRow = (count, tile) => {
  const k = tile / 72, p = (x, y) => `${(x * k).toFixed(2)} ${(y * k).toFixed(2)}`;
  return Array.from({ length: count }, (_, i) => (i - (count - 1) / 2) * 72).map((x, i) => `M${p(x - 20, -20)}L${p(x + 20, -20)}L${p(x + 20, 20)}L${p(x - 20, 20)}ZM${p(x, -28.2)}L${p(x + 28.2, 0)}L${p(x, 28.2)}L${p(x - 28.2, 0)}Z`
    + (i < count - 1 ? `M${p(x + 28.2, 0)}L${p(x + 43.8, 0)}` : '')).join('');
};

// The same pattern, larger and in brass lines, fading in from the right of a dark card. `over` is the card's own colour.
export const Stars = ({ over }) => (
  <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <Svg width="100%" height="100%">
      <Defs>
        <LinearGradient id="fade" x1="0" y1="0" x2="1" y2="0"><Stop offset="0.4" stopColor={over} stopOpacity="1" /><Stop offset="1" stopColor={over} stopOpacity="0" /></LinearGradient>
        <Pattern id="bigstars" width="72" height="72" patternUnits="userSpaceOnUse"><Group fill="none" stroke={B.brass} strokeOpacity="0.3" strokeWidth="1.2"><Path d="M16 16h40v40H16Z" /><Path d="M36 7.800 64.200 36 36 64.200 7.800 36ZM0 36h7.800M64.200 36H72M36 0v7.800M36 64.200V72" /></Group></Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#bigstars)" /><Rect width="100%" height="100%" fill="url(#fade)" />
    </Svg>
  </View>
);

// Brass with a faint eight-pointed star pattern.
export const Brass = () => (
  <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <Svg width="100%" height="100%">
      <Defs>
        <Pattern id="stars" width="36" height="36" patternUnits="userSpaceOnUse"><Group fill="none" stroke={B.ink} strokeOpacity="0.09" strokeWidth="1"><Path d="M8 8h20v20H8Z" /><Path d="M18 3.9 32.1 18 18 32.1 3.9 18ZM0 18h3.900M32.1 18H36M18 0v3.900M18 32.100V36" /></Group></Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill={B.brass} /><Rect width="100%" height="100%" fill="url(#stars)" />
    </Svg>
  </View>
);

export const Card = ({ style, ...p }) => <View {...p} style={[useU().s.card, style]} />;
export const Note = ({ children, style }) => <View style={[useU().s.note, style]}><T s="note">{children}</T></View>;

export function Header({ title, onBack, children }) {
  const { width } = useWindowDimensions(), fits = (width - 130) / (title.length * 0.47), size = Math.min(25, fits); // a long title stays on one line beside the back button
  const { top } = useSafeAreaInsets(), { C, s: u } = useU();
  return (
    <View style={[u.header, { paddingTop: top + 12 }]}>
      <View style={u.headerRow}>
        {onBack && <Tap label="Back" onPress={onBack} hitSlop={8} style={u.back}><Icon n="back" color={C.white} /></Tap>}
        <T s="h1" accessibilityRole="header" numberOfLines={1} maxFontSizeMultiplier={Math.min(1.3, fits / size)} style={[u.title, { fontSize: size }]}>{title}</T>
      </View>
      {children}
    </View>
  );
}

// A heading with a line running on beside it, so each part of the page has a clear start.
export function Section({ title, tag }) {
  const { s } = useU();
  return <View style={s.section}><T s="h2" accessibilityRole="header">{title}</T><View style={s.beside} />{tag && <T maxFontSizeMultiplier={1.1} style={s.tag}>{tag}</T>}</View>;
}

// Two or three choices side by side.
// `hero` is for one that sits on the dark top of a screen, `slim` for two on one line, and `size` sets smaller words when there are four.
export function Choice({ options, value, onChange, hero, slim, size }) {
  const { C, s: u } = useU();
  return <View style={[u.choice, slim && u.slim, hero && { backgroundColor: C.heroChoice, borderColor: C.heroLine }]}>
    {options.map(o => {
      const on = o === value;
      return <Tap key={o + on} selected={on} onPress={() => onChange(o)} hitSlop={slim && { top: 6, bottom: 6 }} style={[u.option, slim && { minHeight: 32 }, on && { backgroundColor: hero ? C.heroOn : C.accent }]}>
        <T s="strong" maxFontSizeMultiplier={size ? 1.05 : slim ? 1.1 : 1.3} style={{ ...(slim && { fontSize: 14, lineHeight: 19 }), ...(size && { fontSize: size }), color: on ? (hero ? C.heroOnText : C.onAccent) : hero ? C.white : C.text }}>{o}</T>
      </Tap>;
    })}
  </View>;
}

// Opens a web page. In a browser it has to be a real link, or the page it sits in may block it.
export const web = href => ({ accessibilityRole: 'link', ...(Platform.OS === 'web' ? { href, ...(href.startsWith('http') && { hrefAttrs: { target: '_blank', rel: 'noopener' } }) } : { onPress: () => Linking.openURL(href).catch(() => {}) }) });

// `tile` puts the icon on a small square of colour.
export function Row({ icon, title, sub, onPress, href, last, tile }) {
  const { C, s: u } = useU();
  return <Tap {...(href ? web(href) : { onPress })} style={[u.row, !last && u.rowLine]}>
    <View style={tile && u.tile}><Icon n={icon} size={tile ? 22 : 24} color={C.icon} /></View>
    <View style={{ flex: 1 }}><T s="strong">{title}</T>{sub && <T>{sub}</T>}</View>
    <Icon n="on" size={18} color={C.soft} />
  </Tap>;
}

const useU = themed(C => ({
  section: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14, marginBottom: 7, paddingHorizontal: 4 },
  beside: { flex: 1, height: 1, marginTop: 3, backgroundColor: C.rule },
  tag: { fontSize: 14, lineHeight: 19, marginTop: 3 },
  button: { minHeight: 52, borderRadius: 26, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  quiet: { backgroundColor: C.card, borderWidth: 1, borderColor: C.edge },
  card: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 18, padding: 16 },
  note: { backgroundColor: C.note, borderColor: C.noteLine, borderWidth: 1, borderRadius: 12, padding: 12 },
  header: { backgroundColor: C.hero, paddingHorizontal: 16, paddingBottom: 14 },
  title: { flex: 1, textAlign: 'center', fontSize: 25, paddingHorizontal: 48 },
  headerRow: { flexDirection: 'row', alignItems: 'center', minHeight: 44 },
  back: { position: 'absolute', left: 0, zIndex: 1, width: 44, height: 44, borderRadius: 22, backgroundColor: C.heroButton, borderWidth: 1, borderColor: C.heroLine, alignItems: 'center', justifyContent: 'center' },
  choice: { flexDirection: 'row', backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 27, padding: 4 },
  slim: { flexGrow: 1, flexBasis: 150, padding: 3 },
  option: { flex: 1, minHeight: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, minHeight: 60 },
  tile: { width: 40, height: 40, borderRadius: 11, backgroundColor: C.chip, alignItems: 'center', justifyContent: 'center' },
  rowLine: { borderBottomWidth: 1, borderBottomColor: C.line },
}));
