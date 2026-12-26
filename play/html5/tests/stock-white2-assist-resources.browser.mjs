import assert from "node:assert/strict";import {createRequire} from "node:module";
const url=new URL(process.env.BVN_PREVIEW_URL),{chromium}=createRequire(import.meta.url)("playwright");assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
 const p=await b.newPage({serviceWorkers:"block"}),errors=[],outside=[];p.on("pageerror",e=>errors.push(e.message));await p.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():(outside.push(r.request().url()),r.abort()));
 await p.goto(new URL("core/original-training-white2-assist-resources.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const R=await import("./original-training-white2-assist-resources.mjs"),M=await import("./stock-training-white2-assist-media.mjs");
  const g=await R.loadTrainingWhite2AssistResources({id:"ichigo_white2",seat:1});if(!R.isTrainingWhite2AssistResources(g)||R.isTrainingWhite2AssistResources({...g}))throw Error("original resource ownership");
  const v=M.createTrainingWhite2AssistMedia({white2:g});if(!v||M.createTrainingWhite2AssistMedia({white2:{...g}}))throw Error("signed painting admission");
  const voices=Object.fromEntries(Object.entries(g.sounds).map(([id,b])=>[id,b.length]));
  const reject=[await R.loadTrainingWhite2AssistResources({id:"ichigo_white2",seat:2}),await R.loadTrainingWhite2AssistResources({id:"ichigo",seat:1})];v.dispose();g.dispose();
  return {voices,reject,closed:!R.isTrainingWhite2AssistResources(g)};
 });assert(proof.closed&&proof.reject.every(x=>x===null)&&proof.voices[19]===33888&&proof.voices[27]&&proof.voices[20]&&proof.voices[6]);
 const refused=[];
 for(const name of ["stock-white2-assist/actor.png","stock-white2-assist/sound-45.wav","kon-effects/portal.png","effects/ichigo-j-hit.wav","stock-heavy-guard/guard.png","stock-naruto-air-u-hurt/naruto.png","stock-rukia-air-u-floor-audio/heavy-floor.wav"]){
  const path="**/assets/"+name;let n=0;await p.route(path,r=>{n++;return r.abort();});const rejected=await p.evaluate(async()=>!(await(await import("./original-training-white2-assist-resources.mjs")).loadTrainingWhite2AssistResources({id:"ichigo_white2",seat:1})));assert(n>0&&rejected,name);await p.unroute(path);refused.push(name);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);console.log(JSON.stringify({proof,refused}));
}finally{await b.close();}
