import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});
 await page.goto(new URL("core/original-sakura-arcade-actor.mjs",process.env.BVN_PREVIEW_URL).href);
 const result=await page.evaluate(async()=>{
  const {loadOriginalSakuraArcadeActor}=await import("./original-sakura-arcade-actor.mjs");
  const actor=await loadOriginalSakuraArcadeActor({includeReactions:true}),p=actor?.reactions;if(!p)throw Error("no original reactions");
  const digest=async a=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",a))].map(v=>v.toString(16).padStart(2,"0")).join("");
  const m=await(await fetch("../assets/sakura-arcade-reactions/manifest.json")).json(),c=new OffscreenCanvas(220,220).getContext("2d",{willReadFrequently:true});
  c.imageSmoothingEnabled=false;const draw=c.drawImage.bind(c);let bitmap;c.drawImage=(b,...a)=>{bitmap=b;draw(b,...a);};
  const seen=new Set();
  for(const [frame,child,id] of m.rows){
    const at={frame,child,x:110,y:110};c.clearRect(0,0,220,220);if(!actor.draw(c,at))throw Error("missing pose "+frame);
    const left=c.getImageData(0,0,220,220).data;c.clearRect(0,0,220,220);actor.draw(c,{...at,facing:-1});const right=c.getImageData(0,0,220,220).data;
    for(let y=0;y<220;y++)for(let x=0;x<220;x++){const l=(y*220+x)*4,r=(y*220+219-x)*4;
      for(let k=0;k<4;k++)if(left[l+k]!==right[r+k])throw Error("bad mirror on "+frame);}
    const cell=m.cells[id];if(!seen.has(id)){
      const [,,w,h]=cell.src,v=new OffscreenCanvas(w,h).getContext("2d");v.drawImage(bitmap,...cell.src,0,0,w,h);
      if(await digest(v.getImageData(0,0,w,h).data)!==cell.rgba)throw Error("wrong FFDec cel "+id);seen.add(id);
    }
    const b=p.body(at);if(!!b!==(frame>=932&&frame<=939))throw Error("false body");
  }
  const events={},sequence={};
  for(const [key,max] of Object.entries({hit:11,fly:12,fall:4,bounce:3,down:20,rise:8,getup:12,win:28,lose:25})){
    sequence[key]=[];
    for(let tick=0;tick<max;tick++){const pose=p.pose(key,tick);if(!actor.draw(c,{...pose,x:110,y:110}))throw Error("unpainted "+key);
      sequence[key].push([pose.frame,pose.child]);}
  }
  for(const f of [992,1002,1100]){
    const b=actor.sound(f),ctx=new OfflineAudioContext(2,b.length,b.sampleRate),s=ctx.createBufferSource();s.buffer=b;s.connect(ctx.destination);s.start();
    const o=await ctx.startRendering();const total=k=>o.getChannelData(k).reduce((s,v)=>s+Math.abs(v),0);
    events[f]=[b.length,b.numberOfChannels,b.sampleRate,total(0),total(1)];
  }
  const bad=[actor.draw(c,{frame:940,x:1,y:1}),actor.draw(c,{frame:945,child:11,x:1,y:1}),actor.sound(968),p.pose("fall",9)];
  actor.dispose();return {rows:m.rows.length,leaves:seen.size,events,sequence,bad,disposed:!p.pose("win",0)};
 });console.log({rows:result.rows,leaves:result.leaves,audio:result.events,bad:result.bad});
 assert(result.disposed);assert.equal(result.rows,93);assert.equal(result.leaves,41);assert.deepEqual(result.bad,[false,false,null,null]);
 const q=result.sequence;assert.deepEqual(q.hit.at(-1),[939,0]);assert.deepEqual(q.fly.slice(8,11),[[945,10],[945,1],[945,2]]);
 assert.deepEqual(q.fall.slice(0,3),[[952,0],[953,0],[954,0]]);assert.deepEqual(q.bounce.at(-1),[961,0]);assert.deepEqual(q.down.at(-1),[968,0]);
 assert.deepEqual(q.rise.slice(5,7),[[981,0],[1,3]]);assert.deepEqual(q.getup.slice(10,12),[[1002,0],[1,3]]);
 assert.deepEqual(q.win.slice(21,27),[[1118,0],[1119,2],[1119,3],[1119,4],[1119,1],[1119,2]]);assert.deepEqual(q.lose.at(-1),[1147,0]);
 for(const [f,n,rate,levels] of [[992,8064,11025,[13284,12989]],[1002,4700,22050,[21255,21845]],[1100,39168,44100,null]]){
   const [length,ch,sr,left,right]=result.events[f];assert.deepEqual([length,ch,sr],[n,2,rate]);assert(left>1&&right>1);
   if(levels)assert(Math.abs(left/right-levels[0]/levels[1])<1e-5);
 }
 for(const name of ["actor.png","59.wav","577.wav","589.wav","manifest.json"]){
  const route="**/sakura-arcade-reactions/"+name;await page.route(route,r=>r.fulfill({status:404,body:"missing"}));
  assert(await page.evaluate(async()=>!(await (await import("./original-sakura-arcade-actor.mjs")).loadOriginalSakuraArcadeActor({includeReactions:true}))));await page.unroute(route);
 }
}finally{await browser.close();}
