// The fish of Emberlake: ten original species, four rarities, and the
// weighted roll that decides what bites (better bait and rods tilt it rare).

let seed = 20261213;
export function setSeed(n){ seed = n >>> 0; }
export function rnd(){ seed = (seed*1664525 + 1013904223) >>> 0; return seed/4294967296; }
export function rr(a,b){ return a + rnd()*(b-a); }
export function pick(arr){ return arr[Math.floor(rnd()*arr.length)]; }

export const SPECIES = [
 {name:"Pebble Guppy",     rar:"common",    w:34, kg:[0.05,0.3], val:4,   body:"#9fd8c9", belly:"#e8fff6", fin:"#5fb3a1", pat:"spots"},
 {name:"Sunperch",         rar:"common",    w:30, kg:[0.2,0.9],  val:9,   body:"#ffb35c", belly:"#ffe3b3", fin:"#ff8c5a", pat:"stripes"},
 {name:"Glass Minnow",     rar:"common",    w:22, kg:[0.1,0.5],  val:7,   body:"#bfe3ff", belly:"#ffffff", fin:"#7fb8e8", pat:"shine"},
 {name:"Ember Trout",      rar:"uncommon",  w:16, kg:[0.6,2.2],  val:26,  body:"#ff7b6d", belly:"#ffd9c9", fin:"#c94f42", pat:"spots"},
 {name:"Mossback Bass",    rar:"uncommon",  w:14, kg:[0.8,3.4],  val:34,  body:"#6fae6a", belly:"#e6f2cf", fin:"#47784a", pat:"stripe1"},
 {name:"Velvet Catfish",   rar:"uncommon",  w:10, kg:[1.2,5.0],  val:45,  body:"#7a6bb5", belly:"#d9d2f2", fin:"#55478c", pat:"whiskers"},
 {name:"Star Pike",        rar:"rare",      w:6,  kg:[1.8,6.5],  val:95,  body:"#3f7fbf", belly:"#cfe8ff", fin:"#2b5a8f", pat:"stars"},
 {name:"Royal Koi",        rar:"rare",      w:4,  kg:[1.0,4.2],  val:140, body:"#fff1d6", belly:"#ffffff", fin:"#ff9e6d", pat:"patches"},
 {name:"Twilight Sturgeon",rar:"rare",      w:3,  kg:[4.0,12.0], val:180, body:"#4a4e7a", belly:"#c9cdea", fin:"#33365c", pat:"plates"},
 {name:"Aurora Salmon",    rar:"legendary", w:1.2,kg:[2.5,8.0],  val:420, body:"#7be8c3", belly:"#ffe3f2", fin:"#ff7b9c", pat:"aurora"},
];

const RARITY_BOOST = [0, .35, .8, 1.4, 2.2]; // by bait level

/** Roll one fish: species by rarity-weighted chance, then weight, price and fight strength. */
export function rollFish(gear){
  const boost = RARITY_BOOST[gear.bait] + gear.rod*0.15;
  const weights = SPECIES.map(sp => sp.w * (sp.rar==="common" ? 1 :
    Math.pow(1+boost, sp.rar==="uncommon" ? 1 : sp.rar==="rare" ? 1.8 : 2.6)));
  let total = weights.reduce((a,b)=>a+b,0), roll = rnd()*total, sp = SPECIES[0];
  for(let i=0;i<SPECIES.length;i++){ roll -= weights[i]; if(roll <= 0){ sp = SPECIES[i]; break; } }
  const kg = +(sp.kg[0] + Math.pow(rnd(),1.4)*(sp.kg[1]-sp.kg[0])).toFixed(2);
  const sizeFrac = (kg - sp.kg[0]) / (sp.kg[1] - sp.kg[0]);
  return {
    sp, kg, sizeFrac,
    value: Math.max(1, Math.round(sp.val*(0.6 + sizeFrac*0.9))),
    size: 0.65 + sizeFrac*0.75,
    strength: (sp.rar==="legendary" ? 1.5 : sp.rar==="rare" ? 1.25 :
               sp.rar==="uncommon" ? 1.05 : 0.85) * (0.8 + sizeFrac*0.5),
  };
}
