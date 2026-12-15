const toast=document.getElementById("toast");
const heroScene=document.getElementById("heroScene");
const statusPill=document.getElementById("statusPill");
const statusText=document.getElementById("statusText");
const connectBtn=document.getElementById("connectBtn");
const connectLabel=document.getElementById("connectLabel");
const headerPowerBtn=document.getElementById("headerPowerBtn");
const trainSprite=document.getElementById("trainSprite");
const globeRender=document.getElementById("globeRender");
const settingsBtn=document.getElementById("settingsBtn");
let demoActive=false,trainFrame=0,trainStart=0,toastTimer=0;
function notify(message){toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),3600)}
async function loadAsset(folder,count){const chunks=await Promise.all(Array.from({length:count},(_,index)=>fetch(`./assets/${folder}/part-${String(index+1).padStart(2,"0")}.b64`,{cache:"force-cache"}).then(response=>{if(!response.ok)throw new Error(`Не удалось загрузить ${folder}, часть ${index+1}`);return response.text()})));return `data:image/webp;base64,${chunks.join("")}`}
async function loadArtwork(){try{globeRender.src=await loadAsset("globe-data",6)}catch(error){console.error(error);notify("Не удалось загрузить снежный шар.")}try{trainSprite.src=await loadAsset("train-data",4)}catch(error){console.error(error);notify("Не удалось загрузить поезд.")}}
loadArtwork();
function stopTrain(){
  if(trainFrame)cancelAnimationFrame(trainFrame);
  trainFrame=0;trainStart=0;
  trainSprite.style.left="11%";trainSprite.style.top="84%";
  trainSprite.style.transform="translate(-50%,-50%)";
  trainSprite.style.zIndex="2";
}
function startTrain(){
  stopTrain();
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  trainFrame=requestAnimationFrame(animateTrain);
}
function animateTrain(now){
  if(!demoActive){stopTrain();return}
  if(!trainStart)trainStart=now;
  const stage=heroScene.getBoundingClientRect();
  const rail=document.querySelector(".rail-back").getBoundingClientRect();
  // Ellipse radii are calculated from the SVG's original viewBox, so the train
  // follows exactly the same oval as the two visible rail layers at any width.
  const rx=rail.width*190/420,ry=rail.height*43/110;
  const angle=Math.PI+((now-trainStart)/19000)*Math.PI*2;
  const cx=rail.left-stage.left+rail.width/2,cy=rail.top-stage.top+rail.height/2;
  const x=cx+Math.cos(angle)*rx,y=cy+Math.sin(angle)*ry;
  const dx=-Math.sin(angle)*rx,dy=Math.cos(angle)*ry;
  const rotation=Math.atan2(dy,dx)*180/Math.PI;
  const depth=(Math.sin(angle)+1)/2;
  const scale=.72+depth*.28;
  trainSprite.style.left=`${x}px`;
  trainSprite.style.top=`${y}px`;
  trainSprite.style.zIndex=depth>.52?"6":"1";
  trainSprite.style.transform=`translate(-50%,-50%) rotate(${rotation}deg) scale(${scale})`;
  trainFrame=requestAnimationFrame(animateTrain);
}
function setDemoMode(active){demoActive=active;heroScene.classList.toggle("is-active",active);statusPill.classList.toggle("demo",active);connectBtn.classList.toggle("is-on",active);headerPowerBtn.classList.toggle("is-on",active);connectBtn.setAttribute("aria-pressed",String(active));headerPowerBtn.setAttribute("aria-label",active?"Отключить праздничный режим":"Включить праздничный режим");connectLabel.textContent=active?"ОТКЛЮЧИТЬСЯ":"ПОДКЛЮЧИТЬСЯ";statusText.textContent=active?"ЗИМНИЙ ЭКСПРЕСС В ПУТИ":"ГОТОВ К ПОДКЛЮЧЕНИЮ";if(active)startTrain();else stopTrain()}
connectBtn.addEventListener("click",()=>setDemoMode(!demoActive));headerPowerBtn.addEventListener("click",()=>setDemoMode(!demoActive));settingsBtn.addEventListener("click",()=>notify("Настройки сервера и WireGuard-профиля добавим на следующем этапе."));

/* Multi-depth snowfall with delicate six-armed ice crystals and a slow blizzard drift. */
(function startSnowfall(){const canvas=document.getElementById("winterCanvas"),ctx=canvas?.getContext("2d",{alpha:true});if(!canvas||!ctx)return;const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;const rnd=(a,b)=>a+Math.random()*(b-a);let w=0,h=0,flakes=[],tick=0,raf=0;function seed(){const n=Math.max(50,Math.min(92,Math.round(w*h/7200)));flakes=Array.from({length:n},()=>({x:rnd(0,w),y:rnd(-h,h),size:rnd(1.6,6.2),speed:rnd(.42,1.65),drift:rnd(-.28,.28),phase:rnd(0,Math.PI*2),rotation:rnd(0,Math.PI*2),spin:rnd(-.006,.006),alpha:rnd(.24,.85),depth:Math.random(),crystal:Math.random()>.53}))}
function resize(){const dpr=Math.min(devicePixelRatio||1,1.7);w=innerWidth;h=innerHeight;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);canvas.style.width=w+"px";canvas.style.height=h+"px";ctx.setTransform(dpr,0,0,dpr,0,0);seed()}
function crystal(x,y,r,rot,alpha,blur){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha=alpha;ctx.strokeStyle="rgba(244,239,255,.94)";ctx.lineWidth=Math.max(.65,r*.14);ctx.lineCap="round";ctx.lineJoin="round";ctx.shadowColor="#e8b9ff";ctx.shadowBlur=blur;for(let arm=0;arm<6;arm++){ctx.rotate(Math.PI/3);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,r);const at=r*.57,len=r*.32;ctx.moveTo(0,at);ctx.lineTo(-len*.72,at-len*.72);ctx.moveTo(0,at);ctx.lineTo(len*.72,at-len*.72);ctx.moveTo(0,r*.79);ctx.lineTo(-r*.15,r*.66);ctx.moveTo(0,r*.79);ctx.lineTo(r*.15,r*.66);ctx.stroke()}ctx.restore()}
function draw(){ctx.clearRect(0,0,w,h);const gust=Math.sin(tick*.0014)*.78+Math.sin(tick*.00053)*.54;for(const p of flakes){p.phase+=.012;p.rotation+=p.spin;p.x+=p.drift+gust*(.28+p.depth*.72)+Math.sin(p.phase)*(p.depth>.7?.72:.34);p.y+=p.speed*(.74+p.depth*.74);if(p.y>h+12){p.y=-10;p.x=rnd(0,w)}if(p.x< -12)p.x=w+10;if(p.x>w+12)p.x=-10;if(p.crystal&&p.size>3.1)crystal(p.x,p.y,p.size,p.rotation,p.alpha,p.depth>.75?9:4);else{ctx.save();ctx.globalAlpha=p.alpha;ctx.fillStyle=p.depth>.72?"#fff":"#e5e9f6";if(p.depth>.72){ctx.shadowColor="#e9c5ff";ctx.shadowBlur=10}ctx.beginPath();ctx.arc(p.x,p.y,p.size*(p.depth>.78?1.12:.72),0,Math.PI*2);ctx.fill();if(p.depth>.72){ctx.globalAlpha=p.alpha*.2;ctx.beginPath();ctx.arc(p.x,p.y,p.size*3.1,0,Math.PI*2);ctx.fill()}ctx.restore()}}if(tick%2===0){ctx.save();ctx.globalAlpha=.12+(Math.sin(tick*.015)+1)*.08;ctx.strokeStyle="#d9c4ff";ctx.lineWidth=1.1;ctx.shadowColor="#e9a5ff";ctx.shadowBlur=12;ctx.beginPath();const gx=gust*24;ctx.moveTo(w*.14+gx,h*.37);ctx.quadraticCurveTo(w*.47+gx*1.4,h*.33,w*.88+gx,h*.24);ctx.stroke();ctx.restore()}tick++;if(!reduced)raf=requestAnimationFrame(draw)}
addEventListener("resize",resize,{passive:true});resize();draw();document.addEventListener("visibilitychange",()=>{if(document.hidden&&raf)cancelAnimationFrame(raf);else if(!document.hidden&&!reduced)raf=requestAnimationFrame(draw)})})();

if("serviceWorker"in navigator&&location.protocol.startsWith("http"))window.addEventListener("load",async()=>{try{const registration=await navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"});registration.update().catch(console.warn)}catch(error){console.error("Service worker registration failed:",error)}});
