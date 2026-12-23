
const dev=document.querySelector('.device'),screen=dev.querySelector('img');
document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{
 dev.dataset.d=b.dataset.pick;screen.src=b.dataset.src;screen.alt=b.dataset.alt;
 document.querySelectorAll('[data-pick]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
const v=document.querySelector('dialog'),big=v.querySelector('img');let list=[],i=0;
const show=n=>{i=(n+list.length)%list.length;big.src=list[i].href;big.alt=list[i].querySelector('img').alt};
document.querySelectorAll('.shot').forEach(a=>a.onclick=e=>{e.preventDefault();list=[...a.parentElement.children];show(list.indexOf(a));v.showModal()});
prev.onclick=()=>show(i-1);next.onclick=()=>show(i+1);shut.onclick=()=>v.close();
v.onclick=e=>{if(e.target===v)v.close()};
v.onkeydown=e=>{if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1)};
year.textContent=new Date().getFullYear();

document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x===b));
 document.querySelectorAll('.row').forEach(r=>r.hidden=b.dataset.f!=='Todos'&&r.dataset.p!==b.dataset.f)});
let x0=null;v.addEventListener('touchstart',e=>x0=e.touches[0].clientX,{passive:true});
v.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>50)show(i+(d<0?1:-1))});
document.querySelectorAll('.shot img').forEach(m=>{const f=()=>{m.parentElement.classList.add('missing')};m.onerror=f;if(m.complete&&!m.naturalWidth&&m.loading!=='lazy')f()});

// tema
const root=document.documentElement;
try{const t=localStorage.getItem('tema');if(t)root.dataset.theme=t}catch(e){}
theme.onclick=()=>{const dark=root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;
 root.dataset.theme=dark?'light':'dark';try{localStorage.setItem('tema',root.dataset.theme)}catch(e){}};
// progreso, botón subir y sección activa
const links=[...document.querySelectorAll('nav a')];
addEventListener('scroll',()=>{bar.style.transform=`scaleX(${scrollY/(root.scrollHeight-innerHeight)||0})`;document.getElementById('top').hidden=scrollY<600;
 let cur;links.forEach(a=>{if(document.querySelector(a.hash).getBoundingClientRect().top<140)cur=a});links.forEach(a=>a.classList.toggle('on',a===cur))},{passive:true});
// pestañas
const tabs=document.querySelectorAll('[data-tab]'),panes=document.querySelectorAll('.bento');
tabs.forEach((t,n)=>t.onclick=()=>{tabs.forEach((x,k)=>x.setAttribute('aria-selected',k===n));panes.forEach((p,k)=>p.hidden=k!==n)});
// buscador de preguntas
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
q.oninput=()=>{let n=0;document.querySelectorAll('details').forEach(x=>{x.hidden=!norm(x.textContent).includes(norm(q.value));if(!x.hidden)n++});none.hidden=n>0};
// portada: rota sola hasta que la persona elige
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,picks=[...document.querySelectorAll('[data-pick]')];
let turn=0,auto=still?0:setInterval(()=>picks[++turn%picks.length].click(),4500);
picks.forEach(b=>b.addEventListener('click',e=>{if(e.isTrusted)clearInterval(auto)}));
// ondas de señal
const c=waves.getContext('2d');
function draw(t){const w=waves.width=waves.clientWidth,hh=waves.height=waves.clientHeight;c.strokeStyle='#c9a6ff';
 for(let k=0;k<5;k++){c.beginPath();for(let x=0;x<=w;x+=12)c.lineTo(x,hh*(.55+k*.08)+Math.sin(x/140+t/1400+k)*26);c.stroke()}
 if(!still)requestAnimationFrame(draw)}
draw(0);

// Rynox: consulta GitHub Releases al abrir la página para mostrar siempre la última APK.
(async()=>{
 const version=document.getElementById('rynox-version');
 const status=document.getElementById('rynox-update-status');
 const link=document.getElementById('rynox-apk');
 if(!version||!status||!link)return;
 try{
  const response=await fetch('https://api.github.com/repos/rigoxjz/RYNOX/releases/latest',{headers:{Accept:'application/vnd.github+json'}});
  if(!response.ok)throw new Error('GitHub Releases respondió '+response.status);
  const release=await response.json();
  const apk=(release.assets||[]).find(asset=>asset.name.toLowerCase()==='rynox-v'+release.tag_name.replace(/^v/i,'')+'.apk')
    ||(release.assets||[]).find(asset=>asset.name.toLowerCase().endsWith('.apk'));
  version.textContent='Última versión disponible: '+release.tag_name;
  if(apk&&apk.browser_download_url){
   link.href=apk.browser_download_url;
   link.textContent='Descargar '+release.tag_name;
   status.textContent='Actualizado automáticamente desde GitHub · '+new Date(release.published_at).toLocaleDateString('es-MX');
  }else{
   link.href=release.html_url;
   link.textContent='Abrir release '+release.tag_name;
   status.textContent='La versión está publicada, pero no se encontró el APK en sus archivos.';
  }
 }catch(error){
  version.textContent='No se pudo consultar la versión más reciente.';
  status.textContent='Puedes abrir GitHub para comprobar actualizaciones.';
  link.href='https://github.com/rigoxjz/RYNOX/releases/latest';
  link.textContent='Comprobar en GitHub';
 }
})();


// Fichas informativas de proyectos: contenido basado en los README de GitHub.
(()=>{
 const projects={
  "kinox-pc":{platform:"WINDOWS · 64 BITS",title:"Kinox PC",description:"Aplicación multimedia de escritorio para Windows que reúne películas, series y anime en una interfaz moderna y sencilla de usar.",features:["Catálogo organizado por películas, series y anime.","Reproducción de distintos enlaces y formatos, según la fuente.","Herramientas de soporte: FFmpeg, FFprobe y yt-dlp para las funciones que las requieren.","Dos ediciones disponibles: Portable y Setup."],url:"https://github.com/r1gox/Kinox-PC"},
  "kinox-web":{platform:"WEB · NAVEGADOR",title:"Kinox",description:"Catálogo web en español para explorar películas, series y anime. Funciona desde el navegador sin instalar una aplicación.",features:["Fichas con títulos, posters, fondos, sinopsis y géneros mediante TMDB.","Perfiles, favoritos e historial guardados en el navegador.","Sin cuenta, los datos permanecen localmente; con cuenta opcional se sincronizan entre dispositivos.","Compatible con computadora, tableta y móvil."],url:"https://moviezone-teal.vercel.app/"},
  "kinoxtv":{platform:"ROKU · BRIGHTSCRIPT / SCENEGRAPH",title:"KinoxTV",description:"Canal privado para Roku con películas, canales de televisión por cable y televisión IPTV organizada por países. Su interfaz está pensada para navegar con el control remoto.",features:["Catálogo de películas con portada, detalle, rating, géneros y reproducción.","Canales de TV por cable mediante listas M3U.","TV por países con canales IPTV.","Buscador de películas e instrucciones dentro de la aplicación.","Instalación por sideload desde el modo desarrollador de Roku; no está en Roku Channel Store."],url:"https://github.com/r1gox/KinoxTV"},
  "rynox":{platform:"ANDROID · APK",title:"Rynox",description:"Reproductor de música para Android con una interfaz inspirada en Apple Music, sin anuncios y sin necesidad de crear una cuenta.",features:["Reproducción en segundo plano y controles en pantalla de bloqueo y Bluetooth.","Letras sincronizadas con animaciones a 60 fps y traducción integrada.","Audio de alta calidad con recuperación automática de reproducción.","Descargas offline y perfiles independientes.","Android 8.0 o superior."],url:"https://github.com/rigoxjz/RYNOX/releases/latest"}
 };
 const modal=document.getElementById("project-info");
 if(!modal)return;
 const close=()=>modal.close();
 document.querySelectorAll("[data-project-info]").forEach(button=>button.addEventListener("click",()=>{
  const p=projects[button.dataset.projectInfo];if(!p)return;
  document.getElementById("project-info-platform").textContent=p.platform;
  document.getElementById("project-info-title").textContent=p.title;
  document.getElementById("project-info-description").textContent=p.description;
  const list=document.getElementById("project-info-features");list.replaceChildren();
  p.features.forEach(feature=>{const item=document.createElement("div");item.className="project-feature";item.textContent=feature;list.append(item)});
  const link=document.getElementById("project-info-link");link.href=p.url;
  modal.showModal();
 }));
 modal.querySelector(".project-close").addEventListener("click",close);
 document.getElementById("project-info-dismiss").addEventListener("click",close);
 modal.addEventListener("click",e=>{if(e.target===modal)close()});
})();
