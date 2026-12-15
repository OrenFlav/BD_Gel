/* ===== Birthday site logic ===== */

// ---- EDIT HERE ----
// Photo captions shown under each polaroid (order = photo 1..6)
const PHOTO_CAPTIONS = [
  "Keep it cool para astig😎",
  "Me not see (≖_≖)",
  "🙂",
  "Kaon kay gamiton〽️",
  "☘️",
  "👨‍👩‍👧‍👦",
];
// --------------------

const explodeBtn = document.getElementById("explodeBtn");
const cake = document.getElementById("cake");
const burstEmojis = document.getElementById("burstEmojis");
const messageScene = document.getElementById("messageScene");
const photosScene = document.getElementById("photosScene");
const secretNote = document.getElementById("secretNote");
const photoGrid = document.getElementById("photoGrid");
const canvas = document.getElementById("confetti");
const ctx = canvas.getContext("2d");

let exploded = false;

/* ---------- Build photo grid (6 slots) ---------- */
function buildPhotos() {
  photoGrid.innerHTML = "";
  PHOTO_CAPTIONS.forEach((caption, i) => {
    const fig = document.createElement("figure");
    fig.className = "polaroid";
    fig.style.setProperty("--delay", `${i * 0.18}s`);

    const frame = document.createElement("div");
    frame.className = "frame";

    const img = document.createElement("img");
    img.src = `upload/photo${i + 1}.jpeg`;
    img.alt = caption;
    img.loading = "lazy";

    // If a photo is missing, show a labeled placeholder instead of a broken image
    img.addEventListener("error", () => {
      frame.innerHTML = `<span class="slot-label">${caption}<br>add photo here 🖼️</span>`;
    });

    frame.appendChild(img);
    fig.appendChild(frame);

    const cap = document.createElement("figcaption");
    cap.textContent = caption;
    fig.appendChild(cap);

    photoGrid.appendChild(fig);
  });
}
buildPhotos();

/* ---------- Balloons ---------- */
const BALLOONS = ["🎈", "🎈", "🎈", "💜", "🎈", "🎈"];
const balloonField = document.querySelector(".balloon-field");
for (let i = 0; i < 14; i++) {
  const b = document.createElement("span");
  b.className = "balloon";
  b.textContent = BALLOONS[i % BALLOONS.length];
  b.style.left = `${(i / 14) * 100 + Math.random() * 4}%`;
  b.style.setProperty("--size", `${34 + Math.random() * 26}px`);
  b.style.setProperty("--dur", `${11 + Math.random() * 9}s`);
  b.style.setProperty("--delay", `${Math.random() * 12}s`);
  balloonField.appendChild(b);
}

/* ---------- Floating stickers ---------- */
const STICKERS = ["⭐", "🧁", "💜", "✨", "🎀", "🌙", "💝", "🫧", "🌸"];
const stickerField = document.querySelector(".sticker-field");
for (let i = 0; i < 12; i++) {
  const s = document.createElement("span");
  s.className = "sticker";
  s.textContent = STICKERS[i % STICKERS.length];
  s.style.left = `${Math.random() * 92}%`;
  s.style.top = `${8 + Math.random() * 80}%`;
  s.style.setProperty("--size", `${20 + Math.random() * 16}px`);
  s.style.setProperty("--dur", `${7 + Math.random() * 6}s`);
  s.style.setProperty("--delay", `${Math.random() * 6}s`);
  stickerField.appendChild(s);
}

/* ---------- Emoji burst from the cake ---------- */
const BURST = ["💜", "🎉", "✨", "🎈", "🧁", "⭐", "💖", "🎀"];
function burstFromCake() {
  burstEmojis.innerHTML = "";
  for (let i = 0; i < 12; i++) {
    const e = document.createElement("span");
    e.textContent = BURST[i % BURST.length];
    const angle = (i / 12) * Math.PI * 2 + Math.random() * 0.4;
    const dist = 90 + Math.random() * 80;
    e.style.setProperty("--ex", `${Math.cos(angle) * dist}px`);
    e.style.setProperty("--ey", `${Math.sin(angle) * dist - 50}px`);
    e.style.setProperty("--er", `${(Math.random() * 240 - 120).toFixed(0)}deg`);
    burstEmojis.appendChild(e);
    requestAnimationFrame(() => e.classList.add("fly"));
  }
}

/* ---------- Confetti ---------- */
const COLORS = [
  "#7C3AED",
  "#A78BFA",
  "#C4B5FD",
  "#FFD166",
  "#F3EEFB",
  "#E879F9",
];
let pieces = [];
let confettiRunning = false;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

function spawnConfetti(count) {
  for (let i = 0; i < count; i++) {
    pieces.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.3,
      w: 6 + Math.random() * 8,
      h: 8 + Math.random() * 10,
      color: COLORS[(Math.random() * COLORS.length) | 0],
      vy: 2.2 + Math.random() * 3.2,
      vx: -1.5 + Math.random() * 3,
      rot: Math.random() * Math.PI,
      vr: -0.12 + Math.random() * 0.24,
    });
  }
}

function tickConfetti() {
  if (!confettiRunning) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  pieces = pieces.filter((p) => p.y < canvas.height + 30);
  pieces.forEach((p) => {
    p.y += p.vy;
    p.x += p.vx + Math.sin(p.y / 40) * 0.8;
    p.rot += p.vr;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  });
  if (pieces.length > 0) {
    requestAnimationFrame(tickConfetti);
  } else {
    confettiRunning = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

function fireConfetti() {
  spawnConfetti(140);
  if (!confettiRunning) {
    confettiRunning = true;
    requestAnimationFrame(tickConfetti);
  }
  // two more waves for a proper celebration
  setTimeout(() => spawnConfetti(90), 450);
  setTimeout(() => spawnConfetti(70), 950);
}

/* ---------- The explosion ---------- */
function explodeCake() {
  if (exploded) return;
  exploded = true;

  cake.classList.add("exploding");
  burstFromCake();
  fireConfetti();
  explodeBtn.disabled = true;
  explodeBtn.textContent = "🎂 exploded! 💜";

  // fade out the whole hero (cake, title, button, hint)
  setTimeout(() => {
    const hero = document.getElementById("hero");
    hero.classList.add("fade-out");
    // once faded, remove it completely (no leftover space) and reveal the rest
    setTimeout(() => {
      hero.classList.remove("fade-out");
      hero.classList.add("gone"); // display:none — collapses all its space
      hero.classList.add("hidden");
      messageScene.classList.remove("hidden");
      photosScene.classList.remove("hidden");
      secretNote.classList.remove("hidden");

      // snap to the very top so the message is the first thing on screen
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }, 100);
    }, 500);
  }, 700);
}

explodeBtn.addEventListener("click", explodeCake);
cake.addEventListener("click", explodeCake);

/* ---------- Keyboard accessibility ---------- */
cake.setAttribute("tabindex", "0");
cake.setAttribute("role", "button");
cake.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    explodeCake();
  }
});
