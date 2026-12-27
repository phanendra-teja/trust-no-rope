// Swiping, buttons and keys.
let swipe = [], swiping = false;

function pointerPosition(event) {
  const box = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - box.left) * WIDTH / box.width,
    y: (event.clientY - box.top) * HEIGHT / box.height,
    time: performance.now()
  };
}

// True when line a-b crosses line c-d.
function crosses(a, b, c, d) {
  const side = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}

function cutRope(rope) {
  rope.cut = true;
  sfx.snip();
  shake = 4;
  burst((rope.x + S.p.x) / 2, (rope.y + S.p.y) / 2, 10, ['#fff', RED], 160);
}

// Lets a near miss with a finger still count.
function near(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return distance(p.x, p.y, a.x + dx * t, a.y + dy * t) < 9;
}

function checkCuts(from, to) {
  if (S.dead || S.won) return;
  if (S.flipped) {
    from = { x: WIDTH - from.x, y: from.y };
    to = { x: WIDTH - to.x, y: to.y };
  }
  const mirror = levels[levelIndex].mirror;
  for (const rope of S.ropes) {
    if (rope.cut || !(crosses(from, to, rope, S.p) || near(to, rope, S.p))) continue;
    learnHabit(rope);
    const other = mirror && S.ropes.find(r => r !== rope && !r.cut);
    cutRope(other || rope);
    if (mirror) {                    // one cut per swipe
      swiping = false;
      break;
    }
  }
}

function drawSwipe() {
  const now = performance.now();
  swipe = swipe.filter(point => now - point.time < 150);
  g.strokeStyle = '#fff';
  g.lineWidth = 3;
  g.beginPath();
  swipe.forEach(point => g.lineTo(point.x, point.y));
  g.stroke();
}

function restart() {
  if (S.finished) {
    levelIndex = 0;
    deaths = 0;
  }
  loadLevel();
}

canvas.onpointerdown = event => {
  wakeAudio();
  if (screen !== 'play') return;
  if (S.finished) return show('title');
  if (S.dead && S.wait > 0.25) return loadLevel();   // tap to retry
  swiping = true;
  swipe = [pointerPosition(event)];
  canvas.setPointerCapture(event.pointerId);
};

canvas.onpointermove = event => {
  if (!swiping) return;
  const next = pointerPosition(event);
  const last = swipe[swipe.length - 1];
  if (last) checkCuts(last, next);
  swipe.push(next);
};

canvas.onpointerup = canvas.onpointercancel = () => swiping = false;

document.getElementById('r').onclick = restart;
document.getElementById('m').onclick = event => {
  muted = !muted;
  wakeAudio();
  event.target.textContent = `Sound: ${muted ? 'off' : 'on'}`;
};
addEventListener('keydown', event => {
  if (screen === 'play' && event.key.toLowerCase() === 'r') restart();
});
