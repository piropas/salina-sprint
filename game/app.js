'use strict';

const keys=new Set();
let race=newRace();
let menuOpen=true;
const menuButton=document.querySelector('#menu-race');
const raceButton=document.querySelector('#race');
const soundButton=document.querySelector('#sound');
const announce=document.querySelector('#announce');

function advanceRace() {
  if (menuOpen) {
    menuOpen=false;
    menuButton.hidden=true;
    raceButton.innerHTML='Parti <kbd>↵</kbd>';
    announce.textContent='Griglia di partenza';
    canvas.focus({preventScroll:true});
  } else startRace();
}

function startRace() {
  race=newRace();
  race.status='racing';
  raceButton.innerHTML='Ricomincia <kbd>↵</kbd>';
  announce.textContent='Partenza imminente';
  canvas.focus({preventScroll:true});
}
function isDown(...codes) {
  return codes.some(code=>keys.has(code));
}
const keyMap=new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyS','KeyA',
  'KeyD','ShiftLeft','ShiftRight','Space','Enter','Escape']);
window.addEventListener('keydown',event=>{
  if (!keyMap.has(event.code)||event.metaKey||event.ctrlKey||event.altKey) return;
  if (['Enter','Space'].includes(event.code)&&event.target instanceof HTMLButtonElement) return;
  event.preventDefault();
  keys.add(event.code);
  if (event.repeat) return;
  if (event.code==='Enter') advanceRace();
  if (event.code==='Escape'&&race.status==='racing') {
    race.paused=!race.paused;
    announce.textContent=race.paused ? 'Pausa' : 'Gara ripresa';
  }
});
window.addEventListener('keyup',event=>keys.delete(event.code));
window.addEventListener('blur',()=>keys.clear());
raceButton.addEventListener('click',advanceRace);
menuButton.addEventListener('click',advanceRace);
soundButton.addEventListener('click',()=>{
  const playing=rallyAudio.toggle();
  soundButton.textContent=playing ? 'Audio acceso' : 'Audio spento';
  soundButton.setAttribute('aria-pressed',String(playing));
});
let previous=performance.now();
function frame(now) {
  const dt=clamp((now-previous)/1000,0,.033);
  previous=now;
  const input={
    throttle:isDown('ArrowUp','KeyW'), brake:isDown('ArrowDown','KeyS'),
    left:isDown('ArrowLeft','KeyA'), right:isDown('ArrowRight','KeyD'),
    drift:isDown('ShiftLeft','ShiftRight'), item:isDown('Space')
  };
  const lastStatus=race.status;
  updateRace(race,input,dt);
  if (!race.paused) race.messageTime=Math.max(0,race.messageTime-dt);
  if (lastStatus!==race.status&&race.status==='finished') {
    announce.textContent='Arrivo in posizione '+(race.order.indexOf(race.player)+1);
    raceButton.innerHTML='Riprova <kbd>↵</kbd>';
  }
  rallyAudio.motor(race.player.speed,race.status==='racing'&&!race.paused&&race.countdown===0);
  if (menuOpen) drawMenu();
  else drawRace(race);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
