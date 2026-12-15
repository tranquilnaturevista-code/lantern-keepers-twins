// Gentle WebAudio sounds for The Lantern Keeper's Twins — every note is
// synthesized, so the game ships no audio files and makes no requests.
// A soft plucked-string chime for a find, a low wooden knock for a
// mistake, a little harp arpeggio when a picture is completed, and a
// quiet music-box loop underneath it all (started on first input, as
// browsers require, and mutable with M or the sound button).

let ctx = null;
let master = null;
let musicTimer = null;
let muted = false;

function ensure() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  return true;
}

// One plucked note: triangle fundamental + a whisper of octave, with a
// fast attack and a long exponential decay like a music box tine.
function pluck(freq, at, dur = 0.9, vol = 0.16) {
  const t = ctx.currentTime + at;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  gain.connect(master);
  for (const [mult, level] of [[1, 1], [2, 0.32], [3, 0.1]]) {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = freq * mult;
    const og = ctx.createGain();
    og.gain.value = level;
    osc.connect(og).connect(gain);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }
}

// Pentatonic ladder so any sequence of finds sounds musical; each find
// climbs one rung, and the ladder resets per picture.
const LADDER = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];

export const sound = {
  get muted() { return muted; },
  unlock() {
    if (ensure() && ctx.state === 'suspended') ctx.resume();
  },
  toggle() {
    muted = !muted;
    if (ensure()) master.gain.linearRampToValueAtTime(muted ? 0 : 0.9, ctx.currentTime + 0.08);
    return muted;
  },
  found(step) {
    if (!ensure()) return;
    const base = LADDER[Math.min(step, LADDER.length - 1)];
    pluck(base, 0, 1.1, 0.17);
    pluck(base * 1.5, 0.07, 0.9, 0.08);
  },
  wrong() {
    if (!ensure()) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(174, t);
    osc.frequency.exponentialRampToValueAtTime(116, t + 0.16);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    osc.connect(gain).connect(master);
    osc.start(t);
    osc.stop(t + 0.22);
  },
  hint() {
    if (!ensure()) return;
    pluck(1567.98, 0, 0.7, 0.07);
    pluck(2093, 0.12, 0.8, 0.06);
  },
  complete() {
    if (!ensure()) return;
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => pluck(f, i * 0.13, 1.6, 0.15));
    pluck(261.63, 0, 2.2, 0.1);
  },
  // A slow music-box waltz in C major pentatonic, quiet enough to think
  // over. Notes are scheduled one bar at a time so muting is instant.
  startMusic() {
    if (!ensure() || musicTimer) return;
    const bars = [
      [523.25, 659.25, 783.99], [880, 783.99, 659.25],
      [587.33, 659.25, 587.33], [523.25, 0, 392],
      [440, 523.25, 659.25], [587.33, 523.25, 440],
      [392, 440, 523.25], [523.25, 0, 0],
    ];
    let bar = 0;
    const playBar = () => {
      if (!muted) {
        bars[bar % bars.length].forEach((f, i) => {
          if (f) pluck(f, i * 0.62, 1.5, 0.045);
        });
        pluck(130.81, 0, 2.4, 0.035);
      }
      bar += 1;
      musicTimer = setTimeout(playBar, 1960);
    };
    playBar();
  },
};
