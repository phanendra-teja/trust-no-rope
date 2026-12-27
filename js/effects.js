// Particles, falling rope pieces and screen shake.
let bits = [];
let shake = 0;

// Dots flying out from one point.
function burst(x, y, count, colors, speed) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const v = Math.random() * speed;
    bits.push({
      x, y,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v - 60,
      life: 0.9,
      r: 2 + Math.random() * 4,
      color: colors[i % colors.length]
    });
  }
}

