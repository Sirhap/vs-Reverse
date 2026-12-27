import assert from "node:assert/strict";import {createRequire} from "node:module";const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
 const p=await b.newPage();await p.goto(new URL("core/original-arcade-second-stage.mjs",url).href);
 const check=()=>p.evaluate(async()=>{const r=await import("./original-arcade-second-stage.mjs"),a=await r.loadOriginalArcadeSecondFighter({id:"chad",seat:2,training:true}),b=await r.loadOriginalArcadeSecondFighter({id:"chad",seat:2});const result=[r.isOriginalArcadeSecondFighter(a,"chad"),r.isOriginalArcadeSecondFighter(b,"chad"),!!(b?.chadDownJ||b?.chadUpJ||b?.chadGroundU||b?.chadUpU)];a?.dispose();b?.dispose();return result;});
 assert.deepEqual(await check(),[true,true,false]);
 const paths=["stock-chad-up-u/actor.png","stock-chad-up-u/shadow.png","stock-chad-ground-u/actor.png","stock-chad-ground-u/shadow.png","stock-chad-ground-u/sound-86.wav","stock-chad-up-j/actor.png","stock-chad-up-j/shadow.png","stock-chad-up-j/sound-230.wav","garra-effects/hit-type5.png","stock-chad-down-j/actor.png","stock-chad-down-j/shadow.png","stock-heavy-hit-effects/heavy-hit.png","stock-chad-down-j/sound-80.wav","stock-ichigo-hurt-voice/hurt-2.wav"];
 for(const path of paths){let calls=0;const pat="**/assets/"+path;await p.route(pat,r=>{calls++;return r.abort();});assert.deepEqual(await check(),[false,true,false],path);assert(calls>0);await p.unroute(pat);}
 console.log(JSON.stringify({independentRefusals:paths,arcadeAndTeamBaseStillAdmitted:true}));
}finally{await b.close();}
