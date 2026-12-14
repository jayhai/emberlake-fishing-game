// Every sound in Emberlake is synthesized with WebAudio — casts whoosh,
// bobbers plop, the bite dings, reels tick, catches chime. No audio files.

let AC = null, muted = false;
export function setMuted(m){ muted = m; }
export function isMuted(){ return muted; }

function audio(){
  if(!AC){ try{ AC = new (window.AudioContext || window.webkitAudioContext)(); }catch(e){} }
  if(AC && AC.state === "suspended") AC.resume();
  return AC;
}
export function unlockAudio(){ audio(); }

function tone(f0, f1, dur, type, vol, when = 0){
  if(muted || !audio()) return;
  const t = AC.currentTime + when, o = AC.createOscillator(), g = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(AC.destination);
  o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, vol, fFrom, fTo, when = 0){
  if(muted || !audio()) return;
  const t = AC.currentTime + when, n = Math.floor(AC.sampleRate * dur);
  const buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0);
  for(let i = 0; i < n; i++) d[i] = (Math.random()*2 - 1) * (1 - i/n);
  const src = AC.createBufferSource(); src.buffer = buf;
  const f = AC.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 0.9;
  f.frequency.setValueAtTime(fFrom, t);
  f.frequency.exponentialRampToValueAtTime(fTo, t + dur);
  const g = AC.createGain(); g.gain.value = vol;
  src.connect(f).connect(g).connect(AC.destination);
  src.start(t);
}

export const sfx = {
  cast(){ noise(.45, .16, 500, 2400); },
  plop(){ tone(520, 140, .18, "sine", .22); noise(.14, .10, 900, 300); },
  nibble(){ tone(880, 660, .07, "sine", .06); },
  bite(){ tone(1180, 1180, .09, "square", .10); tone(1560, 1560, .14, "square", .10, .09); },
  hook(){ tone(300, 720, .16, "triangle", .20); noise(.2, .14, 600, 1800); },
  reelTick(){ tone(1900, 1500, .03, "square", .025); },
  snap(){ tone(900, 120, .3, "sawtooth", .14); noise(.25, .16, 3000, 400); },
  splash(big){ noise(big ? .5 : .28, big ? .22 : .13, 1400, 350); },
  coin(){ tone(1320, 1320, .08, "square", .07); tone(1760, 1760, .16, "square", .07, .07); },
  catchJingle(rar){
    const notes = rar === "legendary" ? [523,659,784,1046,1318] :
                  rar === "rare"      ? [523,659,784,1046] : [523,659,784];
    notes.forEach((f,i) => tone(f, f, .22, "triangle", .16, i*.09));
  },
  buy(){ tone(784, 784, .09, "triangle", .14); tone(1046, 1046, .14, "triangle", .14, .08); },
  deny(){ tone(220, 160, .18, "square", .08); },
  cricket(){ if(!muted) tone(2400+Math.random()*800, 2400+Math.random()*800, .06, "sine", .012); },
};
