// Shared settings and the canvas. Loaded first.
const canvas = document.getElementById('c');
const g = canvas.getContext('2d');
g.scale(2, 2);                       // draw at 360x560, sharp on 720x1120

const WIDTH = 360, HEIGHT = 560;
const INK = '#23163a', RED = '#d7263d', TEAL = '#12b5a5';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const distance = (x1, y1, x2, y2) => Math.hypot(x1 - x2, y1 - y2);
