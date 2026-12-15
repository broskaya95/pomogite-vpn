(()=>{"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const state={view:"dashboard",connection:"disconnected",selectedServer:"de-frankfurt",filter:"all",favorites:new Set(["nl-amsterdam"]),settings:{notifications:true,sounds:false,reducedMotion:false},started:0,timer:0,pingTimer:0,pingRunning:false,connectTimer:0};
const servers=[
{id:"de-frankfurt",flag:"🇩🇪",country:"Germany",city:"Frankfurt",code:"DE-01",region:"europe",ping:24,load:32,recommended:true},
{id:"nl-amsterdam",flag:"🇳🇱",country:"Netherlands",city:"Amsterdam",code:"NL-01",region:"europe",ping:28,load:21},
{id:"gb-london",flag:"🇬🇧",country:"United Kingdom",city:"London",code:"GB-01",region:"europe",ping:36,load:44},
{id:"fr-paris",flag:"🇫🇷",country:"France",city:"Paris",code:"FR-01",region:"europe",ping:31,load:27},
{id:"pl-warsaw",flag:"🇵🇱",country:"Poland",city:"Warsaw",code:"PL-01",region:"europe",ping:42,load:18},
{id:"fi-helsinki",flag:"🇫🇮",country:"Finland",city:"Helsinki",code:"FI-01",region:"europe",ping:39,load:36},
{id:"ch-zurich",flag:"🇨🇭",country:"Switzerland",city:"Zurich",code:"CH-01",region:"europe",ping:34,load:25},
{id:"us-newyork",flag:"🇺🇸",country:"United States",city:"New York",code:"US-01",region:"americas",ping:112,load:51}
];
const current=()=>servers.find(s=>s.id===state.selectedServer)||servers[0];
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove("show"),3000)}
function dialog(title,msg,eyebrow="POMOGITE VPN"){ $("#dialogTitle").textContent=title;$("#dialogMessage").textContent=msg;$("#dialogEyebrow").textContent=eyebrow;$("#appDialog").showModal?.()||toast(msg)}
function persist(){try{localStorage.setItem("pomogite-state",JSON.stringify({selectedServer:state.selectedServer,favorites:[...state.favorites]}))}catch{}}
function loadState(){try{const s=JSON.parse(localStorage.getItem("pomogite-state")||"{}");if(servers.some(x=>x.id===s.selectedServer))state.selectedServer=s.selectedServer;if(Array.isArray(s.favorites))state.favorites=new Set(s.favorites.filter(id=>servers.some(x=>x.id===id)));const p=JSON.parse(localStorage.getItem("pomogite-settings")||"{}");state.settings={...state.settings,...p}}catch{}}
function navigate(view){const el=$("#view-"+view);if(!el)return;state.view=view;$$(".view").forEach(v=>v.classList.toggle("active",v===el));$$("[data-nav]").forEach(b=>b.classList.toggle("active",b.dataset.nav===view));$("#pageCrumb").textContent=view.replace("-"," ").toUpperCase();window.scrollTo({top:0,behavior:state.settings.reducedMotion?"auto":"smooth"});if(view==="servers")renderServers();if(view==="ping")renderPing()}
function updateServer(){const s=current();$("#currentServerName").textContent=s.country+" · "+s.city;$("#currentServerProtocol").textContent="WireGuard · "+s.code;$("#countryCode").textContent=s.code.slice(0,2);$("#currentPing").innerHTML=s.ping+' <em>ms</em>';$("#currentLoad").innerHTML=s.load+'<em>%</em>';$("#statsPing").innerHTML=s.ping+' <em>ms</em>';$("#pingResult").textContent=s.ping;$("#pingSelectedCity").textContent=s.city.toUpperCase();$("#preferredServerButton").textContent=s.country+" · "+s.city+" →"}
function setConnection(next){
clearTimeout(state.connectTimer);
state.connection=next;
const stage=$("#auroraScene"),button=$("#connectButton"),status=$(".connection-state");
stage.classList.toggle("connected",next==="connected"||next==="connecting");
stage.classList.toggle("connecting",next==="connecting");
status.dataset.state=next;
$("#connectionStatusText").textContent=next.toUpperCase();
$("#connectionHint").textContent="PREVIEW MODE";
$("#connectButtonLabel").textContent=next==="connected"?"DISCONNECT":next==="connecting"?"CONNECTING...":"CONNECT";
$("#connectButtonHint").textContent=next==="connected"?"CLOSE YOUR PRIVATE ROUTE":next==="connecting"?"ESTABLISHING PREVIEW STATE":"OPEN YOUR PRIVATE ROUTE";
$("#connectIcon").innerHTML=next==="connecting"?'<span class="loading-ring"></span>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v10M6.3 5.7a8.2 8.2 0 1 0 11.4 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
button.classList.toggle("connected",next==="connected");
button.classList.toggle("connecting",next==="connecting"||next==="disconnecting");
button.setAttribute("aria-pressed",String(next==="connected"));
button.disabled=next==="connecting"||next==="disconnecting";
$("#heroCaption").textContent=next==="connected"?"Your winter route is glowing.":next==="connecting"?"Finding a clear route through the aurora.":"Your winter route is waiting.";
document.body.classList.toggle("network-active",next==="connected");
if(next==="connecting"){
toast("Preview only — no VPN tunnel is being created.");
state.connectTimer=setTimeout(()=>{
 if(state.connection!=="connecting")return;
 state.started=Date.now();
 clearInterval(state.timer);
 state.timer=setInterval(updateDuration,1000);
 setConnection("connected");
 toast("Preview state connected. No VPN tunnel is active.");
},1250);
}else if(next==="connected"){
$("#sessionCaption").textContent="Preview session running";
}else{
clearInterval(state.timer);
state.timer=0;
state.started=0;
$("#sessionDuration").textContent="00:00:00";
$("#sessionCaption").textContent="Not connected";
}
}
function updateDuration(){if(!state.started)return;let s=Math.floor((Date.now()-state.started)/1000);$("#sessionDuration").textContent=[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,"0")).join(":")}
function toggleConnection(){if(state.connection==="connecting")return;if(state.connection==="connected"){setConnection("disconnecting");setTimeout(()=>setConnection("disconnected"),420)}else setConnection("connecting")}
function renderServers(){const q=$("#serverSearch").value.trim().toLowerCase(),sort=$("#serverSort").value;let list=servers.filter(s=>(s.country+" "+s.city+" "+s.code).toLowerCase().includes(q)&&(state.filter==="all"||state.filter==="favorites"&&state.favorites.has(s.id)||s.region===state.filter));if(sort==="ping")list.sort((a,b)=>a.ping-b.ping);if(sort==="country")list.sort((a,b)=>a.country.localeCompare(b.country));if(sort==="recommended")list.sort((a,b)=>(b.recommended?1:0)-(a.recommended?1:0));$("#serverList").innerHTML=list.length?list.map(s=>'<div class="server-row '+(s.id===state.selectedServer?"selected":"")+'" data-server="'+s.id+'" role="button" tabindex="0"><span class="server-flag">'+s.flag+'</span><span class="server-main"><b>'+s.country+' · '+s.city+'</b><small>'+s.code+' · WireGuard · Sample location</small></span><span class="server-meta"><b>'+s.ping+' ms</b><small>'+s.load+'% load</small></span><button class="favorite '+(state.favorites.has(s.id)?"active":"")+'" data-favorite="'+s.id+'" aria-label="Toggle favorite">♥</button></div>').join(""):'<div class="section-panel">No matching locations. Try another search or filter.</div>'}
function renderPing(){const list=[...servers].sort((a,b)=>a.ping-b.ping);$("#pingResults").innerHTML=list.map(s=>'<button class="ping-result-row '+(s.id===state.selectedServer?"selected":"")+'" data-ping-server="'+s.id+'"><span class="server-flag">'+s.flag+'</span><span class="server-main"><b>'+s.city+'</b><small>'+s.country+' · sample measurement</small></span><b>'+s.ping+' ms</b></button>').join("")}
function runPing(){if(state.pingRunning)return;state.pingRunning=true;const b=$("#runPingButton"),p=$("#pingProgress");b.disabled=true;b.textContent="◌  Testing routes...";p.classList.add("active");p.querySelector("span").style.transition="none";p.querySelector("span").style.width="0";requestAnimationFrame(()=>{p.querySelector("span").style.transition="width 1.8s ease";p.querySelector("span").style.width="100%"});$("#pingTitle").textContent="Measuring sample routes...";$("#pingDescription").textContent="Visual simulation only. No live network probes are sent.";clearTimeout(state.pingTimer);state.pingTimer=setTimeout(()=>{const s=current();$("#pingResult").textContent=s.ping;$("#pingTitle").textContent="A clear route, on paper.";$("#pingDescription").textContent="Sample latency results are ready. Connect a backend to run real tests.";b.disabled=false;b.textContent="⌁  Run again";p.classList.remove("active");state.pingRunning=false},1900)}
function loadSettings(){for(const b of $$("[data-setting]")){const key=b.dataset.setting;b.setAttribute("aria-checked",String(!!state.settings[key]))}document.body.classList.toggle("reduce-effects",state.settings.reducedMotion)}
function toggleSetting(b){const k=b.dataset.setting;state.settings[k]=!state.settings[k];b.setAttribute("aria-checked",String(state.settings[k]));localStorage.setItem("pomogite-settings",JSON.stringify(state.settings));document.body.classList.toggle("reduce-effects",state.settings.reducedMotion);if(k==="reducedMotion"){if(state.settings.reducedMotion){snow.stop();portalSnow.stop()}else{snow.start();portalSnow.start()}}toast("Preference saved on this device.")}
$$("[data-nav]").forEach(b=>b.addEventListener("click",e=>{e.preventDefault();navigate(b.dataset.nav)}));
$("#connectButton").addEventListener("click",toggleConnection);$("#openServers").addEventListener("click",()=>navigate("servers"));$("#notificationsButton").addEventListener("click",()=>dialog("All quiet on the winter network","You are all caught up. New connection and account notifications will appear here.","NOTIFICATIONS"));
$("#serverSearch").addEventListener("input",renderServers);$("#serverSort").addEventListener("change",renderServers);$("#serverFilters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;state.filter=b.dataset.filter;$$("[data-filter]").forEach(x=>x.classList.toggle("active",x===b));renderServers()});
$("#serverList").addEventListener("click",e=>{const fav=e.target.closest("[data-favorite]");if(fav){e.stopPropagation();const id=fav.dataset.favorite;state.favorites.has(id)?state.favorites.delete(id):state.favorites.add(id);persist();renderServers();return}const row=e.target.closest("[data-server]");if(!row)return;state.selectedServer=row.dataset.server;persist();updateServer();renderServers();renderPing();toast("Server selected for the preview interface.");navigate("dashboard")});
$("#pingResults").addEventListener("click",e=>{const row=e.target.closest("[data-ping-server]");if(!row)return;state.selectedServer=row.dataset.pingServer;persist();updateServer();renderPing();toast("Route selected. Latency values remain sample data.")});
$("#runPingButton").addEventListener("click",runPing);
$$("[data-billing]").forEach(b=>b.addEventListener("click",()=>{const yearly=b.dataset.billing==="yearly";$$("[data-billing]").forEach(x=>x.classList.toggle("active",x===b));$("#premiumPrice").textContent=yearly?"$3.99":"$4.99";$("#premiumPeriod").textContent=yearly?"/ month, billed yearly":"/ month"}));
$$("[data-plan]").forEach(b=>b.addEventListener("click",()=>dialog("Plans are not active yet","Payment processing and subscription management will be connected after the account backend is ready.","SUBSCRIPTION PREVIEW")));
$("#signInButton").addEventListener("click",()=>dialog("Sign-in is coming soon","Authentication is not connected in this preview.","ACCOUNT"));$("#createAccountButton").addEventListener("click",()=>dialog("Create your private space","Account creation will be enabled once authentication and secure account storage are connected.","ACCOUNT"));
$$("[data-setting]").forEach(b=>b.addEventListener("click",()=>toggleSetting(b)));$("#preferredServerButton").addEventListener("click",()=>navigate("servers"));$("#viewLogsButton").addEventListener("click",()=>dialog("Local preview log","No real VPN diagnostics are collected. This preview only tracks local interface interactions.","DIAGNOSTICS"));$("#troubleshootingButton").addEventListener("click",()=>dialog("Connection troubleshooting","The web preview does not create a system VPN tunnel. A native client and server API are required for live diagnostics.","HELP"));
function createSnow(canvas,count,inside){const ctx=canvas.getContext("2d");let flakes=[],w=1,h=1,raf=0,last=0;const resize=()=>{const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.5);w=r.width||1;h=r.height||1;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);flakes=Array.from({length:count},()=>({x:Math.random()*w,y:Math.random()*h,r:inside?Math.random()*1.7+.5:Math.random()*2.2+.5,v:inside?Math.random()*.55+.25:Math.random()*1.2+.3,drift:(Math.random()-.5)*.55,phase:Math.random()*6.28,rot:Math.random()*6.28,spin:(Math.random()-.5)*.025,alpha:Math.random()*.6+.25,crystal:Math.random()>.8}))};const draw=t=>{if(document.hidden||state.settings.reducedMotion){raf=0;return}if(t-last<24){raf=requestAnimationFrame(draw);return}last=t;ctx.clearRect(0,0,w,h);for(const f of flakes){f.phase+=.012;f.rot+=f.spin;f.x+=f.drift+Math.sin(f.phase)*.24;f.y+=f.v*(state.connection==="connected"?1.5:1);if(inside&&state.connection==="connected"){let dx=f.x-w/2,dy=f.y-h/2;f.x+=-dy*.002;f.y+=dx*.002}if(f.y>h+8){f.y=-8;f.x=Math.random()*w}if(f.x<-8)f.x=w+8;if(f.x>w+8)f.x=-8;ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.rot);ctx.globalAlpha=f.alpha;ctx.strokeStyle=inside?"#f0f5ff":"#e6f4ff";ctx.fillStyle="#fff";ctx.shadowColor="#b9e8ff";ctx.shadowBlur=f.crystal?7:2;if(f.crystal){ctx.lineWidth=.7;for(let i=0;i<6;i++){ctx.rotate(Math.PI/3);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,f.r*3.2);ctx.stroke()}}else{ctx.beginPath();ctx.arc(0,0,f.r,0,Math.PI*2);ctx.fill()}ctx.restore()}raf=requestAnimationFrame(draw)};function start(){if(!raf&&!state.settings.reducedMotion)raf=requestAnimationFrame(draw)}function stop(){if(raf)cancelAnimationFrame(raf);raf=0}resize();start();return{start,stop,resize}}
const snow=createSnow($("#globalSnow"),window.innerWidth<760?48:95,false),portalSnow=createSnow($("#portalSnow"),30,true);
document.addEventListener("visibilitychange",()=>{if(document.hidden){snow.stop();portalSnow.stop()}else{snow.start();portalSnow.start()}});
window.addEventListener("resize",()=>{snow.resize();portalSnow.resize()},{passive:true});
loadState();loadSettings();updateServer();renderServers();renderPing();if("serviceWorker"in navigator&&location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"}).then(r=>r.update()).catch(console.warn));
})();