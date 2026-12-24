import * as NavigationBar from 'expo-navigation-bar';
import { createContext, useContext, useEffect } from 'react';
import { Appearance, Platform, StyleSheet, useColorScheme, useWindowDimensions } from 'react-native';
import { useSaved } from './store';

// The brand colours, the same in both looks. `brass` is the masjid's gold and the only gold in the app. It is never used for words on white.
export const B = { navy: '#20325C', ink: '#0B1428', brass: '#DDAA2E', white: '#fff', lit: '#DDAA2E' };

/* hero: the top of each screen, always dark, so words on it are always white.
   accent: buttons and whatever is chosen. next: the icon of the prayer that is next. tint: the bar shown while listening. feature: the new masjid card, navy with a brass edge, so it reads apart from the ink Listen live card above it. note: sunrise, Fridays and short notices. */
export const LOOKS = {
  light: {
    ...B, bg: '#EAEDF3', hero: B.navy, heroButton: '#36476D', heroLine: '#36476D', heroChoice: '#36476D', heroOn: B.white, heroOnText: B.navy, heroSoft: '#DFE4EF',
    text: B.navy, soft: '#4A5570', icon: B.navy, card: B.white, line: '#DDE1EA', rule: '#C3CADB', edge: B.navy, accent: B.navy, onAccent: B.white, accentIcon: B.brass, tint: B.navy, next: B.navy, feature: B.navy,
    note: '#F9F0DA', noteLine: '#EED496', chip: '#D9DFEC', bar: B.white, tabIcon: B.navy, off: '#B4BBCB',
  },
  dark: {
    ...B, bg: B.ink, hero: 'transparent', heroButton: '#1D2C53', heroLine: '#3C4F7D', heroChoice: '#1D2C53', heroOn: B.brass, heroOnText: B.ink, heroSoft: '#BCC5D8',
    text: B.white, soft: '#BCC5D8', icon: B.brass, card: '#1D2C53', line: '#3C4F7D', rule: '#3F507E', edge: '#BCC5D8', accent: B.brass, onAccent: B.ink, accentIcon: B.ink, tint: '#2E4372', next: B.brass, feature: B.navy,
    note: '#2D2C35', noteLine: '#826C38', chip: '#2E4372', bar: B.navy, tabIcon: B.brass, off: '#56648A',
  },
};

// The text sizes people can choose from.
export const SIZES = [['Small', 0.9], ['Standard', 1], ['Large', 1.15], ['Extra large', 1.3]];

const Look = createContext({ look: 'light', grow: 1 });
export const useLook = () => useContext(Look);

// `choice` is auto, light or dark. Auto follows the phone, and changes with it.
export function LookProvider({ children }) {
  const [choice, setChoice, ready] = useSaved('look', 'auto'), phone = useColorScheme();
  // `grow` is how much bigger to draw words: the phone's own text size times the size chosen here.
  const [size, setSize, sized] = useSaved('size', 'Standard'), { fontScale = 1 } = useWindowDimensions(), grow = fontScale * (SIZES.find(([n]) => n === size)?.[1] ?? 1);
  // Tells the phone too, so its keyboard, messages and button strip match.
  useEffect(() => { if (ready && Platform.OS !== 'web') Appearance.setColorScheme(choice === 'auto' ? 'unspecified' : choice); }, [choice, ready]);
  const look = choice === 'auto' ? (phone === 'dark' ? 'dark' : 'light') : choice;
  // Android's own buttons sit on our bottom bar, and can end up white on white if the app and phone differ. `phone` is here to set them again after it changes.
  useEffect(() => { if (Platform.OS === 'android' && ready) NavigationBar.setButtonStyleAsync(look === 'dark' ? 'light' : 'dark').catch(() => {}); }, [look, phone, ready]);
  useEffect(() => { if (Platform.OS === 'web') document.body.style.background = LOOKS[look].bg; }, [look]);
  return <Look.Provider value={{ look, choice, setChoice, size, setSize, grow, phoneSize: fontScale, ready: ready && sized }}>{children}</Look.Provider>;
}

// Styles written once and made for both looks: `const useS = themed(C => ({ ... }))`, then `const { C, s } = useS()`.
export function themed(make) {
  const made = {};
  return () => {
    const { look } = useLook(), C = LOOKS[look];
    return (made[look] ??= { C, s: StyleSheet.create(make(C)) });
  };
}
