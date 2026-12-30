import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-karin.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const S=await import("./original-stock-karin.mjs"),N=await import("./stock-karin-neutral-bisha.mjs"),C=await import("./stock-karin-super-bisha.mjs"),n=await S.loadOriginalKarinNeutralBisha(),c=await S.loadOriginalKarinSuperBisha();
  const base={id:"karin",actorSymbol:425,slot:"p2",pose:"idle",active:"move",frame:1,cachedBodyFrame:1,alive:true,grounded:true,inAir:false,actionState:0,x:500,y:570,facing:1,vecX:0,qi:300};
  const target={...base,id:"ichigo",actorSymbol:642,slot:"p1",x:750,y:440,grounded:true,facing:-1,hitGap:0};
  const denied=N.enterKarinNeutralBisha(n,{...base,qi:99},{super:true})===null&&C.enterKarinSuperBisha(c,{...base,qi:299},{super:true,down:true})===null;
  const cases=[];
  for(const facing of [-1,1]){
   let s=N.enterKarinNeutralBisha(n,{...base,facing},{super:true}),fire,clock=[];
   while(s.phase!=="idle"){if(s.fire){fire=N.spawnKarinNeutralAttacker(n,s,{...s,slot:"p2"},target,44);if(N.spawnKarinNeutralAttacker(n,s,{...s,slot:"p2"},target,44))throw Error("duplicate");}if(s.cues.length||s.frame===580||s.frame===623||s.frame===635)clock.push([s.frame,s.casterOnly,s.cues,s.actionState]);s=N.stepKarinNeutralBisha(n,s,{animation:true,worldRan:!s.casterOnly});}
   const initial=[fire.x,fire.y,fire.facing],hits=[],whiffs=[];let t=fire;
   while(t){const area=n.attackerArea(t.frame,t.x,t.y,t.facing),h=area&&N.sampleKarinNeutralAttacker(n,t,target,area,{animation:true});if(h){hits.push([t.frame,h.hitVO.power,h.hitVO.hitType]);if(!N.sampleKarinNeutralAttacker(n,t,target,{...area,x:area.x+area.width+.001},{animation:true}))whiffs.push(t.frame);}t=N.advanceKarinNeutralAttacker(n,t,{animation:true});}
   cases.push({initial,clock,hits,whiffs});
  }
  let s=C.enterKarinSuperBisha(c,base,{super:true,down:true}),first,token,firstHit;
  while(s.frame<866)s=C.stepKarinSuperBisha(c,s,{animation:true,worldRan:!s.casterOnly});
  first=C.spawnKarinSuperAttacker(c,s,{...s,slot:"p2"},target,10);
  let f=first;while(f.frame<3)f=C.advanceKarinSuperAttacker(c,f,{animation:true});
  firstHit=C.sampleKarinSuperAttacker(c,f,target,c.attackerArea(f.frame,f.x,f.y,f.facing),{animation:true});
  const rejectBlocked=C.confirmKarinSuperHit(c,s,firstHit,{kind:"block",id:"cbs1",target:"p1",detachedSymbol:309})===null;
  token=C.confirmKarinSuperHit(c,s,firstHit,{kind:"hit",id:"cbs1",target:"p1",detachedSymbol:309});if(!token)throw Error("real sample token refused");
  let blocked=s;while(blocked.frame<873)blocked=C.stepKarinSuperBisha(c,blocked,{animation:true,confirmation:token,targetHurtId:null});
  let other=C.enterKarinSuperBisha(c,base,{super:true,down:true});while(other.frame<873)other=C.stepKarinSuperBisha(c,other,{animation:true,worldRan:!other.casterOnly,confirmation:token,targetHurtId:"cbs1"});
  while(s.frame<884)s=C.stepKarinSuperBisha(c,s,{animation:true,confirmation:token,targetHurtId:"cbs1"});
  const routed=s.frame===884;while(s.frame<897)s=C.stepKarinSuperBisha(c,s,{animation:true});
  const second=C.spawnKarinSuperAttacker(c,s,{...s,slot:"p2"},target,11);
  const move=C.advanceKarinSuperAttacker(c,second,{animation:true,target,body:null}),nextX=move.x+12.5,check=c.attacker2Area(2,"hitmc",nextX,move.y,move.facing);
  const contacted=C.advanceKarinSuperAttacker(c,move,{animation:true,target,body:check});let travelling=move;for(let j=0;j<8;j++)travelling=C.advanceKarinSuperAttacker(c,travelling,{animation:true,target,body:{x:-10000,y:0,width:1,height:1}});
  const hits=[],cues=[];let d=contacted;while(d){const name=d.frame<7?"cbs2atm":"cbsatm",area=c.attacker2Area(d.frame,name,d.x,d.y,d.facing),h=area&&C.sampleKarinSuperAttacker(c,d,target,area,{animation:true});if(h)hits.push([d.frame,h.hitVO.id,h.hitVO.power,h.hitVO.hitType]);if(d.cue)cues.push(d.cue);d=C.advanceKarinSuperAttacker(c,d,{animation:true,target});}
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;const ctx=canvas.getContext("2d");let draws=0;const original=ctx.drawImage.bind(ctx);ctx.drawImage=function(...v){if(this.globalCompositeOperation==="lighten")draws++;return original(...v);};n.drawAttacker(ctx,3,200,300,1);c.drawAttacker(ctx,5,400,300,-1);c.drawAttacker2(ctx,25,300,300,1,1);
  const px=ctx.getImageData(0,0,800,600).data;let visible=0;for(let i=3;i<px.length;i+=4)if(px[i])visible++;
  const mix=await(async()=>{const a=c.sound(897),b=c.sound(8971),o=new OfflineAudioContext(1,Math.max(a.length,b.length),a.sampleRate);for(const q of [a,b]){const s=o.createBufferSource();s.buffer=q;s.connect(o.destination);s.start();}const z=await o.startRendering();let overlap=0;for(let i=0;i<Math.min(a.length,b.length);i++)if(a.getChannelData(0)[i]&&b.getChannelData(0)[i])overlap++;return [z.length,z.sampleRate,overlap];})();
  return {denied,cases,super:{first:[first.x,first.y,firstHit.hitVO.power,firstHit.hitVO.hitType],rejectBlocked,blocked:blocked.frame,other:other.frame,routed,second:[second.x,second.y],move:[move.frame,move.vecX],contacted:[contacted.frame,contacted.x,contacted.vecX],travel:[travelling.frame,travelling.stopped,travelling.vecX],hits,cues,draws,visible,mix}};
 });
 assert(r.denied);for(const x of r.cases){assert.deepEqual(x.initial.slice(0,2),[750,431.3]);assert.deepEqual(x.hits,[[3,230,5],[4,230,5],[5,230,5]]);assert.deepEqual(x.whiffs,[3,4,5]);}
 const q=r.super;assert.equal(q.first[0],750);assert(Math.abs(q.first[1]-539.1)<1e-9);assert.deepEqual(q.first.slice(2),[50,5]);assert(q.rejectBlocked&&q.routed);assert.equal(q.blocked,873);assert.equal(q.other,873);
 assert(Math.abs(q.second[0]-497.15)<1e-9&&Math.abs(q.second[1]-538)<1e-9);assert.deepEqual(q.move,[2,25]);assert.deepEqual(q.contacted,[5,750,0]);assert.deepEqual(q.travel,[4,true,25]);assert.deepEqual(q.hits,[[5,"cbs2",50,6],[6,"cbs2",50,6],[25,"cbs",350,7],[26,"cbs",350,7],[27,"cbs",350,7]]);assert.deepEqual(q.cues,[37724]);assert(q.draws>=3&&q.visible>1000&&q.mix[2]>1000);
 console.log(JSON.stringify(r));
}finally{await b.close();}
