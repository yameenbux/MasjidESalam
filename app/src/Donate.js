import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, TextInput, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { ClipPath, Defs, Image as SvgImage, Path, RadialGradient, Rect, Stop, SvgXml } from 'react-native-svg';
import { Scroll, useKept, useStep } from './place';
import { arch, length, line } from './arch';
import { Bank } from './Bank';
import { Banner, Foot } from './Banner';
import { FUNDS, GIFTS, HADITH, OFTEN, PHONE, call, money } from './content';
import { GiftAid, extra } from './GiftAid';
import LOGO from './logo';
import { B, themed } from './theme';
import { Card, Choice, F, Key, T, Tap, ios, starRow, web } from './ui';

const USUAL = [...GIFTS, 100], MOST = 10000;

// A walk-through only. There is no payment code in this app: nothing here can take money.
export default function Donate({ start, open, news }) {
  const { C, s } = useS(), { width, height } = useWindowDimensions(), short = height < 700;
  const [fund, setFund] = useKept('fund', FUNDS[0]), [often, setOften] = useKept('often', OFTEN[0]), [text, setText] = useKept('text', start === 'other' ? '' : String(start ?? 10)), [given, setGiven] = useKept('given', false), [aided, setAided] = useKept('aided', false), [form, setForm] = useState(false);
  const input = useRef(null), page = useRef(null), below = useRef(0), before = useRef('10'), pop = useRef(new Animated.Value(1)).current;
  const other = () => { setText(''); input.current?.focus(); };
  useEffect(() => { if (start === 'other' && !text) input.current?.focus(); }, []);
  // Back goes from the Gift Aid form to the thank you, and from there to choosing an amount, before it leaves the page.
  useStep(form ? () => setForm(false) : given ? () => { setGiven(false); setAided(false); page.current?.scrollTo({ y: 0, animated: false }); } : null);
  const { per, amounts = USUAL } = often, total = Number(text) || 0, good = total >= 1 && total <= MOST, listed = amounts.includes(total), size = Math.min(15, (Math.min(width, 440) - 42) / 25);
  // Daily starts at £1, so nobody turns a £35 gift into £245 a week by accident. Leaving Daily brings the old amount back.
  const change = name => {
    const next = OFTEN.find(o => o.name === name);
    if (next.amounts && !often.amounts) { before.current = text; setText('1'); } else if (!next.amounts && often.amounts) setText(before.current);
    input.current?.blur(); setOften(next);
  };
  const button = good ? `Give ${money(total)}${per} with ${ios ? 'Apple' : 'Google'} Pay` : 'Choose an amount';
  const pick = a => {
    input.current?.blur(); setText(String(a)); pop.setValue(0.9);
    Animated.spring(pop, { toValue: 1, speed: 20, bounciness: 12, useNativeDriver: Platform.OS !== 'web' }).start();
  };
  const give = () => {
    input.current?.blur(); setGiven(true); page.current?.scrollTo({ y: 0, animated: true });
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };
  return (
    <View style={{ flex: 1 }}>
      <Banner news={news} open={open} />
      <Scroll ref={page} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets bounces={false} overScrollMode="never" contentContainerStyle={{ paddingBottom: ios ? 112 : 20 }}>
        <View style={[s.hero, short && { paddingTop: 8, paddingBottom: 12 }]}>
          <Lights building={fund === FUNDS[0]} level={given ? 1 : good ? 0.12 + 0.7 * Math.min(1.1, Math.log1p(total) / Math.log1p(100)) : 0.05} />
          <View accessibilityLiveRegion="polite" style={{ alignItems: 'center' }}>
            <T s="h1" maxFontSizeMultiplier={1.1} accessibilityRole="header" style={s.line}>{given ? 'JazakAllahu khairan' : fund.line}</T>
            <T style={s.sub}>{given ? `${money(aided ? total + extra(total) : total)}${per}${aided ? ' with Gift Aid' : ''} for ${aided && fund === FUNDS[0] ? 'the New Masjid' : fund.name}` : fund.sub}</T>
          </View>
          {!given && <View style={{ alignSelf: 'stretch', marginTop: 14 }}><Choice hero size={size} options={FUNDS.map(f => f.short)} value={fund.short} onChange={v => setFund(FUNDS.find(f => f.short === v))} /></View>}
        </View>

        {!given && <View style={[s.form, short && { paddingTop: 8 }]}>
          <Choice size={size} options={OFTEN.map(o => o.name)} value={often.name} onChange={change} />
          <Animated.View style={{ transform: [{ scale: pop }] }}>
            <TextInput ref={input} accessibilityLabel="Amount in pounds" value={text && `£${text}`} placeholder="£0" placeholderTextColor={C.soft} inputMode="decimal" maxLength={9} selectTextOnFocus maxFontSizeMultiplier={1.1} style={[s.total, short && { height: 52, fontSize: 44 }]}
              onChangeText={v => setText(v.replace(/[^\d.]/g, '').replace(/^(\d*\.?\d{0,2}).*$/, '$1'))} />
          </Animated.View>
          <View style={s.amounts}>
            {[...amounts, 'Other'].map(a => {
              const on = a === 'Other' ? !listed : a === total;
              return <Key key={`${a}${on}`} outer={{ flex: 1 }} selected={on} onPress={() => (a === 'Other' ? other() : pick(a))} style={[s.amount, on && s.on]}>
                <T s="bold" maxFontSizeMultiplier={1.1} style={{ fontSize: a === 'Other' ? 15 : 17, color: on ? C.onAccent : C.text }}>{a === 'Other' ? a : `£${a}`}</T>
              </Key>;
            })}
          </View>
          <T style={s.small}>{total > MOST ? 'For more than £10,000, please speak to the masjid.' : !per ? 'This is a prototype. No money will be taken.' : `${often.amounts && good ? `${money(total * 7)} a week until` : 'Until'} you stop. Prototype: no money taken.`}</T>
          <Key disabled={!good} onPress={give} style={[s.pay, !good && s.wait]}><T s="bold" maxFontSizeMultiplier={1.2} numberOfLines={1} style={{ fontSize: Math.min(17, (Math.min(width, 480) - 56) / (button.length * 0.53)), color: good ? C.onAccent : C.soft }}>{button}</T></Key>
          <Key disabled={!good} onPress={give} style={[s.card, !good && { opacity: 0.45 }]}><T s="bold" style={{ fontSize: 16 }}>Pay by card</T></Key>
          <Tap label={`Giving Zakat? Call the masjid first, ${PHONE}`} {...web(call(PHONE))} style={s.zakat}><T style={[s.small, { marginTop: 0, marginBottom: 0 }]}>Giving Zakat? Call the masjid first: <T s="bold" style={{ fontSize: 14 }}>{PHONE}</T></T></Tap>
          {fund === FUNDS[0] && <Bank />}
          <Foot>In the finished app, donations go straight to the masjid’s own account.</Foot>
        </View>}

        {given && <View onLayout={e => { below.current = e.nativeEvent.layout.y; }} style={[s.form, { paddingTop: 16, gap: 12 }]}>
          {!aided && <GiftAid form={form} setForm={setForm} total={total} per={per} onOpen={() => page.current?.scrollTo({ y: below.current, animated: true })} onAdd={() => { input.current?.blur(); setForm(false); setAided(true); page.current?.scrollTo({ y: 0, animated: true }); }} />}
          {aided && fund === FUNDS[0] && <Card style={{ gap: 6 }}><T style={{ color: C.text }}>“{HADITH[0]}”</T><T s="strong">{HADITH[1]}</T></Card>}
          <T style={[s.small, { marginTop: 4, marginBottom: 4 }]}>In the finished app, {per ? `your ${money(total)}${per} would now be set up, and you could stop it here at any time` : `your ${money(total)} would now be with the masjid`}{aided ? `${per ? '. The masjid' : ', and it'} could claim the extra ${money(extra(total))}${per ? ' each time' : ''}` : ''}. This is a prototype, so no money was taken.</T>
          <Key onPress={() => open('home')} style={[s.pay, !aided && s.quiet]}><T s="bold" style={{ fontSize: 17, color: aided ? C.onAccent : C.text }}>Done</T></Key>
          {aided && <T style={[s.small, { color: C.soft }]}>If you pay tax at the higher or additional rate, you can claim some back too. Include {per ? 'these gifts' : 'this gift'} in your Self Assessment.</T>}
        </View>}
      </Scroll>
    </View>
  );
}

const W = 216, H = 220, PAD = 6;
const EDGE = arch(W, H), SHAPE = line(EDGE) + 'Z', TOP = (EDGE.length - 1) / 2;
// The two sides of the arch, each from the ground up, so they meet at the point.
const SIDES = [EDGE.slice(0, TOP + 1), EDGE.slice(TOP).reverse()], SIDE = length(SIDES[0]);
const PATTERN = starRow(5, 230), GoldPath = Animated.createAnimatedComponent(Path);

/* The new masjid at night, inside the logo's arch. A bigger gift lights it more and carries the gold further up both sides;
   giving lights it fully and the sides meet. It shows this one gift, not how much has been raised. */
function Lights({ level, building }) {
  const { s } = useS(), { height } = useWindowDimensions(), { top, bottom } = useSafeAreaInsets();
  const lit = useRef(new Animated.Value(0)).current, still = useRef(false);
  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then(v => { still.current = v; }, () => {}); }, []);
  useEffect(() => {
    // The line's length can't use the native driver, so neither does the shade that moves with it.
    Animated.timing(lit, { toValue: level, duration: still.current ? 0 : level === 1 ? 1100 : 650, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [level]);
  // Smaller on a shorter screen, so the button to give is in view without scrolling.
  const k = Math.max(0.3, Math.min(1, 1 - (830 - height + 1.3 * (top + bottom)) / H)), box = `${-PAD} ${-PAD} ${W + 2 * PAD} ${H + PAD}`, size = { width: (W + 2 * PAD) * k, height: (H + PAD) * k };
  const shade = lit.interpolate({ inputRange: [0, 1], outputRange: [0.82, 0] });
  return (
    <View style={size} accessible accessibilityRole="image" accessibilityLabel={building ? 'The New Masjid-e-Salaam at night. It gets brighter as you give more.' : 'The masjid’s logo. It gets brighter as you give more.'}>
      <View pointerEvents="none" style={[s.pattern, { left: size.width / 2 - 480, bottom: 101 * k - 95, transform: [{ scale: k }] }]}>
        <Svg width={960} height={190} viewBox="-480 -95 960 190"><Path d={PATTERN} fill="none" stroke={B.brass} strokeOpacity={0.28} strokeWidth={1.4} /></Svg>
      </View>
      <Svg {...size} viewBox={box} style={StyleSheet.absoluteFill}>
        <Defs>
          <ClipPath id="gate"><Path d={SHAPE} /></ClipPath>
          <RadialGradient id="lamp" gradientUnits="userSpaceOnUse" cx={W / 2} cy={H * 0.62} r={W * 0.62}><Stop offset="0" stopColor={B.brass} stopOpacity="0.5" /><Stop offset="1" stopColor={B.brass} stopOpacity="0" /></RadialGradient>
        </Defs>
        <Path d={SHAPE} fill={B.navy} />
        {building ? <SvgImage href={require('../assets/new-masjid.jpg')} width={W} height={H} preserveAspectRatio="xMidYMax slice" clipPath="url(#gate)" /> : <Rect width={W} height={H} fill="url(#lamp)" clipPath="url(#gate)" />}
      </Svg>
      {!building && <View style={s.logo}><SvgXml xml={LOGO} width={104 * k} height={120 * k} /></View>}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: shade }]}><Svg {...size} viewBox={box}><Path d={SHAPE} fill={B.ink} /></Svg></Animated.View>
      <Svg {...size} viewBox={box} style={StyleSheet.absoluteFill}>
        <Path d={line(EDGE)} fill="none" stroke="#fff" strokeOpacity={0.22} strokeWidth={4} strokeLinejoin="round" />
        {SIDES.map((side, i) => <GoldPath key={i} d={line(side)} fill="none" stroke={B.brass} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={[SIDE, SIDE * 2]} strokeDashoffset={lit.interpolate({ inputRange: [0, 1], outputRange: [SIDE, 0] })} />)}
      </Svg>
    </View>
  );
}

const useS = themed(C => ({
  hero: { backgroundColor: C.hero, alignItems: 'center', paddingTop: 14, paddingHorizontal: 16, paddingBottom: 16, overflow: 'hidden' },
  pattern: { position: 'absolute', width: 960, height: 190 },
  logo: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 22 },
  line: { fontSize: 27, lineHeight: 33, marginTop: 10, textAlign: 'center' },
  sub: { color: C.heroSoft, textAlign: 'center' },
  form: { paddingHorizontal: 16, paddingTop: 12 },
  total: { height: 64, marginTop: 4, padding: 0, textAlign: 'center', fontFamily: F.head, fontSize: 54, color: C.text, ...(Platform.OS === 'web' && { outlineStyle: 'none' }) },
  amounts: { flexDirection: 'row', gap: 8 },
  amount: { height: 48, borderRadius: 24, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  on: { backgroundColor: C.accent, borderColor: C.accent },
  small: { fontSize: 14, lineHeight: 20, textAlign: 'center', color: C.text, marginTop: 12, marginBottom: 10 },
  pay: { height: 54, borderRadius: 27, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  wait: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line },
  quiet: { backgroundColor: 'transparent', borderWidth: 1, borderColor: C.edge },
  zakat: { minHeight: 44, justifyContent: 'center' },
  card: { height: 48, marginTop: 4, alignItems: 'center', justifyContent: 'center' },
}));
