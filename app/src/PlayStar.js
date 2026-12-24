import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { B } from './theme';
import { Icon, Key } from './ui';

const SIZE = 100, WIDE = 228, OUT = 110, native = Platform.OS !== 'web';
// The rosette: the eight points of a circle joined to every second and every third one along, the way the old patterns are drawn.
const at = i => [Math.sin(Math.PI * i / 4) * OUT, -Math.cos(Math.PI * i / 4) * OUT].map(n => n.toFixed(2)).join(' ');
const EIGHT = [0, 1, 2, 3, 4, 5, 6, 7], join = step => EIGHT.map(i => `M${at(i)}L${at(i + step)}`).join('');

// The big play button: the eight-pointed star in gold, on a rosette that turns slowly while the broadcast plays.
export function PlayStar({ playing, on, ...p }) {
  const turn = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!playing) return;
    let run, gone;
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then(still => {
      if (gone || still) return;
      // The rosette looks the same every eighth of a turn, so that is one loop.
      turn.setValue(0);
      run = Animated.loop(Animated.timing(turn, { toValue: 1, duration: 12000, easing: Easing.linear, useNativeDriver: native, isInteraction: false }));
      run.start();
    });
    return () => { gone = true; run?.stop(); };
  }, [playing]);
  return (
    <View style={s.place}>
      <Animated.View pointerEvents="none" style={[s.rosette, { transform: [{ rotate: turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '45deg'] }) }] }]}>
        <Svg width={WIDE} height={WIDE} viewBox={`${-WIDE / 2} ${-WIDE / 2} ${WIDE} ${WIDE}`}>
          <G fill="none" stroke={B.brass} strokeLinejoin="round">
            <Path d={join(3)} strokeOpacity={0.6} strokeWidth={1.2} /><Path d={join(2)} strokeOpacity={0.28} strokeWidth={1.2} /><Circle r={OUT} strokeOpacity={0.4} />
          </G>
        </Svg>
      </Animated.View>
      <Key {...p} hitSlop={6} style={s.button}>
        <View style={s.square} /><View style={[s.square, { transform: [{ rotate: '45deg' }] }]} />
        <Icon n={on ? 'stop' : 'play'} size={76} color={B.ink} fill={B.ink} />
      </Key>
    </View>
  );
}

const SIDE = SIZE * 0.8;
const s = StyleSheet.create({
  place: { width: SIZE, height: SIZE, marginTop: 52, marginBottom: 58 },
  rosette: { position: 'absolute', left: (SIZE - WIDE) / 2, top: (SIZE - WIDE) / 2, width: WIDE, height: WIDE },
  button: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  square: { position: 'absolute', left: (SIZE - SIDE) / 2, top: (SIZE - SIDE) / 2, width: SIDE, height: SIDE, borderRadius: 13, backgroundColor: B.brass },
});
