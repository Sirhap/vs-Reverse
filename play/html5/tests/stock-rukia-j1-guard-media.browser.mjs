// Media-level check only. The ordinary title→training test supplies authoritative
// contacts; here compare the shared painter against the signed source crops.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {VERIFIED_NARUTO_GUARD_MANIFEST_SHA256 as guard} from "../tools/pack-original-naruto-guard.mjs";
import {VERIFIED_NARUTO_J1_FX_MANIFEST_SHA256 as hit} from "../tools/pack-original-naruto-j1-fx.mjs";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const page=await browser.newPage({serviceWorkers:"block"});
  await page.route("**/j1-guard-media",r=>r.fulfill({contentType:"text/html",body:"<button>Play</button>"}));
  await page.goto(new URL("j1-guard-media",url).href);
  await page.evaluate(async pins=>{
    const [g,h,f,a]=await Promise.all(["original-naruto-guard-pack","original-naruto-j1-fx","first-j-fx-playback","local-round-audio"]
      .map(name=>import("./core/"+name+".mjs")));
    const [guard,hit]=await Promise.all([g.loadOriginalNarutoGuardPack({expectedManifestSha256:pins.guard}),
      h.loadOriginalNarutoJ1Fx({expectedManifestSha256:pins.hit})]);
    if(!g.isVerifiedOriginalNarutoGuardPack(guard)||!h.isVerifiedOriginalNarutoJ1Fx(hit))throw Error("Source pack missing");
    const poseFrames=[1015,1016,1017,1018,1021];
    const node=()=>{const cv=document.createElement("canvas");cv.width=cv.height=400;return cv.getContext("2d",{willReadFrequently:true});};
    const ctx=node(),expected=node(),center={x:177,y:189};
    const hash=async c=>{
      const rgba=c.getImageData(0,0,400,400).data;
      if(!rgba.some((v,i)=>i%4===3&&v>0))throw Error("Blank artwork");
      return [...new Uint8Array(await crypto.subtle.digest("SHA-256",rgba))].join(",");
    };
    const poseHashes=[];
    for(const frame of poseFrames){
      const c=g.findOriginalNarutoGuardCell(guard,frame);
      ctx.clearRect(0,0,400,400);ctx.drawImage(guard.images.naruto,c.sx,c.sy,c.sw,c.sh,130+c.x,130+c.y,c.width,c.height);
      poseHashes.push(await hash(ctx));
    }
    const start=AudioBufferSourceNode.prototype.start,played=[];
    AudioBufferSourceNode.prototype.start=function(...args){
      const b=this.buffer;played.push([b===guard.audio.contact?14:b===hit.audio.hit?3:0,b.length,this.context.state]);return start.apply(this,args);
    };
    const audio=a.createLocalRoundAudio({14:guard.audio.contact,3:hit.audio.hit},[14,3]);
    const hashes=[];
    document.querySelector("button").onclick=async()=>{
      try{
        audio.unlock();
        for(const [front,dir] of [[true,1],[true,-1],[false,-1]]){
          // Native medium is nearest-neighbour; best smooths the same crop.
          // Model the source renderer on the comparison canvas, independent of the player.
          const best=front&&dir===-1;expected.imageSmoothingEnabled=best;
          const fx=f.createFirstJFx({quality:best?"best":"medium",frames:hit.frames,atlas:hit.atlas,guardFrames:guard.layout.contact,guardAtlas:guard.images.contact,
            hitType:2,play:k=>audio.play(k==="contact"?14:3),random:()=>{if(front)throw Error("Guard consumed rotation RNG");return .25;}});
          fx.advance({animation:true,contact:{kind:front?"block":"hit",hitType:2,hitCenter:center,effectFacing:dir}});
          const {source,frame,rotation,facing,center:placement}=fx.witness({placement:true});
          const trace=[],distinct=new Set();
          for(let wall=0;fx.witness();wall++){
            if(wall>11)throw Error("Unbounded effect");
            ctx.clearRect(0,0,400,400);fx.draw(ctx);
            const pose=fx.witness().frame,c=(front?guard.layout.contact:hit.frames)[pose-1];
            expected.clearRect(0,0,400,400);expected.save();expected.globalCompositeOperation="lighter";
            expected.translate(177,189);if(front)expected.scale(dir,1);else expected.rotate(Math.PI/2);
            expected.drawImage(front?guard.images.contact:hit.atlas,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width??c.sw,c.height??c.sh);
            expected.restore();
            const actual=await hash(ctx);
            if(actual!==await hash(expected))throw Error("Source crop/placement mismatch");
            trace.push(pose);distinct.add(actual);fx.advance({animation:true});
          }
          hashes.push({source,frame,rotation,facing,placement,trace,distinct:distinct.size});
        }
        window.result={hashes,played,poseHashes};
      }catch(e){window.problem=String(e);}
      finally{AudioBufferSourceNode.prototype.start=start;audio.retire();guard.dispose();hit.dispose();}
    };
  },{guard,hit});
  await page.getByRole("button").click();await page.waitForFunction(()=>window.result||window.problem);
  const [problem,result]=await page.evaluate(()=>[window.problem,window.result]);
  assert(!problem,problem);
  const {hashes,played,poseHashes}=result;
  assert.equal(new Set(poseHashes).size,2);assert.equal(poseHashes[0],poseHashes[1]);assert.equal(poseHashes[2],poseHashes[3]);assert.equal(poseHashes[0],poseHashes[4]);
  assert.deepEqual(hashes.map(v=>[v.source,v.rotation,v.facing]),[[571,0,1],[571,0,-1],[662,90,1]]);
  hashes.forEach((v,i)=>{
    assert.deepEqual(v.placement,{x:177,y:189});assert.equal(v.frame,1);
    assert.deepEqual(v.trace,[1,...Array.from({length:i<2?8:10},(_,n)=>n+1)]);
    assert(v.distinct>=4);
  });
  assert.deepEqual(played,[[14,13824,"running"],[14,13824,"running"],[3,16128,"running"]]);
  console.log(JSON.stringify({guardFrames:[1015,1016,1017,1018,1021],fx:hashes.map(v=>[v.source,v.rotation,v.facing,v.trace.length]),played}));
}finally{await browser.close();}
