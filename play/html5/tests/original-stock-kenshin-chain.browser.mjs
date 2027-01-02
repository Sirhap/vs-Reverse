import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-kenshin.mjs",process.env.BVN_PREVIEW_URL).href);
 const result=await p.evaluate(async()=>{
  const {loadOriginalKenshinChain}=await import("./original-stock-kenshin.mjs"),J=await import("./stock-kenshin-first-j.mjs");
  const pack=await loadOriginalKenshinChain();if(!pack)throw Error("missing chain");
  const advance=(s,input={},animation=true,chainPack=pack)=>J.stepKenshinFirstJ(s,{input,animation,chainPack});
  const all=[];
  for(const facing of [1,-1]){
   const idle={id:"kenshin",actorSymbol:618,x:400,y:570,vecX:0,vecY:0,facing,frame:1,pose:"idle"};
   let j1=J.enterKenshinFirstJ(idle,{attack:true},{alive:true,grounded:true}),rows=[j1];
   while(j1.frame!==171&&j1.frame!==1){j1=advance(j1);rows.push(j1);}
   const inputs=[163,164,167,168].map(f=>advance(rows.find(r=>r.frame===f),{attack:true},false).frame);
   const j2=advance(rows.find(r=>r.frame===164),{attack:true},false),second=[j2];let a=j2;
   while(a.frame!==1){a=advance(a);second.push(a);}
   const follow=[179,180,185,186].map(f=>advance(second.find(r=>r.frame===f),{attack:true},false).frame);
   const j3=advance(second.find(r=>r.frame===180),{attack:true},false),third=[j3];a=j3;
   while(a.frame!==1){a=advance(a);third.push(a);}
   const boxes=[...second,...third].filter(r=>r.frame!==1).map(r=>[r.frame,pack.attackArea(r.frame,400,570,facing)]);
   const allow=second.find(r=>r.frame===176),heavy=third.find(r=>r.frame===197);
   const copy=J.readKenshinFirstJHitVO(pack,{...allow});
   const target={id:"ichigo",actorSymbol:642,x:allow.x+20*facing,y:570,facing:-facing,alive:true,grounded:true,frame:1,cachedBodyFrame:1,actionState:0,canBeHit:true,hitGap:0};
   const contact=J.sampleKenshinFirstJContact(pack,allow,target,{animationTick:true,opposingPair:true});
   const outside=J.sampleKenshinFirstJContact(pack,allow,{...target,x:allow.x+150*facing},{animationTick:true,opposingPair:true});
   const wrongSide=J.sampleKenshinFirstJContact(pack,allow,target,{animationTick:true,opposingPair:false});
   all.push({facing,inputs,follow,damage:[J.readKenshinFirstJHitVO(pack,allow),J.readKenshinFirstJHitVO(pack,heavy)],
    boxes:boxes.filter(([,a])=>a),contact:contact?.hitVO.power,outside:outside===null,wrongSide:wrongSide===null,closed:[second.find(r=>r.frame===186).actionState,third.find(r=>r.frame===211).actionState],
    velocity:[second.find(r=>r.frame===175).vecX,j3.vecX],wrong:copy===null&&advance(rows.find(r=>r.frame===164),{attack:true},false,{}).frame===164,
    blocked:advance(second.find(r=>r.frame===180),{attack:true,up:true},false).frame,
    voices:[...second,...third].filter(r=>r.soundFrame!=null).map(r=>r.soundFrame),shine:third.filter(r=>r.shine).map(r=>r.frame)});
  }
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;const ctx=canvas.getContext("2d",{willReadFrequently:true});
  const painted=[];for(const f of [...Array.from({length:18},(_,i)=>174+i),...Array.from({length:25},(_,i)=>194+i)]){
   ctx.clearRect(0,0,800,600);if(!pack.draw(ctx,f,400,570,1))throw Error("signed frame "+f);
   painted.push(ctx.getImageData(0,0,800,600).data.some((v,i)=>i%4===3&&v>0));
  }
  const cues=[175,195,198].map(f=>{const x=pack.sound(f);return [x.length,x.numberOfChannels,x.getChannelData(0).some(v=>v!==0)];});
  pack.dispose();return {all,cues,painted:painted.filter(Boolean).length};
 });
 for(const a of result.all){
  assert.deepEqual(a.inputs,[163,174,174,168]);assert.deepEqual(a.follow,[179,194,194,186]);
  assert.deepEqual(a.damage.map(v=>[v.power,v.hitType,v.hity,v.hurtTime]),[[30,1,0,400],[60,6,-8,600]]);
  assert.deepEqual(a.boxes.map(([f])=>f),[176,177,197,198]);assert.equal(a.contact,30);assert(a.outside&&a.wrongSide);assert.deepEqual(a.closed,[40,40]);
  assert(a.velocity.every(x=>Math.abs(x-a.facing*9.6)<1e-8));assert(a.wrong&&a.blocked===180);
  assert.deepEqual(a.voices,[175,195,198]);assert.deepEqual(a.shine,[197]);
 }
 result.all[0].boxes.forEach(([,r],i)=>{const l=result.all[1].boxes[i][1];assert(Math.abs(r.x+l.x+l.width-800)<1e-8);});
 assert.deepEqual(result.cues,[[8064,1,true],[5111,1,true],[4130,2,true]]);assert.equal(result.painted,43);
 console.log(JSON.stringify(result));
}finally{await b.close();}
