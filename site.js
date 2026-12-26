'use strict';

// Mobile navigation
const nav = document.getElementById('nav');
const menu = document.querySelector('.toggle');
function setMenu(open) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.addEventListener('click',event => {
  const open = !nav.classList.contains('open');
  setMenu(open);
  if (open && event.detail === 0) nav.querySelector('a').focus();
});
document.addEventListener('click',e => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener('focusin',e => {
  if (!e.target.closest('.nav-inner')) setMenu(false);
});
document.addEventListener('keydown',e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {setMenu(false);menu.focus();}
});

// Highlight the current section. About and Skills share a row on wide screens.
const entries = [...nav.querySelectorAll('a')];
const sections = entries.map(link => document.getElementById(link.dataset.section));
const header = document.querySelector('.site-head');

function markSection() {
  let current = 'home';
  let lastTop = -Infinity;
  const target = location.hash.slice(1);
  const limit = header.offsetHeight + Math.min(120, innerHeight * 0.18);
  for (const section of sections) {
    const top = section.getBoundingClientRect().top;
    if (top <= limit && (top > lastTop || section.id === target)) {
      current = section.id;
      lastTop = top;
    }
  }
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 3) {
    const selected = sections.find(section => section.id === target);
    current = selected && selected.getBoundingClientRect().top >= header.offsetHeight - 2
      ? target : 'contact';
  }
  for (const link of entries) {
    if (link.dataset.section === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

markSection();
window.addEventListener('hashchange', markSection);
window.addEventListener('scroll', markSection, { passive: true });
window.addEventListener('resize', markSection);

// Copy the public contact address
const copy = document.querySelector('button.copy');
const email = document.querySelector('.email-row a');
const copyStatus = document.getElementById('status');
let timer;
copy.addEventListener('click',async () => {
  clearTimeout(timer);
  try {
    await navigator.clipboard.writeText(email.textContent);
    copy.classList.add('done');
    copyStatus.textContent = 'Email copied';
  } catch {
    const r = document.createRange();
    r.selectNodeContents(email);
    getSelection().removeAllRanges();
    getSelection().addRange(r);
    copyStatus.textContent = 'Email selected. Use Copy to save it.';
  }
  timer = setTimeout(() => {copyStatus.textContent='';copy.classList.remove('done');},3000);
});

// Abstract linework, independent of project figures. Draw once at each size.
const canvas = document.getElementById('wave');
const ctx = canvas.getContext('2d');
function drawWave(){
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const res = Math.max(2,Math.min(3,window.devicePixelRatio || 1));
  canvas.width = w*res; canvas.height = h*res;
  const sx=canvas.width/800, sy=canvas.height/510;
  ctx.scale(sx,sy);
  const dot=(x,v,r) => {
    const radius=r*Math.min(sx,sy);
    ctx.beginPath();ctx.ellipse(x,v,radius/sx,radius/sy,0,0,Math.PI*2);ctx.fill();
  };
  const gauss = (x,c,r) => Math.exp(-Math.pow((x-c)/r,2));
  const y = (x,t) => 328 + 124*t + 22*Math.cos((x-160)/87 + t*3.2)
    - (102-38*t)*gauss(x,208+115*t,103+65*t)
    - (240-24*t)*gauss(x,520+217*t,109+64*t)
    + 28*Math.sin((x-215)/63-5.1*t);
  // A recessed dotted plotting grid.
  for(let x=32;x<808;x+=24) for(let v=24;v<500;v+=24){
    ctx.fillStyle='rgba(32,105,233,'+(.27*gauss(v,241,200)*gauss(x,475,370))+')';
    dot(x,v,1.08);
  }
  function curve(t, color, width){
    ctx.beginPath();
    for(let x=-2;x<=804;x+=2) ctx.lineTo(x,y(x,t));
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  const ink=ctx.createLinearGradient(35,0,785,0);
  ink.addColorStop(0,'#b9d3ff');ink.addColorStop(.32,'#4589ff');
  ink.addColorStop(.63,'#1457e9');ink.addColorStop(.92,'#397ffc');ink.addColorStop(1,'#70a1fc');
  for(let i=0;i<=75;i++) {
    const t=i/75;
    ctx.globalAlpha=.8-.58*t;
    curve(t,ink,1.02);
  }
  ctx.globalAlpha=1;
  curve(0,ink,1.95);
  for(let i=0;i<24;i++){
    const t=i/24;
    for(let x=12;x<825;x+=9) {
      const v=y(x,t) + 14*t*(1-t);
      ctx.fillStyle='rgba(20,94,244,'+(.32-.24*t)+')';
      dot(x,v,.95);
    }
  }
  for(const [x,t] of [[193,0],[362,.3],[514,0],[660,.56],[768,.11]]){
    const v=y(x,t);
    ctx.beginPath();ctx.setLineDash([3,6]);ctx.moveTo(x,v+6);ctx.lineTo(x,446);
    ctx.strokeStyle='rgba(28,99,236,.35)';ctx.lineWidth=1;ctx.stroke();ctx.setLineDash([]);
    for(const [r,c] of [[14,'#2568fc20'],[7.3,'white'],[5.1,'#1559ee']]){
      ctx.fillStyle=c;dot(x,v,r);
    }
  }
}
drawWave();
new ResizeObserver(drawWave).observe(canvas);
