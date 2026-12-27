// Everything you see on the canvas.
function circle(x, y, r, color) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

function text(message, y, size, font = '"Bagel Fat One", system-ui') {
  g.fillStyle = INK;
  g.textAlign = 'center';
  g.font = `${size}px ${font}`;
  g.fillText(message, WIDTH / 2, y, 340);
}

function drawBackground() {
  g.fillStyle = world().back;
  g.fillRect(0, 0, WIDTH, HEIGHT);
  g.fillStyle = world().stripe;
  for (let x = 0; x < WIDTH; x += 40) g.fillRect(x, 0, 20, HEIGHT);
}

function drawDoor([x, y], hasTeeth) {
  g.fillStyle = INK;
  g.beginPath();
  g.roundRect(x - 22, y - 30, 44, 58, [22, 22, 3, 3]);
  g.fill();
  circle(x + 11, y + 4, 4, '#ffd45c');
  if (!hasTeeth) return;
  g.fillStyle = '#fff';
  for (let i = -18; i < 18; i += 9) {
    g.beginPath();
    g.moveTo(x + i, y - 8);
    g.lineTo(x + i + 4.5, y + 8);
    g.lineTo(x + i + 9, y - 8);
    g.fill();
  }
}

function drawLine(x1, y1, x2, y2, color) {
  g.strokeStyle = color;
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
}

function drawChain(chain) {
  g.strokeStyle = RED;
  g.lineWidth = 4;
  g.lineCap = 'round';
  g.beginPath();
  for (const n of chain) g.lineTo(n.x, n.y);
  g.stroke();
}

function drawRopes() {
  for (const rope of S.ropes) {
    if (rope.chain) drawChain(rope.chain);
    if (rope.tail && rope.tailLife > 0) drawChain(rope.tail);
    circle(rope.x, rope.y, 7, INK);
  }
}

function drawSaw([x, y]) {
  const spin = performance.now() / 90;
  g.fillStyle = INK;
  g.beginPath();
  for (let i = 0; i < 20; i++) {
    const r = i % 2 ? 15 : 23;
    g.lineTo(x + Math.cos(spin + i * 0.314) * r, y + Math.sin(spin + i * 0.314) * r);
  }
  g.fill();
  circle(x, y, 5, RED);
}

// The blob stretches in the direction it is moving.
function drawBall() {
  if (S.dead) return;
  const { p, old } = S;
  const stretch = 1 + Math.min(0.3, distance(p.x, p.y, old.x, old.y) * 0.12);
  const angle = Math.atan2(p.y - old.y, p.x - old.x);
  g.save();
  g.translate(p.x, p.y);
  g.rotate(angle);
  g.scale(stretch, 1 / stretch);
  g.rotate(-angle);
  g.translate(-p.x, -p.y);
  circle(p.x, p.y, 17, TEAL);
  const look = Math.atan2(S.door[1] - p.y, S.door[0] - p.x);
  for (const side of [-6, 6]) {
    circle(p.x + side, p.y - 3, 5, '#fff');
    circle(p.x + side + Math.cos(look) * 2, p.y - 3 + Math.sin(look) * 2, 2.5, INK);
  }
  g.restore();
}

function drawBits(dt) {
  bits = bits.filter(b => (b.life -= dt) > 0);
  for (const b of bits) {
    b.vy += 600 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    g.globalAlpha = Math.min(1, b.life * 2);
    if (b.length) {                  // a piece of rope
      b.angle += b.spin * dt;
      const dx = Math.cos(b.angle) * b.length / 2;
      const dy = Math.sin(b.angle) * b.length / 2;
      drawLine(b.x - dx, b.y - dy, b.x + dx, b.y + dy, b.color);
    } else {
      circle(b.x, b.y, b.r, b.color);
    }
  }
  g.globalAlpha = 1;
}

function drawMessages() {
  const level = levels[levelIndex];
  text(level.name, 30, 20);
  text(`Deaths: ${deaths}`, 50, 13, 'system-ui');
  text(level.tip, 550, 13, 'system-ui');
  S.stars.forEach((star, i) => drawStar(20 + i * 24, 30, star.got ? '#fff' : 'rgba(35,22,58,.3)'));
  if (S.won && !S.finished) text('Fine. You win this one.', 330, 24);
  if (S.finished) {
    g.fillStyle = '#f2b933ee';
    g.fillRect(0, 0, WIDTH, HEIGHT);
    text('You trusted nothing.', 250, 28);
    text(`Deaths: ${deaths}`, 295, 22);
    text('Tap for main menu', 345, 18);
  }
}

function draw(dt) {
  g.save();
  if (shake > 0.3 && !reducedMotion) {
    g.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  }
  shake *= Math.pow(0.002, dt);

  drawBackground();
  g.save();
  if (S.flipped) { g.translate(WIDTH, 0); g.scale(-1, 1); }
  for (const star of S.stars) if (!star.got) drawStar(star.x, star.y, '#fff');
  drawDoor(S.door);
  if (S.fake) drawDoor(S.fake, true);
  for (const [x, y] of S.pads || []) drawLine(x - 40, y + 14, x + 40, y + 14, TEAL);
  (S.portals || []).forEach(([x, y], i) => {
    circle(x, y, 26, i ? '#f26b1d' : '#2463eb');
    circle(x, y, 17, INK);
  });
  drawRopes();
  S.saws.forEach(drawSaw);
  drawBall();
  drawBits(dt);
  if (S.dark && !S.dead && !S.won) {
    const light = g.createRadialGradient(S.p.x, S.p.y, 40, S.p.x, S.p.y, 130);
    light.addColorStop(0, 'rgba(35, 22, 58, 0)');
    light.addColorStop(1, 'rgba(35, 22, 58, 0.97)');
    g.fillStyle = light;
    g.fillRect(0, 0, WIDTH, HEIGHT);
  }
  g.restore();
  drawSwipe();
  drawMessages();
  drawDevil();
  g.restore();

  // fade in at the start of each attempt
  if (S.age < 0.35) {
    g.fillStyle = `rgba(35, 22, 58, ${1 - S.age / 0.35})`;
    g.fillRect(0, 0, WIDTH, HEIGHT);
  }
  S.age += dt;
}
