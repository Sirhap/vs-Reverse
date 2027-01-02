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
  for(const d of [-1,1])for(const qi of [0,298]){
   const target=mk("ichigo","p1",500+300*d,-d,0);let a=mk("konan","p2",500,d,qi);let rows=[];
   for(let world=1;world<100;world++){
    const c={stage,mode:40,tick:world,outerTick:world,actionEnabled:true,animation:world%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
    a=h.stepActor(a,target,{skill:world===1},c);rows.push([a.frame,a.qi,a.vecX,a.candidateJ?.qiDelta??0]);
   }
   traces.push({d,qi,end:a.qi,gains:rows.filter(r=>r[3]),endFrame:a.frame});
  }
  const seed={id:"konan",actorSymbol:561,x:100,y:570,facing:1,pose:"idle",frame:1,vecX:0,vecY:0};
  const {konanGroundU:uPack,konanDownJ:downPack,konanUpJ:upPack,konanJ2:chainPack,konanJ3:thirdPack}=e,opt={alive:true,grounded:true,uPack,downPack,upPack},u={skill:true};
  const valid=K.enterKonanFirstJ(seed,u,opt),moving=K.enterKonanFirstJ({...seed,pose:"walk",frame:16,vecX:10},{...u,right:true},{...opt,fromWalk:true});
  const reject=[K.enterKonanFirstJ(seed,u,{...opt,uPack:downPack}),K.enterKonanFirstJ(seed,u,{...opt,grounded:false}),K.enterKonanFirstJ(seed,{...u,up:true},opt),K.enterKonanFirstJ(seed,{...u,down:true},opt),K.enterKonanFirstJ({...seed,actorSymbol:777},u,opt)].every(q=>q===null);
  const opts={chainPack,thirdPack,downPack,upPack,uPack},J={attack:true},advance=(s,f)=>{while(s.frame<f)s=K.stepKonanFirstJ(s,{animation:true});return s;};
  const starts={third:()=>advance(K.stepKonanFirstJ(advance(K.stepKonanFirstJ(advance(K.enterKonanFirstJ(seed,J,opt),169),{...opts,input:J}),199),{...opts,input:J}),225),down:()=>K.enterKonanFirstJ(seed,{attack:true,down:true},opt),up:()=>K.enterKonanFirstJ(seed,{attack:true,up:true},opt)};
  const bounds=Object.fromEntries([["third",238,239,246,247],["down",276,277,281,282],["up",354,355,363,364]].map(([name,...fs])=>[name,fs.map(f=>K.stepKonanFirstJ(advance(starts[name](),f),{...opts,input:u}).frame)]));
  const frozen=advance(starts.down(),277),blocked=K.stepKonanFirstJ(frozen,{...opts,input:u,worldRan:false})===frozen,wrong=K.stepKonanFirstJ(frozen,{...opts,input:{...u,up:true}}).frame===277;
  const markers=Array.from({length:38},(_,i)=>390+i).filter(f=>uPack.attackArea(f,0,0,1));
  const first=uPack.attackArea(398,0,0,1),last=uPack.attackArea(414,0,0,1),mirrored=uPack.attackArea(414,0,0,-1),meta=await (await fetch("../assets/stock-konan-ground-u/manifest.json")).json();
  const im=await createImageBitmap(await(await fetch("../assets/stock-konan-ground-u/actor.png")).blob()),c=document.createElement("canvas");c.width=im.width;c.height=im.height;const ctx=c.getContext("2d");ctx.drawImage(im,0,0);
  const tinted=Object.keys(meta.rgbAdds).every(id=>{const [x,y,w,h]=meta.cells[id],p=ctx.getImageData(x,y,w,h).data;let opaque=0;for(let i=0;i<p.length;i+=4)if(p[i+3]===255){opaque++;if(p[i+1]!==255||p[i+2]!==255)return false;}return opaque>0;});im.close();
  const pins={bounds,reject,blocked,wrong,start:valid?.frame,moving:moving?.frame,movingStop:moving?.vecX,markerCount:markers.length,first:markers[0],last:markers.at(-1),delta:Math.round(last.x-first.x),mirror:Math.abs(mirrored.x+last.x+last.width)<.00001,tinted,colors:Object.keys(meta.rgbAdds).length,pcm:[392,398].map(f=>uPack.sound(f).length),shared:uPack.sound(398)===thirdPack.sound(231),hit:K.readKonanGroundUHitVO(uPack,valid)};
  e.dispose();return {traces,pins};
 });
 console.log(JSON.stringify(proof));
 assert.deepEqual(proof.pins,{bounds:{third:[238,390,390,247],down:[276,390,390,282],up:[354,390,390,364]},reject:true,blocked:true,wrong:true,start:390,moving:390,movingStop:0,markerCount:17,first:398,last:414,delta:252,mirror:true,tinted:true,colors:25,pcm:[10939,8261],shared:true,hit:{id:"zh1",power:80,hitType:5,hitx:4,hity:-6,hurtTime:400,hurtType:1,isBreakDef:false}});
 for(const t of proof.traces){assert.equal(t.end,Math.min(300,t.qi+5));assert.equal(t.endFrame,1);assert.deepEqual(t.gains,[[391,Math.min(300,t.qi+5),0,5]]);}
 for(const missing of ["stock-konan-ground-u/sound-197.wav","stock-konan-ground-u/actor.png","garra-effects/hit-type5.png"]){
  const bad=await browser.newPage({serviceWorkers:"block"});await bad.route("**/"+missing+"*",r=>r.abort());await bad.goto(new URL("core/original-stock-konan.mjs",url).href);
  assert(await bad.evaluate(async()=>{const M=await import("./original-stock-konan.mjs"),first=await M.loadOriginalKonanFirstJ(),extra=await M.loadKonanTrainingExtras(undefined,first);const ok=M.isOriginalKonanDownJ(extra.fields.konanDownJ)&&M.isOriginalKonanDownFollow(extra.fields.konanDownFollow)&&M.isOriginalKonanUpJ(extra.fields.konanUpJ)&&!extra.fields.konanGroundU;extra.dispose();first.dispose();return ok;}));await bad.close();
 }
}finally{await browser.close();}
