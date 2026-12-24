import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, View } from 'react-native';

/* A sound wave that keeps moving, and swells under a finger. It is drawn, not measured from the broadcast: reading the
   real sound needs the microphone permission on Android. So it must never be the only sign that something is playing. */
const STEPS = 84, SECONDS = 7, native = Platform.OS !== 'web';
const range = [...Array(STEPS + 1)].map((_, i) => i / STEPS);
// Whole numbers of waves in each loop, so the end meets the start.
const height = (t, i) => {
  const w = (speed, length) => Math.sin(2 * Math.PI * (speed * t - i / length));
  return Math.max(0, 0.5 + 0.3 * w(2, 9) + 0.24 * w(5, 4.3) + 0.16 * w(-6, 2.7));
};

export function Wave({ level, color, height: tall = 32, style }) {
  const clock = useRef(new Animated.Value(0)).current, power = useRef(new Animated.Value(level)).current;
  const finger = useRef(new Animated.Value(0)).current, x = useRef(new Animated.Value(0)).current;
  const box = useRef(null), left = useRef(0), [count, setCount] = useState(0);

  useEffect(() => {
    let run, gone;
    const start = still => {
      run?.stop(); run = undefined;
      if (gone || still) return;
      clock.setValue(0);
      run = Animated.loop(Animated.timing(clock, { toValue: 1, duration: SECONDS * 1000, easing: Easing.linear, useNativeDriver: native, isInteraction: false }));
      run.start();
    };
    // For anyone who has asked their phone for less movement, it stays still.
    AccessibilityInfo.isReduceMotionEnabled().then(start, () => start(false));
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', start);
    return () => { gone = true; run?.stop(); sub?.remove(); };
  }, []);
  useEffect(() => { Animated.timing(power, { toValue: level, duration: 500, useNativeDriver: native }).start(); }, [level]);

  const press = to => Animated.spring(finger, { toValue: to, speed: 20, bounciness: 6, useNativeDriver: native }).start();
  const follow = e => { const t = e.nativeEvent.touches?.[0]; if (t) x.setValue(t.pageX - left.current); };
  return (
    <View ref={box} style={[{ height: tall, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, style]}
      accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      onLayout={e => { setCount(Math.floor((e.nativeEvent.layout.width + 3) / 6)); box.current?.measureInWindow(at => { left.current = at; }); }}
      onTouchStart={e => { follow(e); press(1); }} onTouchMove={follow} onTouchEnd={() => press(0)} onTouchCancel={() => press(0)}>
      {[...Array(count)].map((_, i) => <Bar key={i} {...{ i, count, clock, power, finger, x, color, tall }} />)}
    </View>
  );
}

function Bar({ i, count, clock, power, finger, x, color, tall }) {
  const make = () => {
    const ends = Math.sin(Math.PI * (i + 0.8) / (count + 0.6)) ** 0.7, at = i * 6 + 1.5;
    const wave = clock.interpolate({ inputRange: range, outputRange: range.map(t => ends * height(t, i)) });
    const near = x.interpolate({ inputRange: [at - 30, at, at + 30], outputRange: [0, 0.7, 0], extrapolate: 'clamp' });
    const sum = Animated.add(0.1, Animated.add(Animated.multiply(wave, power), Animated.multiply(near, finger)));
    return { ends, scaleY: sum.interpolate({ inputRange: [0, 0.6, 1.8], outputRange: [0, 0.6, 1], extrapolate: 'clamp' }) };
  };
  const made = useRef(null);
  if (made.current?.count !== count) made.current = { count, ...make() };
  const { ends, scaleY } = made.current;
  return <Animated.View pointerEvents="none" style={{ width: 3, height: tall, borderRadius: 1.5, backgroundColor: color, opacity: 0.35 + 0.65 * ends, transform: [{ scaleY }] }} />;
}
