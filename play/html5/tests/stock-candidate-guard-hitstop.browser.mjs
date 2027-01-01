import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const root=new URL(process.env.BVN_PREVIEW_URL);
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]});
try{
 const page=await browser.newPage({serviceWorkers:"block"});
 await page.goto(new URL("core/stock-training-candidate-lane.mjs",root).href);
 page.on("console",msg=>{if(msg.type()==="error")console.error(msg.text());});
 await page.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),K=await import("./local-duel-input.mjs"),S=await import("./xianshi-stage.mjs");
  const entry=await R.loadOriginalArcadeSecondFighter({id:"ikkaku",seat:2,training:true});
  if(!entry)throw Error("signed Ikkaku source unavailable");
  const hooks=H.createTrainingCandidateHooks(entry),input=K.bindLocalDuelInput(window),canvas=document.createElement("canvas");canvas.width=900;canvas.height=650;document.body.replaceChildren(canvas);const ctx=canvas.getContext("2d");
  const pcm=b=>[b.length,b.sampleRate,b.numberOfChannels];
  window.begin=(face,energy,rear=false,gap=34)=>{
   window.w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"ikkaku",{...pos,x:pos.slot==="p1"?400:400+gap*face,facing:pos.slot==="p1"?face:rear?face:-face}),hp:1000,hpMax:1000,qi:0,energy:pos.slot==="p1"?100:energy,energyMax:100,energyCooldown:24,fzqi:100})});
   for(let i=0;i<8;i++)window.w=D.stepLocalDuel(window.w,input.sample(),hooks);
   return [w.p2.active,w.p2.frame,w.p2.energy,w.p2.defenseActive];
  };
  window.attack=()=>{
   for(let i=0;i<30;i++){
    window.w=D.stepLocalDuel(window.w,input.sample(),hooks);
    const h=w.contacts.find(h=>h.attacker==="p1"&&h.target==="p2");
    if(h){const {kind,hitType,effectType,hpAfter,energyAfter,sourceFrame}=h;
     ctx.clearRect(0,0,canvas.width,canvas.height);const drawn=H.drawTrainingCandidateActor(entry,ctx,w.p2),pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;let nontransparent=0;for(let k=3;k<pixels.length;k+=4)if(pixels[k])nontransparent++;
     const media={drawn,frame:w.p2.frame,nontransparent,guardPCM:pcm(entry.ikkakuGuardFx.audio),breakPCM:pcm(entry.ikkakuLaunch.impact.audio)};
     return {kind,hitType,effectType,hpAfter,energyAfter,sourceFrame,freeze:w.freeze,tick:w.tick,media};
    }
   }return {missing:true,p2:[w.p2.frame,w.p2.energy,w.p2.defenseActive],p1:w.p1.frame,freeze:w.freeze,tick:w.tick,hpAfter:w.p2.hp};
  };
  window.recover=tick=>{const trace=[],contacts=[];for(let i=0;i<160;i++){window.w=D.stepLocalDuel(window.w,input.sample(),hooks);trace.push([w.freeze,w.tick-tick,w.p2.hp]);contacts.push(...w.contacts);if(i>32&&w.p1.pose==="idle"&&w.p2.pose==="idle"&&!w.freeze)break;}return {trace,contacts:contacts.length,final:[w.p1.pose,w.p2.pose,w.p2.hp,w.p2.energy,w.freeze]};};
 });
 const rows=[];
 for(const face of [1,-1])for(const [energy,rear,gap] of [[7,false,34],[8,false,34],[100,false,34],[100,true,34],[100,false,220]]){
  await page.keyboard.down("ArrowDown");
  const begin=await page.evaluate(([f,e,r,g])=>window.begin(f,e,r,g),[face,energy,rear,gap]);
  await page.keyboard.down("KeyJ");
  const hit=await page.evaluate(()=>window.attack());
  await page.keyboard.up("KeyJ");await page.keyboard.up("ArrowDown");
  const recovery=await page.evaluate(t=>window.recover(t),hit.tick);
  rows.push({face,energy,rear,gap,begin,hit,recovery});
 }
 console.log(JSON.stringify(rows));
 for(const {energy,rear,gap,begin,hit,recovery} of rows){
  assert.equal(begin[0],"ikkaku-guard");
  if(gap>100){assert(hit.missing);assert.equal(hit.hpAfter,1000);assert.equal(hit.freeze,0);}
  else{
   assert.equal(hit.kind,rear?"hit":energy<8?"break":"block");
   assert(hit.media.drawn&&hit.media.nontransparent>0);
   assert.deepEqual(hit.media.guardPCM,[13750,22050,1]);assert.deepEqual(hit.media.breakPCM,[9216,11025,1]);
   assert.equal(hit.hpAfter,rear?960:energy<8?994:998);
   assert.equal(hit.freeze,!rear&&energy<8?30:3);
   assert.equal(recovery.trace[hit.freeze-2][1],0);
   assert.equal(recovery.trace[hit.freeze-1][1],1);
  }
  assert.equal(recovery.contacts,0);assert.deepEqual(recovery.final.slice(0,3),["idle","idle",hit.hpAfter]);assert.equal(recovery.final[4],0);
 }
}finally{await browser.close();}
