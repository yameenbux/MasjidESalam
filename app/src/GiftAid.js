import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Platform, TextInput, View } from 'react-native';
import { TRUST, money } from './content';
import { themed, useLook } from './theme';
import { Card, F, Icon, Key, T, Tap } from './ui';

// A charity can claim 25p for each £1, rounded down to the penny.
export const extra = total => Math.floor(Math.round(total * 100) / 4) / 100;

const FIELDS = [
  { id: 'first', label: 'First name', need: 'your first name', autoComplete: 'given-name', half: true },
  { id: 'last', label: 'Last name', need: 'your last name', autoComplete: 'family-name', half: true },
  { id: 'home', label: 'Home address', need: 'your home address', autoComplete: 'street-address' },
  { id: 'code', label: 'Postcode', need: 'a full UK postcode', autoComplete: 'postal-code', autoCapitalize: 'characters', maxLength: 8, ok: v => /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i.test(v) },
];

/* Offered after the gift, so it never slows the giving down. HMRC needs a name, a home address, the charity's name, which
   gift it covers, a clear yes, and the warning about tax. `onOpen` lets the page bring the form into view.
   Nothing typed here is saved or sent: it lives in this component and goes when the screen does. */
export function GiftAid({ total, per, onOpen, onAdd }) {
  const { C, s } = useS(), { grow } = useLook();
  const [form, setForm] = useState(false), [v, setV] = useState({}), [yes, setYes] = useState(false), [missing, setMissing] = useState('');
  const boxes = useRef([]), more = money(extra(total));
  // Once the form is drawn, or the page is still too short to scroll to it.
  useEffect(() => { if (form) { const t = setTimeout(onOpen, 80); return () => clearTimeout(t); } }, [form]);
  const add = () => {
    const at = FIELDS.findIndex(({ id, ok }) => { const x = (v[id] || '').trim(); return !x || (ok && !ok(x)); });
    if (at >= 0) { setMissing(`Please add ${FIELDS[at].need}.`); boxes.current[at]?.focus(); return; }
    if (!yes) return setMissing('Please tick the box to agree.');
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    onAdd();
  };
  const field = ({ id, label, need, half, ok, ...p }, i) => (
    <View key={id} style={half && { flex: 1 }}>
      <T s="strong" style={s.label}>{label}</T>
      <TextInput ref={r => { boxes.current[i] = r; }} accessibilityLabel={label} autoCorrect={false} autoCapitalize="words" {...p} value={v[id] || ''} onChangeText={x => { setMissing(''); setV({ ...v, [id]: id === 'code' ? x.toUpperCase() : x }); }}
        returnKeyType={i < FIELDS.length - 1 ? 'next' : 'done'} submitBehavior={i < FIELDS.length - 1 ? 'submit' : 'blurAndSubmit'} onSubmitEditing={() => boxes.current[i + 1]?.focus()} allowFontScaling={false} style={[s.input, { fontSize: 17 * Math.min(1.2, grow) }]} />
    </View>
  );
  return (
    <Card style={{ gap: 10 }}>
      <View>
        <T s="h2" accessibilityRole="header">{money(total)} can become {money(total + extra(total))}{per}</T>
        <T>{form ? `Gift Aid adds ${more}${per && ' each time'}. HMRC needs these details to pay it.` : `If you pay UK tax, Gift Aid adds ${more} to ${per ? 'each' : 'your'} gift at no cost to you.`}</T>
      </View>
      {!form && <Key onPress={() => { setForm(true); }} style={s.button}><T s="bold" style={s.buttonText}>Add Gift Aid</T></Key>}
      {form && <>
        <View style={{ flexDirection: 'row', gap: 10 }}>{FIELDS.slice(0, 2).map(field)}</View>
        {FIELDS.slice(2).map((f, i) => field(f, i + 2))}
        <Tap accessibilityRole="checkbox" accessibilityState={{ checked: yes }} aria-checked={yes} fade={0.8} onPress={() => { setMissing(''); setYes(!yes); }} style={s.agree}>
          <View key={String(yes)} style={[s.box, yes && s.ticked]}>{yes && <Icon n="tick" size={18} color={C.onAccent} />}</View>
          <View style={{ flex: 1, gap: 4 }}>
            <T s="strong" style={s.words}>I want to Gift Aid my donation of {money(total)}{per && ' and any donations I make in the future or have made in the past 4 years'} to {TRUST}.</T>
            {/* HMRC's own wording, from its forms for a single donation and for multiple donations. Do not reword either. */}
            <T style={s.words}>{per ? 'I am a UK taxpayer and understand that if I pay less Income Tax and/or Capital Gains Tax than the amount of Gift Aid claimed on all my donations in that tax year it is my responsibility to pay any difference.' : 'I am a UK taxpayer and understand that if I pay less Income Tax and/or Capital Gains Tax in the current tax year than the amount of Gift Aid claimed on all my donations it is my responsibility to pay any difference.'}</T>
            {!!per && <T style={s.words}>Tell the masjid if you want to cancel this, change your name or address, or no longer pay enough tax.</T>}
          </View>
        </Tap>
        {!!missing && <T s="strong" accessibilityLiveRegion="polite" accessibilityRole="alert">{missing}</T>}
        <Key onPress={add} style={s.button}><T s="bold" style={s.buttonText}>Add {more} with Gift Aid</T></Key>
        <T style={[s.words, { textAlign: 'center' }]}>This is a prototype. Nothing you type is saved or sent.</T>
      </>}
    </Card>
  );
}

const useS = themed(C => ({
  label: { fontSize: 14, lineHeight: 20, marginBottom: 4 },
  input: { height: 48, borderRadius: 12, borderWidth: 1, borderColor: C.soft, backgroundColor: C.bg, paddingHorizontal: 12, paddingVertical: 0, fontFamily: F.body, fontSize: 17, color: C.text },
  agree: { flexDirection: 'row', gap: 12, paddingVertical: 6 },
  box: { width: 26, height: 26, borderRadius: 7, borderWidth: 2, borderColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  ticked: { backgroundColor: C.accent, borderColor: C.accent },
  words: { fontSize: 14, lineHeight: 20 },
  button: { height: 52, borderRadius: 26, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  buttonText: { fontSize: 17, color: C.onAccent },
}));
