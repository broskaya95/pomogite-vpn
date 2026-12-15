(()=>{"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const state={view:"dashboard",connection:"disconnected",selectedServer:"de-frankfurt",filter:"all",favorites:new Set(["nl-amsterdam"]),settings:{notifications:true,sounds:false,reducedMotion:false},started:0,timer:0,pingTimer:0,pingRunning:false,connectTimer:0};
const servers=[
{id:"de-frankfurt",flag:"DE",country:"Germany",city:"Frankfurt",code:"DE-01",region:"europe",ping:24,load:32,recommended:true},
{id:"nl-amsterdam",flag:"NL",country:"Netherlands",city:"Amsterdam",code:"NL-01",region:"europe",ping:28,load:21},
{id:"gb-london",flag:"UK",country:"United Kingdom",city:"London",code:"GB-01",region:"europe",ping:36,load:44},
{id:"fr-paris",flag:"FR",country:"France",city:"Paris",code:"FR-01",region:"europe",ping:31,load:27},
{id:"pl-warsaw",flag:"PL",country:"Poland",city:"Warsaw",code:"PL-01",region:"europe",ping:42,load:18},
{id:"fi-helsinki",flag:"FI",country:"Finland",city:"Helsinki",code:"FI-01",region:"europe",ping:39,load:36},
{id:"ch-zurich",flag:"CH",country:"Switzerland",city:"Zurich",code:"CH-01",region:"europe",ping:34,load:25},
{id:"us-newyork",flag:"US",country:"United States",city:"New York",code:"US-01",region:"americas",ping:112,load:51}
];
const current=()=>servers.find(s=>s.id===state.selectedServer)||servers[0];
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),3000)}
function showDialog(title,message,eyebrow="POMOGITE VPN"){const d=$("#appDialog");$("#dialogTitle").textContent=title;$("#dialogMessage").textContent=message;$("#dialogEyebrow").textContent=eyebrow;if(typeof d.showModal==="function")d.showModal();else toast(message)}
function persist(){try{localStorage.setItem("pomogite-state",JSON.stringify({selectedServer:state.selectedServer,favorites:[...state.favorites]}))}catch(e){console.warn("Could not save local state",e)}}
function loadState(){try{const saved=JSON.parse(localStorage.getItem("pomogite-state")||"{}");if(servers.some(s=>s.id===saved.selectedServer))state.selectedServer=saved.selectedServer;if(Array.isArray(saved.favorites))state.favorites=new Set(saved.favorites.filter(id=>servers.some(s=>s.id===id)));const prefs=JSON.parse(localStorage.getItem("pomogite-settings")||"{}");state.settings={...state.settings,...prefs}}catch(e){console.warn("Local preferences unavailable",e)}}
function navigate(view){const target=$("#view-"+view);if(!target)return;state.view=view;$$(".view").forEach(v=>v.classList.toggle("active",v===target));$$("[data-nav]").forEach(b=>b.classList.toggle("active",b.dataset.nav===view));$("#pageCrumb").textContent=view.toUpperCase();window.scrollTo({top:0,behavior:state.settings.reducedMotion?"auto":"smooth"});if(view==="servers")renderServers();if(view==="ping")renderPing()}
function updateServer(){const s=current();$("#currentServerName").textContent=s.country+" · "+s.city;$("#currentServerProtocol").textContent="WireGuard · "+s.code;$("#currentPing").innerHTML=s.ping+' <em>ms</em>';$("#currentLoad").innerHTML=s.load+'<em>%</em>';$("#statsPing").innerHTML=s.ping+' <em>ms</em>';$("#pingResult").textContent=s.ping;$("#pingSelectedCity").textContent=s.city.toUpperCase()}
function setConnection(next){
clearTimeout(state.connectTimer);
state.connection=next;
const button=$("#connectButton"),status=$(".connection-status");
status.dataset.state=next;
$("#connectionStatusText").textContent=next.toUpperCase();
$("#connectionHint").textContent=next==="connected"?"Preview state only":next==="connecting"?"Preparing demo state":next==="disconnecting"?"Closing preview state":"Tunnel is not active";
$("#connectButtonLabel").textContent=next==="connected"?"DISCONNECT":next==="connecting"?"CONNECTING...":next==="disconnecting"?"DISCONNECTING...":"CONNECT";
$("#connectIcon").innerHTML=next==="connecting"||next==="disconnecting"?'<span class="loading-ring"></span>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v10M6.3 5.7a8.2 8.2 0 1 0 11.4 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
button.classList.toggle("connected",next==="connected");
button.classList.toggle("connecting",next==="connecting"||next==="disconnecting");
button.setAttribute("aria-pressed",String(next==="connected"));
button.disabled=next==="connecting"||next==="disconnecting";
$("#connectionNote").textContent=next==="connected"?"Demo state is active. No system VPN tunnel is running.":next==="connecting"?"Updating the interface preview...":next==="disconnecting"?"Closing the interface preview...":"Start a private route through the selected location.";
$("#sentinelMessage").textContent=next==="connected"?"Secure preview route is active.":next==="connecting"?"Preparing your private route...":next==="disconnecting"?"Closing preview session...":"Your private winter route is ready.";
document.body.classList.toggle("network-active",next==="connected");$("#sentinelScene").classList.toggle("sentinel-connected",next==="connected");$("#sceneReadyText").textContent=next==="connected"?"CONNECTED · PREVIEW MODE":next==="connecting"?"CONNECTING...":next==="disconnecting"?"DISCONNECTING...":"READY TO CONNECT";$("#sceneReady").classList.toggle("is-connected",next==="connected");if(next==="connected")startTrain();else stopTrain();
if(next==="connecting"){
 toast("Preview only — no VPN tunnel is being created.");
 state.connectTimer=setTimeout(()=>{
  if(state.connection!=="connecting")return;
  state.started=Date.now();
  clearInterval(state.timer);
  state.timer=setInterval(updateDuration,1000);
  setConnection("connected");
  toast("Preview state connected. No VPN tunnel is active.");
 },1100);
}else if(next==="connected"){
 $("#sessionCaption").textContent="Preview session running";
}else if(next==="disconnected"){
 clearInterval(state.timer);
 state.timer=0;
 state.started=0;
 $("#sessionDuration").textContent="00:00:00";
 $("#sessionCaption").textContent="No active session";
}
}
function toggleConnection(){
 if(state.connection==="connected"){
  setConnection("disconnecting");
  state.connectTimer=setTimeout(()=>setConnection("disconnected"),650);
  return;
 }
 if(state.connection==="disconnected")setConnection("connecting");
}
let trainFrame=0,trainEpoch=0,trainLastFrame=0,trainGeometry={cx:0,cy:0,rx:0,ry:0,wheelOffset:0},trainLayer=12;
function measureTrain(){
 const stage=$("#globeStage"),base=$("#pedestalWrap"),train=$("#trainWrap");
 if(!stage||!base||!train)return;
 const s=stage.getBoundingClientRect(),p=base.getBoundingClientRect();
 trainGeometry={
  cx:p.left-s.left+p.width*.5,
  cy:p.top-s.top+p.height*.67,
  rx:p.width*.46,
  ry:p.height*.31,
  wheelOffset:(train.offsetHeight||0)*.22
 };
}
function placeTrain(angle){
 const train=$("#trainWrap");if(!train)return;
 const g=trainGeometry,sn=Math.sin(angle),cs=Math.cos(angle);
 const pathX=g.cx+g.rx*cs,pathY=g.cy+g.ry*sn;
 const dx=-g.rx*sn,dy=g.ry*cs;
 const rotation=Math.atan2(dy,dx)*180/Math.PI;
 const tangentLength=Math.hypot(dx,dy)||1;
 const normalX=-dy/tangentLength,normalY=dx/tangentLength;
 const x=pathX-normalX*g.wheelOffset,y=pathY-normalY*g.wheelOffset;
 const scale=.86+.12*((sn+1)/2);
 const layer=sn>0?12:2;
 train.style.transform="translate3d("+x.toFixed(2)+"px,"+y.toFixed(2)+"px,0) translate(-50%,-50%) rotate("+rotation.toFixed(1)+"deg) scale("+scale.toFixed(2)+")";
 if(layer!==trainLayer){train.style.zIndex=String(layer);trainLayer=layer}
}
function trainTick(now){
 if(state.connection!=="connected"||state.settings.reducedMotion||document.hidden){trainFrame=0;return}
 if(now-trainLastFrame<33){trainFrame=requestAnimationFrame(trainTick);return}
 trainLastFrame=now;
 const angle=(now-trainEpoch)*.00034+2.2;
 placeTrain(angle);
 trainFrame=requestAnimationFrame(trainTick);
}
function startTrain(){
 if(trainFrame||state.settings.reducedMotion||document.hidden)return;
 measureTrain();trainEpoch=performance.now();trainLastFrame=0;trainLayer=12;
 trainFrame=requestAnimationFrame(trainTick);
}
function stopTrain(){
 if(trainFrame)cancelAnimationFrame(trainFrame);
 trainFrame=0;trainLastFrame=0;trainLayer=12;
 measureTrain();placeTrain(2.2);
}
function updateDuration(){if(!state.started)return;const s=Math.floor((Date.now()-state.started)/1000);$("#sessionDuration").textContent=[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,"0")).join(":")}
function renderServers(){const query=$("#serverSearch").value.trim().toLowerCase(),sort=$("#serverSort").value;let list=servers.filter(s=>(s.country+" "+s.city+" "+s.code).toLowerCase().includes(query)&&(state.filter==="all"||state.filter==="favorites"&&state.favorites.has(s.id)||s.region===state.filter));if(sort==="ping")list.sort((a,b)=>a.ping-b.ping);if(sort==="country")list.sort((a,b)=>a.country.localeCompare(b.country));if(sort==="recommended")list.sort((a,b)=>(b.recommended?1:0)-(a.recommended?1:0));$("#serverList").innerHTML=list.length?list.map(s=>'<article class="server-row '+(s.id===state.selectedServer?"selected":"")+'" data-server="'+s.id+'"><span class="server-flag">'+s.flag+'</span><span class="server-main"><b>'+s.country+' · '+s.city+'</b><small>'+s.code+' · WireGuard · sample location</small></span><span class="server-meta"><b>'+s.ping+' ms</b><small>'+s.load+'% load</small></span><button class="favorite '+(state.favorites.has(s.id)?"active":"")+'" data-favorite="'+s.id+'" aria-label="Toggle favorite">'+(state.favorites.has(s.id)?"★":"☆")+'</button></article>').join(""):'<div class="section-panel">No matching locations. Try another search or filter.</div>'}
function renderPing(){$("#pingResults").innerHTML=[...servers].sort((a,b)=>a.ping-b.ping).map(s=>'<button class="ping-result-row '+(s.id===state.selectedServer?"selected":"")+'" data-ping-server="'+s.id+'"><span class="server-flag">'+s.flag+'</span><span class="server-main"><b>'+s.city+'</b><small>'+s.country+' · sample measurement</small></span><b>'+s.ping+' ms</b></button>').join("")}
function runPing(){if(state.pingRunning)return;state.pingRunning=true;const button=$("#runPingButton"),progress=$("#pingProgress"),bar=progress.querySelector("span");button.disabled=true;button.textContent="Testing routes...";progress.classList.add("active");bar.style.transition="none";bar.style.width="0";requestAnimationFrame(()=>{bar.style.transition="width 1.8s ease";bar.style.width="100%"});$("#pingTitle").textContent="Measuring sample routes...";$("#pingDescription").textContent="Visual simulation only. No live network probes are sent.";clearTimeout(state.pingTimer);state.pingTimer=setTimeout(()=>{const s=current();$("#pingResult").textContent=s.ping;$("#pingTitle").textContent="Route comparison ready.";$("#pingDescription").textContent="These are sample values. Connect a backend to run real diagnostics.";button.disabled=false;button.textContent="Run again";progress.classList.remove("active");state.pingRunning=false},1850)}
function loadSettings(){for(const b of $("[data-setting]"))b.setAttribute("aria-checked",String(!!state.settings[b.dataset.setting]));document.body.classList.toggle("reduce-effects",state.settings.reducedMotion);if(state.settings.reducedMotion)snow.stop()}
function toggleSetting(button){const key=button.dataset.setting;state.settings[key]=!state.settings[key];button.setAttribute("aria-checked",String(state.settings[key]));try{localStorage.setItem("pomogite-settings",JSON.stringify(state.settings))}catch(e){console.warn("Settings could not be saved",e)}document.body.classList.toggle("reduce-effects",state.settings.reducedMotion);if(key==="reducedMotion"){if(state.settings.reducedMotion){snow.stop();stopTrain()}else{snow.start();if(state.connection==="connected")startTrain()}}toast("Preference saved on this device.")}
function createSnow(canvas,count){
const ctx=canvas.getContext("2d",{alpha:true,desynchronized:true});
let flakes=[],width=1,height=1,frame=0,last=0;
const rnd=(a,b)=>a+Math.random()*(b-a);
function makeSprite(size,variant){
 const sprite=document.createElement("canvas");sprite.width=size;sprite.height=size;
 const s=sprite.getContext("2d");const mid=size/2,arm=size*.36;
 s.strokeStyle=variant===0?"rgba(241,251,255,.98)":"rgba(188,220,232,.94)";
 s.lineWidth=Math.max(1,size*.045);s.lineCap="round";s.lineJoin="round";
 if(variant===1){s.beginPath();s.arc(mid,mid,size*.18,0,Math.PI*2);s.fillStyle="rgba(241,250,255,.88)";s.fill();return sprite}
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3,dx=Math.cos(a),dy=Math.sin(a);
  s.beginPath();s.moveTo(mid-dx*arm*.26,mid-dy*arm*.26);s.lineTo(mid+dx*arm,mid+dy*arm);
  for(const t of [.45,.72]){
   const bx=mid+dx*arm*t,by=mid+dy*arm*t,branch=size*.13;
   for(const side of [-1,1]){
    s.moveTo(bx,by);s.lineTo(bx+Math.cos(a+side*.78)*branch,by+Math.sin(a+side*.78)*branch);
   }
  }
  s.stroke();
 }
 s.beginPath();s.arc(mid,mid,size*.055,0,Math.PI*2);s.fillStyle="#efffff";s.fill();
 return sprite;
}
const sprites=[makeSprite(56,0),makeSprite(42,0),makeSprite(18,1)];
function resize(){
 const rect=canvas.getBoundingClientRect();
 const dpr=Math.min(window.devicePixelRatio||1,1.05);
 width=Math.max(1,rect.width);height=Math.max(1,rect.height);
 canvas.width=Math.max(1,Math.round(width*dpr));canvas.height=Math.max(1,Math.round(height*dpr));
 ctx.setTransform(dpr,0,0,dpr,0,0);
 flakes=Array.from({length:count},()=>({x:rnd(0,width),y:rnd(0,height),size:rnd(11,22),speed:rnd(.35,1.25),drift:rnd(-.3,.3),phase:rnd(0,6.28),rotation:rnd(0,6.28),spin:rnd(-.008,.008),alpha:rnd(.38,.86),sprite:Math.random()>.72?2:(Math.random()>.5?0:1),depth:Math.random()}));
}
function draw(t){
 if(document.hidden||state.settings.reducedMotion){frame=0;return}
 if(t-last<33){frame=requestAnimationFrame(draw);return}
 last=t;ctx.clearRect(0,0,width,height);
 const gust=Math.sin(t*.00017)*.72+Math.sin(t*.00007)*.42;
 const speed=state.connection==="connected"?1.22:1;
 for(const f of flakes){
  f.phase+=.012;f.rotation+=f.spin;
  f.x+=f.drift+gust*(.22+f.depth*.6)+Math.sin(f.phase)*.11;
  f.y+=f.speed*(.72+f.depth*.58)*speed;
  if(f.y>height+16){f.y=-16;f.x=rnd(0,width)}
  if(f.x<-16)f.x=width+16;if(f.x>width+16)f.x=-16;
  const sprite=sprites[f.sprite],size=f.size*(.74+f.depth*.46);
  ctx.save();ctx.globalAlpha=f.alpha;ctx.translate(f.x,f.y);ctx.rotate(f.rotation);
  ctx.drawImage(sprite,-size/2,-size/2,size,size);ctx.restore();
 }
 frame=requestAnimationFrame(draw);
}
function start(){if(!frame&&!state.settings.reducedMotion)frame=requestAnimationFrame(draw)}
function stop(){if(frame)cancelAnimationFrame(frame);frame=0}
resize();start();return{start,stop,resize};
}
const snow=createSnow($("#globalSnow"),window.innerWidth<760?48:86);
$$("[data-nav]").forEach(button=>button.addEventListener("click",event=>{event.preventDefault();navigate(button.dataset.nav)}));
$("#connectButton").addEventListener("click",toggleConnection);$("#openServers").addEventListener("click",()=>navigate("servers"));["#notificationsButton","#mobileNotificationsButton"].forEach(selector=>{const el=$(selector);if(el)el.addEventListener("click",()=>showDialog("No new notifications","Connection and account notifications will appear here when the service is connected.","NOTIFICATIONS"))});
$("#serverSearch").addEventListener("input",renderServers);$("#serverSort").addEventListener("change",renderServers);$("#serverFilters").addEventListener("click",event=>{const b=event.target.closest("[data-filter]");if(!b)return;state.filter=b.dataset.filter;$$("[data-filter]").forEach(x=>x.classList.toggle("active",x===b));renderServers()});
$("#serverList").addEventListener("click",event=>{const favorite=event.target.closest("[data-favorite]");if(favorite){event.stopPropagation();const id=favorite.dataset.favorite;state.favorites.has(id)?state.favorites.delete(id):state.favorites.add(id);persist();renderServers();return}const row=event.target.closest("[data-server]");if(!row)return;state.selectedServer=row.dataset.server;persist();updateServer();renderServers();renderPing();navigate("dashboard");toast("Location selected in the preview interface.")});
$("#pingResults").addEventListener("click",event=>{const row=event.target.closest("[data-ping-server]");if(!row)return;state.selectedServer=row.dataset.pingServer;persist();updateServer();renderPing();toast("Route selected. Latency values remain sample data.")});
$("#runPingButton").addEventListener("click",runPing);
$$("[data-quick-server]").forEach(button=>button.addEventListener("click",()=>{state.selectedServer=button.dataset.quickServer;persist();updateServer();toast("Location selected.")}));
$$("[data-billing]").forEach(button=>button.addEventListener("click",()=>{const yearly=button.dataset.billing==="yearly";$$("[data-billing]").forEach(x=>x.classList.toggle("active",x===button));$("#premiumPrice").textContent=yearly?"$3.99":"$4.99";$("#premiumPeriod").textContent=yearly?"/ month, billed yearly":"/ month"}));
$$("[data-plan]").forEach(button=>button.addEventListener("click",()=>showDialog("Subscription is not active yet","Payment processing and plan management will be connected after the account backend is ready.","SUBSCRIPTION")));
$("#signInButton").addEventListener("click",()=>showDialog("Sign-in is coming soon","Authentication is not connected in this preview.","ACCOUNT"));$("#createAccountButton").addEventListener("click",()=>showDialog("Create an account","Account creation will be enabled once authentication and secure account storage are connected.","ACCOUNT"));
$$("[data-setting]").forEach(button=>button.addEventListener("click",()=>toggleSetting(button)));$("#preferredServerButton").addEventListener("click",()=>navigate("servers"));$("#viewLogsButton").addEventListener("click",()=>showDialog("Local preview log","No real VPN diagnostics are collected. This preview only tracks local interface interactions.","DIAGNOSTICS"));$("#troubleshootingButton").addEventListener("click",()=>showDialog("Connection troubleshooting","The web preview does not create an operating-system VPN tunnel. A native client and server API are required for live diagnostics.","HELP"));
document.addEventListener("visibilitychange",()=>{if(document.hidden){snow.stop();if(trainFrame){cancelAnimationFrame(trainFrame);trainFrame=0}}else{snow.start();if(state.connection==="connected")startTrain()}});window.addEventListener("resize",()=>{snow.resize();measureTrain();if(state.connection==="connected")placeTrain(2.2);else placeTrain(2.2)},{passive:true});
loadState();loadSettings();updateServer();renderServers();renderPing();stopTrain();const trainImage=$("#trainSprite");if(trainImage)trainImage.addEventListener("load",()=>{measureTrain();placeTrain(2.2);if(state.connection==="connected")startTrain()},{once:true});
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"}).then(reg=>reg.update()).catch(console.warn));
})();