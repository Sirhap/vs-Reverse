import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),u=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("core/original-arcade-second-stage.mjs",u).href);
const parts=["stock-ulquiorra-air-j/manifest.json","stock-ulquiorra-air-j/actor.png","stock-ulquiorra-air-j/sound-40.wav","stock-ulquiorra-air-u/manifest.json","stock-ulquiorra-air-u/actor.png","stock-ulquiorra-air-u/sound-48.wav","stock-ulquiorra-air-u/sound-55.wav","stock-air-dash-fx/manifest.json","stock-air-dash-fx/air.png","rukia-air-u-floor-effects/heavy-floor.png","rukia-air-u-floor-effects/floor-smoke.png","stock-rukia-air-u-floor-audio/heavy-floor.wav"];
const load=()=>p.evaluate(async()=>{const R=await import("./original-arcade-second-stage.mjs"),e=await R.loadOriginalArcadeSecondFighter({id:"ulquiorra",seat:2,training:true});e?.dispose();return !!e;});
assert(await load());for(const part of parts){let calls=0,pattern="**/assets/"+part;await p.route(pattern,r=>{calls++;return r.abort();});assert(!(await load()),part);assert(calls>0,part);await p.unroute(pattern);}
console.log(JSON.stringify({nativeAirMissingDenied:parts.length}));}finally{await b.close();}
