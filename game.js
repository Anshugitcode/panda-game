const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const levelText = document.getElementById('level');
const statusText = document.getElementById('status');
const unlockedText = document.getElementById('unlocked');
const levelButtonsContainer = document.getElementById('levelButtons');
const controls = [...document.querySelectorAll('.controls button')];

const levels = [
  {
    id: 1,
    speed: 3.2,
    obstacles: [
      { x: 210, y: 300, w: 45, h: 40 },
      { x: 370, y: 265, w: 60, h: 75 },
      { x: 570, y: 290, w: 60, h: 50 }
    ]
  },
  {
    id: 2,
    speed: 3.7,
    obstacles: [
      { x: 170, y: 280, w: 80, h: 60 },
      { x: 340, y: 305, w: 55, h: 35 },
      { x: 450, y: 245, w: 70, h: 95 },
      { x: 640, y: 280, w: 65, h: 60 }
    ]
  },
  {
    id: 3,
    speed: 4.2,
    obstacles: [
      { x: 160, y: 295, w: 80, h: 45 },
      { x: 300, y: 245, w: 70, h: 95 },
      { x: 430, y: 295, w: 70, h: 45 },
      { x: 560, y: 230, w: 80, h: 110 },
      { x: 700, y: 285, w: 45, h: 55 }
    ]
  },
  {
    id: 4,
    speed: 4.7,
    obstacles: [
      { x: 130, y: 290, w: 60, h: 50 },
      { x: 250, y: 235, w: 70, h: 105 },
      { x: 400, y: 295, w: 45, h: 45 },
      { x: 510, y: 250, w: 90, h: 90 },
      { x: 680, y: 290, w: 60, h: 50 }
    ]
  }
];

const panda = {
  x: 30,
  y: 290,
  size: 42,
  speedX: 0,
  speedY: 0
};

let activeLevel = 1;
let highestUnlocked = Number(localStorage.getItem('pandaUnlockedLevel')) || 1;
highestUnlocked = Math.min(Math.max(1, highestUnlocked), levels.length);

const pressed = new Set();

function createLevelButtons() {
  levelButtonsContainer.innerHTML = '';

  for (const level of levels) {
    const button = document.createElement('button');
    button.textContent = `Level ${level.id}`;
    button.disabled = level.id > highestUnlocked;

    if (level.id === activeLevel) {
      button.classList.add('active');
    }

    button.addEventListener('click', () => {
      activeLevel = level.id;
      resetPanda();
      statusText.textContent = 'Reach the green finish line!';
      createLevelButtons();
      syncHud();
    });

    levelButtonsContainer.appendChild(button);
  }
}

function syncHud() {
  levelText.textContent = String(activeLevel);
  unlockedText.textContent = String(highestUnlocked);
}

function resetPanda() {
  panda.x = 30;
  panda.y = 290;
  panda.speedX = 0;
  panda.speedY = 0;
}

function clampPandaToMap() {
  panda.x = Math.max(0, Math.min(canvas.width - panda.size, panda.x));
  panda.y = Math.max(0, Math.min(340 - panda.size, panda.y));
}

function collides(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.size > b.x &&
    a.y < b.y + b.h &&
    a.y + a.size > b.y
  );
}

function unlockNextLevel() {
  if (activeLevel < levels.length && highestUnlocked === activeLevel) {
    highestUnlocked += 1;
    localStorage.setItem('pandaUnlockedLevel', String(highestUnlocked));
    statusText.textContent = `Level ${activeLevel} complete! Level ${highestUnlocked} unlocked.`;
  } else if (activeLevel === levels.length) {
    statusText.textContent = 'Amazing! You finished all 4 levels 🎉';
  } else {
    statusText.textContent = `Level ${activeLevel} complete!`;
  }

  createLevelButtons();
  syncHud();
}

function update() {
  const current = levels[activeLevel - 1];
  const speed = current.speed;

  panda.speedX = 0;
  panda.speedY = 0;

  if (pressed.has('left')) panda.speedX = -speed;
  if (pressed.has('right')) panda.speedX = speed;
  if (pressed.has('up')) panda.speedY = -speed;
  if (pressed.has('down')) panda.speedY = speed;

  panda.x += panda.speedX;
  panda.y += panda.speedY;
  clampPandaToMap();

  for (const obstacle of current.obstacles) {
    if (collides(panda, obstacle)) {
      statusText.textContent = 'Ouch! You hit an obstacle. Try again.';
      resetPanda();
      break;
    }
  }

  if (panda.x + panda.size >= 775) {
    unlockNextLevel();
    if (activeLevel < highestUnlocked) {
      activeLevel += 1;
      resetPanda();
      createLevelButtons();
      syncHud();
    }
  }
}

function drawPanda() {
  const x = panda.x;
  const y = panda.y;

  ctx.fillStyle = '#fff';
  ctx.fillRect(x + 6, y + 8, 30, 28);

  ctx.fillStyle = '#111';
  ctx.fillRect(x + 4, y + 2, 10, 10);
  ctx.fillRect(x + 28, y + 2, 10, 10);
  ctx.fillRect(x + 10, y + 13, 6, 6);
  ctx.fillRect(x + 26, y + 13, 6, 6);
  ctx.fillRect(x + 18, y + 20, 6, 6);
}

function drawLevel(current) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // sky and ground
  ctx.fillStyle = '#87ceeb';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#5da43b';
  ctx.fillRect(0, 340, canvas.width, 40);

  // finish line
  ctx.fillStyle = '#43a047';
  ctx.fillRect(775, 0, 25, 340);

  // level obstacles
  ctx.fillStyle = '#6d4c41';
  for (const obstacle of current.obstacles) {
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h);
  }

  drawPanda();
}

function loop() {
  update();
  drawLevel(levels[activeLevel - 1]);
  requestAnimationFrame(loop);
}

for (const button of controls) {
  const dir = button.dataset.dir;
  button.addEventListener('mousedown', () => pressed.add(dir));
  button.addEventListener('mouseup', () => pressed.delete(dir));
  button.addEventListener('mouseleave', () => pressed.delete(dir));
  button.addEventListener('touchstart', (event) => {
    event.preventDefault();
    pressed.add(dir);
  }, { passive: false });
  button.addEventListener('touchend', () => pressed.delete(dir));
}

document.addEventListener('keydown', (event) => {
  const keyMap = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down'
  };
  const mapped = keyMap[event.key];
  if (mapped) {
    pressed.add(mapped);
    event.preventDefault();
  }
});

document.addEventListener('keyup', (event) => {
  const keyMap = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down'
  };
  const mapped = keyMap[event.key];
  if (mapped) pressed.delete(mapped);
});

createLevelButtons();
syncHud();
resetPanda();
loop();
