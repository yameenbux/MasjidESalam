import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

// The masjid's own broadcast, the one its website links to. It stays connected all day and is silent between prayers.
export const STREAM = 'https://msalaambolton.radioca.st/stream';
// The browser version is a page that may not play sound from elsewhere, so there it links to the broadcast instead.
export const supported = Platform.OS !== 'web';

/* One player for the whole app, kept outside the screens so it carries on when you leave Listen live,
   and with the phone locked. States: off, connecting, on, failed. */
let state = 'off', player, sub, giveUp;
const listeners = new Set();
const set = s => { if (s !== state) { state = s; listeners.forEach(f => f()); } };
export const useLive = () => useSyncExternalStore(f => (listeners.add(f), () => listeners.delete(f)), () => state, () => state);

function close() {
  clearTimeout(giveUp);
  const p = player;
  sub?.remove(); sub = player = undefined;
  // Pause first: remove() alone can leave the sound running.
  for (const step of ['pause', 'clearLockScreenControls', 'remove']) try { p?.[step](); } catch {}
}
// Stopping drops the connection, so the next play is live and not a stale minute from earlier.
export const stop = () => { close(); set('off'); };

export async function play() {
  close(); set('connecting');
  const fail = () => { close(); set('failed'); };
  giveUp = setTimeout(fail, 20000);
  try {
    await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' });
    if (state !== 'connecting') return; // stopped while we were waiting
    const p = player = createAudioPlayer({ uri: STREAM }, { updateInterval: 500, keepAudioSessionActive: true });
    sub = p.addListener('playbackStatusUpdate', s => {
      if (p !== player) return;
      if (s.didJustFinish) stop();
      else if (s.playing && !s.isBuffering) { clearTimeout(giveUp); set('on'); }
      else if (s.isLoaded && !s.playing && !s.isBuffering && state === 'on') stop(); // paused from the lock screen
    });
    p.play();
    p.setActiveForLockScreen(true, { title: 'Masjid-e-Salaam', artist: 'Live from the masjid' }, { showSeekForward: false, showSeekBackward: false });
  } catch { fail(); }
}
export const toggle = () => (state === 'off' || state === 'failed' ? play() : stop());
