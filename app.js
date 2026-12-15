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

// A layered winter blizzard: near flakes, distant crystals and gust-driven drift.
(function createWinterStorm(){
  const layer=document.getElementById("pageSnow");
  if(!layer || layer.childElementCount) return;
  const count=82;
  for(let n=0;n<count;n++){
    const flake=document.createElement("i");
    const near=n%5===0, crystal=n%3===0;
    const size=near?5+Math.random()*9:2+Math.random()*5;
    const duration=near?7+Math.random()*8:10+Math.random()*14;
    flake.className=near?"snow-near":(crystal?"snow-crystal":"snow-distant");
    flake.textContent="";
    flake.style.setProperty("--flake-char",crystal?'"❄"':(near?'"✧"':'"·"'));
    flake.style.setProperty("--x",Math.random()*100+"%");
    flake.style.setProperty("--drift",(Math.random()*300-150)+"px");
    flake.style.setProperty("--size",size+"px");
    flake.style.setProperty("--duration",duration+"s");
    flake.style.setProperty("--delay",(-Math.random()*duration)+"s");
    flake.style.setProperty("--opacity",(0.35+Math.random()*0.6).toFixed(2));
    flake.style.setProperty("--blur",near?"0px":(Math.random()*1.1).toFixed(1)+"px");
    layer.appendChild(flake);
  }
})();

const trainSvg = document.getElementById("trainSvg");
const trainMotion = document.getElementById("trainMotion");

async function loadTrainArtwork() {
  const sprite=document.getElementById("trainSprite");
  if(!sprite) return;
  try {
    const parts=await Promise.all(
      Array.from({length:4},(_,index)=>
        fetch(`./assets/train-data/part-0${index+1}.b64`).then(response=>{
          if(!response.ok) throw new Error(`Train artwork part ${index+1} failed: ${response.status}`);
          return response.text();
        })
      )
    );
    sprite.setAttribute("href",`data:image/webp;base64,${parts.join("")}`);
  } catch(error) {
    console.error("Could not load train artwork:",error);
  }
}
loadTrainArtwork();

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
