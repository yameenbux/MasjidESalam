import { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { FUNDS, GIFTS } from './content';
import { themed } from './theme';
import { Banner } from './Banner';
import { Button, Card, F, Header, Icon, Note, T, Tap, ios } from './ui';

const AMOUNTS = [...GIFTS, 100];

// A walk-through only. There is no payment code in this app: nothing here can take money.
export default function Donate({ start, open, news }) {
  const { C, s } = useS();
  const [step, setStep] = useState('amount'), [fund, setFund] = useState(0), [amount, setAmount] = useState(10), [other, setOther] = useState('');
  useEffect(() => { if (start) { setStep('amount'); setFund(0); setAmount(start.amount); setOther(''); } }, [start]);
  const total = amount === 'other' ? Number(other) : amount, good = total >= 1 && total <= 10000;
  const ways = [ios ? 'Apple Pay' : 'Google Pay', 'Card'];
  return (
    <View style={{ flex: 1 }}>
      {step === 'pay' ? <Header title="How to pay" onBack={() => setStep('amount')} /> : <Banner news={news} open={open} />}
      <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ padding: 16, paddingBottom: ios ? 120 : 24, gap: 12 }}>
        {step !== 'done' && <Note>This is a prototype. No money will be taken.</Note>}
        {step === 'amount' && <>
          <T s="h2">Donate to</T>
          <Card style={{ paddingVertical: 2 }}>
            {FUNDS.map(([name, sub], i) => (
              <Tap key={name} selected={fund === i} onPress={() => setFund(i)} style={[s.fund, i === 0 && s.line]}>
                <View style={{ flex: 1 }}><T s="strong">{name}</T><T>{sub}</T></View>
                <View key={String(fund === i)} style={[s.radio, fund === i && { backgroundColor: C.accent, borderColor: C.accent }]}>{fund === i && <Icon n="tick" size={18} color={C.onAccent} />}</View>
              </Tap>
            ))}
          </Card>
          <T s="h2">How much?</T>
          <View style={s.grid}>
            {AMOUNTS.map(a => <Tap key={a} selected={amount === a} onPress={() => setAmount(a)} style={[s.amount, amount === a && s.on]}><T s="bold" style={{ fontSize: 20, color: amount === a ? C.onAccent : C.text }}>£{a}</T></Tap>)}
          </View>
          <View style={[s.other, amount === 'other' && { borderColor: C.accent }]}>
            <T s="bold" style={{ fontSize: 20 }}>£</T>
            <TextInput accessibilityLabel="Another amount in pounds" placeholder="Another amount" placeholderTextColor={C.soft} inputMode="decimal" value={other} maxLength={8} style={s.input}
              onFocus={() => setAmount('other')} onChangeText={v => { setAmount('other'); setOther(v.replace(/[^\d.]/g, '').replace(/^(\d*\.?\d{0,2}).*$/, '$1')); }} />
          </View>
          {amount === 'other' && total > 10000 && <T>For more than £10,000, please speak to the masjid.</T>}
          <Button title={good ? `Give ${money(total)}` : 'Choose an amount'} disabled={!good} onPress={() => setStep('pay')} />
          <T>In the finished app, donations go straight to the masjid’s own account.</T>
        </>}
        {step === 'pay' && <>
          <Card><T>{FUNDS[fund][0]}</T><T s="h2" style={{ fontSize: 38, lineHeight: 42 }}>{money(total)}</T></Card>
          {ways.map((w, i) => <Button key={w} title={i ? 'Pay by card' : `Pay with ${w}`} quiet={!!i} onPress={() => setStep('done')} />)}
        </>}
        {step === 'done' && <Card style={{ alignItems: 'center', gap: 10, paddingVertical: 28 }}>
          <View style={s.tick}><Icon n="tick" size={34} color={C.ink} /></View>
          <T s="h2" style={{ textAlign: 'center' }}>JazakAllahu khairan</T>
          <T style={{ textAlign: 'center' }}>In the finished app, your {money(total)} would now be with the masjid. This is a prototype, so no money was taken.</T>
          <Button title="Done" style={{ alignSelf: 'stretch', marginTop: 8 }} onPress={() => { setStep('amount'); open('home'); }} />
        </Card>}
      </ScrollView>
    </View>
  );
}
const money = n => `£${n % 1 ? n.toFixed(2) : n.toLocaleString('en-GB')}`;

const useS = themed(C => ({
  fund: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 68, paddingVertical: 10 },
  line: { borderBottomWidth: 1, borderBottomColor: C.line },
  radio: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', gap: 8 },
  amount: { flex: 1, height: 56, borderRadius: 16, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  on: { backgroundColor: C.accent, borderColor: C.accent },
  other: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 56, borderRadius: 16, backgroundColor: C.card, paddingHorizontal: 16, borderWidth: 1, borderColor: C.line },
  input: { flex: 1, height: 52, fontFamily: F.semi, fontSize: 18, color: C.text, ...(Platform.OS === 'web' && { outlineStyle: 'none' }) },
  tick: { width: 68, height: 68, borderRadius: 34, backgroundColor: C.brass, alignItems: 'center', justifyContent: 'center' },
}));
