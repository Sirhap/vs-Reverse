import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:["--disable-gpu","--disable-dev-shm-usage"]});
try{
 const p=await b.newPage();await p.route("**/bisha-contact",r=>r.fulfill({contentType:"text/html",body:"<canvas/>"}));await p.goto(new URL("bisha-contact",url).href);
 const rows=await p.evaluate(async()=>{
  const {loadOriginalIchigoGroundBisha:load}=await import("./core/original-stock-ichigo-ground-bisha.mjs"),m=await import("./core/stock-ichigo-ground-bisha.mjs"),{XIANSHI_STAGE:stage}=await import("./core/xianshi-stage.mjs");
  const {readStockFirstJFrame}=await import("./core/stock-first-j.mjs");
  const pack=await load(),c={animation:true,stage},out=[];
  for(const dir of [1,-1]){
   const owner={id:"ichigo",slot:"p1",active:"move",pose:"idle",actionState:0,frame:1,x:400,y:570,facing:dir,grounded:true,alive:true,qi:100};
   let a=m.enterIchigoGroundBisha(pack,owner,{super:true},{enabled:true});
   while(a.frame<551){a=m.stepIchigoGroundBisha(pack,a,{animation:true});if(!a.issuedAt)continue;
    const shot=m.fireIchigoGroundBishaShot(pack,a),v={id:"naruto",slot:"p2",frame:1,cachedBodyFrame:1,x:shot.x+6*dir,y:570,grounded:true,inAir:false,facing:-dir,alive:true,hp:1000,qi:0,active:"move",pose:"idle",actionState:0,energy:100,hitGap:0};
    const hit=(target,opts=c,s=shot)=>m.resolveIchigoGroundBishaContact(pack,s,target,owner,opts);
    const ordinary=hit(v),grd={...v,active:"guard",pose:"guard",actionState:20,frame:1018,cachedBodyFrame:1018,defenseActive:true,defenseType:1};
    const t=shot.symbol===340?48:16,guard=hit({...grd,energy:t}),broken=hit({...grd,energy:t-.001}),rear=hit({...grd,facing:dir}),raw=pack.shotBody(a.frame);
    const targetBody=readStockFirstJFrame("naruto",1).body,edge=dir>0?shot.x+raw.x+raw.width:shot.x-raw.x;
    const rightEdge=dir>0?edge-targetBody.x:edge+targetBody.x+targetBody.width;
    const touch={...v,x:rightEdge,facing:dir},near={...touch,x:rightEdge-.001};
    const yi=shot.y+raw.y+raw.height-targetBody.y;
    const yEdge={...v,y:yi},yIn={...v,y:yi-.001};
    out.push({dir,f:a.frame,local:[raw.x,raw.y,raw.width,raw.height],power:ordinary?.hit.rawDamage,hp:ordinary?.hit.hpAfter,kind:ordinary?.hit.hitVO.hurtType,qi:[ordinary?.hit.ownerQiDelta,ordinary?.hit.targetQiDelta],guard:[guard?.hit.kind,guard?.hit.hpLost,guard?.hit.hitGap],broken:[broken?.hit.kind,broken?.hit.hpLost,broken?.hit.hitGap],rear:rear?.hit.kind,
     boundary:[!!hit(touch),!!hit(near),!!hit(yEdge),!!hit(yIn)],repeats:!!hit(v,c,ordinary.shot),cloned:!!hit(v,c,{...shot}),cold:!!hit({...v,cachedBodyFrame:null}),gap:!!hit({...v,hitGap:1}),worldOnly:!!hit(v,{...c,animation:false}),owned:m.isIchigoGroundBishaHit(ordinary.hit,v)&&!m.isIchigoGroundBishaHit({...ordinary.hit},v)});
   }
  }
  pack.dispose();return out;
 });
 for(const r of rows){
  const big=r.f===551,second=r.f===530;assert.deepEqual([r.power,r.hp,r.kind,...r.qi],big?[240,760,1,24,19.2]:[80,920,0,8,6.4]);
  assert.deepEqual(r.guard,big?["block",12,8]:["block",4,4]);assert.deepEqual(r.broken,big?["break",36,10]:["break",12,4]);assert.equal(r.rear,"hit");
  assert.deepEqual(r.boundary,[false,true,false,true]);assert(r.owned&&!r.repeats&&!r.cloned&&!r.cold&&!r.gap&&!r.worldOnly);
  const high=810*(big?162823:119652)/65536/20;assert(Math.abs(r.local[1]-(big?-1103/20:second?729/20-high:-729/20))<1e-10);
 }
 console.log(JSON.stringify(rows));
}finally{await b.close();}
