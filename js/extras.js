// Stars, the Devil, worlds, music, changing traps, phone buzz and result card.
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };

const best = read('tnr-stars', {});           // most stars per level
const habits = read('tnr-habits', [0, 0]);    // first cuts: [left, right]
let playerName = read('tnr-name', '');
let deathsHere = 0, lastLevel = -1, playTime = 0;

const WORLDS = [
  { name: 'Ropes', back: '#f2b933', stripe: '#eaae24', notes: [262, 330, 392, 330] },
  { name: 'Gravity', back: '#8fd3c8', stripe: '#81c8bd', notes: [220, 277, 330, 415] },
  { name: 'Machines', back: '#f29a76', stripe: '#e98d68', notes: [196, 196, 233, 262] },
  { name: 'Chaos', back: '#b7a1e8', stripe: '#ac94e0', notes: [233, 220, 311, 208] }
];
const world = () => WORLDS[Math.floor(levelIndex / 5)];

function onLoad() {
  if (levelIndex !== lastLevel) deathsHere = 0;
  lastLevel = levelIndex;
  S.stars = (STARS[levelIndex] || []).map(([x, y]) => ({ x, y, got: false }));
  S.flipped = deathsHere >= 3 && deathsHere % 2 === 1;   // the Devil mirrors the room
}
function onDeath() {
  deathsHere++;
  navigator.vibrate?.(120);
}
function onWin() {
  const got = S.stars.filter(star => star.got).length;
  best[levelIndex] = Math.max(best[levelIndex] || 0, got);
  write('tnr-stars', best);
}
function collectStars() {
  for (const star of S.stars) {
    if (!star.got && distance(S.p.x, S.p.y, star.x, star.y) < 26) {
      star.got = true;
      tone(900, 1600, 0.12, 'triangle');
      burst(star.x, star.y, 8, ['#fff'], 100);
    }
  }
}
function learnHabit(rope) {
  if (S.ropes.length < 2 || S.ropes.some(r => r.cut)) return;
  habits[rope === S.ropes[0] ? 0 : 1]++;
  write('tnr-habits', habits);
}

function drawStar(x, y, color) {
  g.fillStyle = color;
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 5 : 11, a = i * Math.PI / 5 - Math.PI / 2;
    g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  g.fill();
}

function devilSays() {
  const name = playerName || 'friend';
  if (S.dead) return `${levels[levelIndex].taunt} Ha, ${name}!`;
  if (S.flipped) return 'I moved the furniture.';
  const side = habits[0] > habits[1] ? 'left' : 'right';
  if (S.ropes.length > 1 && Math.abs(habits[0] - habits[1]) > 2) return `${name} loves the ${side} rope...`;
  return '';
}

function drawDevil() {
  const x = 328, y = 48, laughing = S.dead;
  g.fillStyle = RED;
  g.beginPath();
  g.moveTo(x - 17, y - 24); g.lineTo(x - 5, y - 12); g.lineTo(x + 5, y - 12); g.lineTo(x + 17, y - 24);
  g.lineTo(x + 15, y);
  g.fill();
  circle(x, y, 16, RED);
  circle(x - 6, y - 3, 3, '#fff');
  circle(x + 6, y - 3, 3, '#fff');
  g.fillStyle = INK;
  g.beginPath();
  g.ellipse(x, y + 6, 8, laughing ? 6 : 2, 0, 0, Math.PI);
  g.fill();
  const line = devilSays();
  if (line) text(line, 82, 13, 'system-ui');
}

const totalStars = () => Object.values(best).reduce((a, b) => a + b, 0);
const resultText = () => `Trust No Rope: ${totalStars()}/60 stars, level ${unlocked + 1}/20, ` +
  `${deaths} deaths, ${Math.round(playTime)} s this visit. Can you beat me?`;

function drawCard() {
  drawBackground();
  g.fillStyle = '#fff';
  g.beginPath();
  g.roundRect(40, 90, 280, 260, 20);
  g.fill();
  text(playerName || 'Mystery player', 140, 28);
  drawStar(180, 185, '#f2a900');
  text(`${totalStars()} / 60 stars`, 230, 24);
  text(`Level ${unlocked + 1} of 20`, 270, 18);
  text(`${deaths} deaths, ${Math.round(playTime)} s`, 305, 18);
}

// A quiet tune that changes with the world.
let beat = 0;
setInterval(() => {
  if (screen !== 'play') return;
  const note = world().notes[beat++ % 4];
  tone(note, note, 0.35, 'sine', 0.04);
}, 420);
