const firstStage = ['table', 'ingredients', 'recipe', 'parchment', 'keys'];
const secondStage = ['window_closed', 'lock', 'lock_open', 'frame'];

// Centers measured against an 850 × 616 proportional reference of parchment.png.
const notes = [
  [132, 49], [377, 191], [377, 433], [132, 309], [140, 518],
  [100, 231], [489, 53], [628, 278],
  [263, 555], [468, 399], [818, 504], [818, 195],
];
const clues = [
  ['FIND', 5], ['CODE', 3], ['THIS', 9],
  ['LOCK', 2], ['BREAK', 8], ['READ', 1],
  ['THE', 6], ['DOOR', 7], ['THAT', 4],
];
const sounds = {
  correct: [[0, 523, .16, .10], [.09, 659, .19, .08], [.18, 784, .25, .08]],
  wrong: [[0, 330, .14, .09], [.10, 247, .19, .07]],
  tick: [[0, 700, .041, .047, 'triangle'], [.006, 310, .033, .045]],
  unlock: [[0, 245, .09, .11, 'triangle'], [.10, 950, .15, .075, 'triangle'],
    [.122, 1430, .24, .05], [.155, 620, .25, .08]],
};

let audio;
function playSound(name) {
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    audio ??= new Audio();
    if (audio.state === 'suspended') void audio.resume().catch(() => {});
    const start = audio.currentTime;
    for (const [delay, frequency, duration, volume, type = 'sine'] of sounds[name]) {
      const at = start + delay;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(.001, at);
      gain.gain.exponentialRampToValueAtTime(volume, at + .008);
      gain.gain.exponentialRampToValueAtTime(.001, at + duration);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(at);
      oscillator.stop(at + duration);
    }
  } catch {
    // The puzzle remains playable if the embedding browser disables audio.
  }
}

function feedback(element) {
  let timeout;
  return (message, duration = 1800) => {
    clearTimeout(timeout);
    element.textContent = message;
    if (duration) timeout = setTimeout(() => { element.textContent = ''; }, duration);
  };
}

function startSnow(canvas) {
  const context = canvas.getContext('2d');
  if (!context) return;

  // Coordinates in the original 1671 × 941 window artwork. The lower corners
  // leave room for the plants and candle painted in front of the glass.
  const columns = [[382, 562], [596, 775], [897, 1081], [1117, 1289]];
  const rows = [[139, 321], [350, 535], [564, 754]];
  const mask = new Path2D();
  const flakes = [];
  const originX = 378;
  const originY = 135;
  const scale = 1920 / 1671;
  canvas.style.left = `${originX * scale}px`;
  canvas.style.top = `${originY * scale - (941 * scale - 1080) / 2}px`;
  canvas.style.width = `${canvas.width * scale}px`;
  canvas.style.height = `${canvas.height * scale}px`;
  context.translate(-originX, -originY);

  for (const [row, [top, bottom]] of rows.entries()) {
    for (const [column, [left, right]] of columns.entries()) {
      if (row === 2 && column === 0) {
        mask.moveTo(left, top);
        mask.lineTo(right, top);
        mask.lineTo(right, bottom);
        mask.lineTo(460, bottom);
        mask.lineTo(460, 744);
        mask.lineTo(440, 744);
        mask.lineTo(440, bottom);
        mask.lineTo(424, bottom);
        mask.lineTo(424, 660);
        mask.lineTo(402, 644);
        mask.lineTo(left, 627);
        mask.closePath();
      } else if (row === 2 && column === 3) {
        mask.moveTo(left, top);
        mask.lineTo(right, top);
        mask.lineTo(right, 629);
        mask.lineTo(1258, 629);
        mask.lineTo(1256, 654);
        mask.lineTo(1223, 661);
        mask.lineTo(1207, 680);
        mask.lineTo(1199, 709);
        mask.lineTo(1195, 734);
        mask.lineTo(1193, bottom);
        mask.lineTo(left, bottom);
        mask.closePath();
      } else {
        mask.rect(left, top, right - left, bottom - top);
      }
      const count = 20 + 2 * ((row + column) % 2);
      for (let index = 0; index < count; index++) {
        flakes.push({
          x: left + Math.random() * (right - left),
          y: top + Math.random() * (bottom - top),
          top: top - 5,
          bottom: bottom + 5,
          radius: .8 + Math.random() ** 1.6 * 1.5,
          speed: 1.5 * (13 + Math.random() * 26),
          opacity: .28 + Math.random() * .39,
        });
      }
    }
  }

  context.clip(mask);
  context.fillStyle = '#f4f9ff';
  let pendingFrame = 0;
  let lastPaint;

  function paint(now) {
    pendingFrame = requestAnimationFrame(paint);
    const elapsed = lastPaint === undefined ? 0 : now - lastPaint;
    if (lastPaint !== undefined && elapsed < 31) return;
    lastPaint = now;
    context.clearRect(originX, originY, canvas.width, canvas.height);
    for (const flake of flakes) {
      flake.y += flake.speed * Math.min(elapsed, 70) / 1000;
      if (flake.y > flake.bottom) flake.y = flake.top + flake.y - flake.bottom;
      context.globalAlpha = flake.opacity;
      context.beginPath();
      context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      context.fill();
    }
  }

  function syncVisibility() {
    if (document.hidden) {
      cancelAnimationFrame(pendingFrame);
      pendingFrame = 0;
      lastPaint = undefined;
    } else if (!pendingFrame) {
      pendingFrame = requestAnimationFrame(paint);
    }
  }

  document.addEventListener('visibilitychange', syncVisibility);
  syncVisibility();
}

export async function start(images) {
  const game = document.querySelector('#game');
  const art = (name, className, alt = '') =>
    `<img class="art ${className}" alt="${alt}" data-asset="${name}">`;
  const checkButton = (type, className = '') => `
    <button class="check ${className} ${images.check ? 'check-image' : 'check-text'}"
      type="${type}" aria-label="Check">${images.check ? '<img alt="" data-asset="check">' : 'CHECK'}</button>`;
  game.innerHTML = `
    <section id="study" class="scene" aria-label="Decipher the secret phrase">
      ${art('table', 'backdrop')}
      ${art('recipe', 'recipe', 'Mince pies recipe. Underlined ingredients: butter, flour, golden sugar, mincemeat, egg and icing sugar.')}
      ${art('ingredients', 'ingredients', 'Six ingredients labelled with cipher symbols.')}
      <div class="parchment" role="group" aria-label="Parchment working notes">
        ${art('parchment', '', 'Three connected paths of cipher symbols. Two letters, H and K, are provided.')}
        ${notes.map(([x, y], index) => `
          <input class="note" aria-label="Working letter ${index + 1}"
            style="--x:${x / 8.5}%;--y:${y / 6.16}%"
            autocomplete="off" autocapitalize="characters" spellcheck="false">
        `).join('')}
      </div>
      ${art('keys', 'keys', 'Three geometric keys. A double circle marks the start of each path.')}
      <form class="phrase-form">
        <input class="phrase" aria-label="Enter the secret phrase" placeholder="Enter the secret phrase"
          autocomplete="off" spellcheck="false">
        ${checkButton('submit')}
      </form>
      <div class="status" role="status"></div>
    </section>
    <section id="window" class="scene" aria-label="Unlock the window" hidden>
      ${art('window_closed', 'backdrop')}
      <canvas class="snow" width="918" height="625" aria-hidden="true"></canvas>
      <div class="lock" role="group" aria-label="Combination lock">
        ${art('lock', 'lock-art')}
        ${art('lock_open', 'lock-art open-art')}
        ${[[22.12, 21.54], [49.88, 49.48], [78.0, 77.42]].map(([closedX, openX], index) => `
          <button class="dial" type="button" aria-label="Digit ${index + 1}, 0"
            style="--closed-x:${closedX}%;--open-x:${openX}%">
            <span class="digit" aria-hidden="true">0</span>
          </button>
        `).join('')}
      </div>
      ${checkButton('button', 'lock-check')}
      <div class="status lock-status" role="status"></div>
      <ul class="cards" aria-label="Word and number clues">
        ${clues.map(([word, number]) => `<li><span>${word}</span> <b>${number}</b></li>`).join('')}
      </ul>
      <div class="ending" role="status" tabindex="-1" hidden>
        ${art('frame', 'ending-frame')}
        <p>You manage to unlock the window, grab the recipe, climb out and run back to your cottage.</p>
      </div>
    </section>`;

  const study = game.querySelector('#study');
  const windowScene = game.querySelector('#window');
  const phraseForm = study.querySelector('form');
  const phrase = phraseForm.querySelector('input');
  const phraseCheck = phraseForm.querySelector('button');
  const lock = windowScene.querySelector('.lock');
  const lockCheck = windowScene.querySelector('.lock-check');
  const dials = [...lock.querySelectorAll('.dial')];
  const closedArt = lock.querySelector('[data-asset="lock"]');
  const openArt = lock.querySelector('[data-asset="lock_open"]');
  const ending = windowScene.querySelector('.ending');
  const tellStudy = feedback(study.querySelector('.status'));
  const tellWindow = feedback(windowScene.querySelector('.status'));
  let accepted = false;
  let unlocked = false;
  let windowReady;

  openArt.hidden = true;
  function resize() {
    game.style.setProperty('--scale', Math.min(innerWidth / 1920, innerHeight / 1080));
  }
  addEventListener('resize', resize);
  resize();

  async function load(name, priority) {
    const elements = [...game.querySelectorAll(`[data-asset="${name}"]`)];
    await Promise.all(elements.map(element => {
      element.fetchPriority = priority;
      element.src = images[name];
      return element.decode();
    }));
  }

  for (const note of study.querySelectorAll('.note')) {
    const normalize = event => {
      if (event.isComposing) return;
      const letters = note.value.replace(/[^a-z]/gi, '');
      const inserted = event.data?.match(/[a-z]/i)?.[0];
      note.value = (letters.length > 1 && inserted ? inserted : letters[0] ?? '').toUpperCase();
    };
    note.addEventListener('focus', () => note.select());
    note.addEventListener('input', normalize);
    note.addEventListener('compositionend', normalize);
  }

  function preloadWindow() {
    windowReady ??= Promise.all(secondStage.map(name => load(name, 'low')))
      .then(() => true, error => {
        console.error(error);
        windowReady = undefined;
        return false;
      });
    return windowReady;
  }

  phraseForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (accepted) return;
    if (phrase.value.trim().replace(/\s+/g, ' ').toUpperCase() !== 'BREAK THE CODE') {
      playSound('wrong');
      tellStudy('Try again!');
      phrase.focus();
      return;
    }
    accepted = true;
    playSound('correct');
    tellStudy('Well done!', 0);
    phraseCheck.disabled = true;
    phrase.readOnly = true;
    const [ready] = await Promise.all([
      preloadWindow(), new Promise(resolve => setTimeout(resolve, 680)),
    ]);
    if (!ready) {
      accepted = false;
      phraseCheck.disabled = false;
      phrase.readOnly = false;
      tellStudy('The window could not load. Try again.');
      return;
    }
    document.body.style.backgroundImage = `url("${images.window_closed}")`;
    windowScene.hidden = false;
    study.hidden = true;
    startSnow(windowScene.querySelector('.snow'));
    dials[0].focus({ preventScroll: true });
  });

  dials.forEach((dial, index) => {
    const current = dial.querySelector('.digit');
    dial.addEventListener('click', () => {
      const digit = String((Number(current.textContent) + 1) % 10);
      current.textContent = digit;
      dial.setAttribute('aria-label', `Digit ${index + 1}, ${digit}`);
      playSound('tick');
    });
  });

  lockCheck.addEventListener('click', () => {
    if (unlocked) return;
    const combination = dials.map(dial => dial.textContent.trim()).join('');
    if (combination !== '863') {
      playSound('wrong');
      tellWindow('Try again!');
      return;
    }
    unlocked = true;
    playSound('unlock');
    tellWindow('');
    lock.setAttribute('aria-label', 'Opened combination lock');
    lock.classList.add('unlocked');
    openArt.hidden = false;
    closedArt.hidden = true;
    for (const dial of dials) dial.disabled = true;
    lockCheck.hidden = true;
    setTimeout(() => {
      windowScene.querySelector('.cards').hidden = true;
      ending.hidden = false;
      ending.focus({ preventScroll: true });
    }, 525);
  });

  study.style.visibility = 'hidden';
  await Promise.all([...firstStage, ...(images.check ? ['check'] : [])].map(name => load(name, 'high')));
  document.body.style.backgroundImage = `url("${images.table}")`;
  study.style.visibility = '';
  requestAnimationFrame(() => requestAnimationFrame(() => {
    preloadWindow();
    void document.fonts.load('400 44px Fraunces').catch(() => {});
  }));
}
