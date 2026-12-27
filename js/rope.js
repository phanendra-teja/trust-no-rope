// The visible rope: a chain of small points that bends, sags and dangles.
// It only affects looks. The ball's own physics is in game.js.
const PIECES = 12;

function makeChain(rope, ball) {
  return Array.from({ length: PIECES + 1 }, (_, i) => {
    const x = rope.x + (ball.x - rope.x) * i / PIECES;
    const y = rope.y + (ball.y - rope.y) * i / PIECES;
    return { x, y, oldX: x, oldY: y };
  });
}

function moveChain(chain, start, end, segment, dt) {
  for (const n of chain) {
    const vx = (n.x - n.oldX) * 0.995, vy = (n.y - n.oldY) * 0.995;
    n.oldX = n.x;
    n.oldY = n.y;
    n.x += vx;
    n.y += vy + S.g * dt * dt;
  }
  for (let pass = 0; pass < 6; pass++) {
    if (start) Object.assign(chain[0], { x: start.x, y: start.y });
    if (end) Object.assign(chain[chain.length - 1], { x: end.x, y: end.y });
    for (let i = 1; i < chain.length; i++) {
      const a = chain[i - 1], b = chain[i];
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      if (d <= segment) continue;      // slack is allowed
      const fix = (d - segment) / d / 2;
      const dx = (b.x - a.x) * fix, dy = (b.y - a.y) * fix;
      a.x += dx; a.y += dy;
      b.x -= dx; b.y -= dy;
    }
  }
}

function stepRopes(dt) {
  for (const rope of S.ropes) {
    rope.chain = rope.chain || makeChain(rope, S.p);
    if (rope.cut && !rope.tail) {      // split into two halves
      rope.tail = rope.chain.slice(PIECES / 2).map(n => ({ ...n }));
      rope.chain.length = PIECES / 2 + 1;
      rope.tailLife = 0.8;
    }
    const segment = rope.length / PIECES;
    moveChain(rope.chain, rope, rope.cut ? null : S.p, segment, dt);
    if (rope.tail) {
      rope.tailLife -= dt;
      moveChain(rope.tail, null, S.p, segment, dt);
    }
  }
}
