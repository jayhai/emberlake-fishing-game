// Emberlake entry point: wires keyboard + mouse to the one-button fishing
// controls, runs the render loop, and stages ?shot= scenes for screenshots.

import { S, loadSave } from './state.js';
import { draw } from './render.js';
import { update, press, release, setIdleHint } from './game.js';
import { initSidebar, showTab, banner } from './ui.js';
import { stageShot } from './shots.js';
import { unlockAudio, setMuted, isMuted } from './audio.js';

window.__emberlake = S; // handy for play-testing in the console
const canvas = document.getElementById('cv');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

initSidebar();

if(shot){
  stageShot(shot, parseInt(params.get('seed') || '1', 10));
  draw(ctx);
  requestAnimationFrame(() => { draw(ctx); window.__shotReady = true; });
}else{
  loadSave();
  initSidebar();
  setIdleHint();
  banner("EMBERLAKE<small>CAST INTO THE DUSK · CHASE THE AURORA SALMON</small>", 2600);

  let held = false;
  const down = () => { unlockAudio(); if(!held){ held = true; press(); } };
  const up = () => { if(held){ held = false; release(); } };

  addEventListener('keydown', e => {
    if(e.repeat) return;
    if(e.code === 'Space'){ e.preventDefault(); down(); }
    else if(e.code === 'ArrowLeft') S.aimX = Math.max(380, S.aimX - 26);
    else if(e.code === 'ArrowRight') S.aimX = Math.min(910, S.aimX + 26);
    else if(e.code === 'KeyB') showTab(S.tab === 'shop' ? 'log' : 'shop');
    else if(e.code === 'KeyL') showTab('log');
    else if(e.code === 'KeyM'){ setMuted(!isMuted()); banner(isMuted() ? "🔇 MUTED" : "🔊 SOUND ON", 900); }
  });
  addEventListener('keyup', e => { if(e.code === 'Space') up(); });

  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    S.aimX = Math.max(380, Math.min(910, (e.clientX - r.left) * (960 / r.width)));
  });
  canvas.addEventListener('pointerdown', e => { e.preventDefault(); down(); });
  addEventListener('pointerup', up);

  let last = performance.now();
  (function frame(now){
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    update(dt);
    draw(ctx);
    requestAnimationFrame(frame);
  })(last);
}
