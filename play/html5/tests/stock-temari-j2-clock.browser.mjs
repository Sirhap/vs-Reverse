import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});
 await p.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
 await p.goto(new URL("core/stock-rooftop-rival-first-j.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const {loadOriginalTemariChain,loadOriginalTemariFirstJ}=await import("./original-stock-temari.mjs");
  const {loadOriginalJuggoChain}=await import("./original-stock-juggo.mjs");
  const {enterRooftopRivalFirstJ:enter,stepRooftopRivalFirstJ:step,readTemariSecondJHitVO:hit,readTemariThirdJHitVO:hit3}=await import("./stock-rooftop-rival-first-j.mjs");
  const [pack,j1,juggo]=await Promise.all([loadOriginalTemariChain(),loadOriginalTemariFirstJ(),loadOriginalJuggoChain()]);
  const out=[];
  for(const facing of [-1,1]){
   const actor={id:"temari",actorSymbol:505,pose:"idle",x:400,y:570,frame:1,vecX:0,vecY:0,facing};
   let s=enter(actor,{attack:true},{alive:true,grounded:true});
   while(s.frame<183)s=step(s,{animation:true,chainPack:pack});
   if(step(s,{animation:true,input:{attack:true},chainPack:pack}).frame!==184)throw Error("early grant");
   s=step(s,{animation:true,chainPack:pack});
   for(const wrong of [null,juggo,j1,{...pack}]){
    if(step(s,{input:{attack:true},chainPack:wrong}).frame!==184)throw Error("wrong pack");
   }
   for(const bad of [{attack:true,up:true},{attack:true,down:true},{attack:true,jump:true},{attack:true,skill:true}])
    if(step(s,{input:bad,chainPack:pack}).frame!==184)throw Error("direction preemption");
   let late=s;while(late.frame<191)late=step(late,{animation:true,chainPack:pack});
   if(step(late,{input:{attack:true},chainPack:pack}).frame!==191)throw Error("late grant");
   s=step(s,{input:{attack:true},chainPack:pack});
   if(s.frame!==205||s.vecX!==0||s.dampingX!==0||step(s,{worldRan:false,chainPack:pack})!==s)throw Error("doAction");
   const result={facing,move:[],cues:[],hits:[],end:[]},firstJ2=s;
   for(;s.pose!=="idle";s=step(s,{animation:true,chainPack:pack})){
    if(s.frame===207)result.move.push([s.frame,s.vecX,s.dampingX]);
    if(s.soundFrame)result.cues.push(s.soundFrame);
    const vo=hit(pack,s);if(vo){result.hits.push([s.frame,vo.power,vo.hitType,vo.hitx,vo.hurtTime]);if(hit(pack,{...s})||hit(juggo,s))throw Error("unsigned hit");}
    if(s.frame===221||s.frame===228)result.end.push([s.frame,s.actionState]);
   }
   s=firstJ2;while(s.frame<213)s=step(s,{animation:true,chainPack:pack});
   if(step(s,{animation:true,input:{attack:true},chainPack:pack}).frame!==214)throw Error("J3 early grant");
   s=step(s,{animation:true,chainPack:pack});
   for(const input of [{attack:true,up:true},{attack:true,down:true},{attack:true,jump:true},{attack:true,skill:true}])
    if(step(s,{input,chainPack:pack}).frame!==214)throw Error("J3 preempted");
   let late3=s;while(late3.frame<221)late3=step(late3,{animation:true,chainPack:pack});
   if(step(late3,{input:{attack:true},chainPack:pack}).frame!==221)throw Error("J3 late grant");
   s=step(s,{input:{attack:true},chainPack:pack});
   if(s.frame!==238||s.vecX!==0||s.dampingX!==0)throw Error("J3 doAction");
   result.j3={move:[],cues:[],hits:[],end:[]};
   for(;s.pose!=="idle";s=step(s,{animation:true,chainPack:pack,input:{attack:true}})){
    if(s.frame===242)result.j3.move.push([s.frame,s.vecX,s.dampingX]);
    if(s.soundFrame)result.j3.cues.push(s.soundFrame);
    const vo=hit3(pack,s);if(vo){result.j3.hits.push([s.frame,vo.power,vo.hitType,vo.hitx,vo.hity,vo.hurtTime]);if(hit3(pack,{...s})||hit3(juggo,s)||hit(pack,s))throw Error("J3 unsigned hit");}
    if(s.frame===259||s.frame===263)result.j3.end.push([s.frame,s.actionState]);
   }
   out.push(result);
  }
  pack.dispose();j1.dispose();juggo.dispose();return out;
 });
 for(const r of result){assert.deepEqual(r.move,[[207,9*r.facing,.9]]);assert.deepEqual(r.cues,[208]);
 assert.deepEqual(r.hits,[[209,50,2,5,500],[210,50,2,5,500]]);assert.deepEqual(r.end,[[221,40],[228,40]]);
 assert.deepEqual(r.j3.move,[[242,13.5*r.facing,1.35]]);assert.deepEqual(r.j3.cues,[240,243]);assert.deepEqual(r.j3.hits,[245,246,247].map(f=>[f,80,3,7,-8,600]));assert.deepEqual(r.j3.end,[[259,40],[263,40]]);}
 console.log(JSON.stringify(result));
}finally{await b.close();}
