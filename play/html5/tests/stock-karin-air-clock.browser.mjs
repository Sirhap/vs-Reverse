import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-karin.mjs",url).href);
 const r=await page.evaluate(async()=>{
  const S=await import("./original-stock-karin.mjs"),A=await import("./stock-karin-air.mjs"),J=await import("./stock-jump.mjs"),G=await import("./xianshi-stage.mjs"),p=await S.loadOriginalKarinAir();if(!S.isOriginalKarinAir(p))throw Error("air source");
  const stage=G.XIANSHI_STAGE,cases=[],c=document.createElement("canvas");c.width=800;c.height=600;const world=c.getContext("2d");let draw=0;
  for(const facing of [1,-1]){
   const jump={...J.createStockJump("karin",{x:500,y:200,facing,inAir:true}),phase:"rise",airHitTimes:1};
   const a={x:500,y:200,facing,id:"karin",actorSymbol:425,slot:"p2",alive:true,active:"move",move:{jumpState:jump}};
   const refused=[A.enterKarinAir({...p},a,{attack:true}),A.enterKarinAir(p,{...a,actorSymbol:4250},{attack:true}),A.enterKarinAir(p,a,{super:true}),A.enterKarinAir(p,{...a,karinAirSpent:true},{attack:true})].every(x=>x===null);
   let s=A.enterKarinAir(p,a,{attack:true},{stage}),hits=[],empty=[],audio=[],grant,pause=true;
   while(s.frame<108){
    const area=p.attackArea(s.frame,s.x,s.y,s.facing),h=area&&A.sampleKarinAirJ(p,s,s,area);
    if(h){hits.push([s.frame,h.hitVO.power,h.hitVO.hitType]);empty.push(A.sampleKarinAirJ(p,s,s,{...area,x:area.x+area.width+1})===null);}
    if(s.soundFrame)audio.push([s.soundFrame,p.sound(s.soundFrame).length]);
    if(s.frame===92){p.draw(world,s.frame,300,250,facing);draw++;}
    pause&&=A.stepKarinAir(p,s,{skill:true},{animation:true,worldRan:false,stage})===s;
    s=A.stepKarinAir(p,s,{skill:s.frame<108},{animation:true,stage});
   }
   grant=s.skillGrant;const noBisha=p.airNoBisha()&&A.stepKarinAir(p,s,{super:true},{animation:true,stage}).phase==="air-j";
   s=A.stepKarinAir(p,s,{skill:true},{animation:false,stage});const entry=[s.frame,s.vecX,s.vecY];let movements=[],shot;
   while(s.phase==="air-u"){
    if(s.soundFrame)audio.push([s.soundFrame,p.sound(s.soundFrame).length]);if(s.frame===130)movements.push([s.frame,s.vecX,s.vecY,s.dampingX,s.dampingY]);
    if(s.fire){shot=A.fireKarinAirU(p,s,{...a,...s},1);if(A.fireKarinAirU(p,s,{...a,...s},1))throw Error("duplicated");}
    s=A.stepKarinAir(p,s,{}, {animation:true,stage});
   }
   if(!shot)throw Error("missing shot");const launch=[shot.frame,shot.vx,shot.vy,shot.ttl,shot.hitsLeft],q=A.stepKarinAirU(p,shot,{stage,animation:true}),delta=[q.x-shot.x,q.y-shot.y,q.frame];
   let hq=q;const target={slot:"p1",alive:true,frame:1,cachedBodyFrame:1},wide={x:0,y:0,width:2000,height:2000},shotHits=[];
   for(let i=0;i<3;i++){const h=A.sampleKarinAirU(p,hq,target,wide,{animation:true});if(!h)throw Error("detached hit");shotHits.push([h.hitVO.power,h.hitVO.hitType,h.hitVO.hity]);if(A.hitKarinAirU(p,hq,{...h}))throw Error("forged contact");hq=A.hitKarinAirU(p,hq,h);}
   const sideHit=A.sampleKarinAirU(p,q,{...target,isTouchSide:true},wide,{animation:true}),side=A.hitKarinAirU(p,q,sideHit);
   const miss=A.sampleKarinAirU(p,q,target,{x:-1000,y:-1000,width:1,height:1},{animation:true})===null;
   p.drawShot(world,68,1,400,300,facing);draw++;
   cases.push({facing,refused,hits,empty,grant,noBisha,pause,entry,movements,audio,launch,delta,shotHits,miss,side:[side.vx,side.vy,side.hitsLeft],finish:[hq.phase,hq.frame],return:[s.phase,s.frame],pauseShot:A.stepKarinAirU(p,shot,{stage,worldRan:false})===shot});
  }
  const pixels=world.getImageData(0,0,800,600).data;let visible=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i])visible++;
  return {cases,draw,visible};
 });
 for(const c of r.cases){assert(c.refused&&c.grant&&c.noBisha&&c.pause&&c.pauseShot&&c.miss&&c.empty.every(Boolean));assert.deepEqual(c.hits,[92,93,96,97,100,101,104,105].map(f=>[f,20,2]));assert.deepEqual(c.entry,[124,0,-4]);assert.deepEqual(c.movements,[[130,-10*c.facing,-10,1,1]]);assert.deepEqual(c.audio,[[92,8064],[96,8064],[100,8064],[104,8064],[129,9744],[130,8261]]);assert.deepEqual(c.launch,[1,12*c.facing,12,180,3]);assert.deepEqual(c.delta,[6*c.facing,6,2]);assert.deepEqual(c.shotHits,Array(3).fill([120,6,5]));assert.deepEqual(c.finish,["hit",4]);assert.deepEqual(c.return,["fall",64]);assert.deepEqual(c.side,[6*c.facing,6,2]);}
 assert.equal(r.draw,4);assert(r.visible>100);console.log(JSON.stringify(r));
}finally{await b.close();}
