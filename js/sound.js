// All sounds are generated in code, so there are no audio files.
let audio, muted = false;

// Browsers only allow sound after a click or tap.
function wakeAudio() {
  audio = audio || new AudioContext();
  audio.resume();
}

// One beep that slides from one pitch to another.
function tone(from, to, seconds, shape = 'sine', volume = 0.15, delay = 0) {
  if (muted || !audio) return;
  const start = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = shape;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + seconds);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
  osc.connect(gain).connect(audio.destination);
  osc.start(start);
  osc.stop(start + seconds);
}

const sfx = {
  snip() {
    tone(2400, 900, 0.06, 'square', 0.12);
    tone(3200, 1400, 0.05, 'square', 0.08, 0.04);
  },
  die() { tone(320, 50, 0.4, 'sawtooth', 0.2); },
  win() {
    [523, 659, 784, 1047].forEach((note, i) => tone(note, note, 0.18, 'triangle', 0.18, i * 0.09));
  },
  trick() {
    tone(180, 140, 0.12, 'square', 0.14);
    tone(140, 90, 0.25, 'square', 0.14, 0.13);
  }
};
