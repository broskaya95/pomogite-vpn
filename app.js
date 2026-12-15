const toast = document.getElementById("toast");
const ctaWrap = document.getElementById("ctaWrap");
const connectBtn = document.getElementById("connectBtn");
const globe = document.getElementById("globe");
const globeRender = document.getElementById("globeRender");
const trainSprite = document.getElementById("trainSprite");
const trainOrbit = document.getElementById("trainOrbit");
const statusText = document.getElementById("statusText");
let toastTimer;
let festiveMode = false;
let trainFrame = 0;
let trainStartedAt = 0;

function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3800);
}

async function loadChunkedImage(folder, count, mime = "image/webp") {
  const chunks = await Promise.all(
    Array.from({ length: count }, (_, index) =>
      fetch(`./assets/${folder}/part-${String(index + 1).padStart(2, "0")}.b64`)
        .then(response => {
          if (!response.ok) throw new Error(`Asset ${folder}/part-${index + 1} failed: ${response.status}`);
          return response.text();
        })
    )
  );
  return `data:${mime};base64,${chunks.join("")}`;
}

async function loadArtwork() {
  try {
    const src = await loadChunkedImage("globe-data", 6);
    globeRender.src = src;
  } catch (error) {
    console.error("Globe artwork could not be loaded:", error);
  }
  try {
    const src = await loadChunkedImage("train-data", 4);
    trainSprite.src = src;
  } catch (error) {
    console.error("Train artwork could not be loaded:", error);
  }
}
loadArtwork();


function stopTrainOrbit() {
  if (trainFrame) cancelAnimationFrame(trainFrame);
  trainFrame = 0;
  trainStartedAt = 0;
}
function startTrainOrbit() {
  stopTrainOrbit();
  if (!trainSprite || !trainOrbit || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  trainFrame = requestAnimationFrame(animateTrainOrbit);
}
function animateTrainOrbit(now) {
  if (!festiveMode || !trainSprite || !trainOrbit) { stopTrainOrbit(); return; }
  if (!trainStartedAt) trainStartedAt = now;
  const rect = trainOrbit.getBoundingClientRect();
  const angle = -Math.PI / 2 + ((now - trainStartedAt) / 18000) * Math.PI * 2;
  const railScale = Math.min(rect.width / 420, rect.height / 150);
  const rx = 190 * railScale;
  const ry = 54 * railScale;
  const x = rect.width / 2 + Math.cos(angle) * rx;
  const y = rect.height / 2 + Math.sin(angle) * ry;
  const tangentX = -Math.sin(angle) * rx;
  const tangentY = Math.cos(angle) * ry;
  const rotation = Math.atan2(tangentY, tangentX) * 180 / Math.PI;
  const depth = (Math.sin(angle) + 1) / 2;
  const scale = 0.72 + depth * 0.28;
  trainSprite.style.left = `${x}px`;
  trainSprite.style.top = `${y}px`;
  trainSprite.style.zIndex = depth > 0.48 ? "8" : "4";
  trainSprite.style.transform = `translate(-50%,-50%) rotate(${rotation}deg) scale(${scale})`;
  trainFrame = requestAnimationFrame(animateTrainOrbit);
}

// A natural snowfall made from depth-layered particles, not emoji glyphs.
(function startWinterCanvas() {
  const canvas = document.getElementById("winterCanvas");
  const ctx = canvas?.getContext("2d", { alpha: true });
  if (!canvas || !ctx) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0, height = 0, frame = 0, wind = 0;
  let flakes = [];
  const random = (min, max) => min + Math.random() * (max - min);
  function seedFlakes() {
    const count = Math.max(70, Math.min(150, Math.round(width * height / 8500)));
    flakes = Array.from({ length: count }, () => ({
      x: random(0, width), y: random(0, height),
      r: random(.45, 2.5), speed: random(.35, 1.65),
      drift: random(-.42, .42), phase: random(0, Math.PI * 2),
      alpha: random(.24, .82), blur: random(0, 1.4),
      near: Math.random() > .83
    }));
  }
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.8);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedFlakes();
  }
  function draw() {
    ctx.clearRect(0, 0, width, height);
    wind = Math.sin(frame * .0017) * .75 + Math.sin(frame * .00063) * .35;
    for (const f of flakes) {
      f.phase += .012;
      f.x += f.drift + wind * (f.near ? 1.05 : .56) + Math.sin(f.phase) * .16;
      f.y += f.speed * (f.near ? 1.35 : .82);
      if (f.y > height + 8) { f.y = -8; f.x = random(0, width); }
      if (f.x < -10) f.x = width + 10;
      if (f.x > width + 10) f.x = -10;
      ctx.save();
      ctx.globalAlpha = f.alpha;
      if (f.near) {
        ctx.shadowColor = "rgba(220,240,255,.9)";
        ctx.shadowBlur = 9;
      }
      ctx.fillStyle = f.near ? "rgba(245,249,255,.92)" : "rgba(221,238,255,.78)";
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
      if (f.blur > .7) {
        ctx.globalAlpha = f.alpha * .18;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 3.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    // A few tiny six-armed ice crystals add detail without oversized snowflake icons.
    for (let i = 0; i < 7; i++) {
      const x = ((i * 197 + frame * (0.13 + i * .006)) % (width + 60)) - 30;
      const y = ((i * 163 + frame * (.20 + i * .009)) % (height + 90)) - 45;
      ctx.save();
      ctx.translate(x, y); ctx.rotate(frame * .001 + i);
      ctx.strokeStyle = "rgba(225,244,255,.45)";
      ctx.lineWidth = .75; ctx.lineCap = "round";
      ctx.shadowColor = "#bfe9ff"; ctx.shadowBlur = 5;
      for (let arm = 0; arm < 6; arm++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(3.2, 0);
        ctx.moveTo(1.9, 0); ctx.lineTo(2.8, -.9);
        ctx.moveTo(1.9, 0); ctx.lineTo(2.8, .9); ctx.stroke();
      }
      ctx.restore();
    }
    frame++;
    if (!reduceMotion) requestAnimationFrame(draw);
  }
  window.addEventListener("resize", resize, { passive: true });
  resize(); draw();
})();

// Button launches the winter animation only; it does not pretend a VPN tunnel is connected.
connectBtn.addEventListener("click", () => {
  festiveMode = !festiveMode;
  ctaWrap.classList.toggle("train-active", festiveMode);
  globe.classList.toggle("is-awake", festiveMode);
  connectBtn.setAttribute("aria-pressed", String(festiveMode));
  if (statusText) statusText.textContent = festiveMode ? "ЗИМНИЙ ЭКСПРЕСС В ПУТИ" : "ГОТОВ К ПОДКЛЮЧЕНИЮ";
  if (festiveMode) startTrainOrbit(); else stopTrainOrbit();
  if (!festiveMode) notify("Новогодняя анимация остановлена. Настоящее VPN-подключение добавим после настройки WireGuard.");
});

document.getElementById("profileBtn").addEventListener("click", () => notify("Личный кабинет появится в следующем обновлении."));
document.getElementById("navProfile").addEventListener("click", event => {
  event.preventDefault(); notify("Личный кабинет появится в следующем обновлении.");
});
document.getElementById("serversLink").addEventListener("click", event => {
  event.preventDefault(); notify("Пока доступен один выбранный сервер: Germany · Frankfurt.");
});
document.getElementById("helpLink").addEventListener("click", event => {
  event.preventDefault(); notify("Для запуска нужен WireGuard-профиль. Не отправляй никому свой приватный ключ.");
});

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" });
      registration.update().catch(error => console.warn("Service worker update check failed:", error));
    } catch (error) { console.error("Service worker registration failed:", error); }
  });
}
