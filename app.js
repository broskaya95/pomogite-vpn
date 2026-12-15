const toast = document.getElementById("toast");
const ctaWrap = document.getElementById("ctaWrap");
const connectBtn = document.getElementById("connectBtn");
const globe = document.getElementById("globe");
const globeRender = document.getElementById("globeRender");

async function loadGlobeArtwork() {
  if (!globeRender) return;
  try {
    const parts = await Promise.all(
      Array.from({ length: 6 }, (_, index) =>
        fetch(`./assets/globe-data/part-${String(index + 1).padStart(2, "0")}.b64`)
          .then(response => {
            if (!response.ok) throw new Error(`Globe artwork part ${index + 1} failed: ${response.status}`);
            return response.text();
          })
      )
    );
    globeRender.src = `data:image/webp;base64,${parts.join("")}`;
  } catch (error) {
    console.error("Could not load globe artwork:", error);
  }
}
loadGlobeArtwork();
const trainSvg = document.getElementById("trainSvg");
const trainMotion = document.getElementById("trainMotion");
let toastTimer;
let festiveMode = false;

function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 4200);
}

// The button controls the festive animation only. It never pretends that a VPN tunnel is connected.
connectBtn.addEventListener("click", () => {
  festiveMode = !festiveMode;
  ctaWrap.classList.toggle("train-active", festiveMode);
  globe.classList.toggle("is-awake", festiveMode);

  if (festiveMode && trainMotion && typeof trainMotion.beginElement === "function") {
    trainMotion.beginElement();
  } else if (festiveMode && typeof trainSvg.setCurrentTime === "function") {
    trainSvg.setCurrentTime(0);
  }
  connectBtn.setAttribute("aria-label", "Подключиться");

  if (!festiveMode) {
    notify("Праздничная анимация остановлена. VPN подключим после настройки WireGuard.");
  }
});

document.getElementById("profileBtn").addEventListener("click", () => notify("Личный кабинет появится в следующем обновлении."));
document.getElementById("navProfile").addEventListener("click", event => {
  event.preventDefault();
  notify("Личный кабинет появится в следующем обновлении.");
});
document.getElementById("serversLink").addEventListener("click", event => {
  event.preventDefault();
  notify("Пока доступен один выбранный сервер: Germany · Frankfurt.");
});
document.getElementById("helpLink").addEventListener("click", event => {
  event.preventDefault();
  notify("Для запуска нужен WireGuard-профиль. Не отправляй никому свой приватный ключ.");
});

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" });
      registration.update().catch(error => console.warn("Service worker update check failed:", error));
    } catch (error) {
      console.error("Service worker registration failed:", error);
    }
  });
}
