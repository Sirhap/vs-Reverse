import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(url.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),K=await import("./stock-konan-first-j.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=createTrainingCandidateHooks(e);
  const mk=(id,slot,x,facing,qi)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),qi,energy:100,energyMax:100,fzqi:100});
  const traces=[];
  for(const d of [-1,1])for(const qi of [0,295]){
   const target=mk("ichigo","p1",500+300*d,-d,0);let a=mk("konan","p2",500,d,qi);let rows=[];
   for(let world=1;world<100;world++){
    const c={stage,mode:40,tick:world,outerTick:world,actionEnabled:true,animation:world%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
    a=h.stepActor(a,target,{attack:world===1,up:world===1},c);rows.push([a.frame,a.qi,a.vecX,a.candidateJ?.qiDelta??0]);
   }
   traces.push({d,qi,end:a.qi,gains:rows.filter(r=>r[3]),endFrame:a.frame});
  }
  const seed={id:"konan",actorSymbol:561,x:100,y:570,facing:1,pose:"idle",frame:1,vecX:0,vecY:0};
  const {konanUpJ:upPack,konanDownJ:downPack}=e,opt={alive:true,grounded:true,upPack,downPack},up={attack:true,up:true};
  const valid=K.enterKonanFirstJ(seed,up,opt),moving=K.enterKonanFirstJ({...seed,pose:"walk",frame:16,vecX:10},up,{...opt,fromWalk:true});
  const reject=[K.enterKonanFirstJ(seed,up,{...opt,upPack:downPack}),K.enterKonanFirstJ(seed,up,{...opt,grounded:false}),K.enterKonanFirstJ(seed,{...up,jump:true},opt),K.enterKonanFirstJ(seed,{...up,down:true},opt)].every(q=>q===null);
  const go=f=>{let s=K.enterKonanFirstJ(seed,{attack:true,down:true},opt);while(s.frame<f)s=K.stepKonanFirstJ(s,{animation:true});return K.stepKonanFirstJ(s,{downPack,upPack,input:up}).frame;};
  const markers=Array.from({length:44},(_,i)=>329+i).filter(f=>upPack.attackArea(f,0,0,1));
  // The actual signed atlas decoded by the game contains the original
  // additive cyan color transform on the 14 independent source layers.
  const meta=await (await fetch("../assets/stock-konan-up-j/manifest.json")).json();
  const im=await createImageBitmap(await(await fetch("../assets/stock-konan-up-j/actor.png")).blob());
  const c=document.createElement("canvas");c.width=im.width;c.height=im.height;const ctx=c.getContext("2d");ctx.drawImage(im,0,0);
  const tinted=Object.keys(meta.rgbAdds).every(id=>{
   const [x,y,w,h]=meta.cells[id],pixels=ctx.getImageData(x,y,w,h).data;let opaque=0;
   for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]===255){opaque++;if(pixels[i+1]!==255||pixels[i+2]!==255)return false;}
   return opaque>0;
  });im.close();
  const pins={bounds:[276,277,281,282].map(go),reject,start:valid?.frame,moving:moving?.frame,movingStop:moving?.vecX,markerCount:markers.length,first:markers[0],last:markers.at(-1),tinted,colors:Object.keys(meta.rgbAdds).length,pcm:[331,333].map(f=>upPack.sound(f).length)};
  e.dispose();return {traces,pins};
 });
 console.log(JSON.stringify(proof));
 assert.deepEqual(proof.pins,{bounds:[276,329,329,282],reject:true,start:329,moving:329,movingStop:0,markerCount:20,first:335,last:354,tinted:true,colors:14,pcm:[7472,27264]});
 for(const t of proof.traces){assert.equal(t.end,Math.min(300,t.qi+10));assert.equal(t.endFrame,1);assert.deepEqual(t.gains,[[330,Math.min(300,t.qi+10),0,10]]);}
 for(const missing of ["stock-konan-up-j/sound-163.wav","stock-konan-up-j/actor.png","stock-light-magic-hit-effects/manifest.json"]){
  const bad=await browser.newPage({serviceWorkers:"block"});await bad.route("**/"+missing+"*",r=>r.abort());await bad.goto(new URL("core/original-stock-konan.mjs",url).href);
  assert(await bad.evaluate(async()=>{const M=await import("./original-stock-konan.mjs"),first=await M.loadOriginalKonanFirstJ(),extra=await M.loadKonanTrainingExtras(undefined,first);const ok=M.isOriginalKonanDownJ(extra.fields.konanDownJ)&&M.isOriginalKonanDownFollow(extra.fields.konanDownFollow)&&!extra.fields.konanUpJ;extra.dispose();first.dispose();return ok;}));await bad.close();
 }
}finally{await browser.close();}
