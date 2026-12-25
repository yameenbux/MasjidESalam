import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { BANK } from './content';
import { themed } from './theme';
import { Card, Icon, Key, T } from './ui';

// Some browsers refuse the modern way to copy when the page sits inside another, so try the old one as well.
const copy = async text => {
  try { if (await Clipboard.setStringAsync(text)) return true; } catch {}
  if (Platform.OS !== 'web') return false;
  const box = Object.assign(document.createElement('textarea'), { value: text, readOnly: true });
  box.style.cssText = 'position:fixed;top:0;opacity:0;font-size:16px'; document.body.append(box); box.select();
  try { return document.execCommand('copy'); } catch { return false; } finally { box.remove(); }
};

/* The new building's bank account, for people who would rather send it themselves. Unlike the rest of this page, it is real. */
export function Bank() {
  const { C, s } = useS(), [done, setDone] = useState(null);
  useEffect(() => { if (done) { const t = setTimeout(() => setDone(null), 2500); return () => clearTimeout(t); } }, [done]);
  const press = async (label, value) => setDone({ label, ok: await copy(value.replace(/(\d)-(?=\d)/g, '$1')) });
  return (
    <Card style={s.card}>
      <T s="h2" accessibilityRole="header">Bank transfer</T>
      <T style={s.small}>This account is only for the new masjid.</T>
      {BANK.map(([label, value]) => {
        const now = done?.label === label;
        return <View key={label} style={s.row}>
          <View style={{ flex: 1 }}><T style={s.small}>{label}</T><T s="bold" selectable style={label === 'Account name' ? s.name : s.digits}>{value}</T></View>
          <Key label={`Copy ${label.toLowerCase()}`} hitSlop={6} onPress={() => press(label, value)} style={s.copy}>
            {now && done.ok && <Icon n="tick" size={16} color={C.text} />}
            <T s="strong" maxFontSizeMultiplier={1.15} accessibilityLiveRegion="polite" style={s.small}>{now ? (done.ok ? 'Copied' : 'Hold to copy') : 'Copy'}</T>
          </Key>
        </View>;
      })}
      <T style={[s.small, s.real]}>This is the masjid’s real account. Money you send to it will arrive.</T>
    </Card>
  );
}

const useS = themed(C => ({
  card: { marginTop: 6, marginBottom: 4 },
  small: { fontSize: 14, lineHeight: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: C.line },
  name: { fontSize: 16, lineHeight: 21 },
  digits: { fontSize: 20, lineHeight: 26, letterSpacing: 0.6 },
  copy: { flexDirection: 'row', gap: 5, minWidth: 76, height: 38, borderRadius: 19, paddingHorizontal: 14, borderWidth: 1, borderColor: C.edge, alignItems: 'center', justifyContent: 'center' },
  real: { marginTop: 10, color: C.text },
}));
