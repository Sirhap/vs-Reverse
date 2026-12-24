import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-arcade-naruto-player.mjs",url).href);
 const out=await p.evaluate(async()=>{
  const load=n=>import("./"+n+".mjs"),[m,a,maps,res,cameraApi,w,j,h]=await Promise.all(["stock-arcade-mission","stock-arcade-naruto-player","original-mode40-jianchang-resources","original-mode21-fighter-resources","game-camera","original-walk-pack","original-local-2p-pack","original-first-j-pack"].map(load));
  const catalog=await m.loadOriginalArcadeMission(),mission=m.createStockSingleArcade(catalog,{comicType:1,p1:"naruto",assist:"kon"},()=>.5);
  const map=await maps.loadOriginalMode40JianchangPack({id:"jianchang"}),pack=await res.loadOriginalMode21FighterPacks({id:"naruto",seat:1,mission});
  if(!map||!pack||await res.loadOriginalMode21FighterPacks({id:"naruto",seat:1})||await res.loadOriginalMode21FighterPacks({id:"naruto",seat:1,mission:{...mission}}))throw Error("signed map/player");
  const stage=map.stage,pos={slot:"p1",...stage.p1pos,facing:1},target={id:mission.p2.fighter,...stage.p2pos,facing:-1};
  let player=a.beginArcadeNarutoPlayer(mission,pos,500),tick=0;
  if(!player||a.beginArcadeNarutoPlayer({...mission},pos)||a.readArcadeNarutoPlayerBody({...player},mission))throw Error("source ownership");
  const camera=cameraApi.stepBattleCamera(cameraApi.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:stage.playerBottom}),player,target);
  const run=input=>{const r=a.stepArcadeNarutoPlayer(player,mission,target,input,{animation:true,stage,camera,tick:++tick,mode:20,actionEnabled:true});if(!r||r.boundary)throw Error(JSON.stringify(r));player=r.actor;return a.readArcadeNarutoPlayerDrawable(player,mission);};
  const canvas=new OffscreenCanvas(130,140),ctx=canvas.getContext("2d"),paint=(pack,c)=>{if(!c)throw Error("missing Naruto original cel");ctx.clearRect(0,0,130,140);ctx.drawImage(pack.images.naruto,c.sx,c.sy,c.sw,c.sh,65+c.x,110+c.y,c.width,c.height);if(!ctx.getImageData(0,0,130,140).data.some((v,i)=>i%4===3&&v))throw Error("blank Naruto source cel");};
  let walked=[];for(let i=0;i<15;i++){let d=run({right:true});if(d.timeline==="walk"){walked.push(d.visualFrame);paint(pack.walk,w.findOriginalWalkCell(pack.walk,"naruto","walk",d.visualFrame));}}
  const startX=player.x;run({});while(player.pose!=="idle"&&tick<60)run({});
  const jf=[],active=[];for(let i=0;i<16;i++){const d=run(i===0?{attack:true}:{});if(d.timeline==="attack"){
   jf.push(d.visualFrame);paint(pack.reciprocal,j.findOriginalLocal2pCell(pack.reciprocal,"naruto","attack",d.visualFrame));
   const hit=a.readArcadeNarutoPlayerJ(player,mission);if(hit)active.push([hit.frame,hit.hitVO.power,hit.hitVO.hitType,hit.rect.right-hit.rect.left]);
  }}
  if(!active.length)throw Error("Naruto source J missing");
  const empty=a.stepArcadeNarutoPlayer(player,mission,target,{attack:true},{animation:true,stage,camera,tick:tick+1,mode:20,actionEnabled:false});if(empty.actor.pose!=="idle")throw Error("round control lock");
  const start=player.frame,blocked=a.stepArcadeNarutoPlayer(player,mission,target,{attack:true,right:true},{animation:true,stage,camera,tick:tick+1,mode:20,actionEnabled:true});
  const original=await maps.getOriginalJianchangBgmBuffer(map);const out={mission:[mission.p1.fighter,mission.p2.fighter,mission.p2.assister,mission.map,mission.attackRate,mission.hpRate],x:startX,spawn:pos.x,walked,jf,active,start,blocked:blocked?.boundary,realBgm:original.length};map.dispose();for(const q of Object.values(pack))q.dispose?.();return out;
 });
 assert.deepEqual(out.mission,["naruto","chad","orihime","jianchang",1,1]);assert(out.x>out.spawn&&out.walked.length>5);assert.deepEqual(out.active.map(x=>x.slice(0,3)),[[132,20,2],[133,20,2]]);assert(out.active.every(x=>x[3]>30));assert.equal(out.blocked,"naruto-player-action");console.log(JSON.stringify(out));
}finally{await b.close();}
