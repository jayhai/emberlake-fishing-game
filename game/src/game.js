// The fishing itself: charge and cast, wait through the nibbles, hook on
// the flash, then play the tension minigame — hold to reel, let go when
// the fish surges, and never let the line tension max out.

import { S, WATER_Y, splash, floater, save } from './state.js';
import { rollFish, rr } from './fish.js';
import { rodTip } from './render.js';
import { banner, hint, renderSidebar } from './ui.js';
import { sfx } from './audio.js';

export function setIdleHint(){
  hint("Aim with <b>mouse</b> or <b>← →</b> · hold <b>SPACE</b> / mouse to charge your cast");
}
function toIdle(){
  S.mode = "idle"; S.fish = null; S.power = 0;
  setIdleHint();
}

/** One button does everything: press starts/holds, release throws/lets go. */
export function press(){
  if(S.mode === "idle"){
    S.mode = "charging"; S.power = 0; S.powerDir = 1;
    hint("Release to cast! 🎣");
  }else if(S.mode === "waiting"){
    sfx.splash(false);
    splash(S.bobber.x, S.bobber.y, 10, 60, 120);
    banner("Too soon! 😅<small>WAIT FOR THE BIG DIP AND THE !</small>", 1300);
    toIdle();
  }else if(S.mode === "bite"){
    hookFish();
  }else if(S.mode === "reeling"){
    S.reel.holding = true;
  }else if(S.mode === "caught" || S.mode === "snapped"){
    toIdle();
  }
}
export function release(){
  if(S.mode === "charging") castLine();
  if(S.mode === "reeling") S.reel.holding = false;
}

function castLine(){
  const tip = rodTip();
  S.castFrom = {x: tip.x, y: tip.y};
  S.castTo = {
    x: Math.max(370, Math.min(918, S.aimX + (S.power - .5)*70)),
    y: 598 - S.power*138,
  };
  S.castT = 0;
  S.mode = "casting";
  sfx.cast();
  hint("…");
}

function landBobber(){
  S.bobber = {...S.castTo};
  S.mode = "waiting";
  S.waitT = 0;
  const patience = 1 + S.gear.bait*.14;
  S.biteAt = rr(1.7, 4.8) / patience;
  S.nibbleAt = S.biteAt * rr(.3, .65);
  sfx.plop();
  splash(S.bobber.x, S.bobber.y, 16, 70, 150);
  hint("Wait for it… tap <b>SPACE</b> the instant the <b>!</b> flashes");
}

function hookFish(){
  S.mode = "reeling";
  S.fishX = S.bobber.x; S.fishY = WATER_Y + 46;
  S.reel = {progress: 0, tension: 22, surge: 0, surgeT: rr(1.2, 2.2), holding: false, tickT: 0};
  sfx.hook(); sfx.splash(true);
  splash(S.bobber.x, S.bobber.y, 30, 120, 240);
  S.shake = 5;
  banner("HOOKED! 🎣<small>" + S.fish.sp.name.toUpperCase() + " IS FIGHTING</small>", 1100);
  hint("<b>Hold</b> to reel · <b>let go</b> when it surges · don't max the tension!");
}

function landFish(){
  const f = S.fish;
  S.count++;
  S.coins += f.value;
  S.worth += f.value;
  S.best = Math.max(S.best, f.kg);
  S.log.unshift({sp: f.sp, kg: f.kg, value: f.value, n: S.count});
  S.caughtFish = f;
  S.caughtT = 0;
  S.mode = "caught";
  sfx.catchJingle(f.sp.rar);
  setTimeout(() => sfx.coin(), 420);
  splash(452, WATER_Y + 52, 26, 110, 220);
  floater(452, 268, "+" + f.value + " 🪙");
  if(f.sp.rar === "legendary") banner("🌈 LEGENDARY! 🌈<small>THE AURORA SALMON OF EMBERLAKE</small>", 2600);
  else if(f.sp.rar === "rare") banner("✨ A RARE CATCH! ✨", 1600);
  hint("Beautiful! Press <b>SPACE</b> to cast again — or open the <b>🛒 shop</b> (B)");
  save();
  renderSidebar();
}

function snapLine(){
  S.mode = "snapped";
  S.snapT = 0;
  S.shake = 8;
  sfx.snap(); sfx.splash(true);
  splash(S.fishX, WATER_Y + 46, 24, 110, 210);
  banner("💥 THE LINE SNAPPED!<small>" + S.fish.sp.name.toUpperCase() + " GOT AWAY…</small>", 1900);
  hint("Ease off during surges — or buy a stronger line in the shop (B)");
}

export function update(dt){
  S.t += dt;
  S.shake = Math.max(0, S.shake - dt*26);
  if(Math.random() < dt*.14) sfx.cricket();
  S.particles = S.particles.filter(p => {
    p.t += dt; p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 620*dt;
    return p.t < p.life;
  });
  S.ripples = S.ripples.filter(r => { r.t += dt; r.r += dt*56; return r.r < r.max; });
  S.floaters = S.floaters.filter(f => { f.t += dt; return f.t < 1.6; });

  switch(S.mode){
    case "charging":
      S.power += S.powerDir * dt * 1.35;
      if(S.power >= 1){ S.power = 1; S.powerDir = -1; }
      if(S.power <= 0){ S.power = 0; S.powerDir = 1; }
      break;
    case "casting": {
      S.castT += dt / .85;
      const k = Math.min(1, S.castT);
      S.bobber.x = S.castFrom.x + (S.castTo.x - S.castFrom.x) * k;
      S.bobber.y = S.castFrom.y + (S.castTo.y - S.castFrom.y) * k
                 - Math.sin(k * Math.PI) * 190;
      if(k >= 1) landBobber();
      break;
    }
    case "waiting":
      S.waitT += dt;
      if(S.waitT >= S.nibbleAt && S.nibbleAt > 0){
        S.nibbleAt = -1;
        sfx.nibble();
        splash(S.bobber.x, S.bobber.y, 5, 34, 70);
      }
      if(S.waitT >= S.biteAt){
        S.fish = rollFish(S.gear);
        S.mode = "bite";
        S.biteWindow = .95 + S.gear.bait*.18;
        sfx.bite();
        splash(S.bobber.x, S.bobber.y, 18, 80, 170);
        hint("<b>NOW!</b> Tap <b>SPACE</b> / click to hook it! ⚡");
      }
      break;
    case "bite":
      S.biteWindow -= dt;
      if(S.biteWindow <= 0){
        banner("It slipped away… 🫧<small>A HAIR TOO SLOW</small>", 1300);
        sfx.splash(false);
        toIdle();
      }
      break;
    case "reeling": {
      const r = S.reel, f = S.fish;
      r.surgeT -= dt;
      if(r.surge > 0){ r.surge -= dt; }
      else if(r.surgeT <= 0){
        r.surge = rr(.65, 1.05);
        r.surgeT = rr(1.7, 3.1) / f.strength;
        sfx.splash(false);
        splash(S.fishX, WATER_Y + 46, 14, 90, 180);
      }
      if(r.holding){
        r.progress += dt * (13.5 + S.gear.rod*2.4) / f.strength;
        r.tension += dt * (25*f.strength + (r.surge > 0 ? 52 : 0)) / (1 + S.gear.line*.24);
        r.tickT -= dt;
        if(r.tickT <= 0){ r.tickT = .09; sfx.reelTick(); }
      }else{
        r.tension -= dt * 40;
        r.progress -= dt * (r.surge > 0 ? 3.4 : 1.1) * f.strength;
      }
      r.tension = Math.max(0, r.tension);
      r.progress = Math.max(0, Math.min(100, r.progress));
      S.fishX = S.bobber.x + (336 - S.bobber.x) * (r.progress/100)
              + Math.sin(S.t*6.5)*7;
      S.fishY = WATER_Y + 46;
      if(r.tension >= 100) snapLine();
      else if(r.progress >= 100) landFish();
      break;
    }
    case "caught":
      S.caughtT += dt;
      if(S.caughtT > 4.2) toIdle();
      break;
    case "snapped":
      S.snapT += dt;
      if(S.snapT > 1.9) toIdle();
      break;
  }
}
