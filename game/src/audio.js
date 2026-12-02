// Taman Ceria — tiny WebAudio sound effects, synthesised in code (no audio files).

let ctx = null;

function audioContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.12, when = 0) {
  const ac = audioContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = ac.currentTime + when;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function playSound(name, muted) {
  if (muted) return;
  try {
    if (name === 'plant') { tone(520, 0.12, 'triangle', 0.1); tone(780, 0.1, 'triangle', 0.07, 0.07); }
    else if (name === 'water') { tone(300, 0.25, 'sine', 0.08); tone(240, 0.3, 'sine', 0.06, 0.08); tone(360, 0.2, 'sine', 0.05, 0.16); }
    else if (name === 'harvest') { tone(660, 0.12, 'triangle', 0.1); tone(880, 0.12, 'triangle', 0.1, 0.09); tone(1320, 0.2, 'triangle', 0.08, 0.18); }
    else if (name === 'coin') { tone(988, 0.09, 'square', 0.05); tone(1319, 0.16, 'square', 0.05, 0.07); }
    else if (name === 'buy') { tone(440, 0.1, 'triangle', 0.09); tone(587, 0.14, 'triangle', 0.09, 0.08); }
    else if (name === 'squash') { tone(180, 0.12, 'sawtooth', 0.07); }
    else if (name === 'day') { tone(523, 0.12, 'sine', 0.08); tone(659, 0.12, 'sine', 0.08, 0.1); tone(784, 0.2, 'sine', 0.08, 0.2); }
    else if (name === 'error') { tone(160, 0.15, 'square', 0.05); }
  } catch { /* audio is a garnish, never a crash */ }
}
