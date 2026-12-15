const toast = document.getElementById("toast");
const ctaWrap = document.getElementById("ctaWrap");
const connectBtn = document.getElementById("connectBtn");
const connectLabel = document.getElementById("connectLabel");
const trainSvg = document.getElementById("trainSvg");
let toastTimer;
let trainIsRunning = false;

function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 4200);
}

connectBtn.addEventListener("click", () => {
  trainIsRunning = !trainIsRunning;
  ctaWrap.classList.toggle("train-active", trainIsRunning);

  if (trainIsRunning) {
    // Restart the SVG motion at the start of the track on every launch.
    if (typeof trainSvg.setCurrentTime === "function") trainSvg.setCurrentTime(0);
    connectLabel.textContent = "ПОЕЗД В ПУТИ";
    connectBtn.setAttribute("aria-label", "Остановить новогодний экспресс");
    notify("Новогодний экспресс отправился! Это праздничная анимация — настоящее VPN-подключение появится после настройки WireGuard.");
  } else {
    connectLabel.textContent = "ВКЛЮЧИТЬ VPN";
    connectBtn.setAttribute("aria-label", "Запустить новогодний экспресс");
    notify("Экспресс остановлен. VPN пока не подключён — нужен личный WireGuard-профиль.");
  }
});

document.getElementById("profileBtn").addEventListener("click", () => {
  notify("Личный кабинет появится в следующем обновлении.");
});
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
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(error => console.error("Service worker registration failed:", error));
  });
}
