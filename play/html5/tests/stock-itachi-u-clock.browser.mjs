// Original #566 neutral U and the independent #61 timeline.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),url=new URL(process.env.BVN_PREVIEW_URL),external=[];
 assert(["localhost","127.0.0.1"].includes(url.hostname));
 await p.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():(external.push(r.request().url()),r.abort()));
 await p.goto(new URL("core/original-stock-itachi.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const M=await import("./original-stock-itachi.mjs"),pack=await M.loadOriginalItachiNeutralU();
  if(!M.isOriginalItachiNeutralU(pack)||M.isOriginalItachiChain(pack)||M.isOriginalItachiNeutralU({...pack}))throw Error("independent actor source");
  const {enterItachiU:enter,stepItachiU:step,advanceItachiFire:fire,collideItachiFire:hit}=await import("./stock-itachi-neutral-u.mjs");
  const stage={left:-2000,right:2000,bottom:600,playerBottom:570},out=[];
  for(const d of [-1,1]){
   const a={id:"itachi",actorSymbol:566,active:"move",pose:"idle",frame:1,actionState:0,alive:true,grounded:true,x:300,y:570,facing:d,vecX:0,vecY:0};
   const skill={skill:true};
   let s=enter(pack,a,skill),qs=[],gain=0,spawn,hitShot;
   if(!s||step(pack,s,{worldRan:false})!==s||step(pack,{...s},{})||enter({...pack},a,skill)||
      enter(pack,a,{...skill,up:true})||enter(pack,{...a,grounded:false},skill)||
      enter(pack,{...a,pose:"walk",frame:13,vecX:10*d},skill)?.x!==300+5*d)throw Error("admission");
   const cues=[],trace=[],fade=[];
   for(let tick=1;tick<=140;tick++){
    const c={tick,stage,animation:tick%2===0};
    if(s?.pose==="attack"){
     s=step(pack,s,c);gain+=s.qiDelta;
     if(s.soundFrame)cues.push(s.soundFrame);
     if(s.frame===376&&c.animation&&(s.x!==300-15*d||s.vecX!==-15*d))throw Error("moveOnce");
     if(s.frame>=382&&s.frame<400&&(s.vecX!==-.7*d||s.dampingX!==-.4))throw Error("negative damping");
     if(s.frame===392&&s.actionState!==40)throw Error("endAct");
    }
    qs=fire(pack,qs,s,c);const q=qs[0];
    if(qs.length>1||!!q!==(tick>=20&&tick<139))throw Error("lifetime "+tick);
    if(q&&c.animation)trace.push(q.frame);
    if(hitShot&&c.animation){hitShot=fire(pack,[hitShot],null,c)[0];if(hitShot)fade.push([hitShot.frame,hitShot.x]);}
    if(tick===20){
     const t={slot:"p1",body:{left:q.x-100,top:470,right:q.x+100,bottom:570},canBeHit:true};
     const h=hit(pack,q,t,c);
     const rect=pack.fireMarker(1).rect,left=q.x+rect.x*d-(d<0?rect.width:0),edge=left+rect.width;
     const grazing=dx=>hit(pack,q,{...t,body:{...t.body,left:edge+dx}},c);
     if(grazing(0)||grazing(.001)||!grazing(-.001)||h.shot.velocity!==d||
        hit(pack,q,{...t,isTouchSide:true},c).shot.velocity!==d*.5)throw Error("edge or hit speed");
     if(!h||hit(pack,{...q},t,c)||hit(pack,h.shot,t,c)||hit(pack,q,t,{...c,animation:false})||
        hit(pack,q,{...t,body:{...t.body,top:560}},c))throw Error("contact");
     hitShot=h.shot;fade.push([hitShot.frame,hitShot.x]);
     spawn=[q.x,q.y,q.velocity,q.ttl,h.gain,h.hit.hitVO];
    }
   }
   out.push({d,gain,cues,end:s.x,frame:s.frame,spawn,trace,fade});
  }
  pack.dispose();return out;
 });
 for(const {d,gain,cues,end,frame,spawn,trace,fade} of result){
  assert.equal(gain,5);assert.deepEqual(cues,[374,382]);assert.equal(frame,1);
  assert(Math.abs(end-(300-d*(15+57+36*.35)))<1e-8);
  assert.deepEqual(spawn,[300-72*d+14.5*d+.4+7.5*d,512,d*15,119,7,{id:"zh1",power:70,hitType:6,hitx:7,hity:0,hurtTime:0,hurtType:1,isBreakDef:false}]);
  assert.deepEqual(trace,Array.from({length:60},(_,i)=>1+(i+1)%6));
  assert.deepEqual(fade,[8,9,10,11,12].map(f=>[f,spawn[0]]));
 }
 assert.deepEqual(external,[]);console.log(JSON.stringify(result));
}finally{await b.close();}
