/* =====================================================
   BUBBLE SORT VISUALIZER — BUBBLE BUDDIES
   Enhanced Edition: Sound + Mobile + Animations
===================================================== */

// 1. PYTHON CODE PANEL

const CODE = [
  "def bubble_sort(a):",
  "    n = len(a)",
  "    for p in range(n - 1):",
  "        swapped = False",
  "        for i in range(n - 1 - p):",
  "            if a[i] > a[i + 1]:",
  "                a[i], a[i + 1] = a[i + 1], a[i]",
  "                swapped = True",
  "        if not swapped:",
  "            break",
];

const codeEl = document.getElementById("code");

function highlightSyntax(text) {
  return text
    .replace(/\b(def|for|in|if|not|break|range)\b/g,
      '<span class="kw">$1</span>')
    .replace(/\b(len)\b/g, '<span class="fn">$1</span>')
    .replace(/\b(True|False)\b/g, '<span class="bool">$1</span>')
    .replace(/\b(\d+)\b/g, '<span class="num-c">$1</span>');
}

codeEl.innerHTML = CODE.map((t, i) =>
  `<span class="ln" id="ln${i + 1}">
    <span class="no">${i + 1}</span>${highlightSyntax(t)}
  </span>`
).join("");

function setLine(n) {
  document.querySelectorAll(".ln.active").forEach(e =>
    e.classList.remove("active")
  );

  if (n) {
    document.getElementById("ln" + n)?.classList.add("active");
  }
}


// 2. DOM ELEMENTS

const stage = document.getElementById("stage");
const playBtn = document.getElementById("playBtn");
const stepBtn = document.getElementById("stepBtn");
const shuffleBtn = document.getElementById("shuffleBtn");

const speedInput = document.getElementById("speed");
const sizeInput = document.getElementById("size");

const passesEl = document.getElementById("passes");
const comparesEl = document.getElementById("compares");
const swapsEl = document.getElementById("swaps");

const controls = document.querySelector(".controls");

let buddies = [];
let running = false;
let finished = false;
let started = false;
let runId = 0;
let release = null;
let timer = null;

let stats = {
  passes: 0,
  compares: 0,
  swaps: 0
};

const delay = () => 1150 - speedInput.value * 100;


// 3. SOUND SYSTEM

let soundEnabled = true;
let audioContext = null;

function initAudio() {
  if (!audioContext) {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (AudioContextClass) {
      audioContext = new AudioContextClass();
    }
  }

  if (audioContext?.state === "suspended") {
    audioContext.resume();
  }
}

function playTone(frequency, duration = 0.09, type = "sine", volume = 0.08) {
  if (!soundEnabled || !audioContext) return;

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(
    frequency,
    audioContext.currentTime
  );

  gain.gain.setValueAtTime(volume, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    audioContext.currentTime + duration
  );

  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration);
}

function compareSound() {
  playTone(420, 0.055, "sine", 0.045);
}

function swapSound() {
  playTone(620, 0.10, "triangle", 0.07);

  setTimeout(() => {
    playTone(850, 0.10, "triangle", 0.055);
  }, 65);
}

function clickSound() {
  playTone(500, 0.06, "sine", 0.04);
}

function completeSound() {
  if (!soundEnabled || !audioContext) return;

  [523, 659, 784, 1046].forEach((frequency, index) => {
    setTimeout(() => {
      playTone(frequency, 0.22, "sine", 0.09);
    }, index * 145);
  });
}


// Create sound button automatically

const soundBtn = document.createElement("button");
soundBtn.id = "soundBtn";
soundBtn.type = "button";
soundBtn.textContent = "🔊 Sound ON";

controls.insertBefore(soundBtn, controls.querySelector("label"));

soundBtn.onclick = () => {
  soundEnabled = !soundEnabled;

  if (soundEnabled) {
    initAudio();
  }

  soundBtn.textContent = soundEnabled
    ? "🔊 Sound ON"
    : "🔇 Sound OFF";

  if (soundEnabled) clickSound();
};


// 4. RANDOM BUDDIES

function shuffled(n) {
  const arr = Array.from({ length: n }, (_, i) => i + 1);

  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  return arr;
}


// 5. CREATE CHARACTER

function createBuddy(value, n) {
  const el = document.createElement("div");

  el.className = "buddy";

  const hue = 165 + (value / n) * 150;

  const minH = 38;
  const maxH = 190;

  const h = minH + ((value - 1) / (n - 1)) * (maxH - minH);

  el.style.setProperty("--h", h + "px");
  el.style.setProperty("--c", `hsl(${hue} 80% 62%)`);

  el.innerHTML = `
    <div class="num">${value}</div>

    <div class="body">
      <div class="goggle">
        <div class="eye"></div>
        <div class="eye"></div>
      </div>
      <div class="mouth"></div>
    </div>
  `;

  stage.appendChild(el);

  return { value, el };
}


// 6. CHARACTER POSITIONING

function layout(hopSet = []) {
  const n = buddies.length;

  buddies.forEach((b, i) => {
    b.el.style.width = 100 / n + "%";
    b.el.style.left = (i * 100) / n + "%";

    if (hopSet.includes(b)) {
      b.el.classList.remove("hop");
      void b.el.offsetWidth;
      b.el.classList.add("hop");
    }
  });
}


// 7. FLOOR

function buildFloor(n) {
  document.querySelectorAll(".slot-floor").forEach(e => e.remove());

  for (let i = 0; i < n; i++) {
    const floor = document.createElement("div");

    floor.className = "slot-floor";
    floor.id = "floor" + i;

    floor.style.left = (i * 100) / n + 6 / n + "%";
    floor.style.width = 100 / n - 12 / n + "%";

    stage.appendChild(floor);
  }
}


// 8. RESET

function reset() {
  runId++;

  clearTimeout(timer);
  release = null;

  running = false;
  finished = false;
  started = false;

  stage.querySelectorAll(".buddy").forEach(e => e.remove());

  const n = +sizeInput.value;

  buddies = shuffled(n).map(v => createBuddy(v, n));

  buildFloor(n);
  layout();

  stats = {
    passes: 0,
    compares: 0,
    swaps: 0
  };

  updateStats();
  setLine(0);

  playBtn.textContent = "▶ Start";

  stopConfetti();
}


// 9. UPDATE STATISTICS

function updateStats() {
  passesEl.textContent = stats.passes;
  comparesEl.textContent = stats.compares;
  swapsEl.textContent = stats.swaps;
}


// 10. PAUSE / RESUME / STEP SYSTEM

function tick() {
  return new Promise(resolve => {
    release = () => {
      clearTimeout(timer);
      timer = null;

      const currentRelease = release;
      release = null;

      resolve();
    };

    if (running) {
      timer = setTimeout(() => {
        if (release) release();
      }, delay());
    }
  });
}

async function stepTo(line, id) {
  if (id !== runId) throw new Error("cancelled");

  setLine(line);

  await tick();

  if (id !== runId) throw new Error("cancelled");
}


// 11. BUBBLE SORT ALGORITHM

async function bubbleSort() {
  const id = runId;

  const a = buddies;
  const n = a.length;

  try {
    await stepTo(1, id);
    await stepTo(2, id);

    for (let p = 0; p < n - 1; p++) {

      await stepTo(3, id);

      stats.passes = p + 1;
      updateStats();

      let swapped = false;

      await stepTo(4, id);

      for (let i = 0; i < n - 1 - p; i++) {

        await stepTo(5, id);

        a[i].el.classList.add("compare");
        a[i + 1].el.classList.add("compare");

        stats.compares++;
        updateStats();

        compareSound();

        await stepTo(6, id);

        if (a[i].value > a[i + 1].value) {

          [a[i], a[i + 1]] = [a[i + 1], a[i]];

          stats.swaps++;
          updateStats();

          swapSound();

          layout([a[i], a[i + 1]]);

          await stepTo(7, id);

          swapped = true;

          await stepTo(8, id);
        }

        a[i].el.classList.remove("compare");
        a[i + 1].el.classList.remove("compare");
      }

      markSorted(n - 1 - p);

      await stepTo(9, id);

      if (!swapped) {
        await stepTo(10, id);
        break;
      }
    }

    a.forEach((_, i) => markSorted(i));

    celebrate();

  } catch (error) {
    if (error.message !== "cancelled") {
      console.error(error);
    }
  }
}


// 12. MARK SORTED CHARACTERS

function markSorted(i) {
  if (!buddies[i]) return;

  buddies[i].el.classList.add("sorted");

  const floor = document.getElementById("floor" + i);

  if (floor) floor.classList.add("done");
}


// 13. CELEBRATION

function celebrate() {
  finished = true;
  running = false;

  setLine(0);

  playBtn.textContent = "↺ Replay";

  buddies.forEach((b, i) => {
    setTimeout(() => {
      b.el.classList.add("happy");
    }, i * 70);
  });

  completeSound();
  startConfetti();
}


// 14. PLAY / PAUSE

playBtn.onclick = () => {
  initAudio();
  clickSound();

  if (finished) {
    reset();
    return;
  }

  if (!running) {

    running = true;

    playBtn.textContent = "⏸ Pause";

    if (!started) {
      started = true;
      bubbleSort();
    } else if (release) {
      timer = setTimeout(() => {
        if (release) release();
      }, delay());
    }

  } else {

    running = false;

    clearTimeout(timer);
    timer = null;

    playBtn.textContent = "▶ Resume";
  }
};


// 15. STEP BUTTON

stepBtn.onclick = () => {
  initAudio();
  clickSound();

  if (finished) return;

  if (running) {
    running = false;

    clearTimeout(timer);
    timer = null;

    playBtn.textContent = "▶ Resume";
  }

  if (!started) {
    started = true;
    bubbleSort();
  } else if (release) {
    release();
  }
};


// 16. SHUFFLE

shuffleBtn.onclick = () => {
  initAudio();
  clickSound();
  reset();
};


// 17. SLIDER

sizeInput.oninput = reset;


// 18. CONFETTI

const cv = document.getElementById("confetti");
const ctx = cv.getContext("2d");

let parts = [];
let raf = null;

function startConfetti() {
  cv.width = cv.clientWidth;
  cv.height = cv.clientHeight;

  parts = Array.from({ length: 120 }, () => ({
    x: Math.random() * cv.width,
    y: -Math.random() * cv.height,
    vy: 1.5 + Math.random() * 3,
    vx: (Math.random() - 0.5) * 1.5,
    s: 2 + Math.random() * 3,
    c: [
      "#ffd84a",
      "#ff9f43",
      "#7dffb0",
      "#82aaff",
      "#ffffff"
    ][Math.floor(Math.random() * 5)]
  }));

  const loop = () => {
    ctx.clearRect(0, 0, cv.width, cv.height);

    parts.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;

      if (p.y > cv.height) p.y = -5;

      ctx.fillStyle = p.c;
      ctx.fillRect(p.x, p.y, p.s, p.s);
    });

    raf = requestAnimationFrame(loop);
  };

  loop();
}

function stopConfetti() {
  cancelAnimationFrame(raf);
  ctx.clearRect(0, 0, cv.width, cv.height);
}


// 19. MOBILE / RESIZE SUPPORT

window.addEventListener("resize", () => {
  if (cv) {
    cv.width = cv.clientWidth;
    cv.height = cv.clientHeight;
  }
});


// 20. START APPLICATION

reset();