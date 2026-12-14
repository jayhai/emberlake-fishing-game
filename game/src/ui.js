// The sidebar: coin / catch / best stats, the catch log that shows what
// the day was worth, and the tackle shop where the haul gets spent.

import { S, SHOP, save } from './state.js';
import { SPECIES } from './fish.js';
import { sfx } from './audio.js';

const $ = id => document.getElementById(id);
const RAR_ICON = {common:"🐟", uncommon:"🐠", rare:"✨", legendary:"🌈"};

export function banner(html, ms = 1900){
  const b = $("banner");
  b.innerHTML = html;
  b.classList.add("show");
  clearTimeout(banner._t);
  banner._t = setTimeout(() => b.classList.remove("show"), ms);
}
export function hint(html){ $("hint").innerHTML = html; }

export function showTab(tab){
  S.tab = tab;
  $("tabLog").classList.toggle("on", tab === "log");
  $("tabShop").classList.toggle("on", tab === "shop");
  $("logList").classList.toggle("hidden", tab !== "log");
  $("shopList").classList.toggle("hidden", tab !== "shop");
  renderSidebar();
}

export function renderSidebar(){
  $("stCoins").textContent = S.coins;
  $("stCount").textContent = S.count;
  $("stBest").textContent = S.best ? S.best.toFixed(2) : "—";
  $("worthVal").textContent = S.worth + " 🪙";

  const log = $("logList");
  if(!S.log.length){
    log.innerHTML = `<div id="emptyLog">No fish yet today.<br>Cast into the dusk water and<br>see what rises. 🎣</div>`;
  }else{
    log.innerHTML = S.log.map(c => `
      <div class="catch">
        <div class="dot" style="background:${c.sp.body}33;border:2px solid ${c.sp.body}">${RAR_ICON[c.sp.rar]}</div>
        <div>
          <div class="nm">${c.sp.name}</div>
          <div class="mt">${c.kg.toFixed(2)} kg · #${c.n} · <span class="rar r-${c.sp.rar}">${c.sp.rar}</span></div>
        </div>
        <div class="val">+${c.value} 🪙</div>
      </div>`).join("");
  }

  $("shopList").innerHTML = SHOP.map(item => {
    const lvl = S.gear[item.key], maxed = lvl >= item.costs.length;
    const cost = maxed ? null : item.costs[lvl];
    const pips = "●".repeat(lvl) + "○".repeat(item.costs.length - lvl);
    return `
      <div class="shopItem">
        <div class="ic">${item.icon}</div>
        <div>
          <div class="nm">${item.name} <span class="pips">${pips}</span></div>
          <div class="ds">${item.desc}</div>
        </div>
        <button class="buy" data-buy="${item.key}" ${maxed || S.coins < cost ? "disabled" : ""}>
          ${maxed ? "MAX" : cost + " 🪙"}
        </button>
      </div>`;
  }).join("") + `
    <div class="guide"><h3>📖 Field guide — 10 species</h3><div class="grid">
    ${SPECIES.map(sp => `<div class="row"><span style="color:${sp.body}">●</span> ${sp.name}</div>`).join("")}
    </div><div style="font-size:10.5px;color:#9d8cc9;margin-top:4px">common → uncommon → rare → 🌈 legendary Aurora Salmon</div></div>`;

  document.querySelectorAll("[data-buy]").forEach(btn =>
    btn.addEventListener("click", () => buyGear(btn.dataset.buy)));
}

function buyGear(key){
  const item = SHOP.find(i => i.key === key);
  const lvl = S.gear[key];
  if(lvl >= item.costs.length || S.coins < item.costs[lvl]){ sfx.deny(); return; }
  S.coins -= item.costs[lvl];
  S.gear[key]++;
  sfx.buy();
  banner(`${item.icon} ${item.name}<small>LEVEL ${S.gear[key]} — NICE TACKLE</small>`, 1400);
  save();
  renderSidebar();
}

export function initSidebar(){
  $("tabLog").addEventListener("click", () => showTab("log"));
  $("tabShop").addEventListener("click", () => showTab("shop"));
  renderSidebar();
}
