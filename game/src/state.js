// Emberlake's shared state: the day's coins, catch log and tackle,
// plus the moment-to-moment fishing state machine fields.

import { rr } from './fish.js';

export const W = 960, H = 720, WATER_Y = 438;

export const S = {
  mode: "idle",   // idle | charging | casting | waiting | bite | reeling | caught | snapped
  t: 0, aimX: 640, power: 0, powerDir: 1,
  bobber: {x: 640, y: WATER_Y + 46},
  castFrom: null, castTo: null, castT: 0,
  waitT: 0, biteAt: 0, biteWindow: 0, nibbleAt: 0,
  fish: null, fishX: 640, fishY: WATER_Y + 46,
  reel: {progress: 0, tension: 0, surge: 0, surgeT: 0, holding: false, tickT: 0},
  caughtFish: null, caughtT: 0, snapT: 0,
  coins: 0, count: 0, best: 0, worth: 0, log: [],
  gear: {rod: 0, bait: 0, line: 0},
  tab: "log",
  particles: [], ripples: [], floaters: [], shake: 0,
};

/** The tackle shop: three upgrade lines, four levels each. */
export const SHOP = [
  {key:"rod",  icon:"🎣", name:"Emberwood Rod",   desc:"Reels faster, rarer fish.", costs:[60, 160, 380, 800]},
  {key:"bait", icon:"🪱", name:"Glowworm Bait",   desc:"Longer bite window, rarer bites.", costs:[50, 140, 330, 700]},
  {key:"line", icon:"🧵", name:"Moonthread Line", desc:"Holds far more tension.", costs:[45, 120, 300, 650]},
];

export function splash(x, y, n, spread = 90, up = 190){
  for(let i = 0; i < n; i++)
    S.particles.push({x, y, vx: rr(-spread, spread), vy: rr(-up, -40), r: rr(1.5, 4), life: rr(.4, .9), t: 0});
  S.ripples.push({x, y, r: 6, max: rr(46, 84), t: 0});
}
export function floater(x, y, text, color = "#ffd166"){
  S.floaters.push({x, y, text, color, t: 0});
}

/* The day persists between visits (coins, log, tackle). */
export function loadSave(){
  try{
    const saved = JSON.parse(localStorage.getItem("emberlake") || "null");
    if(saved) Object.assign(S, {
      coins: saved.coins || 0, count: saved.count || 0, best: saved.best || 0,
      worth: saved.worth || 0, log: saved.log || [], gear: saved.gear || S.gear,
    });
  }catch(e){}
}
export function save(){
  try{
    localStorage.setItem("emberlake", JSON.stringify({
      coins: S.coins, count: S.count, best: S.best, worth: S.worth,
      log: S.log.slice(0, 60), gear: S.gear,
    }));
  }catch(e){}
}
export function resetDay(){
  Object.assign(S, {coins: 0, count: 0, best: 0, worth: 0, log: [], gear: {rod:0, bait:0, line:0}});
}
