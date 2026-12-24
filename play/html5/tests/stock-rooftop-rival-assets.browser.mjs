import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-rooftop-rival-first-j.mjs",url).href);
 const rows=await p.evaluate(async()=>{
   const {loadOriginalArcadeSecondFighter,isOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs");
   const {enterRooftopRivalFirstJ,stepRooftopRivalFirstJ,sampleRooftopRivalFirstJContact,readRooftopRivalFirstJHitVO}=await import("./stock-rooftop-rival-first-j.mjs");
   const {readStockFirstJFrame}=await import("./stock-first-j.mjs");
   const {readArcadeRooftopNeutralGrant}=await import("./stock-arcade-candidate-ai.mjs");
   const {STOCK_WALK_PROFILES,advanceStockWalkPosition}=await import("./stock-walk.mjs");
   const canvas=document.createElement("canvas");canvas.width=320;canvas.height=220;
   const ctx=canvas.getContext("2d"),count=()=>{const a=ctx.getImageData(0,0,320,220).data;let n=0;for(let i=3;i<a.length;i+=4)if(a[i])n++;return n;};
   const out={};
   for(const [id,start,sound,hitFrame,dashHidden,dashBody,guard,hurt,win] of [
       ["temari",178,180,180,32,41,954,978,1141],["killerbee",146,147,147,24,30,1000,1018,1182]]){
     const entry=await loadOriginalArcadeSecondFighter({id,seat:2});
     if(!isOriginalArcadeSecondFighter(entry,id))throw Error(id+" signed pack load");
     const profile=STOCK_WALK_PROFILES[id],walk={id,actorSymbol:profile.sprite,pose:"walk",frame:12,
       x:100,y:200,vecX:profile.speed,vecY:0,facing:1};
     const moved=advanceStockWalkPosition(walk);
     let a=enterRooftopRivalFirstJ(moved,{attack:true},{alive:true,grounded:true,fromWalk:true});
     if(!a)throw Error("walk entry");
     const initial=[a.frame,a.x,a.vecX,a.dampingX];
     const frames=[],positions=[],amps=[],drawn=[];let found=null;
     while(a.pose!=="idle"){
       const next=stepRooftopRivalFirstJ(a,{animation:true});
       a=next;frames.push(a.frame);positions.push(a.x);
       if(a.soundFrame){const b=entry.firstJ.sound(a.soundFrame);amps.push([a.soundFrame,b.length,b.sampleRate]);}
       if(a.pose==="attack"){
         ctx.clearRect(0,0,320,220);if(!entry.firstJ.draw(ctx,a.frame,150,190,1))throw Error("source cel missing");

         if(!count())throw Error("invisible normal J body art");drawn.push(a.frame);
       }
       if(a.frame===hitFrame){
         const box=entry.firstJ.attackArea(a.frame,a.x,a.y,a.facing),local=readStockFirstJFrame("ichigo",1).body;
         const t={id:"ichigo",actorSymbol:642,alive:true,grounded:true,frame:1,cachedBodyFrame:1,actionState:0,
           x:box.x+box.width-local.x,y:a.y,facing:1};
         const opt={animationTick:true,opposingPair:true};
         found=[sampleRooftopRivalFirstJContact(entry.firstJ,a,{...t,x:t.x},opt)===null,
           sampleRooftopRivalFirstJContact(entry.firstJ,a,{...t,x:t.x-.001},opt)?.hitVO,
           sampleRooftopRivalFirstJContact(entry.firstJ,a,{...t,x:t.x+.001},opt)===null,
           readRooftopRivalFirstJHitVO({...entry.firstJ},a)===null];
       }
     }
     const visible=[];
     for(const fr of [entry.dash.first,dashHidden,dashBody]){
       ctx.clearRect(0,0,320,220);const ok=entry.dash.draw(ctx,{frame:fr,x:150,y:190,facing:1});
       visible.push([fr,ok,count(),!!entry.dash.body({frame:fr,x:150,y:190,facing:1})]);
     }
     const poses=[];
     for(const fr of [guard,hurt,win]){
       ctx.clearRect(0,0,320,220);const ok=entry.reactions.draw(ctx,fr,150,190,1,0);poses.push([fr,ok,count()]);
     }
     const role=readArcadeRooftopNeutralGrant(id,"attack");
     out[id]={initial,frames,positions,amps,drawn,found,visible,poses,role,foot:profile.footstepFrames,
       opening:[entry.start,entry.idle],faces:["small","big","bar","win"].map(r=>[entry.face(r).width,entry.face(r).height]),cue:entry.dash.cue??entry.dash.launch};
     entry.dispose();if(isOriginalArcadeSecondFighter(entry))throw Error("retired pack");
   }
   return out;
 });
 for(const [id,start,sound,power,hitx,entryX,raw,ampRate] of [["temari",178,180,30,3,104.5,4.5,44100],["killerbee",146,147,20,3,105.5,0,44100]]){
   const r=rows[id];assert.deepEqual(r.initial.slice(0,3),[start,entryX,raw]);assert.equal(r.positions[0],entryX);
   assert.equal(r.frames[0],start+1);assert.equal(r.frames.at(-1),1);assert.equal(r.amps.length,1);assert.equal(r.amps[0][0],sound);assert.equal(r.amps[0][2],ampRate);
   assert.equal(r.role.frame,start);assert.deepEqual(r.found.map((v,i)=>i===1?v.power:v),[true,power,true,true]);assert.equal(r.found[1].hitx,hitx);
   assert.equal(r.visible[1][1],true);assert.equal(r.visible[1][2],0);assert.equal(r.visible[1][3],false);assert(r.visible[2][2]>0&&r.visible[2][3]);
   assert(r.poses.every(a=>a[1]&&a[2]>0));assert.deepEqual(r.faces,[[50,48],[245,62],[102,64],[300,250]]);
 }
 assert.deepEqual(rows.temari.opening,[1051,1098]);assert.equal(rows.temari.cue,27);assert.deepEqual(rows.killerbee.opening,[1109,1163]);assert.equal(rows.killerbee.cue,24);
 console.log(JSON.stringify(rows));
}finally{await browser.close();}
