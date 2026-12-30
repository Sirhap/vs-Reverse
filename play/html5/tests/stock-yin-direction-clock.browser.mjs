import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-yin-ground.mjs",base).href);
 const result=await p.evaluate(async()=>{
  const O=await import("./original-stock-yin.mjs"),S=await import("./stock-yin-ground.mjs"),J=await import("./stock-yin-first-j.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const e={yinDirectionJ:await O.loadOriginalYinDirection("direction-j"),yinDirectionU:await O.loadOriginalYinDirection("direction-u")},c={stage,animation:true};
  if(!e.yinDirectionJ||!e.yinDirectionU)throw Error("missing signed source");
  const y=stage.playerBottom,out=[];
  const act=(f,x=400,pose="idle")=>({id:"yin",slot:"p2",actorSymbol:435,alive:true,grounded:true,inAir:false,x,y,facing:f,frame:pose==="walk"?10:1,vecX:pose==="walk"?10*f:0,vecY:0,active:"move",pose,actionState:0});
  const wrap=s=>({...act(s.facing,s.x),...s,active:"yin-ground",yinGround:s,grounded:!s.inAir,cachedBodyFrame:s.frame});
  const target={x:500,y,inAir:false};
  const inputs={"down-j":{down:true,attack:true},"up-j":{up:true,attack:true},u:{skill:true},"down-u":{down:true,skill:true},"up-u":{up:true,skill:true}};
  for(const f of [-1,1]){
   const a=act(f),walk=act(f,400,"walk"),routes=[];
   const walkGrants=Object.entries(inputs).filter(([k,i])=>S.chooseYinGround(e,walk,i)===k).map(([k])=>k);
   if(S.chooseYinGround(e,a,{...inputs.u,attack:true})!==null||S.chooseYinGround(e,a,{...inputs["up-u"],attack:true})!=="up-j")throw Error("native route priority");
   for(const [name,i] of Object.entries(inputs)){
    let s=S.tickYinGround(e,a,target,i,c),qi=0,hit=[],sound=[],events=[],grants=[],byFrame={},frozen=false,alt=null;
    const start=s.frame;
    for(let n=0;n<60&&s.pose!=="idle";n++){
     qi+=s.qiDelta;if(s.soundFrame)sound.push(s.soundFrame);
     if(s.slowCue||s.dustCue||s.teleported||s.shine||[363,365,375,381,451,456,457,464,465].includes(s.frame))events.push([s.frame,s.x,s.facing,s.vecX,s.dampingX,s.bodyWarm,s.shadow,s.slowCue,s.dustCue,s.teleported,s.shine]);
     byFrame[s.frame]=s.bodyWarm;
     const pack=S.yinDirectionPack(e,name),box=pack.attackArea(s.frame,s.x,s.y,s.facing);
     if(box){const h=S.sampleYinGround(e,s,wrap(s),box,{animation:true})?.hitVO;if(!h)throw Error("no native marker "+s.frame);
      if(!hit.some(x=>x[0]===h.id))hit.push([h.id,h.power,h.hitType,h.hitx,h.hity,h.hurtTime,h.hurtType,h.isBreakDef]);
      if(S.sampleYinGround(e,{...s},wrap(s),box,{animation:true})||S.sampleYinGround(e,s,wrap(s),{...box,x:box.x+2000},{animation:true})||S.sampleYinGround(e,s,wrap(s),box,{animation:false}))throw Error("invalid marker receipt");
     }
     for(const k of ["neutral-bisha","down-u-alt","j1"])if(S.hasYinGroundGrant(e,s,k))grants.push([s.frame,k]);
     if(s.frame===333){let t=S.tickYinGround(e,wrap(s),target,inputs["down-u"],c),q=0,fs=[],ss=[];if(t.group!=="down-u-alt")throw Error("not direct source alt");
      const initial=t.frame;while(t.pose!=="idle"){q+=t.qiDelta;fs.push(t.frame);if(t.soundFrame)ss.push(t.soundFrame);t=S.tickYinGround(e,wrap(t),target,{},c);}
      alt={initial,qi:q,frames:fs,sound:ss,final:t.frame};
     }
     if(n===1){frozen=S.tickYinGround(e,wrap(s),target,i,{...c,worldRan:false})===s;
      if(S.isYinGroundClock(e,{...s})||S.isYinGroundClock({...e,yinDirectionJ:{...e.yinDirectionJ},yinDirectionU:{...e.yinDirectionU}},s))throw Error("copied source receipt");
     }
     s=S.tickYinGround(e,wrap(s),target,{},c);
    }
    routes.push({name,start,qi,hit,sound,events,grants,blank:Object.entries(byFrame).filter(x=>!x[1]).map(x=>Number(x[0])),frozen,final:[s.frame,s.pose,s.vecX],alt});
   }
   let edge=[];for(const x of [20,500,980]){let s=S.tickYinGround(e,a,{...target,x},inputs["up-j"],c);
    while(s.frame<361)s=S.tickYinGround(e,wrap(s),{...target,x},{},c);
    edge.push([x,s.x,s.facing,s.teleported,s.bodyWarm]);
   }
   let chain=J.enterYinFirstJ(a,{attack:true},{alive:true,grounded:true}),chainPack=await O.loadOriginalYinChain(),chainGrants=[];
   for(const g of [156,188,214,245]){while(chain.frame<g)chain=J.stepYinFirstJ(chain,{animation:true,chainPack});
    const v={...a,...chain,active:"candidate-j",candidateJ:chain};
    chainGrants.push([g,...["down-j","up-j","u","down-u","up-u"].filter(k=>S.chooseYinGround(e,v,inputs[k])===k)]);
    chain=J.stepYinFirstJ(chain,{chainPack,input:{attack:true}});
   }
   chainPack.dispose();
   out.push({f,walkGrants,chainGrants,routes,edge});
  }
  e.yinDirectionJ.dispose();e.yinDirectionU.dispose();return out;
 });
 for(const v of result){
  const {f,routes:[dj,uj,u,du,wu]}=v;
  assert.deepEqual(v.walkGrants,["up-j","u","up-u"]);
  assert.deepEqual(v.chainGrants,[[156],[188],[214,"down-j","up-j"],[245,"down-j","up-j"]]);
  assert.deepEqual(v.edge,[[20,70,-1,true,false],[500,500+50*f,-f,true,false],[980,930,1,true,false]]);
  assert.deepEqual([dj,uj,u,du,wu].map(x=>[x.start,x.qi,x.frozen,x.final,x.blank]),[[300,10,true,[1,"idle",0],[]],[353,10,true,[1,"idle",0],[359,360,361,362]],[402,5,true,[1,"idle",0],[]],[449,10,true,[1,"idle",0],[]],[500,5,true,[1,"idle",0],[]]]);
  assert.deepEqual(dj.hit,[["kj1",20,1,2,0,500,0,false]]);
  assert.deepEqual(uj.hit,[["kj2",80,6,3,0,500,0,false],["kj21",40,1,10,-6,0,1,false]]);
  assert.deepEqual(u.hit,[["zh1",30,4,3,0,400,0,false],["zh12",30,4,-8,0,400,0,false]]);
  assert.deepEqual(du.hit,[["zh2",130,5,15,0,0,1,true]]);
  assert.deepEqual(wu.hit,[["zh3",40,4,2,-2,400,0,false],["zh31",40,4,-8,8,400,0,false]]);
  assert.deepEqual(dj.sound,[305,308,311,314,317,320,323,326,329,331]);assert.deepEqual(uj.sound,[355,367,375]);assert.deepEqual(u.sound,[403,406,416]);assert.deepEqual(du.sound,[457,464]);assert.deepEqual(wu.sound,[502,504,512]);
  assert.deepEqual(dj.grants,Array.from({length:6},(_,j)=>[[333+j,"neutral-bisha"],[333+j,"down-u-alt"]]).flat());
  assert.deepEqual(u.grants,[[421,"j1"],[422,"j1"],[423,"j1"],[424,"j1"]]);assert.deepEqual(wu.grants,[[516,"j1"],[517,"j1"],[518,"j1"],[519,"j1"],[520,"j1"]]);
  assert.deepEqual(dj.alt,{initial:456,qi:0,frames:Array.from({length:26},(_,i)=>456+i),sound:[457,464],final:1});
  const ev=(r,n)=>r.events.find(x=>x[0]===n);
  assert.deepEqual(ev(uj,359).slice(5),[false,false,true,true,false,false]);assert.equal(ev(uj,363)[6],true);assert.deepEqual(ev(uj,365).slice(2,5),[-f,-10*f,1]);assert.deepEqual(ev(uj,375).slice(2,5),[-f,10*f,.5]);assert.equal(ev(uj,381)[6],false);
  assert.deepEqual(ev(du,451).slice(3,7),[5*f,0,true,true]);assert.deepEqual(ev(du,457).slice(3,7),[5*f,0,true,true]);assert.equal(ev(du,464)[4],.5);assert.deepEqual(ev(du,465).slice(5),[true,false,false,false,false,true]);
  console.log(JSON.stringify(v));
 }
}finally{await b.close();}
