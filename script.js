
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

// APK: baja directamente el archivo de la última versión
document.querySelectorAll('[data-apk]').forEach(a=>a.onclick=async e=>{e.preventDefault();const say=t=>{msg.textContent=t;msg.hidden=!t};
 say('Preparando la descarga…');
 try{const r=await fetch(`https://api.github.com/repos/${a.dataset.apk}/releases/latest`);const f=(await r.json()).assets.find(x=>x.name.toLowerCase().endsWith('.apk'));
  location.href=f.browser_download_url;say('Descarga iniciada.')}
 catch(err){say('No se pudo iniciar la descarga. Inténtalo de nuevo en unos minutos.')}
 setTimeout(()=>say(''),6000)});
