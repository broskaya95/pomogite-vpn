(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const toast = $("#toast");
  const dialog = $("#appDialog");
  const dialogTitle = $("#dialogTitle");
  const dialogMessage = $("#dialogMessage");
  const dialogEyebrow = $("#dialogEyebrow");

  const state = {
    view: "dashboard",
    connection: "disconnected",
    selectedServer: "de-frankfurt",
    filter: "all",
    favorites: new Set(["nl-amsterdam"]),
    billing: "monthly",
    sessionStarted: 0,
    sessionTimer: 0,
    transitionTimer: 0,
    trainFrame: 0,
    trainStarted: 0,
    pingTimer: 0,
    pingRunning: false,
    settings: {notifications:true,sounds:false,reducedMotion:false},
    pingResults: [],
    lastPingRun: 0
  };

  function loadPersistentState() {
    try {
      const saved = JSON.parse(localStorage.getItem("pomogite-state") || "{}");
      if (saved && typeof saved === "object") {
        if (servers.some(server => server.id === saved.selectedServer)) state.selectedServer = saved.selectedServer;
        if (Array.isArray(saved.favorites)) state.favorites = new Set(saved.favorites.filter(id => servers.some(server => server.id === id)));
      }
    } catch (error) { console.warn("Could not restore local app state:", error); }
  }

  function savePersistentState() {
    try {
      localStorage.setItem("pomogite-state", JSON.stringify({
        selectedServer: state.selectedServer,
        favorites: Array.from(state.favorites)
      }));
    } catch (error) { console.warn("App state could not be saved:", error); }
  }

  const servers = [
    {id:"de-frankfurt",flag:"🇩🇪",country:"Germany",city:"Frankfurt",region:"europe",ping:24,load:32,code:"DE-01",status:"Available",recommended:true},
    {id:"nl-amsterdam",flag:"🇳🇱",country:"Netherlands",city:"Amsterdam",region:"europe",ping:28,load:21,code:"NL-01",status:"Available"},
    {id:"gb-london",flag:"🇬🇧",country:"United Kingdom",city:"London",region:"europe",ping:36,load:44,code:"GB-01",status:"Available"},
    {id:"fr-paris",flag:"🇫🇷",country:"France",city:"Paris",region:"europe",ping:31,load:27,code:"FR-01",status:"Available"},
    {id:"pl-warsaw",flag:"🇵🇱",country:"Poland",city:"Warsaw",region:"europe",ping:42,load:18,code:"PL-01",status:"Available"},
    {id:"fi-helsinki",flag:"🇫🇮",country:"Finland",city:"Helsinki",region:"europe",ping:39,load:36,code:"FI-01",status:"Available"},
    {id:"ch-zurich",flag:"🇨🇭",country:"Switzerland",city:"Zurich",region:"europe",ping:34,load:25,code:"CH-01",status:"Available"},
    {id:"us-newyork",flag:"🇺🇸",country:"United States",city:"New York",region:"americas",ping:112,load:51,code:"US-01",status:"Available"}
  ];

  let toastTimer = 0;
  let globalSnowFrame = 0;
  let globeSnowFrame = 0;
  let globalFlakes = [];
  let globeFlakes = [];
  const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const formatTime = seconds => {
    const h = String(Math.floor(seconds / 3600)).padStart(2,"0");
    const m = String(Math.floor((seconds % 3600) / 60)).padStart(2,"0");
    const s = String(seconds % 60).padStart(2,"0");
    return h + ":" + m + ":" + s;
  };

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 3200);
  }

  function showDialog(title, message, eyebrow = "POMOGITE VPN") {
    dialogTitle.textContent = title;
    dialogMessage.textContent = message;
    dialogEyebrow.textContent = eyebrow;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else showToast(message);
  }

  function navigate(view) {
    const target = $("#view-" + view);
    if (!target) return;
    state.view = view;
    $$(".view").forEach(section => section.classList.toggle("active", section === target));
    $$("[data-nav]").forEach(button => button.classList.toggle("active", button.dataset.nav === view));
    $("#pageCrumb").textContent = view.replace("-", " ").toUpperCase();
    window.scrollTo({top:0,behavior:reducedQuery.matches?"auto":"smooth"});
    if (view === "servers") renderServers();
    if (view === "ping") renderPingResults();
  }

  function currentServer() {
    return servers.find(server => server.id === state.selectedServer) || servers[0];
  }

  function updateServerSummary() {
    const server = currentServer();
    $("#currentServerName").textContent = server.country + " · " + server.city;
    $("#currentServerProtocol").textContent = "WireGuard · " + server.code;
    $("#currentPing").textContent = server.ping + " ms";
    $("#serverCount").textContent = String(servers.length).padStart(2,"0");
    const pingLabel = document.querySelector(".ping-copy .eyebrow");
    if (pingLabel) pingLabel.textContent = "SELECTED ROUTE · " + server.city.toUpperCase();
    const settingsServer = $("#preferredServerButton");
    if (settingsServer) settingsServer.textContent = server.country + " · " + server.city + " →";
  }

  function setConnection(next) {
    window.clearTimeout(state.transitionTimer);
    state.connection = next;
    const status = $("#connectionStatus");
    const button = $("#connectButton");
    const stage = $("#snowglobeStage");
    const label = $("#connectButtonLabel");
    const heroCaption = $("#heroCaptionText");
    const headerStatus = $("#connectionStatusText");
    const buttonIcon = $("#connectIcon");

    status.dataset.state = next;
    status.setAttribute("aria-label", "Connection status: " + next);
    stage.classList.toggle("connected", next === "connected" || next === "connecting");
    button.classList.toggle("connected", next === "connected");
    button.classList.toggle("connecting", next === "connecting" || next === "disconnecting");
    button.setAttribute("aria-pressed", String(next === "connected"));
    button.disabled = next === "connecting" || next === "disconnecting";

    if (next === "connecting") {
      headerStatus.textContent = "CONNECTING";
      label.textContent = "CONNECTING...";
      heroCaption.textContent = "Finding a clear route through the snow";
      buttonIcon.innerHTML = '<span class="loading-ring"></span>';
      state.transitionTimer = window.setTimeout(() => {
        setConnection("connected");
        state.sessionStarted = Date.now();
        state.sessionTimer = window.setInterval(updateSessionDuration, 1000);
        showToast("Demo state connected. No VPN tunnel has been established.");
      }, 1450);
    } else if (next === "connected") {
      headerStatus.textContent = "CONNECTED · DEMO";
      label.textContent = "DISCONNECT";
      heroCaption.textContent = "Your winter route is glowing";
      buttonIcon.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v10M6.3 5.7a8.2 8.2 0 1 0 11.4 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
      button.disabled = false;
      startTrain();
      $("#sessionCaption").textContent = "Preview session running";
    } else if (next === "disconnecting") {
      headerStatus.textContent = "DISCONNECTING";
      label.textContent = "DISCONNECTING...";
      heroCaption.textContent = "Closing the winter route";
      buttonIcon.innerHTML = '<span class="loading-ring"></span>';
      state.transitionTimer = window.setTimeout(() => setConnection("disconnected"), 520);
    } else {
      headerStatus.textContent = "DISCONNECTED";
      label.textContent = "CONNECT";
      heroCaption.textContent = "Your connection is waiting";
      buttonIcon.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v10M6.3 5.7a8.2 8.2 0 1 0 11.4 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
      button.disabled = false;
      stopTrain();
      window.clearInterval(state.sessionTimer);
      state.sessionTimer = 0;
      $("#sessionCaption").textContent = "Not connected";
      $("#sessionDuration").textContent = "00:00:00";
    }
    $("#snowglobeStage").classList.toggle("active-motion", next === "connected" || next === "connecting");
    document.body.classList.toggle("network-active", next === "connected");
  }

  function toggleConnection() {
    if (state.connection === "connecting" || state.connection === "disconnecting") return;
    if (state.connection === "connected") setConnection("disconnecting");
    else {
      showToast("Preview only: this web app cannot create a system VPN tunnel.");
      setConnection("connecting");
    }
  }

  function updateSessionDuration() {
    if (!state.sessionStarted) return;
    const seconds = Math.max(0, Math.floor((Date.now() - state.sessionStarted) / 1000));
    $("#sessionDuration").textContent = formatTime(seconds);
  }

  function paintTrain(angle) {
    const rail = $("#railSystem").getBoundingClientRect();
    const rx = rail.width * .475;
    const ry = rail.height * .39;
    const cx = rail.width / 2;
    const cy = rail.height / 2;
    const x = cx + Math.cos(angle) * rx;
    const y = cy + Math.sin(angle) * ry;
    const dx = -Math.sin(angle) * rx;
    const dy = Math.cos(angle) * ry;
    const tangent = Math.atan2(dy,dx) * 180 / Math.PI;
    const depth = (Math.sin(angle) + 1) / 2;
    const scale = .78 + depth * .22;
    const sprite = $("#trainSprite");
    sprite.style.left = x + "px";
    sprite.style.top = y + "px";
    sprite.style.zIndex = depth > .48 ? "8" : "2";
    sprite.style.transform = "translate(-50%,-50%) rotate(" + tangent + "deg) scale(" + scale + ")";
  }

  function stopTrain() {
    if (state.trainFrame) cancelAnimationFrame(state.trainFrame);
    state.trainFrame = 0;
    state.trainStarted = 0;
    paintTrain(2.4);
  }

  function startTrain() {
    stopTrain();
    if (reducedQuery.matches || state.settings.reducedMotion) return;
    state.trainFrame = requestAnimationFrame(animateTrain);
  }

  function animateTrain(now) {
    if (state.connection !== "connected") { stopTrain(); return; }
    if (!state.trainStarted) state.trainStarted = now;
    const angle = 2.4 + ((now - state.trainStarted) / 16000) * Math.PI * 2;
    paintTrain(angle);
    state.trainFrame = requestAnimationFrame(animateTrain);
  }

  async function loadChunkedImage(folder, count, target) {
    try {
      const chunks = await Promise.all(Array.from({length:count}, (_, index) => {
        const part = String(index + 1).padStart(2,"0");
        return fetch("./assets/" + folder + "/part-" + part + ".b64", {cache:"force-cache"}).then(response => {
          if (!response.ok) throw new Error(folder + " image part " + part + " returned " + response.status);
          return response.text();
        });
      }));
      target.src = "data:image/webp;base64," + chunks.join("");
    } catch (error) {
      console.error("Could not load " + folder + " artwork:", error);
      if (folder === "globe-data") showToast("Snow globe artwork could not be loaded.");
    }
  }

  function makeFlakes(width, height, count, inside) {
    return Array.from({length:count}, () => ({
      x:Math.random()*width, y:Math.random()*height,
      radius:inside ? .55 + Math.random()*1.7 : .5 + Math.random()*2.2,
      speed:inside ? .22 + Math.random()*.62 : .28 + Math.random()*1.35,
      drift:(Math.random()-.5)*(inside?.42:.72),
      phase:Math.random()*Math.PI*2,
      rotation:Math.random()*Math.PI*2,
      spin:(Math.random()-.5)*.012,
      opacity:.22 + Math.random()*.65,
      crystal:Math.random() > (inside?.76:.67),
      depth:Math.random()
    }));
  }

  function drawCrystal(ctx, x, y, radius, rotation, alpha, blur, color) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(rotation);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(.55,radius*.105);
    ctx.lineCap = "round";
    ctx.shadowColor = color;
    ctx.shadowBlur = blur;
    for (let arm=0; arm<6; arm++) {
      ctx.rotate(Math.PI/3);
      ctx.beginPath();
      ctx.moveTo(0,0); ctx.lineTo(0,radius);
      const branch = radius*.56, length = radius*.29;
      ctx.moveTo(0,branch); ctx.lineTo(-length*.72,branch-length*.72);
      ctx.moveTo(0,branch); ctx.lineTo(length*.72,branch-length*.72);
      ctx.stroke();
    }
    ctx.restore();
  }

  function startCanvasSnow(canvas, isGlobe) {
    const ctx = canvas.getContext("2d",{alpha:true});
    if (!ctx) return {resize:()=>{},stop:()=>{}};
    let width=0,height=0,flakes=[],frame=0,last=0;
    const random=(min,max)=>min+Math.random()*(max-min);
    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, isGlobe ? 1.4 : 1.5);
      width = rect.width || canvas.clientWidth || 1;
      height = rect.height || canvas.clientHeight || 1;
      canvas.width = Math.max(1,Math.round(width*dpr));
      canvas.height = Math.max(1,Math.round(height*dpr));
      ctx.setTransform(dpr,0,0,dpr,0,0);
      flakes = makeFlakes(width,height,isGlobe?28:Math.max(58,Math.min(112,Math.round(width*height/8500))),isGlobe);
    }
    function draw(now) {
      if (document.hidden) { frame=0; return; }
      if (now-last < 20) { frame=requestAnimationFrame(draw); return; }
      last=now;
      ctx.clearRect(0,0,width,height);
      const gust = Math.sin(now*.00032)*.65 + Math.sin(now*.00011)*.4;
      const globeActive = isGlobe && state.connection === "connected";
      for (const flake of flakes) {
        flake.phase += .012;
        flake.rotation += flake.spin + (globeActive ? .008 : 0);
        flake.x += flake.drift + gust*(.2+flake.depth*.6) + Math.sin(flake.phase)*.15;
        flake.y += flake.speed*(.75+flake.depth*.75)*(globeActive ? 1.45 : 1);
        if (globeActive) {
          const dx=flake.x-width*.5, dy=flake.y-height*.5;
          flake.x += -dy*.0042;
          flake.y += dx*.0042;
        }
        if (flake.y > height+8) { flake.y=-8; flake.x=random(0,width); }
        if (flake.x < -8) flake.x=width+8;
        if (flake.x > width+8) flake.x=-8;
        if (flake.crystal && flake.radius > (isGlobe?1.1:1.55)) {
          drawCrystal(ctx,flake.x,flake.y,flake.radius*(flake.depth>.8?1.15:1),flake.rotation,flake.opacity*(flake.depth>.8?1:.56),flake.depth>.8?7:2.5,globeActive?"rgba(255,190,235,.98)":(isGlobe?"rgba(232,248,255,.9)":"rgba(223,232,255,.88)"));
        } else {
          ctx.save();
          ctx.globalAlpha=flake.opacity;
          ctx.fillStyle=flake.depth>.8?"#fff":"#dce7f7";
          if (flake.depth>.8) {ctx.shadowColor="#e9bfff";ctx.shadowBlur=9;}
          ctx.beginPath();ctx.arc(flake.x,flake.y,flake.radius*(flake.depth>.75?1:.7),0,Math.PI*2);ctx.fill();
          ctx.restore();
        }
      }
      frame=requestAnimationFrame(draw);
    }
    function start() { if (!frame && !reducedQuery.matches && !state.settings.reducedMotion) frame=requestAnimationFrame(draw); }
    function stop() { if(frame) cancelAnimationFrame(frame);frame=0; }
    resize();start();
    return {resize,start,stop};
  }

  function renderServers() {
    const search = ($("#serverSearch")?.value || "").trim().toLowerCase();
    const sort = $("#serverSort")?.value || "recommended";
    let list = servers.filter(server => {
      const matchesSearch = (server.country + " " + server.city + " " + server.code).toLowerCase().includes(search);
      const matchesFilter = state.filter === "all" || (state.filter === "favorites" ? state.favorites.has(server.id) : server.region === state.filter);
      return matchesSearch && matchesFilter;
    });
    if (sort === "ping") list.sort((a,b)=>a.ping-b.ping);
    if (sort === "country") list.sort((a,b)=>a.country.localeCompare(b.country));
    if (sort === "recommended") list.sort((a,b)=>(b.recommended?1:0)-(a.recommended?1:0));
    const host = $("#serverList");
    if (!list.length) {
      host.innerHTML = '<div class="no-results">No matching locations. Try another search or filter.</div>';
      return;
    }
    host.innerHTML = list.map(server => {
      const selected = server.id === state.selectedServer;
      const favorite = state.favorites.has(server.id);
      return '<article class="server-row ' + (selected?"selected":"") + '" data-server-row="' + server.id + '">' +
        '<span class="server-row-flag">' + server.flag + '</span>' +
        '<span class="server-row-main"><strong>' + server.country + ' · ' + server.city + '</strong><small>' + server.code + ' · WireGuard</small></span>' +
        '<span class="server-row-meta"><b class="server-ping">' + server.ping + ' ms</b><small class="server-presence sample-presence"><i></i>Sample</small></span>' +
        '<button class="favorite-button ' + (favorite?"active":"") + '" data-favorite="' + server.id + '" aria-label="' + (favorite?"Remove favorite":"Add favorite") + '">' + (favorite?"♥":"♡") + '</button>' +
      '</article>';
    }).join("");
  }

  function renderPingResults() {
    const host = $("#pingResults");
    if (!host) return;
    host.innerHTML = servers.slice().sort((a,b)=>a.ping-b.ping).map(server =>
      '<button class="ping-result-row ' + (server.id === state.selectedServer ? "selected" : "") + '" type="button" data-ping-server="' + server.id + '" aria-pressed="' + String(server.id === state.selectedServer) + '">' +
      '<span class="server-row-flag">' + server.flag + '</span><span class="ping-result-copy"><strong>' + server.city + '</strong><small>' + server.country + ' · sample measurement</small></span><b>' + server.ping + ' ms</b><span class="ping-result-arrow">↗</span></button>'
    ).join("");
  }

  function runPingTest() {
    if (state.pingRunning) return;
    state.pingRunning=true;
    const button=$("#runPingButton");
    const progress=$("#pingProgress");
    const result=$("#pingResult");
    button.disabled=true;
    button.innerHTML='<span class="loading-ring"></span> Testing routes...';
    progress.classList.add("active");
    const bar=$("span",progress);
    bar.style.transition="none";bar.style.width="0";
    requestAnimationFrame(()=>{bar.style.transition="width 1.8s ease";bar.style.width="100%"});
    $("#pingTitle").textContent="Measuring sample routes...";
    $("#pingDescription").textContent="This is a visual simulation. No live network probes are sent.";
    window.clearTimeout(state.pingTimer);
    state.pingTimer=window.setTimeout(()=>{
      const ping=currentServer().ping;
      result.textContent=String(ping);
      state.lastPingRun = Date.now();
      state.pingResults = servers.map(server => ({id:server.id,ping:server.ping,status:server.ping < 40 ? "Excellent" : server.ping < 85 ? "Moderate" : "High latency"}));
      $("#pingTitle").textContent="A clear route, on paper.";
      $("#pingDescription").textContent="Sample latency results are ready. Connect a backend to run real tests.";
      button.disabled=false;button.innerHTML='<span>↯</span> Run again';
      progress.classList.remove("active");bar.style.width="0";
      state.pingRunning=false;
    },1950);
  }

  function loadSettings() {
    try {
      const stored=JSON.parse(localStorage.getItem("pomogite-settings") || "{}");
      state.settings=Object.assign(state.settings,stored);
    } catch(error) { console.warn("Could not load local preferences:",error); }
    $$("[data-setting]").forEach(button=>{
      const key=button.dataset.setting;
      const value=Boolean(state.settings[key]);
      button.setAttribute("aria-checked",String(value));
      if(key==="reducedMotion") document.body.classList.toggle("reduce-effects",value);
    });
  }

  function saveSettings() {
    try { localStorage.setItem("pomogite-settings",JSON.stringify(state.settings)); }
    catch(error) { console.warn("Preferences could not be saved:",error); }
  }

  function toggleSetting(key,button) {
    state.settings[key]=!state.settings[key];
    button.setAttribute("aria-checked",String(state.settings[key]));
    if(key==="reducedMotion") {
      document.body.classList.toggle("reduce-effects",state.settings[key]);
      if (state.settings[key]) {
        globalSnow.stop(); globeSnow.stop();
        if (state.trainFrame) cancelAnimationFrame(state.trainFrame);
        state.trainFrame = 0;
      } else {
        globalSnow.start(); globeSnow.start();
        if (state.connection === "connected") startTrain();
      }
    }
    saveSettings();
    showToast("Preference updated on this device.");
  }

  function loadArtwork() {
    loadChunkedImage("globe-data",6,$("#globeArtwork"));
    loadChunkedImage("train-data",4,$("#trainSprite"));
  }

  $$("[data-nav]").forEach(button=>button.addEventListener("click",event=>{
    event.preventDefault();
    navigate(button.dataset.nav);
  }));
  $("#connectButton").addEventListener("click",toggleConnection);
  $("#notificationsButton").addEventListener("click",()=>showDialog("All quiet on the winter network","You are all caught up. New connection and account notifications will appear here.","NOTIFICATIONS"));
  $("#serverSearch").addEventListener("input",renderServers);
  $("#serverSort").addEventListener("change",renderServers);
  $("#serverFilters").addEventListener("click",event=>{
    const button=event.target.closest("[data-filter]");
    if(!button)return;
    state.filter=button.dataset.filter;
    $$("[data-filter]").forEach(item=>item.classList.toggle("active",item===button));
    renderServers();
  });
  $("#serverList").addEventListener("click",event=>{
    const favoriteButton=event.target.closest("[data-favorite]");
    if(favoriteButton){
      const id=favoriteButton.dataset.favorite;
      if(state.favorites.has(id))state.favorites.delete(id);else state.favorites.add(id);
      savePersistentState();
      renderServers();return;
    }
    const row=event.target.closest("[data-server-row]");
    if(!row)return;
    state.selectedServer=row.dataset.serverRow;
    savePersistentState();
    updateServerSummary();
    renderServers();
    renderPingResults();
    showToast("Server selected for the preview interface.");
    if(state.view!=="dashboard") navigate("dashboard");
  });
  $("#runPingButton").addEventListener("click",runPingTest);
  $("#pingResults").addEventListener("click",event=>{
    const row = event.target.closest("[data-ping-server]");
    if (!row) return;
    state.selectedServer = row.dataset.pingServer;
    savePersistentState();
    updateServerSummary();
    renderPingResults();
    showToast("Route selected. Values remain sample data until live probes are connected.");
  });
  $("[data-billing]").forEach(button=>button.addEventListener("click",()=>{
    state.billing=button.dataset.billing;
    $$("[data-billing]").forEach(item=>item.classList.toggle("active",item===button));
    $("#premiumPrice").textContent=state.billing==="yearly"?"$3.99":"$4.99";
    $("#premiumPeriod").textContent=state.billing==="yearly"?"/ month, billed yearly":"/ month";
  }));
  $$("[data-plan]").forEach(button=>button.addEventListener("click",()=>showDialog("Plans are not active yet","Payment processing and subscription management will be connected after the account backend is ready.","SUBSCRIPTION PREVIEW")));
  $("#signInButton").addEventListener("click",()=>showDialog("Sign-in is coming soon","Authentication is not connected in this preview. Your account area is ready for the future identity service.","ACCOUNT"));
  $("#createAccountButton").addEventListener("click",()=>showDialog("Create your private space","Account creation will be enabled once authentication and secure account storage are connected.","ACCOUNT"));
  $$("[data-setting]").forEach(button=>button.addEventListener("click",()=>toggleSetting(button.dataset.setting,button)));
  $("#viewLogsButton").addEventListener("click",()=>showDialog("Local preview log","No real VPN diagnostics are collected. This preview only tracks local interface interactions.","DIAGNOSTICS"));
  $("#advancedLogsButton").addEventListener("click",()=>showDialog("Diagnostic log","There are no live network logs yet. Backend diagnostics will appear here after VPN integration.","ADVANCED"));
  $("#preferredServerButton").addEventListener("click",()=>navigate("servers"));
  $("#troubleshootingButton").addEventListener("click",()=>showDialog("Connection troubleshooting","The web preview does not create a system VPN tunnel. Once the native client and server API are connected, this guide will diagnose real connection issues.","HELP"));

  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){if(globalSnowFrame)cancelAnimationFrame(globalSnowFrame);globalSnow.stop();globeSnow.stop();if(state.trainFrame)cancelAnimationFrame(state.trainFrame);state.trainFrame=0;}
    else{globalSnow.start();globeSnow.start();if(state.connection==="connected")startTrain();}
  });
  window.addEventListener("resize",()=>{
    globalSnow.resize();globeSnow.resize();
    if(state.connection==="connected")paintTrain(2.4+((performance.now()-state.trainStarted)/16000)*Math.PI*2);
  },{passive:true});
  if("serviceWorker" in navigator && location.protocol.startsWith("http")){
    window.addEventListener("load",async()=>{
      try{const registration=await navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"});registration.update().catch(error=>console.warn("Service worker update check:",error));}
      catch(error){console.error("Service worker registration failed:",error);}
    });
  }

  const globalSnow=startCanvasSnow($("#globalSnow"),false);
  const globeSnow=startCanvasSnow($("#globeSnow"),true);
  loadPersistentState();
  loadSettings();
  updateServerSummary();
  renderServers();
  renderPingResults();
  loadArtwork();
  stopTrain();
})();