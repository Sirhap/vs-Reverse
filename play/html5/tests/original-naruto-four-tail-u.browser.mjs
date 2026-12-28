import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{for(const bad of [null,"manifest.json","move.png","sound-296.wav","tamper","abort"]){
 const p=await b.newPage({serviceWorkers:"block"});
 if(bad==="tamper")await p.route("**/naruto-four-tail-u/manifest.json",r=>r.fulfill({status:200,contentType:"application/json",body:"{}"}));
 else if(bad&&bad!=="abort")await p.route("**/"+bad,r=>r.abort());
 await p.goto(new URL("core/original-naruto-four-tail-u.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async abort=>{const m=await import("./original-naruto-four-tail-u.mjs"),ctl=new AbortController();if(abort)ctl.abort();const v=await m.loadOriginalNarutoFourTailU({signal:ctl.signal});if(!v)return null;
  const ctx=new OffscreenCanvas(440,310).getContext("2d",{willReadFrequently:true}),counts=[],area=[];
  for(const d of [1,-1]){for(const child of [false,true]){const set=new Set();for(let n=child?1:384;n<=(child?8:400);n++){ctx.clearRect(0,0,440,310);if(!(child?v.drawBullet(ctx,n,220,190,d):v.draw(ctx,n,220,190,d)))throw Error("missing source");const a=ctx.getImageData(0,0,440,310).data;if(a.some((x,i)=>i%4===3&&x)===Boolean(child&&n===8))throw Error("blank source");set.add(a.reduce((h,x)=>(h*31+x)|0,0));}counts.push(set.size);}area.push(v.bulletArea(220,190,d));}
  const spawn=v.frame(389).spawn,z=v.sound(389),pcm=[z.length,z.sampleRate,z.numberOfChannels],vo=v.hitVO,own=m.isOriginalNarutoFourTailU(v)&&!m.isOriginalNarutoFourTailU({...v}),deny=!v.frame(383)&&!v.frame(401)&&!v.sound(390)&&!v.frame(390).spawn;v.dispose();
  return {counts,area,spawn,pcm,vo,own,deny,dead:!v.bulletArea(0,0,1)};
 },bad==="abort");if(bad)assert.equal(r,null);else{assert(r.own&&r.deny&&r.dead);assert.deepEqual(r.counts,[9,6,9,6]);assert.deepEqual(r.pcm,[12691,22050,1]);assert.deepEqual(r.spawn,{symbol:1533,x:-3,y:-59.7,rawX:-2.25,outerX:-.75});assert.deepEqual(r.area,[{left:215.8,top:181.5,right:310.2,bottom:261.5},{left:129.8,top:181.5,right:224.2,bottom:261.5}]);assert.deepEqual(r.vo,{id:"zh1",power:60,hitType:3,hitx:7,hity:-3,hurtTime:0,hurtType:1,isBreakDef:false});console.log(JSON.stringify(r));}await p.close();
}}finally{await b.close();}
