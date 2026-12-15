const toast = document.getElementById("toast");
let toastTimer;
function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3600);
}

document.getElementById("connectBtn").addEventListener("click", () => {
  notify("Для подключения импортируй личный WireGuard-профиль в приложение WireGuard. Подключение из PWA появится на следующем этапе.");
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
