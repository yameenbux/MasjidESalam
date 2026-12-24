import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Path, RadialGradient, Stop } from 'react-native-svg';
import { B } from './theme';
import { Icon, Key, starRow } from './ui';

const SIZE = 120, WIDE = 480, TALL = 140;
// The pattern on the New Masjid card, larger, with its middle star framing the button.
const PATTERN = starRow(5, 164);

// The big play button: a gold symbol inside the middle star, which is the part to press.
export const PlayStar = ({ on, ...props }) => (
  <View style={s.place}>
    <View pointerEvents="none" style={s.pattern}>
      <Svg width={WIDE} height={TALL} viewBox={`${-WIDE / 2} ${-TALL / 2} ${WIDE} ${TALL}`}>
        <Defs><RadialGradient id="fadeout" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="230"><Stop offset="0.28" stopColor={B.brass} stopOpacity="1" /><Stop offset="0.36" stopColor={B.brass} stopOpacity="0.55" /><Stop offset="1" stopColor={B.brass} stopOpacity="0.08" /></RadialGradient></Defs>
        <Path d={PATTERN} fill="none" stroke="url(#fadeout)" strokeWidth={1.6} />
      </Svg>
    </View>
    <Key {...props} hitSlop={6} style={s.button}>
      <Icon n={on ? 'stop' : 'play'} size={92} color={B.brass} fill={B.brass} />
    </Key>
  </View>
);

const s = StyleSheet.create({
  place: { width: SIZE, height: SIZE, marginTop: 10, marginBottom: 16 },
  pattern: { position: 'absolute', left: (SIZE - WIDE) / 2, top: (SIZE - TALL) / 2, width: WIDE, height: TALL },
  button: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
});
