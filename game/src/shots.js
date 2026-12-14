// Screenshot scenes (?shot=caught|reeling|bite|shop&seed=N): an autopilot
// plays the real game forward in fixed steps — casting, hooking, working
// the tension minigame, even spending coins in the shop — so each frame is
// exactly what a good evening on Emberlake looks like, repeatably.

import { S, resetDay } from './state.js';
import { setSeed } from './fish.js';
import { update, press, release } from './game.js';
import { showTab, renderSidebar, banner } from './ui.js';

const STEP = 1/60;

function autopilotStep(){
  switch(S.mode){
    case "idle": press(); break;
    case "charging": if(S.power >= .72) release(); break;
    case "bite": press(); break;
    case "reeling":
      S.reel.holding = S.reel.surge <= 0 && S.reel.tension < 64;
      break;
    case "caught": case "snapped": press(); break;
  }
  update(STEP);
}

/** Play until `done()` or the step budget runs out; returns whether done. */
function playUntil(done, maxSteps = 60*240){
  for(let i = 0; i < maxSteps; i++){
    if(done()) return true;
    autopilotStep();
  }
  return done();
}

export function stageShot(name, seed){
  setSeed(seed);
  resetDay();
  S.mode = "idle"; S.t = 12.4; S.aimX = 660;
  S.particles = []; S.ripples = []; S.floaters = [];
  renderSidebar();

  if(name === "bite"){
    playUntil(() => S.count >= 3 && S.mode === "idle");
    playUntil(() => S.mode === "bite");
    update(STEP*4); // let the splash bloom
  }else if(name === "reeling"){
    playUntil(() => S.count >= 2 && S.mode === "idle");
    playUntil(() => S.mode === "reeling" && S.reel.progress > 46 && S.reel.tension > 52);
  }else if(name === "shop"){
    playUntil(() => S.count >= 7 && S.mode === "idle");
    // spend the haul like a player would, then cast again behind the shop
    document.querySelector('[data-buy="rod"]')?.click();
    document.querySelector('[data-buy="bait"]')?.click();
    showTab("shop");
    playUntil(() => S.mode === "waiting");
    for(let i = 0; i < 50; i++) update(STEP);
  }else{ // caught — the cover: a landed fish, the card, the log
    playUntil(() => S.count >= 6 && S.mode === "caught");
    for(let i = 0; i < 46; i++) update(STEP); // caughtT ≈ .77, sparkles up
  }
  if(name !== "caught") banner("", 1);
  renderSidebar();
}
