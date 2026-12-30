import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-yin-first-j.mjs",base).href);
 const result=await p.evaluate(async()=>{
  const {loadOriginalYinChain,loadOriginalYinFirstJ}=await import("./original-stock-yin.mjs"),S=await import("./stock-yin-first-j.mjs");
  const [chain,first]=await Promise.all([loadOriginalYinChain(),loadOriginalYinFirstJ()]);if(!chain||!first)throw Error("source chain missing");
  const out=[];for(const face of [-1,1]){
   const a={id:"yin",actorSymbol:435,pose:"idle",frame:1,x:100,y:570,facing:face,vecX:0,vecY:0};
   const enter=()=>S.enterYinFirstJ(a,{attack:true},{alive:true,grounded:true});
   let s=enter(),j={attack:true},states=[],seq=[],cues=[];
   function advance(to){
    while(s.frame<to){s=S.stepYinFirstJ(s,{chainPack:chain,animation:true});if(s.soundFrame)cues.push(s.soundFrame);}
    if(s.frame!==to)throw Error("bad timeline "+s.frame+" expect "+to);
   }
   advance(153);states.push([s.frame,s.vecX,s.dampingX]);
   // Earlier J at F155 must not bypass the explicit F156 script.
   advance(155);s=S.stepYinFirstJ(s,{chainPack:chain,input:j});if(s.actionLabel!=="砍1"||s.frame!==155)throw Error("early input");
   const frozen=S.stepYinFirstJ(s,{chainPack:chain,input:j,animation:true,worldRan:false})===s;
   for(const [grant,start,move,mark,expected,stop,nextGrant] of [[156,180,182,182,"k2",193,188],[188,206,208,208,"k3",220,214],[214,232,235,236,"k4",252,245],[245,266,270,270,"k5",276,null]]){
    advance(grant);
    const permissions=["down-j","up-j","neutral-bisha","upper-bisha","super-bisha","jump","dash"].filter(k=>S.hasYinChainGrant(s,k));
    const before=s.frame,x=s.x,previous=s.vecX;s=S.stepYinFirstJ(s,{chainPack:chain,input:j});
    seq.push({before,grant:permissions,entry:s.frame,velocity:s.vecX,delta:s.x-x,spent:previous*.5});
    advance(move);states.push([s.frame,s.vecX,s.dampingX]);
    advance(mark);const vo=S.readYinChainHitVO(chain,s);if(!vo||chain.attackId(s.frame)!==expected||!chain.attackArea(s.frame,s.x,s.y,face))throw Error("source contact missing");
    states.at(-1).push(vo.id,vo.power,vo.hitType,vo.hitx,vo.hity,vo.hurtTime,vo.hurtType);
    if(S.readYinChainHitVO(chain,{...s})!==null||S.readYinChainHitVO({...chain},s)!==null)throw Error("forged source permission");
    if(nextGrant===null){advance(stop);if(S.hasYinChainGrant(s,"dash")||s.actionState!==40)throw Error("terminal source grant");while(s.pose!=="idle")s=S.stepYinFirstJ(s,{chainPack:chain,animation:true,input:j});}
   }
   let late=enter();while(late.frame<162)late=S.stepYinFirstJ(late,{chainPack:chain,animation:true});
   late=S.stepYinFirstJ(late,{chainPack:chain,input:j});if(late.actionLabel!=="砍1")throw Error("late chain");
   let un=enter();while(un.frame<156)un=S.stepYinFirstJ(un,{animation:true});un=S.stepYinFirstJ(un,{chainPack:{...chain},input:j});
   if(un.pose!=="handoff"||S.readYinChainHitVO(chain,un)!==null)throw Error("unsigned handoff");
   out.push({face,states,seq,cues,frozen,final:[s.frame,s.pose,s.vecX]});
  }
  first.dispose();chain.dispose();return out;
 });
 for(const q of result){
  assert(q.frozen);assert.deepEqual(q.final,[1,"idle",0]);assert.deepEqual(q.cues,[153,182,209,235,270,272]);
  assert.deepEqual(q.states,[[153,10*q.face,1],[182,5*q.face,.5,"k2",20,2,3,0,400,0],[208,10*q.face,1,"k3",50,1,5,0,500,0],[235,10*q.face,1,"k4",50,1,5,-5,700,0],[270,20*q.face,2,"k5",80,6,10,0,0,1]]);
  assert.deepEqual(q.seq.map(x=>[x.before,x.entry,x.velocity,x.grant]),[[156,180,0,[]],[188,206,0,[]],[214,232,0,["down-j","up-j"]],[245,266,0,["down-j","up-j","neutral-bisha","upper-bisha","super-bisha","jump","dash"]]]);
  assert(q.seq.every(x=>Math.abs(x.delta-x.spent)<1e-8));console.log(JSON.stringify(q));
 }
}finally{await b.close();}
