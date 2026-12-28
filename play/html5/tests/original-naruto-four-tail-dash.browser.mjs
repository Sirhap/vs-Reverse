import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{for(const bad of [null,"manifest.json","move.png","tamper","abort"]){
 const p=await b.newPage({serviceWorkers:"block"});
 if(bad==="tamper")await p.route("**/naruto-four-tail-dash/manifest.json",r=>r.fulfill({status:200,contentType:"application/json",body:"{}"}));else if(bad&&bad!=="abort")await p.route("**/"+bad,r=>r.abort());
 await p.goto(new URL("core/original-naruto-four-tail-dash.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async abort=>{const m=await import("./original-naruto-four-tail-dash.mjs"),ctl=new AbortController();if(abort)ctl.abort();const v=await m.loadOriginalNarutoFourTailDash({signal:ctl.signal});if(!v)return null;
  const ctx=new OffscreenCanvas(440,310).getContext("2d",{willReadFrequently:true}),counts=[],colors=[],alphas=[];
  for(const d of [1,-1]){const shapes=[];for(let child=0;child<7;child++){let rgb;for(const shadow of [false,true]){
   ctx.clearRect(0,0,440,310);if(!v.draw(ctx,32+child,220,250,d,child,{shadow}))throw Error("missing original child art");
   const a=ctx.getImageData(0,0,440,310).data,hash=a.reduce((h,x)=>(h*31+x)|0,0),alpha=a.filter((_,i)=>i%4===3).reduce((m,x)=>Math.max(m,x),0);if(!alpha||alpha>215)throw Error("source alpha");
   if(!shadow){shapes.push(hash);rgb=a;alphas.push(alpha);}else{let red=0,gb=0;for(let i=0;i<a.length;i+=4)if(a[i+3]>=200&&rgb[i+3]>=200){if(a[i]<253)throw Error("not additive red");if(Math.abs(a[i+1]-rgb[i+1])>2||Math.abs(a[i+2]-rgb[i+2])>2)throw Error("changed green or blue");red++;gb+=a[i+1]+a[i+2];}colors.push([child,red,gb]);}
  }}counts.push(shapes);}
  const body=v.frame(32).body,own=m.isOriginalNarutoFourTailDash(v)&&!m.isOriginalNarutoFourTailDash({...v}),deny=!v.frame(31)&&!v.frame(43)&&!v.draw(ctx,32,220,250,1,7);v.dispose();return {counts,alphas,colors,body,own,deny,dead:!v.frame(32)};
 },bad==="abort");if(bad)assert.equal(r,null);else{assert(r.own&&r.deny&&r.dead);assert.equal(r.body.x,-10.45);assert(r.alphas.every(x=>x===214||x===215));for(const seq of r.counts){assert(seq.slice(1,6).every(x=>x===seq[1]));assert(seq[0]!==seq[1]&&seq[6]!==seq[1]);}assert.equal(r.colors.length,14);assert(r.colors.every(x=>x[1]>0&&x[2]>0));console.log(JSON.stringify(r));}await p.close();
}}finally{await b.close();}
