// Levels 9-20. Extra things a level can use:
//   s.wind (sideways pull), s.pads (springs), s.portals ([entry, exit]), s.dark (spotlight)
const PENDULUM = { ball: [80, 180], pegs: [[180, 80]] };
const TWIN = { ball: [180, 150], pegs: [[110, 80], [250, 80]] };
const clock = (s, dt) => (s.time = (s.time || 0) + dt);
const patrol = (time, speed) => 40 + Math.abs((time * speed) % 560 - 280);   // 40..320 and back
const once = s => { if (s.flag) return false; s.flag = 1; return true; };

levels.push(
  { name: '9. Draughty', ...PENDULUM, door: [120, 500], tip: 'Feel that breeze?', taunt: 'Gone with the wind.',
    step(s) { if (s.free) { once(s); s.wind = -250; } } },

  { name: '10. Moon walk', ...PENDULUM, door: [280, 500], tip: 'Take it slow.', taunt: 'Houston, a problem.',
    step(s, dt) { s.saws = [[patrol(clock(s, dt), 110), 360]]; if (s.free) { once(s); s.g = 250; } } },

  { name: '11. Wormhole', ...PENDULUM, door: [80, 500], tip: 'Blue takes, orange gives.', taunt: 'Lost in space.',
    step(s) { s.portals = [[280, 450], [80, 250]]; } },

  { name: '12. Boing', ...PENDULUM, door: [180, 40], tip: 'Where is the door going?', taunt: 'No bounce, no glory.',
    step(s) { s.pads = [[280, 500]]; if (s.bounced && once(s)) s.door = [280, 320]; } },

  { name: '13. Lights out', ...TWIN, door: [320, 500], tip: 'Remember where things are.', taunt: 'Afraid of the dark?',
    step(s) { s.dark = true; } },

  { name: '14. Slippery peg', ball: [180, 200], pegs: [[180, 80]], door: [300, 500],
    tip: 'The peg has places to be.', taunt: 'Momentum is rude.',
    step(s, dt) { s.ropes[0].x = 180 + Math.sin(clock(s, dt) * 2) * 90; } },

  { name: '15. Yo-yo', ...PENDULUM, door: [280, 320], tip: 'Gravity cannot decide.', taunt: 'Up, down, gone.',
    step(s, dt) { if (s.free) s.g = Math.floor(clock(s, dt) / 0.7) % 2 ? -900 : 900; } },

  { name: '16. Copycat', ...TWIN, door: [180, 500], tip: 'The door copies you, backwards.', taunt: 'So close. So mirrored.',
    step(s) { s.door = [360 - s.p.x, 500]; } },

  { name: '17. Butterfingers', ...TWIN, door: [320, 500], mirror: true,
    tip: 'Wrong hands, plus a saw.', taunt: 'Those hands again.',
    step(s, dt) { s.saws = [[patrol(clock(s, dt), 90), 390]]; } },

  { name: '18. Time bomb', ...PENDULUM, door: [280, 500], tip: 'Cut before it snaps.', taunt: 'Too slow.',
    step(s, dt) { if (clock(s, dt) > 4 && !s.free) { once(s); s.ropes[0].cut = true; } } },

  { name: '19. Storm', ...TWIN, door: [180, 500], tip: 'The wind keeps changing.', taunt: 'Blown it.',
    step(s, dt) { s.wind = Math.sin(clock(s, dt) * 1.5) * 300; } },

  { name: '20. Trust no one', ...TWIN, door: [320, 500], tip: 'Everything you learned. All of it.', taunt: 'The rope says hi.',
    step(s, dt) {
      s.dark = s.free;
      s.saws = [[patrol(clock(s, dt), 120), 300]];
      if (s.free && s.p.y > 280 && once(s)) { s.fake = s.door; s.door = [320, 30]; s.g = -900; }
      if (s.fake && distance(s.p.x, s.p.y, ...s.fake) < 38) s.dead = 1;
    } }
);

// Levels 2 and 13 were too easy, so they now have a saw as well.
for (const i of [1, 12]) {
  const original = levels[i].step;
  levels[i].step = (s, dt) => {
    original(s, dt);
    s.saws = [[patrol(clock(s, dt), 100), 390]];
  };
}
