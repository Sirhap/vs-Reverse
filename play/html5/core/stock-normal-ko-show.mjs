// Original normal KO presentation clock, separate from the grounded death
// sequence. Host must authenticate/draw all effects, audio and camera data.
const owned = new WeakSet();
const blank = new Set([184,186,188,189,190]);
const state = record => { const out=Object.freeze(record); owned.add(out); return out; };
const event = (type, options={}) => Object.freeze({type,...options});
const receipt = (value,events=[]) => Object.freeze({state:value,events:Object.freeze(events)});

export function beginStockNormalKoShow(loser,{enhanced=false}={}) {
  if (!loser || ![1,2].includes(loser.seat) || !Number.isFinite(loser.x) || !Number.isFinite(loser.y)) {
    throw new RangeError("Verified grounded KO loser is required");
  }
  return receipt(state({phase:"delay",frame:null,blank:true,wallsLocked:true,...(enhanced?{enhanced:true}:{})}), [
    event("pause-world"), event("disable-effect-freeze"),
    event("camera-focus-loser",{seat:loser.seat}),
    event("original-effect",{id:"hit_end",symbolId:217,x:loser.x,y:loser.y}),
    event("shine",{rgb:0xffffff,alpha:0.5}),
    event("shake",{x:5,y:0,decay:1.5}),
    event("sound",{soundId:2218}),
    event("schedule-ko-card",{delayMs:500}),
  ]);
}

/** Feed the actual expiry of the separate 500 ms host timer. */
export function releaseStockNormalKoDelay(value) {
  if(!owned.has(value)) throw new TypeError("Expected authored KO UI state");
  if(value.phase!=="delay")return receipt(value);
  return receipt(state({...value,phase:"card",frame:145,blank:false}),[
    event("show-ko-card",{frame:145}), value.enhanced?event("unavailable-sound",{soundId:2217}):event("sound",{soundId:2216}),
  ]);
}

/** Run before world update on an actual 30 Hz UI animation. Only F190 resumes. */
export function advanceStockNormalKoUi(value,{animation=false}={}) {
  if(!owned.has(value)) throw new TypeError("Expected authored KO UI state");
  if(value.phase!=="card"||animation!==true)return receipt(value);
  const frame=value.frame+1;
  if(frame!==190)return receipt(state({...value,frame,blank:blank.has(frame)}));
  return receipt(state({phase:"complete",frame:190,blank:true,wallsLocked:false}),[
    event("enable-effect-freeze"), event("resume-world-same-wall"), event("ko-card-complete",{frame:190}),
  ]);
}
