// Screens: title (with intro animation), how to play, level select, pause.
let screen = 'title';
let titleTime = 0;
let unlocked = 0;                    // highest level reached
try { unlocked = Number(localStorage.getItem('tnr-unlocked')) || 0; } catch {}

const menu = document.getElementById('menu');
const controls = document.getElementById('controls');

function saveProgress(index) {
  if (index <= unlocked) return;
  unlocked = index;
  try { localStorage.setItem('tnr-unlocked', index); } catch {}
}

function button(label, action, extraClass = '') {
  const b = document.createElement('button');
  b.textContent = label;
  b.className = extraClass;
  b.onclick = () => { wakeAudio(); sfx.snip(); action(); };
  return b;
}

// Switch screen and rebuild the buttons shown on top of the canvas.
function show(name) {
  screen = name;
  menu.className = name;
  menu.replaceChildren();
  controls.hidden = name !== 'play';

  if (name === 'title') {
    titleTime = 0;
    menu.append(
      button('Play', () => startLevel(0), 'big'),
      button('Levels', () => show('levels')),
      button('How to play', () => show('how')),
      button('My card', () => show('card'))
    );
    const input = document.createElement('input');
    input.placeholder = 'Your name';
    input.maxLength = 12;
    input.value = playerName;
    input.oninput = () => write('tnr-name', playerName = input.value.trim());
    menu.prepend(input);
  }
  if (name === 'how') {
    const help = document.createElement('p');
    help.textContent = 'Swipe across a rope to cut it. Get the blob into the door. ' +
      'Every level cheats in its own way, so learn from each death. R restarts, Esc pauses.';
    menu.append(help, button('Back', () => show('title')));
  }
  if (name === 'levels') {
    levels.forEach((level, i) => {
      if (i % 5 === 0) {
        const heading = document.createElement('h2');
        heading.textContent = WORLDS[i / 5].name;
        heading.style.color = WORLDS[i / 5].back;
        menu.append(heading);
      }
      const b = button(`${i + 1} ${'★'.repeat(best[i] || 0)}`, () => startLevel(i), 'num');
      b.title = level.name;
      b.disabled = i > unlocked;
      menu.append(b);
    });
    menu.append(button('Back', () => show('title')));
  }
  if (name === 'card') {
    const copy = button('Copy result', async () => {
      try { await navigator.clipboard.writeText(resultText()); copy.textContent = 'Copied'; }
      catch { copy.textContent = 'Screenshot the card instead'; }
    });
    menu.append(copy, button('Back', () => show('title')));
  }
  if (name === 'pause') {
    menu.append(
      button('Resume', () => show('play'), 'big'),
      button('Restart level', () => { show('play'); loadLevel(); }),
      button('Main menu', () => show('title'))
    );
  }
}

function startLevel(index) {
  levelIndex = index;
  if (index === 0) deaths = 0;
  loadLevel();
  show('play');
}

// A word drops in on two ropes and bounces to a stop.
function drawSign(word, restY, delay) {
  const t = reducedMotion ? 9 : Math.max(0, titleTime - delay);
  const y = restY - (restY + 60) * Math.exp(-4 * t) * Math.cos(9 * t);
  drawLine(90, 0, 90, y - 25, RED);
  drawLine(270, 0, 270, y - 25, RED);
  g.fillStyle = INK;
  g.beginPath();
  g.roundRect(60, y - 30, 240, 60, 14);
  g.fill();
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.font = '34px "Bagel Fat One", system-ui';
  g.fillText(word, 180, y + 12);
}

function drawTitle(dt) {
  titleTime += dt;
  drawBackground();
  drawSign('Trust No', 80, 0);
  drawSign('Rope', 155, 0.35);

  // the blob swings below the signs
  const swing = reducedMotion ? 0 : Math.sin(titleTime * 2.2) * 0.7;
  const x = 180 + Math.sin(swing) * 90;
  const y = 185 + Math.cos(swing) * 90;
  drawLine(180, 185, x, y, RED);
  circle(x, y, 20, TEAL);
  for (const side of [-7, 7]) {
    circle(x + side, y - 3, 6, '#fff');
    circle(x + side + swing * 3, y - 2, 3, INK);
  }
}

document.getElementById('p').onclick = () => show('pause');
addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (screen === 'play') show('pause');
  else if (screen === 'pause') show('play');
});
