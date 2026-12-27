import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{for(const bad of [null,"manifest.json","move.png","naruto-j-swing.wav","tamper","abort"]){
 const p=await b.newPage({serviceWorkers:"block"});if(bad==="tamper")await p.route("**/naruto-four-tail-first-j/manifest.json",r=>r.fulfill({status:200,contentType:"application/json",body:"{}"}));
 else if(bad&&bad!=="abort")await p.route("**/"+bad,r=>r.abort());
 await p.goto(new URL("core/original-naruto-four-tail-first-j.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async abort=>{
  const m=await import("./original-naruto-four-tail-first-j.mjs"),ctl=new AbortController();if(abort)ctl.abort();const v=await m.loadOriginalNarutoFourTailFirstJ({signal:ctl.signal});if(!v)return null;
  const ctx=new OffscreenCanvas(340,200).getContext("2d",{willReadFrequently:true});let calls=0;const draw=ctx.drawImage.bind(ctx);ctx.drawImage=(...args)=>{calls++;draw(...args);};
  const frames=[],layers=[],sets=[];for(const d of [1,-1]){const set=new Set();for(let n=130;n<144;n++){calls=0;ctx.clearRect(0,0,340,200);if(!v.draw(ctx,n,160,140,d))throw Error("missing source cel");const a=ctx.getImageData(0,0,340,200).data;if(!a.some((x,i)=>i%4===3&&x))throw Error("blank cel");set.add(a.reduce((h,x)=>(h*31+x)|0,0));if(d===1){layers.push(calls);if(v.frame(n).hit)frames.push(n);}}sets.push(set.size);}
  const hits=[132,134].map(n=>v.frame(n).hit),voice=v.sound(132),pcm=[voice.length,voice.sampleRate,voice.numberOfChannels],body=v.frame(130).body;
  if(v.frame(129)||v.frame(144)||v.sound(133)||m.isOriginalNarutoFourTailFirstJ({...v}))throw Error("false grant");v.dispose();
  return {layers,sets,hits,frames,pcm,body,dead:v.frame(132)===null&&v.sound(132)===null};
 },bad==="abort");if(bad)assert.equal(r,null);else{assert(r.dead);assert.deepEqual(r.frames,[132,133,134,135]);assert.deepEqual(r.layers,[1,1,2,2,2,2,2,2,1,1,1,1,1,1]);assert.deepEqual(r.sets,[7,7]);assert.deepEqual(r.pcm,[8064,44100,1]);assert.equal(r.body.x,-10.45);assert.equal(r.hits[0].rect.x,-20.6);assert(r.hits[1].rect.width>r.hits[0].rect.width);assert.deepEqual(r.hits[0].vo,{id:"k1",power:25,hitType:1,hitx:2,hity:0,hurtTime:400,hurtType:0,isBreakDef:false});console.log(JSON.stringify(r));}await p.close();
}}finally{await b.close();}
