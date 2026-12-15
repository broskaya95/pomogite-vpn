const toast = document.getElementById("toast");
const ctaWrap = document.getElementById("ctaWrap");
const connectBtn = document.getElementById("connectBtn");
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
  if (typeof trainSvg.setCurrentTime === "function" && trainIsRunning) trainSvg.setCurrentTime(0);

  if (trainIsRunning) {
    connectBtn.setAttribute("aria-label", "Остановить новогодний поезд");
    notify("Новогодний поезд отправился! Это праздничная анимация. Настоящее VPN-подключение подключим после настройки сервера.");
  } else {
    connectBtn.setAttribute("aria-label", "Подключиться");
    notify("Новогодний поезд остановлен. VPN пока не подключён — нужен WireGuard-сервер и профиль.");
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
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(error => console.error("Service worker registration failed:", error));
  });
}
