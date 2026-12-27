// Starts the game and runs the loop: fixed physics ticks, then one drawing.
const TICK = 1 / 240;
let last = performance.now(), saved = 0;

function loop(now) {
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
  last = now;
  if (screen === 'play') {
    saved += dt;
    while (saved >= TICK) {
      update(TICK);
      if (!S.finished) playTime += TICK;
      stepRopes(TICK);
      saved -= TICK;
    }
    draw(dt);
  } else if (screen === 'pause') {
    draw(0);                         // frozen picture
  } else if (screen === 'card') {
    drawCard();
  } else {
    drawTitle(dt);
  }
  requestAnimationFrame(loop);
}

loadLevel();
show('title');
requestAnimationFrame(loop);
