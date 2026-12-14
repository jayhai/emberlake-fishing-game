// Emberlake at dusk, drawn entirely in code: a gradient sky over pine
// ridges, a shimmering lake with fish shadows drifting under the surface,
// a wooden dock, the fisher, the bending rod and the line.

import { S, W, H, WATER_Y } from './state.js';
import { SPECIES } from './fish.js';

const DOCK_Y = 566, FISHER_X = 168;
const shadowFish = Array.from({length: 9}, (_, i) => ({
  x: 330 + i*72, y: WATER_Y + 60 + (i%4)*52, sp: SPECIES[i % SPECIES.length],
  phase: i*1.7, speed: 9 + (i%3)*5, dir: i%2 ? 1 : -1, size: .5 + (i%3)*.16,
}));
const stars = Array.from({length: 70}, (_, i) => ({
  x: (i*137.5) % W, y: (i*53.3) % 210, r: .8 + (i%3)*.5, tw: i*.9,
}));
const fireflies = Array.from({length: 16}, (_, i) => ({
  x: 60 + (i*173) % 860, y: 360 + (i*67) % 190, ph: i*2.3,
}));

/** Where the rod tip is right now — the line anchors here. */
export function rodTip(){
  let ang = -0.82, bend = 0;
  if(S.mode === "charging"){ ang = -0.82 - S.power*0.55; bend = S.power*26; }
  if(S.mode === "casting") ang = -0.35;
  if(S.mode === "reeling"){ bend = 18 + S.reel.tension*0.55; ang = -0.95 + S.reel.tension*0.0016; }
  if(S.mode === "caught") ang = -1.12;
  if(S.mode === "bite") ang = -0.9;
  const hx = FISHER_X + 34, hy = DOCK_Y - 96;
  const len = 235;
  return {x: hx + Math.cos(ang)*len, y: hy + Math.sin(ang)*len + bend, hx, hy, ang, bend};
}

function rr2(ctx, x, y, w, h, r){
  ctx.beginPath();
  ctx.moveTo(x+r, y);
  ctx.arcTo(x+w, y, x+w, y+h, r); ctx.arcTo(x+w, y+h, x, y+h, r);
  ctx.arcTo(x, y+h, x, y, r); ctx.arcTo(x, y, x+w, y, r);
  ctx.closePath();
}

/** One fish, drawn from its species colours and pattern. size 1 ≈ 110px. */
export function drawFish(ctx, x, y, size, sp, angle = 0, flip = 1, alpha = 1){
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle); ctx.scale(flip*size, size);
  ctx.globalAlpha = alpha;
  const L = 56, Hh = 21; // half-length / half-height
  // tail
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-L+8, 0); ctx.quadraticCurveTo(-L-26, -Hh-8, -L-30, -Hh-14);
  ctx.quadraticCurveTo(-L-16, 0, -L-30, Hh+14);
  ctx.quadraticCurveTo(-L-26, Hh+8, -L+8, 0); ctx.fill();
  // body
  const g = ctx.createLinearGradient(0, -Hh, 0, Hh);
  g.addColorStop(0, sp.body); g.addColorStop(.62, sp.body); g.addColorStop(1, sp.belly);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-L, 0);
  ctx.bezierCurveTo(-L*.4, -Hh*1.25, L*.45, -Hh*1.15, L, -2);
  ctx.bezierCurveTo(L*.45, Hh*1.1, -L*.4, Hh*1.2, -L, 0);
  ctx.fill();
  // pattern, clipped to the body
  ctx.save(); ctx.clip();
  ctx.fillStyle = sp.fin; ctx.globalAlpha = alpha*.55;
  if(sp.pat === "stripes" || sp.pat === "stripe1"){
    const xs = sp.pat === "stripes" ? [-30,-8,14,34] : [2];
    xs.forEach(sx => { ctx.beginPath(); ctx.ellipse(sx, 0, 6, Hh*1.2, .25, 0, 7); ctx.fill(); });
  }else if(sp.pat === "spots"){
    [[-34,-8],[-14,6],[4,-11],[20,4],[36,-6],[-24,10],[12,11]].forEach(([sx,sy]) => {
      ctx.beginPath(); ctx.arc(sx, sy, 4.2, 0, 7); ctx.fill(); });
  }else if(sp.pat === "patches"){
    ctx.fillStyle = "#ff8c5a";
    [[-26,-6,15],[8,7,18],[34,-8,12]].forEach(([sx,sy,r]) => {
      ctx.beginPath(); ctx.ellipse(sx, sy, r, r*.62, .4, 0, 7); ctx.fill(); });
  }else if(sp.pat === "stars"){
    ctx.fillStyle = "#fff3b3"; ctx.globalAlpha = alpha;
    [[-32,-6],[-8,7],[14,-9],[34,3],[0,-13]].forEach(([sx,sy]) => {
      ctx.beginPath();
      for(let i = 0; i < 10; i++){
        const a = i*Math.PI/5 - Math.PI/2, r = i%2 ? 2.2 : 5;
        ctx[i ? "lineTo" : "moveTo"](sx + Math.cos(a)*r, sy + Math.sin(a)*r);
      }
      ctx.closePath(); ctx.fill(); });
  }else if(sp.pat === "plates"){
    ctx.strokeStyle = sp.fin; ctx.lineWidth = 3; ctx.globalAlpha = alpha*.8;
    for(let sx = -38; sx < 44; sx += 13){
      ctx.beginPath(); ctx.moveTo(sx, -Hh); ctx.quadraticCurveTo(sx+7, 0, sx, Hh); ctx.stroke(); }
  }else if(sp.pat === "aurora"){
    const ag = ctx.createLinearGradient(-L, 0, L, 0);
    ag.addColorStop(0, "#7be8c3"); ag.addColorStop(.5, "#7bb8ff"); ag.addColorStop(1, "#ff7b9c");
    ctx.fillStyle = ag; ctx.globalAlpha = alpha*.75;
    ctx.beginPath(); ctx.ellipse(0, -6, L, 10, -.08, 0, 7); ctx.fill();
  }else if(sp.pat === "shine"){
    ctx.fillStyle = "#ffffff"; ctx.globalAlpha = alpha*.65;
    ctx.beginPath(); ctx.ellipse(4, -9, 38, 6, -.06, 0, 7); ctx.fill();
  }
  ctx.restore();
  // dorsal + side fin
  ctx.fillStyle = sp.fin; ctx.globalAlpha = alpha*.9;
  ctx.beginPath(); ctx.moveTo(-16, -Hh+3); ctx.quadraticCurveTo(2, -Hh-15, 20, -Hh+4);
  ctx.quadraticCurveTo(2, -Hh-3, -16, -Hh+3); ctx.fill();
  ctx.beginPath(); ctx.moveTo(6, 6); ctx.quadraticCurveTo(-6, 22, -18, 20);
  ctx.quadraticCurveTo(-6, 8, 6, 6); ctx.fill();
  if(sp.pat === "whiskers"){
    ctx.strokeStyle = sp.belly; ctx.lineWidth = 2.4; ctx.lineCap = "round";
    [[1,-1],[1,1]].forEach(([a,b]) => {
      ctx.beginPath(); ctx.moveTo(L-4, b*4);
      ctx.quadraticCurveTo(L+16, b*10, L+26, b*20); ctx.stroke(); });
  }
  // gill + eye + mouth
  ctx.strokeStyle = "rgba(30,20,50,.35)"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(L-24, 0, 15, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(L-13, -6, 6, 0, 7); ctx.fill();
  ctx.fillStyle = "#221638"; ctx.beginPath(); ctx.arc(L-11.5, -6, 3.4, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(L-12.5, -7.5, 1.3, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(30,20,50,.5)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(L-3, 3, 5, .4, 2.2); ctx.stroke();
  ctx.restore();
}

function pine(ctx, x, y, s, color){
  ctx.fillStyle = color;
  ctx.fillRect(x-2*s, y-14*s, 4*s, 14*s);
  for(let i = 0; i < 3; i++){
    const w = (30 - i*7)*s, yy = y - 12*s - i*17*s;
    ctx.beginPath();
    ctx.moveTo(x-w/2, yy); ctx.lineTo(x, yy-30*s); ctx.lineTo(x+w/2, yy);
    ctx.closePath(); ctx.fill();
  }
}

function drawSky(ctx){
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, "#2b1b5e"); g.addColorStop(.38, "#6d2a6e");
  g.addColorStop(.68, "#c94f6d"); g.addColorStop(.9, "#ff9e6d"); g.addColorStop(1, "#ffc98a");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, WATER_Y);
  // stars fading in up top
  stars.forEach(st => {
    ctx.globalAlpha = .25 + .55*Math.abs(Math.sin(S.t*.7 + st.tw));
    ctx.fillStyle = "#ffeef8";
    ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, 7); ctx.fill();
  });
  ctx.globalAlpha = 1;
  // low sun + halo
  const sunX = 696, sunY = WATER_Y - 96;
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 210);
  halo.addColorStop(0, "rgba(255,214,140,.85)"); halo.addColorStop(.35, "rgba(255,158,109,.38)");
  halo.addColorStop(1, "rgba(255,158,109,0)");
  ctx.fillStyle = halo; ctx.fillRect(sunX-220, sunY-220, 440, 440);
  ctx.fillStyle = "#fff0c9";
  ctx.beginPath(); ctx.arc(sunX, sunY, 42, 0, 7); ctx.fill();
  ctx.fillStyle = "#ffd98f";
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, 7); ctx.fill();
  // clouds
  ctx.fillStyle = "rgba(255,190,170,.5)";
  [[150,96,1],[430,64,.7],[820,120,.9],[300,150,.55],[610,88,.6]].forEach(([cx,cy,s],i) => {
    const drift = Math.sin(S.t*.05 + i*2)*10;
    [[0,0,58,17],[42,4,44,14],[-44,5,40,13],[12,-11,40,15]].forEach(([ox,oy,rx,ry]) => {
      ctx.beginPath(); ctx.ellipse(cx+drift+ox*s, cy+oy*s, rx*s, ry*s, 0, 0, 7); ctx.fill(); });
  });
  // birds heading home
  ctx.strokeStyle = "rgba(43,27,80,.85)"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
  for(let i = 0; i < 5; i++){
    const bx = ((S.t*14 + i*190) % 1150) - 90, by = 92 + i*26 + Math.sin(S.t*2+i)*4;
    const flap = Math.sin(S.t*7 + i*1.6)*5;
    ctx.beginPath();
    ctx.moveTo(bx-11, by+flap); ctx.quadraticCurveTo(bx-4, by-4, bx, by);
    ctx.quadraticCurveTo(bx+4, by-4, bx+11, by+flap); ctx.stroke();
  }
  // far ridge, then pine shore
  ctx.fillStyle = "#4a2566";
  ctx.beginPath(); ctx.moveTo(0, WATER_Y);
  [[0,352],[130,300],[260,344],[400,288],[540,340],[680,306],[820,348],[960,316],[960,WATER_Y]]
    .forEach(([x,y]) => ctx.lineTo(x,y));
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#2e1a4d";
  ctx.beginPath(); ctx.moveTo(0, WATER_Y);
  [[0,404],[170,372],[360,402],[560,378],[760,404],[960,384],[960,WATER_Y]]
    .forEach(([x,y]) => ctx.lineTo(x,y));
  ctx.closePath(); ctx.fill();
  for(let i = 0; i < 34; i++){
    const x = i*29 + ((i*37) % 13), y = 414 + ((i*53) % 20);
    pine(ctx, x, y, .75 + (i%4)*.22, i%2 ? "#241243" : "#1c0e38");
  }
}

function drawWater(ctx){
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, "#e87a6d"); g.addColorStop(.12, "#8a4a7d");
  g.addColorStop(.38, "#3d3a7d"); g.addColorStop(.72, "#1e2a5e"); g.addColorStop(1, "#141c44");
  ctx.fillStyle = g; ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun glitter path
  for(let i = 0; i < 46; i++){
    const y = WATER_Y + 8 + i*6.1;
    const spread = 16 + i*2.6;
    const x = 696 + Math.sin(S.t*2.2 + i*1.93)*spread*.55 + ((i*67) % 41) - 20;
    const w = 12 + ((i*29) % 30) + i*.5;
    ctx.globalAlpha = Math.max(.05, .5 - i*.009) * (0.7 + 0.3*Math.sin(S.t*3 + i));
    ctx.fillStyle = "#ffd98f";
    rr2(ctx, x - w/2, y, w, 3, 1.5); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // drifting wavelets
  ctx.strokeStyle = "rgba(190,220,255,.20)"; ctx.lineWidth = 2; ctx.lineCap = "round";
  for(let i = 0; i < 26; i++){
    const y = WATER_Y + 22 + (i*47) % 240;
    const x = ((i*173 + S.t*(6 + i%5)) % 1020) - 30;
    const w = 26 + (i*31) % 44;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w/2, y - 3.5, x + w, y); ctx.stroke();
  }
  // fish shadows cruising under the surface
  shadowFish.forEach(f => {
    const x = f.x + Math.sin(S.t*f.speed/60 + f.phase)*66;
    const y = f.y + Math.sin(S.t*.8 + f.phase)*7;
    const dir = Math.cos(S.t*f.speed/60 + f.phase) >= 0 ? 1 : -1;
    drawFish(ctx, x, y, f.size, f.sp, 0, dir*f.dir > 0 ? 1 : -1, .34);
  });
  // lily pads + one lotus
  [[842,592,30],[892,624,22],[806,640,18],[452,668,24],[512,692,17]].forEach(([x,y,r],i) => {
    ctx.fillStyle = i%2 ? "#2f7d5c" : "#35916a";
    ctx.beginPath(); ctx.ellipse(x, y + Math.sin(S.t + i)*1.6, r, r*.36, 0, .35, 6.1); ctx.fill();
    ctx.strokeStyle = "rgba(20,60,40,.5)"; ctx.lineWidth = 1.6; ctx.stroke();
  });
  ctx.fillStyle = "#ffb7d5";
  for(let i = -2; i <= 2; i++){
    ctx.beginPath();
    ctx.ellipse(842 + i*7, 578 - (2-Math.abs(i))*4, 6, 11, i*.42, 0, 7); ctx.fill();
  }
  ctx.fillStyle = "#ffd166";
  ctx.beginPath(); ctx.arc(842, 580, 4.5, 0, 7); ctx.fill();
}

function drawDockAndFisher(ctx){
  // reeds at the shore
  ctx.strokeStyle = "#1f5c46"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
  for(let i = 0; i < 9; i++){
    const x = 18 + i*13, sway = Math.sin(S.t*1.3 + i)*4;
    ctx.beginPath(); ctx.moveTo(x, 640);
    ctx.quadraticCurveTo(x + sway*.4, 566, x + sway, 512 - (i%3)*16); ctx.stroke();
    ctx.fillStyle = "#7a4a2d";
    ctx.beginPath(); ctx.ellipse(x + sway, 506 - (i%3)*16, 4, 12, sway*.02, 0, 7); ctx.fill();
  }
  // dock posts + planks
  ctx.fillStyle = "#4a2f22";
  [[36,592],[150,600],[262,592]].forEach(([x,y]) => ctx.fillRect(x, y, 15, 96));
  ctx.fillStyle = "rgba(20,30,70,.35)";
  [[36,660],[150,668],[262,660]].forEach(([x,y]) => {
    ctx.beginPath(); ctx.ellipse(x+7, y+34, 26, 6, 0, 0, 7); ctx.fill(); });
  for(let i = 0; i < 6; i++){
    ctx.fillStyle = ["#8a5a3a","#7d5133","#94643f"][i%3];
    rr2(ctx, -6, DOCK_Y + i*9 - 8, 306 - i*7, 8, 3); ctx.fill();
  }
  ctx.fillStyle = "#5e3c26"; ctx.fillRect(-6, DOCK_Y + 44, 272, 9);
  // bucket of the day's catch + lantern
  ctx.fillStyle = "#b8543f";
  ctx.beginPath(); ctx.moveTo(74, DOCK_Y-2); ctx.lineTo(82, DOCK_Y-34);
  ctx.lineTo(116, DOCK_Y-34); ctx.lineTo(124, DOCK_Y-2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8f3d2c"; ctx.fillRect(80, DOCK_Y-38, 38, 7);
  if(S.count > 0) drawFish(ctx, 99, DOCK_Y-42, .42, S.log[0].sp, -.5, 1, 1);
  const glow = ctx.createRadialGradient(262, DOCK_Y-44, 4, 262, DOCK_Y-44, 74);
  glow.addColorStop(0, "rgba(255,205,110,.8)"); glow.addColorStop(1, "rgba(255,205,110,0)");
  ctx.fillStyle = glow; ctx.fillRect(182, DOCK_Y-124, 160, 160);
  ctx.strokeStyle = "#3a2a1e"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(262, DOCK_Y-2); ctx.lineTo(262, DOCK_Y-30); ctx.stroke();
  ctx.fillStyle = "#ffdf9e"; rr2(ctx, 252, DOCK_Y-58, 20, 28, 5); ctx.fill();
  ctx.strokeStyle = "#5e3c26"; ctx.lineWidth = 2.4; rr2(ctx, 252, DOCK_Y-58, 20, 28, 5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(250, DOCK_Y-58); ctx.lineTo(262, DOCK_Y-68); ctx.lineTo(274, DOCK_Y-58); ctx.stroke();

  /* the fisher */
  const bob = Math.sin(S.t*1.8)*1.6, fx = FISHER_X, fy = DOCK_Y - 8 + bob;
  ctx.fillStyle = "rgba(15,10,40,.35)";
  ctx.beginPath(); ctx.ellipse(fx+6, DOCK_Y+2, 40, 7, 0, 0, 7); ctx.fill();
  // legs + boots
  ctx.strokeStyle = "#33406e"; ctx.lineWidth = 13; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(fx-2, fy-52); ctx.lineTo(fx-8, fy-8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fx+8, fy-52); ctx.lineTo(fx+18, fy-8); ctx.stroke();
  ctx.fillStyle = "#5e3c26";
  rr2(ctx, fx-19, fy-11, 24, 9, 4); ctx.fill();
  rr2(ctx, fx+9, fy-11, 24, 9, 4); ctx.fill();
  // coat
  const cg = ctx.createLinearGradient(fx-24, fy-118, fx+26, fy-40);
  cg.addColorStop(0, "#2a9d8f"); cg.addColorStop(1, "#1d7268");
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.moveTo(fx-21, fy-44);
  ctx.quadraticCurveTo(fx-26, fy-104, fx-8, fy-116);
  ctx.quadraticCurveTo(fx+16, fy-122, fx+24, fy-104);
  ctx.quadraticCurveTo(fx+28, fy-70, fx+23, fy-44);
  ctx.quadraticCurveTo(fx, fy-36, fx-21, fy-44);
  ctx.fill();
  ctx.fillStyle = "#ffd166"; ctx.fillRect(fx-22, fy-58, 46, 6); // belt
  // scarf
  ctx.fillStyle = "#ff8c5a";
  ctx.beginPath(); ctx.ellipse(fx+3, fy-114, 17, 8, .15, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(fx-10, fy-110);
  ctx.quadraticCurveTo(fx-30 + Math.sin(S.t*2.4)*4, fy-88, fx-24 + Math.sin(S.t*2.4)*5, fy-66);
  ctx.lineTo(fx-12, fy-70); ctx.quadraticCurveTo(fx-16, fy-92, fx-2, fy-106); ctx.fill();
  // head + hat
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath(); ctx.arc(fx+5, fy-132, 16, 0, 7); ctx.fill();
  ctx.fillStyle = "#221638";
  ctx.beginPath(); ctx.arc(fx+13, fy-134, 2.4, 0, 7); ctx.fill();
  ctx.strokeStyle = "#b5714d"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(fx+12, fy-126, 5, .3, 1.9); ctx.stroke();
  ctx.fillStyle = "rgba(255,140,110,.55)";
  ctx.beginPath(); ctx.arc(fx+16, fy-127, 4.6, 0, 7); ctx.fill();
  ctx.fillStyle = "#e9b44c";
  ctx.beginPath(); ctx.ellipse(fx+4, fy-144, 27, 7, -.06, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(fx+4, fy-145, 15, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#c94f6d"; ctx.fillRect(fx-11, fy-149, 30, 6);
  // arms to the rod handle
  const tip = rodTip();
  ctx.strokeStyle = "#22796d"; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(fx+16, fy-102);
  ctx.quadraticCurveTo(fx+34, fy-92, tip.hx, tip.hy); ctx.stroke();
  ctx.strokeStyle = "#1d7268";
  ctx.beginPath(); ctx.moveTo(fx+12, fy-94);
  ctx.quadraticCurveTo(fx+26, fy-78, tip.hx-14, tip.hy+13); ctx.stroke();
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath(); ctx.arc(tip.hx, tip.hy, 6.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(tip.hx-14, tip.hy+13, 6, 0, 7); ctx.fill();
  // rod, bent by power / tension
  const midX = tip.hx + Math.cos(tip.ang)*128, midY = tip.hy + Math.sin(tip.ang)*128 + tip.bend*.35;
  ctx.strokeStyle = ["#8a5a3a","#a06a3a","#b57a3a","#e9b44c","#ffd166"][S.gear.rod];
  ctx.lineWidth = 4.6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(tip.hx-26, tip.hy+22);
  ctx.quadraticCurveTo(midX, midY, tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = "rgba(255,240,210,.75)"; ctx.lineWidth = 1.6;
  [0.42, 0.68, 0.9].forEach(f => {
    const gx = tip.hx + (tip.x-tip.hx)*f, gy = tip.hy + (tip.y-tip.hy)*f + tip.bend*f*f*.8;
    ctx.beginPath(); ctx.arc(gx, gy+4, 3.4, 0, 7); ctx.stroke();
  });
  // reel
  ctx.fillStyle = "#c94f6d";
  ctx.beginPath(); ctx.arc(tip.hx-8, tip.hy+19, 8, 0, 7); ctx.fill();
  ctx.fillStyle = "#ffd166";
  ctx.beginPath(); ctx.arc(tip.hx-8, tip.hy+19, 3.4, 0, 7); ctx.fill();
}

function drawLineAndBobber(ctx){
  const tip = rodTip();
  const inWater = ["waiting","bite"].includes(S.mode);
  const fighting = S.mode === "reeling";
  const caught = S.mode === "caught";
  if(S.mode === "idle" || S.mode === "charging"){
    // line hangs from the tip, bobber swinging gently
    const sway = Math.sin(S.t*2.1)*7 + (S.mode === "charging" ? -S.power*16 : 0);
    const bx = tip.x + sway, by = tip.y + 74;
    ctx.strokeStyle = "rgba(255,246,224,.85)"; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(tip.x + sway*.3, tip.y + 42, bx, by); ctx.stroke();
    drawBobber(ctx, bx, by, 0);
    if(S.mode === "idle"){
      // aim marker on the water
      ctx.strokeStyle = "rgba(255,209,102,.85)"; ctx.lineWidth = 2.4;
      const ay = WATER_Y + 52 + Math.sin(S.t*3)*3;
      ctx.beginPath(); ctx.ellipse(S.aimX, ay, 26, 8, 0, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(S.aimX, ay, 12, 4, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = "#ffd166";
      ctx.beginPath(); ctx.moveTo(S.aimX-7, ay-26); ctx.lineTo(S.aimX+7, ay-26);
      ctx.lineTo(S.aimX, ay-15); ctx.closePath(); ctx.fill();
    }
    return;
  }
  const target = caught ? {x: 452, y: 322 + Math.sin(S.caughtT*5)*5}
               : fighting ? {x: S.fishX, y: S.fishY}
               : S.bobber;
  const sag = fighting ? 6 : inWater ? 46 : 12;
  ctx.strokeStyle = fighting && S.reel.tension > 78 ? "rgba(255,120,110,.95)" : "rgba(255,246,224,.9)";
  ctx.lineWidth = fighting ? 2.2 : 1.7;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x+target.x)/2, Math.min(tip.y, target.y) + sag, target.x, target.y);
  ctx.stroke();

  if(inWater){
    const dip = S.mode === "bite" ? 13 + Math.sin(S.t*26)*3 : Math.sin(S.t*2.6)*3;
    drawBobber(ctx, S.bobber.x, S.bobber.y + dip, S.mode === "bite" ? .5 : 0);
    if(S.mode === "bite"){
      ctx.fillStyle = "rgba(232,69,44,.92)";
      ctx.beginPath(); ctx.arc(S.bobber.x, S.bobber.y - 74 + Math.sin(S.t*14)*4, 27, 0, 7); ctx.fill();
      ctx.strokeStyle = "#fff3d6"; ctx.lineWidth = 3.4; ctx.stroke();
      ctx.fillStyle = "#fff3d6";
      ctx.font = "900 46px 'Avenir Next','Segoe UI',sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 0;
      const yy = S.bobber.y - 58 + Math.sin(S.t*14)*4;
      ctx.strokeText("!", S.bobber.x, yy); ctx.fillText("!", S.bobber.x, yy);
      drawFish(ctx, S.bobber.x + 30, S.bobber.y + 26, .8, S.fish.sp, -.35, -1, .9);
    }
  }
  if(fighting && S.fish){
    const leap = Math.max(0, Math.sin(S.t*3.4)) * (S.reel.surge > 0 ? 46 : 16);
    const fy = Math.min(S.fishY, WATER_Y + 30) - leap;
    drawFish(ctx, S.fishX, fy, S.fish.size*1.05, S.fish.sp,
             -.5 + Math.sin(S.t*9)*.28, -1, 1);
    if(leap > 24 && Math.random() < .5) S.ripples.push({x: S.fishX, y: WATER_Y + 44, r: 8, max: 60, t: 0});
  }
  if(caught && S.caughtFish){
    const f = S.caughtFish;
    const wiggle = Math.sin(S.caughtT*7)*.16;
    drawFish(ctx, target.x, target.y + 34, f.size*1.35, f.sp, Math.PI/2.35 + wiggle, 1, 1);
    // sparkles around the prize
    for(let i = 0; i < 7; i++){
      const a = S.t*2.4 + i*.9, r = 74 + Math.sin(S.t*3+i)*12;
      const sx = target.x + Math.cos(a)*r, sy = target.y + 30 + Math.sin(a)*r*.62;
      ctx.fillStyle = i%2 ? "#ffd166" : "#fff3d6";
      ctx.beginPath();
      ctx.moveTo(sx, sy-8); ctx.lineTo(sx+2.6, sy-2.6); ctx.lineTo(sx+8, sy);
      ctx.lineTo(sx+2.6, sy+2.6); ctx.lineTo(sx, sy+8); ctx.lineTo(sx-2.6, sy+2.6);
      ctx.lineTo(sx-8, sy); ctx.lineTo(sx-2.6, sy-2.6);
      ctx.closePath(); ctx.fill();
    }
    drawCatchCard(ctx, f);
  }
}

function drawBobber(ctx, x, y, tilt){
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
  ctx.fillStyle = "#fff6e0";
  ctx.beginPath(); ctx.arc(0, 0, 10, 0, 7); ctx.fill();
  ctx.fillStyle = "#e8452c";
  ctx.beginPath(); ctx.arc(0, 0, 10, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#ffd166"; ctx.fillRect(-1.6, -19, 3.2, 10);
  ctx.restore();
}

function drawCatchCard(ctx, f){
  const x = 566, y = 96, w = 362, h = 196;
  ctx.fillStyle = "rgba(24,16,54,.88)";
  rr2(ctx, x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = f.sp.rar === "legendary" ? "#ffd166" : "rgba(255,214,150,.55)";
  ctx.lineWidth = 2.6; rr2(ctx, x, y, w, h, 20); ctx.stroke();
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffb35c";
  ctx.font = "800 15px 'Avenir Next','Segoe UI',sans-serif";
  ctx.fillText("🎣  CATCH #" + S.count + "  ·  " + f.sp.rar.toUpperCase(), x+24, y+38);
  ctx.fillStyle = "#fff3d6";
  ctx.font = "900 37px 'Avenir Next','Segoe UI',sans-serif";
  ctx.fillText(f.sp.name, x+24, y+82);
  drawFish(ctx, x + 108, y + 138, .92, f.sp, -.06, 1, 1);
  ctx.font = "800 25px 'Avenir Next','Segoe UI',sans-serif";
  ctx.fillStyle = "#ffe9c4";
  ctx.fillText(f.kg.toFixed(2) + " kg", x+212, y+132);
  ctx.fillStyle = "#ffd166";
  ctx.fillText("+" + f.value + " 🪙", x+212, y+168);
}

function drawMeters(ctx){
  ctx.textAlign = "center";
  if(S.mode === "charging"){
    const x = 330, y = 606, w = 400, h = 24;
    ctx.fillStyle = "rgba(20,14,46,.78)"; rr2(ctx, x-14, y-36, w+28, h+52, 16); ctx.fill();
    ctx.fillStyle = "#ffe9c4"; ctx.font = "800 16px 'Avenir Next','Segoe UI',sans-serif";
    ctx.fillText("CAST POWER — release to throw!", x + w/2, y - 13);
    ctx.fillStyle = "rgba(255,255,255,.16)"; rr2(ctx, x, y, w, h, 12); ctx.fill();
    const g = ctx.createLinearGradient(x, 0, x+w, 0);
    g.addColorStop(0, "#7be8c3"); g.addColorStop(.6, "#ffd166"); g.addColorStop(1, "#ff7b6d");
    ctx.fillStyle = g; rr2(ctx, x, y, Math.max(14, w*S.power), h, 12); ctx.fill();
  }
  if(S.mode === "reeling"){
    const x = 300, w = 460;
    ctx.fillStyle = "rgba(20,14,46,.8)"; rr2(ctx, x-16, 544, w+32, 104, 18); ctx.fill();
    ctx.fillStyle = "#ffe9c4"; ctx.font = "800 16px 'Avenir Next','Segoe UI',sans-serif";
    ctx.fillText(S.reel.surge > 0 ? "⚠ IT'S SURGING — let go!" :
                 S.reel.holding ? "REELING… watch the tension!" : "HOLD to reel it in", x + w/2, 570);
    // progress
    ctx.fillStyle = "rgba(255,255,255,.16)"; rr2(ctx, x, 580, w, 16, 8); ctx.fill();
    ctx.fillStyle = "#7be8c3"; rr2(ctx, x, 580, Math.max(10, w*S.reel.progress/100), 16, 8); ctx.fill();
    ctx.fillStyle = "#d9fff2"; ctx.font = "700 12.5px 'Avenir Next','Segoe UI',sans-serif";
    ctx.fillText("🐟 distance to dock", x + w/2, 593);
    // tension
    const t = S.reel.tension;
    ctx.fillStyle = "rgba(255,255,255,.16)"; rr2(ctx, x, 606, w, 16, 8); ctx.fill();
    const g = ctx.createLinearGradient(x, 0, x+w, 0);
    g.addColorStop(0, "#ffd166"); g.addColorStop(.72, "#ff9e6d"); g.addColorStop(1, "#ff4d4d");
    ctx.fillStyle = g; rr2(ctx, x, 606, Math.max(10, w*t/100), 16, 8); ctx.fill();
    ctx.fillStyle = t > 80 ? "#ffd9d9" : "#ffe9c4";
    ctx.fillText(t > 80 ? "🧵 LINE ABOUT TO SNAP!" : "🧵 line tension", x + w/2, 619);
  }
}

export function draw(ctx){
  ctx.save();
  if(S.shake > 0) ctx.translate((Math.random()-.5)*S.shake, (Math.random()-.5)*S.shake);
  drawSky(ctx);
  drawWater(ctx);
  // ripples on the surface
  S.ripples.forEach(r => {
    ctx.globalAlpha = Math.max(0, .55*(1 - r.r/r.max));
    ctx.strokeStyle = "#cfeaff"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r*.3, 0, 0, 7); ctx.stroke();
  });
  ctx.globalAlpha = 1;
  drawDockAndFisher(ctx);
  drawLineAndBobber(ctx);
  // fireflies
  fireflies.forEach(f => {
    const x = f.x + Math.sin(S.t*.6 + f.ph)*22, y = f.y + Math.cos(S.t*.8 + f.ph)*13;
    ctx.globalAlpha = .25 + .65*Math.abs(Math.sin(S.t*1.4 + f.ph));
    ctx.fillStyle = "#ffe98a";
    ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill();
  });
  ctx.globalAlpha = 1;
  // splash particles
  S.particles.forEach(p => {
    ctx.globalAlpha = Math.max(0, 1 - p.t/p.life);
    ctx.fillStyle = "#dff4ff";
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  });
  ctx.globalAlpha = 1;
  // floating reward text
  ctx.textAlign = "center";
  S.floaters.forEach(f => {
    ctx.globalAlpha = Math.max(0, 1 - f.t/1.6);
    ctx.font = "900 30px 'Avenir Next','Segoe UI',sans-serif";
    ctx.strokeStyle = "rgba(60,30,5,.75)"; ctx.lineWidth = 5;
    ctx.strokeText(f.text, f.x, f.y - f.t*44);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y - f.t*44);
  });
  ctx.globalAlpha = 1;
  drawMeters(ctx);
  ctx.restore();
  // soft vignette
  const v = ctx.createRadialGradient(W/2, H/2, H*.42, W/2, H/2, H*.86);
  v.addColorStop(0, "rgba(10,6,30,0)"); v.addColorStop(1, "rgba(10,6,30,.34)");
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
