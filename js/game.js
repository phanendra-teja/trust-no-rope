// Game state, ball physics, winning and dying.
let levelIndex = 0, deaths = 0, S;   // S holds everything about the current attempt

function loadLevel() {
  const level = levels[levelIndex];
  const [x, y] = level.ball;
  bits = [];
  S = {
    p: { x, y },                     // ball now
    old: { x, y },                   // ball one tick ago (gives velocity)
    ropes: level.pegs.map(([px, py]) => ({ x: px, y: py, length: distance(px, py, x, y), cut: false })),
    door: [...level.door],
    saws: [],
    g: 900, flag: 0, free: false, dead: 0, won: 0,
    finished: false, wait: 0, age: 0, fake: null
  };
  onLoad();
}

// Tune the feel here.
const STIFFNESS = 0.008;   // lower = stretchier rope
const DAMPING = 0.03;      // higher = less bounce
const AIR_DRAG = 0.08;     // higher = swings die sooner

function moveBall(dt) {
  const { p, old } = S;
  const drag = 1 - AIR_DRAG * dt;
  const vx = (p.x - old.x) * drag, vy = (p.y - old.y) * drag;
  old.x = p.x;
  old.y = p.y;
  p.x += vx + (S.wind || 0) * dt * dt;
  p.y += vy + S.g * dt * dt;

  // Ropes are slightly stretchy: they give a little, then spring back.
  for (const rope of S.ropes) {
    if (rope.cut) continue;
    const dx = p.x - rope.x, dy = p.y - rope.y;
    const d = Math.hypot(dx, dy);
    if (d <= rope.length) continue;
    const ux = dx / d, uy = dy / d;
    const pull = (d - rope.length) * STIFFNESS;
    p.x -= ux * pull;
    p.y -= uy * pull;
    const outward = (p.x - old.x) * ux + (p.y - old.y) * uy;
    old.x += ux * outward * DAMPING;   // calm the bouncing
    old.y += uy * outward * DAMPING;
  }
  S.free = S.ropes.every(rope => rope.cut);
}

// Springs and portals.
function useGadgets() {
  const { p, old } = S;
  for (const [x, y] of S.pads || []) {
    if (p.y > old.y && Math.abs(p.x - x) < 40 && Math.abs(p.y - y) < 14) {
      old.y = p.y + (p.y - old.y);   // flip the falling speed
      S.bounced = true;
      sfx.snip();
    }
  }
  if (S.portals && !S.warped && distance(p.x, p.y, ...S.portals[0]) < 30) {
    const [x, y] = S.portals[1];
    old.x += x - p.x;                // keep the same speed
    old.y += y - p.y;
    p.x = x;
    p.y = y;
    S.warped = true;
    sfx.trick();
  }
}

function win() {
  S.won = 1;
  onWin();
  sfx.win();
  burst(S.p.x, S.p.y, 50, ['#fff', RED, TEAL, INK], 260);
}

function die() {
  S.dead = 1;
  deaths++;
  onDeath();
  sfx.die();
  shake = 12;
  const x = Math.max(8, Math.min(WIDTH - 8, S.p.x));
  const y = Math.max(8, Math.min(HEIGHT - 8, S.p.y));
  burst(x, y, 35, [TEAL, RED], 240);
}

// After a win or death, pause, then load the next attempt.
function afterAttempt(dt) {
  S.wait += dt;
  if (S.wait <= 1.1) return;
  if (S.won) {
    if (levelIndex === levels.length - 1) {
      S.finished = true;
      return;
    }
    levelIndex++;
    saveProgress(levelIndex);
  }
  loadLevel();
}

function update(dt) {
  if (S.finished) return;
  if (S.dead || S.won) return afterAttempt(dt);

  moveBall(dt);
  useGadgets();
  collectStars();

  const flagBefore = S.flag;
  const level = levels[levelIndex];
  if (level.step) level.step(S, dt);
  if (S.flag && !flagBefore) sfx.trick();

  const { x, y } = S.p;
  const hitSaw = S.saws.some(([sx, sy]) => distance(x, y, sx, sy) < 34);
  const outside = y > 590 || y < -30 || x < -30 || x > 390;

  if (S.dead || hitSaw) die();
  else if (distance(x, y, ...S.door) < 34) win();
  else if (outside) die();
}
