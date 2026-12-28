import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-uryuu.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const m=await import("./original-stock-uryuu.mjs"),k=await import("./stock-uryuu-first-j.mjs"),lane=await import("./stock-uryuu-training-arrow.mjs"),combat=await import("./original-uryuu-arrow-combat.mjs"),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const [j,arrow,firstJ,arrowCombat]=await Promise.all([m.loadOriginalUryuuSecondJ(),m.loadOriginalUryuuSecondArrow(),m.loadOriginalUryuuFirstJ(),combat.loadOriginalUryuuArrowCombat()]);
  if(!m.isOriginalUryuuSecondJ(j)||!m.isOriginalUryuuSecondArrow(arrow))throw Error("expected authentic J2 and #99");
  const canvas=document.createElement("canvas");canvas.width=500;canvas.height=240;const ctx=canvas.getContext("2d");
  const seed=facing=>({id:"uryuu",actorSymbol:387,x:250,y:160,facing,pose:"idle",frame:1,vecX:0,vecY:0});
  const first=(facing,frame)=>{let s=k.enterUryuuFirstJ(seed(facing),{attack:true},{alive:true,grounded:true});while(s.frame<frame)s=k.stepUryuuFirstJ(s,{animation:true});return s;};
  const sides=[];
  for(const d of [-1,1]){
   const early=k.stepUryuuFirstJ(first(d,154),{input:{attack:true},chainPack:j});
   const late=k.stepUryuuFirstJ(first(d,161),{input:{attack:true},chainPack:j});
   const wrong=k.stepUryuuFirstJ(first(d,155),{input:{attack:true,up:true},chainPack:j});
   const last=k.stepUryuuFirstJ(first(d,160),{input:{attack:true,skill:true},chainPack:j});if(last.frame!==171)throw Error("original final grant and J priority");
   if(early.frame===171||late.frame===171||wrong.frame===171)throw Error("ungranted source action");
   const src=first(d,155);if(k.stepUryuuFirstJ(src,{input:{attack:true},chainPack:{...j}}).frame===171)throw Error("forged media");
   let a=k.stepUryuuFirstJ(src,{input:{attack:true},chainPack:j}),frames=[],shots=[],cue=[],draws=[];
   if(a.frame!==171||a.vecX!==15*d)throw Error("source entry");
   const x0=a.x;
   for(let n=0;n<50&&a.pose!=="idle";n++){
    const anim=n%2===1;
    ctx.clearRect(0,0,500,240);
    if(!j.draw(ctx,a.frame,250,160,d))throw Error("original J2 actor cel");
    const alpha=ctx.getImageData(0,0,500,240).data;let pixels=0;for(let i=3;i<alpha.length;i+=4)if(alpha[i])pixels++;
    draws.push(pixels);
    a=k.stepUryuuFirstJ(a,{animation:anim});frames.push([a.frame,a.x,a.vecX]);
    if(a.soundFrame)cue.push(a.soundFrame);
    if(a.fire){const q=k.spawnUryuuSecondArrow(j,arrow,a);if(!q||k.spawnUryuuSecondArrow(j,arrow,a))throw Error("owned once");shots.push(q);}
   }
   const q=shots[0],area=arrow.bulletArea(q.x,q.y,q.facing),contact=k.sampleUryuuFirstArrow(arrow,q,area,{animationTick:true,opposingPair:true});
   if(!contact)throw Error("actual original rectangle sample");
   ctx.clearRect(0,0,500,240);arrow.draw(ctx,1,250,80,d);const alpha=ctx.getImageData(0,0,500,240).data;let bands=[];for(let y=0;y<240;y++){let n=0;for(let x=0;x<500;x++)if(alpha[(y*500+x)*4+3])n++;if(n)bands.push(y);}
   let h=contact.arrow,fade=[];while(h){fade.push(h.frame);h=k.stepUryuuFirstArrow(arrow,h,{animation:true});}
   sides.push({d,dx:a.x-x0,frames,draws,cue,shot:{hp:q.hp,hold:q.hold,kind:q.kind},hit:[contact.sourceFrame,contact.hitVO.power,contact.hitVO.hitx],bands,fade,area});
  }
  const entry={id:"uryuu",firstJ,arrowCombat,uryuuJ2:j,uryuuArrow2:arrow};
  const shotCredit=(hp)=>{
   let a=k.stepUryuuFirstJ(first(-1,155),{input:{attack:true},chainPack:j});while(!a.fire)a=k.stepUryuuFirstJ(a,{animation:true});
   const victim={...createLocalStockActor("ichigo",{x:a.x-65,y:160,facing:1,slot:"p1"}),cachedBodyFrame:1,hp,hpMax:1000,qi:0};
   let pair={p1:victim,p2:{...a,slot:"p2",qi:0,candidateJ:a},contacts:[],freeze:0};
   for(let n=0;n<30;n++){pair=lane.advanceUryuuTrainingArrows(entry,{...pair,contacts:[],freeze:0},{animation:true,stage,mode:40},{sourceOwner:n===0?pair.p2:null});if(pair.contacts.length)break;}
   return {hp:pair.p1.hp,qi:[pair.p1.qi,pair.p2.qi],contacts:pair.contacts.map(h=>h.id)};
  };
  const credits=[shotCredit(1000),shotCredit(30)],pcm=[j.sound(173),j.sound(180)].map(v=>[v.sampleRate,v.numberOfChannels,v.length]);j.dispose();arrow.dispose();firstJ.dispose();arrowCombat.dispose();return {sides,pcm,credits};
 });
 assert.deepEqual(proof.pcm,[[22050,1,10054],[22050,1,9868]]);assert.deepEqual(proof.credits,[{hp:960,qi:[3.2,4],contacts:["k2"]},{hp:30,qi:[0,0],contacts:[]}]);
 for(const a of proof.sides){assert.equal(a.dx,41.25*a.d);assert.deepEqual(a.cue,[173,180]);assert.deepEqual(a.shot,{hp:100,hold:30,kind:"k2"});assert.deepEqual(a.hit,[180,40,6]);assert.deepEqual(a.fade,[5,6,7,8]);assert(a.draws.every(n=>n>0));assert(a.bands.some((v,i)=>i&&v-a.bands[i-1]>1));assert.equal(a.area.height,19.513687133789062);}
 for(const [path,loader] of [["stock-uryuu-j2/actor.png","loadOriginalUryuuSecondJ"],["stock-uryuu-j2/sound-98.wav","loadOriginalUryuuSecondJ"],["stock-uryuu-j1/sound-73.wav","loadOriginalUryuuSecondJ"],["stock-uryuu-arrow2/manifest.json","loadOriginalUryuuSecondArrow"],["stock-uryuu-arrow/actor.png","loadOriginalUryuuSecondArrow"]]){
  const q=await b.newPage({serviceWorkers:"block"});await q.route("**/"+path,r=>r.abort());await q.goto(new URL("core/original-stock-uryuu.mjs",url).href);assert.equal(await q.evaluate(async name=>await (await import("./original-stock-uryuu.mjs"))[name]()===null,loader),true);await q.close();
 }
 console.log(JSON.stringify({pcm:proof.pcm,credits:proof.credits,sides:proof.sides.map(a=>({d:a.d,dx:a.dx,cue:a.cue,shot:a.shot,hit:a.hit,draws:a.draws.length,bands:a.bands,fade:a.fade,area:a.area})),missing:5}));
}finally{await b.close();}
