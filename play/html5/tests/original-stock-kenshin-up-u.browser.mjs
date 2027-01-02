import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",process.env.BVN_PREVIEW_URL).href);
const r=await p.evaluate(async()=>{
const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),U=await import("./stock-kenshin-up-u.mjs"),J=await import("./stock-kenshin-first-j.mjs");
const e=await R.loadOriginalArcadeSecondFighter({id:"kenshin",seat:2,training:true}),h=H.createTrainingCandidateHooks(e),p=e.kenshinUpU,WU={up:true,skill:true};
const mk=(id,slot,x,facing)=>({...A.createLocalStockActor(id,{slot,x,y:570,facing}),qi:0,energy:100,energyMax:100});
const c=(outer,tick=outer)=>({mode:40,stage:S.XIANSHI_STAGE,animation:outer%2===0,actionEnabled:true,tick,outerTick:outer,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}});
const traces=[],counter=[];const compact=(z)=>[z.id,z.sourceFrame,z.kind,z.hpBefore-z.hpAfter,z.hurtVelocity.x||0,z.hurtVelocity.y||0,z.energyCost??null,z.energyAfter??null];
for(const d of [-1,1])for(const gap of [20,40,60,90,120,160,250,450])for(const guard of [false,true]){
 let a=mk("ichigo","p1",500+d*gap,-d),k=mk("kenshin","p2",500,d),freeze=0,tick=0;const rows=[],hits=[];
 for(let t=1;t<260;t++){if(freeze>1){freeze--;continue;}tick++;const w=c(t,tick);a=h.stepActor(a,k,{down:guard},w);k=h.stepActor(k,a,tick===1?WU:{},w);({p1:a,p2:k}=h.pushBodies(a,k,w));const q=h.resolveContacts(a,k,w);a=q.p1;k=q.p2;freeze=q.freeze;hits.push(...q.contacts.map(compact));if(k.kenshinUpU||k.frame===58||k.frame===63||k.frame===64)rows.push([k.frame,k.x,k.y,k.vecX,k.vecY,k.steelBody,k.kenshinUpU?.shadow,k.kenshinUpU?.qiDelta,k.inAir,k.move?.jumpState?.jumpTimes]);if(tick>20&&k.frame===1&&k.active==="move"&&a.active!=="hurt")break;}
 traces.push({d,gap,guard,hits,end:[k.frame,k.qi,k.energy,a.hp,a.energy],key:rows.filter((x,i)=>[444,445,446,447,448,449,451,452,453,454,465,58,63,64].includes(x[0])&&(i===0||rows[i-1][0]!==x[0]))});
}
for(const d of [-1,1])for(const [gap,p1start,upper] of [[29,1,7],[29,1,1],[29,3,1],[29,5,1],[29,7,1],[75,7,1],[75,9,1],[75,11,1],[90,7,1],[90,9,1],[90,11,1],[105,7,1],[105,9,1],[105,11,1]]){
 let a=mk("ichigo","p1",500+d*gap,-d),k=mk("kenshin","p2",500,d),freeze=0,tick=0;const hits=[];let source=null;
 for(let t=1;t<190;t++){if(freeze>1){freeze--;continue;}tick++;const w=c(t,tick);a=h.stepActor(a,k,{attack:tick===p1start},w);k=h.stepActor(k,a,tick===upper?WU:{},w);const prior=k.frame;({p1:a,p2:k}=h.pushBodies(a,k,w));const q=h.resolveContacts(a,k,w);a=q.p1;k=q.p2;freeze=q.freeze;for(const z of q.contacts){hits.push([...compact(z),k.frame,k.energy,k.hp,k.steelBody]);if(z.attacker==="p1")source=prior;}if(tick>20&&k.frame===1&&k.active==="move")break;}
 counter.push({d,gap,p1start,upper,hits,source,end:[k.frame,k.hp,k.energy,k.qi]});
}
const seed=mk("kenshin","p2",500,1),t=mk("ichigo","p1",900,-1);const walking=h.stepActor(seed,t,{right:true},c(1));const walked=h.stepActor(walking,t,WU,c(3));
const same=h.stepActor(seed,t,{...WU,attack:true},c(1));const denials=[U.stepKenshinUpU({...e,kenshinUpU:{...p}},seed,WU,c(1)),U.stepKenshinUpU(e,{...seed,actorSymbol:1411},WU,c(1)),U.stepKenshinUpU(e,seed,WU,{...c(1),mode:20}),U.stepKenshinUpU(e,{...seed,grounded:false,inAir:true},WU,c(1))].every(x=>x===null);
let k=seed;const grants=[];for(let i=1;i<200;i++){const now=k.frame;k=h.stepActor(k,t,now===1||now===164||now===180?{attack:true}:{},c(i));if(k.actionLabel==="砍3"&&k.frame>=202){grants.push([k.frame,J.hasKenshinJ3UpUGrant(k.candidateJ,e.kenshinChain)]);if(k.frame===210){const next=h.stepActor(k,t,WU,c(i+1));grants.push([next.frame,next.kenshinUpU?.source]);break;}}}
let fall=seed;let fromFall=null;for(let i=1;i<200;i++){fall=h.stepActor(fall,t,i===1?WU:{},c(i));if(fall.frame===58&&fall.active==="move"){const receipt={frame:fall.frame,jumpTimes:fall.move.jumpState.jumpTimes,airHitTimes:fall.move.jumpState.airHitTimes,y:fall.y};let jumped=h.stepActor(fall,t,{jump:true},c(i+1));for(let n=i+2;n<i+6&&jumped.move.jumpState.jumpTimes===2;n++)jumped=h.stepActor(jumped,t,{jump:true},c(n));fromFall={receipt,next:[jumped.frame,jumped.move.jumpState.jumpTimes,jumped.move.jumpState.airHitTimes]};break;}}
const origin=mk("kenshin","p2",500,1),foe=mk("ichigo","p1",900,-1);let prep=origin;const denialRows=[];for(let i=1;i<200;i++){prep=h.stepActor(prep,foe,prep.frame===1||prep.frame===164||prep.frame===180?{attack:true}:{},c(i));if(prep.actionLabel==="砍3"&&[202,203,210,211].includes(prep.frame)&&!denialRows.some(q=>q[0]===prep.frame)){const test=U.stepKenshinUpU(e,prep,WU,c(i+1));denialRows.push([prep.frame,test?.frame??null]);}if(prep.frame===211)break;}
const audio=[448,449].map(f=>{let s=p.sound(f);return [s.length,s.numberOfChannels,s.sampleRate,s.getChannelData(0).some(x=>Math.abs(x)>0.001)];});
const exact=[];for(const [f,id,start] of [[448,237,500],[449,60,700]]){const raw=await fetch(new URL("../assets/stock-kenshin-up-u/sound-"+id+".wav",location.href)),pcm=await new OfflineAudioContext(1,1,11025).decodeAudioData(await raw.arrayBuffer()),out=p.sound(f).getChannelData(0);exact.push(out.every((v,i)=>v===pcm.getChannelData(0)[start+i]));}
const G=await import("./stock-steel-glow.mjs"),plain=new OffscreenCanvas(400,400),glow=new OffscreenCanvas(400,400),pose={frame:448,active:"kenshin-up-u",x:200,y:200,facing:1};p.draw(plain.getContext("2d"),pose.frame,pose.x,pose.y,pose.facing);G.createStockActorSteelGlow((ctx,a)=>p.draw(ctx,a.frame,a.x,a.y,a.facing),0xffffff)(glow.getContext("2d"),pose);const op=plain.getContext("2d").getImageData(0,0,400,400).data,og=glow.getContext("2d").getImageData(0,0,400,400).data;let whiteOutside=0;for(let i=0;i<og.length;i+=4)if(!op[i+3]&&og[i+3]&&og[i]===255&&og[i+1]===255&&og[i+2]===255)whiteOutside++;
const canvas=new OffscreenCanvas(800,600),ctx=canvas.getContext("2d");let draws=0;for(let f=444;f<=465;f++)for(let d of [-1,1]){ctx.clearRect(0,0,800,600);if(p.draw(ctx,f,400,300,d)&&ctx.getImageData(330,170,140,200).data.some(x=>x!==0))draws++;}e.dispose();return {traces,counter,walked:[walked.frame,walking.frame],same:same.frame,denials,grants,audio,draws,denialRows,fromFall,exact,whiteOutside};
});console.log(JSON.stringify(r));assert.equal(r.walked[0],444);assert.equal(r.same,274);assert(r.denials);assert.deepEqual(r.audio,[[5260,1,11025,true],[5645,1,11025,true]]);assert.equal(r.draws,44);assert(r.exact.every(Boolean));assert(r.whiteOutside>10);assert(r.traces.some(t=>t.hits.some(h=>h[0]==="zh3"&&h[3]===110)));assert(r.counter.some(t=>t.hits.some(h=>h[2]==="steel"&&h[3]===26)));assert(r.grants.some(g=>g[0]===444&&g[1]===210));
assert.deepEqual(r.denialRows,[[202,null],[203,444],[210,444],[211,null]]); // parity can enter and animate on same callback
assert.equal(r.fromFall.receipt.jumpTimes,2);assert.equal(r.fromFall.receipt.airHitTimes,1);assert.equal(r.fromFall.next[1],1);
for(const d of [-1,1]){
 const t=(gap,guard)=>r.traces.find(x=>x.d===d&&x.gap===gap&&x.guard===guard);
 for(const gap of [90,120]){assert.deepEqual(t(gap,false).hits,[["zh3",452,"hit",110,0,-16,null,null]]);assert.deepEqual(t(gap,true).hits,[["zh3",452,"block",5.5,0,0,22,78]]);assert(Math.abs(t(gap,false).end[1]-23.7)<1e-8);}
 for(const gap of [20,40,60,160,250,450]){assert.deepEqual(t(gap,false).hits,[]);assert(t(gap,false).end[1]===5);}
 for(const x of r.traces.filter(q=>q.d===d)){
 const f=z=>x.key.find(q=>q[0]===z);assert.equal(f(445)[7],5);assert.equal(f(446)[5],true);assert.equal(f(447)[3],12*d);assert.equal(f(447)[6],true);assert.equal(f(452)[4],-30);assert.equal(f(452)[5],false);assert.equal(f(58)[9],2);assert(f(58)[2]<570&&(f(63)??f(64))[2]===570);}
 const ct=(gap,start,up)=>r.counter.find(x=>x.d===d&&x.gap===gap&&x.p1start===start&&x.upper===up);
 for(const [gap,start,up,frame] of [[29,1,7,445],[75,9,1,452]]){const x=ct(gap,start,up);assert.equal(x.source,frame);assert.deepEqual(x.hits[0].slice(0,4),["k1",131,"hit",40]);assert.equal(x.end[1],960);}
 for(const [gap,start,up,frame] of [[29,1,1,448],[75,7,1,451]]){const x=ct(gap,start,up);assert.equal(x.source,frame);assert.deepEqual(x.hits[0].slice(0,4),["k1",131,"steel",26]);assert.equal(x.hits[0][9],84);}
}

}finally{await b.close();}
