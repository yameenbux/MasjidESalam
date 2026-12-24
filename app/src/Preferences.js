// System preferences: light or dark, and how big the words are. Both change the whole app straight away and are kept.
import { useRef } from 'react';
import { PanResponder, View } from 'react-native';
import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg';
import table from './timetable.json';
import { arch, line } from './arch';
import { Page } from './More';
import { LOOKS, SIZES, themed, useLook } from './theme';
import { NAMES, ampm, clock, next } from './times';
import { Card, Icon, Key, Section, T, buzz } from './ui';

// The Home screen in miniature, drawn in a look's own colours, whichever look the app is in.
const W = 84, H = 140, GATE = line(arch(44, 45));
function Mini({ look }) {
  const C = LOOKS[look], dark = look === 'dark';
  return <G>
    <Rect width={W} height={H} fill={C.bg} />
    {!dark && <Rect width={W} height={62} fill={C.hero} />}
    <G transform="translate(20 13)"><Path d={GATE} fill="#fff" fillOpacity={0.06} stroke={C.brass} strokeWidth={2} strokeLinejoin="round" /></G>
    <Rect x={33} y={34} width={18} height={6} rx={3} fill="#fff" /><Rect x={30} y={44} width={24} height={3} rx={1.5} fill={C.heroSoft} opacity={0.6} />
    <Rect x={8} y={56} width={68} height={11} rx={5.5} fill={C.brass} />
    <Rect x={8} y={73} width={68} height={24} rx={6} fill={C.card} />
    {[0, 1, 2, 3, 4].map(i => <G key={i}><Rect x={13.5 + i * 12.6} y={79} width={7} height={3} rx={1.5} fill={C.soft} opacity={0.55} /><Rect x={13.5 + i * 12.6} y={87} width={7} height={4} rx={2} fill={i === 3 ? C.brass : C.text} /></G>)}
    <Rect x={8} y={102} width={68} height={14} rx={6} fill={C.card} />
    <Rect x={8} y={123} width={68} height={11} rx={5.5} fill={C.bar} />
    {[0, 1, 2, 3, 4].map(i => <Rect key={i} x={15.5 + i * 12.6} y={127} width={3} height={3} rx={1.5} fill={i ? C.soft : C.tabIcon} />)}
  </G>;
}
const LOOK = [['auto', 'Auto', 'Follows your phone’s own setting.'], ['light', 'Light', 'Always light.'], ['dark', 'Dark', 'Always dark. Easier on the eyes at night.']];

export function Preferences({ now, onBack }) {
  const { C, s } = useS(), { choice, setChoice, size, setSize, phoneSize } = useLook();
  const n = next(table, now), at = Math.max(0, SIZES.findIndex(([name]) => name === size));
  // Slide along the line, or tap a step. `live` lets the slide, set up once, see the latest choice.
  const live = useRef(), track = useRef(null), box = useRef({ x: 0, w: 1 });
  live.current = i => { if (i !== at) { buzz(); setSize(SIZES[i][0]); } };
  const slide = useRef(PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 6 && Math.abs(g.dx) > Math.abs(g.dy),
    onPanResponderGrant: () => track.current?.measureInWindow((x, y, w) => { box.current = { x, w }; }),
    onPanResponderMove: (_, g) => { const { x, w } = box.current; if (w > 1) live.current(Math.max(0, Math.min(SIZES.length - 1, Math.floor((g.moveX - x) / w * SIZES.length)))); },
    onPanResponderTerminationRequest: () => false,
  })).current;
  return (
    <Page title="System preferences" onBack={onBack}>
      <Section title="Appearance" />
      <Card style={s.looks}>
        <View accessibilityRole="radiogroup" style={s.row}>
          {LOOK.map(([id, name]) => {
            const on = choice === id;
            return <Key key={id + on} label={name} accessibilityRole="radio" aria-checked={on} onPress={() => setChoice(id)} outer={{ flex: 1 }} style={s.look}>
              <View style={[s.frame, on && s.framed]}>
                <View style={s.glass}>
                  <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
                    {id === 'auto' && <Defs><ClipPath id="half"><Path d={`M${W / 2} 0H${W}V${H}H${W / 2}Z`} /></ClipPath></Defs>}
                    <Mini look={id === 'dark' ? 'dark' : 'light'} />
                    {id === 'auto' && <G clipPath="url(#half)"><Mini look="dark" /></G>}
                  </Svg>
                </View>
              </View>
              <View style={s.name}>
                <View style={[s.dot, on && s.dotOn]}>{on && <Icon n="tick" size={13} color={C.onAccent} />}</View>
                <T s={on ? 'bold' : 'strong'} maxFontSizeMultiplier={1.15}>{name}</T>
              </View>
            </Key>;
          })}
        </View>
        <T accessibilityLiveRegion="polite" style={s.about}>{LOOK.find(([id]) => id === choice)?.[2]}</T>
      </Card>

      <Section title="Text size" />
      <Card style={{ gap: 14 }}>
        <View accessible style={s.sample}>
          <Icon n={`p${n.i}`} size={28} color={C.next} />
          <View style={{ flex: 1 }}><T s="strong" style={{ fontSize: 18, lineHeight: 24 }}>{NAMES[n.i]}</T><T style={{ fontSize: 15, lineHeight: 20 }}>Jama‘ah</T></View>
          <T s="bold" style={{ fontSize: 20, lineHeight: 26 }}>{clock(n.time)} {ampm(n.time)}</T>
        </View>
        <View style={s.slider}>
          <T allowFontScaling={false} s="strong" style={{ fontSize: 15 }}>A</T>
          <View ref={track} collapsable={false} accessibilityRole="radiogroup" style={s.track} {...slide.panHandlers}>
            <View style={s.rail} /><View style={[s.rail, s.filled, { width: `${at * 25}%` }]} />
            {SIZES.map(([name], i) => <Key key={name + (i === at)} label={`${name} text`} accessibilityRole="radio" aria-checked={i === at} onPress={() => setSize(name)} outer={{ flex: 1 }} style={s.stop}>
              <View style={i === at ? s.knob : [s.step, i < at && { backgroundColor: C.accent }]} />
            </Key>)}
          </View>
          <T allowFontScaling={false} s="strong" style={{ fontSize: 26, lineHeight: 32 }}>A</T>
        </View>
        <T accessibilityLiveRegion="polite" s="strong" maxFontSizeMultiplier={1.15} style={{ textAlign: 'center' }}>{size}</T>
        {phoneSize >= 1.3 && <T style={{ textAlign: 'center' }}>Your phone’s own text size is already as big as this app can show.</T>}
      </Card>
    </Page>
  );
}

const useS = themed(C => ({
  looks: { paddingHorizontal: 10, paddingVertical: 14 },
  row: { flexDirection: 'row' },
  look: { alignItems: 'center', gap: 9, paddingVertical: 2 },
  frame: { width: 92, padding: 3, borderRadius: 19, borderWidth: 2, borderColor: 'transparent' },
  framed: { borderColor: C.brass },
  glass: { aspectRatio: W / H, borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: C.rule },
  name: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 26 },
  dot: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: C.off, alignItems: 'center', justifyContent: 'center' },
  dotOn: { borderColor: C.accent, backgroundColor: C.accent },
  about: { textAlign: 'center', marginTop: 10, paddingHorizontal: 8, fontSize: 15, lineHeight: 21 },
  // As tall as the biggest words need, so the slider stays still under the finger.
  sample: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 84, paddingHorizontal: 14, borderRadius: 14, backgroundColor: C.note, borderWidth: 1, borderColor: C.noteLine },
  slider: { flexDirection: 'row', alignItems: 'center', gap: 4, userSelect: 'none' },
  track: { flex: 1, flexDirection: 'row', height: 48 },
  rail: { position: 'absolute', left: '12.5%', width: '75%', top: 22, height: 4, borderRadius: 2, backgroundColor: C.chip },
  filled: { backgroundColor: C.accent },
  stop: { height: 48, alignItems: 'center', justifyContent: 'center' },
  step: { width: 12, height: 12, borderRadius: 6, backgroundColor: C.off },
  knob: { width: 28, height: 28, borderRadius: 14, backgroundColor: C.accent, borderWidth: 4, borderColor: C.card, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 3 },
}));
