import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Path, RadialGradient, Stop } from 'react-native-svg';
import { B } from './theme';
import { Icon, Key, starRow } from './ui';

const SIZE = 100, WIDE = 480, TALL = 140;
// The pattern on the New Masjid card, larger, with its middle star framing the button.
const PATTERN = starRow(5, 164);

// The big play button: the eight-pointed star in gold.
export const PlayStar = ({ on, ...props }) => (
  <View style={s.place}>
    <View pointerEvents="none" style={s.pattern}>
      <Svg width={WIDE} height={TALL} viewBox={`${-WIDE / 2} ${-TALL / 2} ${WIDE} ${TALL}`}>
        <Defs><RadialGradient id="fadeout" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="230"><Stop offset="0.3" stopColor={B.brass} stopOpacity="0.6" /><Stop offset="1" stopColor={B.brass} stopOpacity="0.08" /></RadialGradient></Defs>
        <Path d={PATTERN} fill="none" stroke="url(#fadeout)" strokeWidth={1.4} />
      </Svg>
    </View>
    <Key {...props} hitSlop={6} style={s.button}>
      <View style={s.square} /><View style={[s.square, { transform: [{ rotate: '45deg' }] }]} />
      <Icon n={on ? 'stop' : 'play'} size={76} color={B.ink} fill={B.ink} />
    </Key>
  </View>
);

const SIDE = SIZE * 0.8;
const s = StyleSheet.create({
  place: { width: SIZE, height: SIZE, marginTop: 20, marginBottom: 26 },
  pattern: { position: 'absolute', left: (SIZE - WIDE) / 2, top: (SIZE - TALL) / 2, width: WIDE, height: TALL },
  button: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  square: { position: 'absolute', left: (SIZE - SIDE) / 2, top: (SIZE - SIDE) / 2, width: SIDE, height: SIDE, borderRadius: 13, backgroundColor: B.brass },
});
