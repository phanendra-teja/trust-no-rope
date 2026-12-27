/*
  Each level is one object. To add a level, copy one and change it.

    name    title at the top
    ball    starting [x, y]
    pegs    one [x, y] for each rope
    door    goal [x, y]
    tip     hint at the bottom
    taunt   message when you die
    mirror  (optional) cuts the other rope
    step    (optional) the level's trick, runs every physics tick
              s.p = ball, s.free = all ropes cut, s.g = gravity,
              s.dead = set to 1 to kill, s.flag = trick already happened
*/
const levels = [
  {
    name: '1. Easy one', ball: [80, 180], pegs: [[180, 80]], door: [80, 500],
    tip: 'Swipe across the rope to cut it.', taunt: 'The door had other plans.',
    step(s) {
      if (s.free && s.p.y > 300 && !s.flag) {
        s.flag = 1;
        s.door = [280, 500];
      }
    }
  },
  {
    name: '2. Two ropes', ball: [180, 150], pegs: [[110, 80], [250, 80]], door: [320, 500],
    tip: 'One cut swings you. The next drops you.', taunt: 'Not every door is a door.',
    step(s) {
      if (!s.flag && s.p.y > 400) {
        s.flag = 1;
        s.fake = s.door;             // the old door grows teeth
        s.door = [40, 500];
      }
      if (s.fake && distance(s.p.x, s.p.y, ...s.fake) < 38) s.dead = 1;
    }
  },
  {
    name: '3. Which way is down?', ball: [80, 250], pegs: [[180, 250]], door: [280, 520],
    tip: 'Surely gravity still works.', taunt: 'Gravity quit.',
    step(s) {
      if (s.free && !s.flag) {
        s.flag = 1;
        s.g = -900;
        s.door = [280, 30];
      }
    }
  },
  {
    name: '4. Buzz', ball: [180, 140], pegs: [[180, 60]], door: [180, 500],
    tip: 'Wait for your moment.', taunt: 'It can smell you.',
    step(s, dt) {
      s.saw = s.saw || { x: 60, direction: 1 };
      const saw = s.saw;
      if (s.free) {                  // chase the ball
        const gap = s.p.x - saw.x;
        saw.x += Math.sign(gap) * Math.min(90 * dt, Math.abs(gap));
      } else {                       // patrol
        saw.x += saw.direction * 150 * dt;
        if (saw.x > 320) saw.direction = -1;
        if (saw.x < 40) saw.direction = 1;
      }
      s.saws = [[saw.x, 360]];
    }
  },
  {
    name: '5. Wrong hands', ball: [180, 150], pegs: [[110, 80], [250, 80]], door: [320, 500],
    tip: 'Cut carefully. Very carefully.', taunt: 'Left is right today.',
    mirror: true
  },
  {
    name: '6. Shy door', ball: [180, 140], pegs: [[180, 60]], door: [180, 500],
    tip: 'Lead your target.', taunt: 'It changed its mind.',
    step(s, dt) {
      s.direction = s.direction || 1;
      const way = s.free ? -s.direction : s.direction;   // turns back once you cut
      s.door = [s.door[0] + way * 100 * dt, 500];
      if (!s.free) {
        if (s.door[0] > 300) s.direction = -1;
        if (s.door[0] < 60) s.direction = 1;
      }
    }
  },
  {
    name: '7. Rush hour', ball: [80, 180], pegs: [[180, 80]], door: [280, 500],
    tip: 'Look both ways.', taunt: 'Traffic.',
    step(s, dt) {
      s.time = (s.time || 0) + dt;
      const x = 40 + Math.abs((s.time * 150) % 560 - 280);
      s.saws = [[x, 300], [360 - x, 420]];
    }
  },
  {
    name: '8. Trust issues', ball: [80, 250], pegs: [[180, 250]], door: [280, 520],
    tip: 'You know this one... right?', taunt: 'Did you think it was that easy?',
    step(s) {
      if (s.free && !s.flag && s.p.y > 380) {
        s.flag = 1;
        s.g = -900;
        s.door = [280, 30];
      }
    }
  }
];
