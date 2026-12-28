import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("core/stock-chad-neutral-bisha.mjs",url).href);const r=await p.evaluate(async()=>{
 const {loadOriginalChadNeutralBisha}=await import("./original-stock-chad.mjs"),m=await import("./stock-chad-neutral-bisha.mjs"),pack=await loadOriginalChadNeutralBisha(),results=[];
 for(const facing of [-1,1]){
  const actor={id:"chad",slot:"p2",actorSymbol:541,alive:true,grounded:true,inAir:false,active:"move",actionState:0,pose:"idle",x:500,y:570,facing,qi:100};const input={super:true};
  if(m.enterChadNeutralBisha(pack,{...actor,qi:99},input)||m.enterChadNeutralBisha(pack,actor,{...input,up:true}))throw Error("gate");
  let s=m.enterChadNeutralBisha(pack,actor,input),shot,cues=[],freeze=0;
  for(let n=0;n<100&&s.pose!=="idle";n++){if(s.casterOnly)freeze++;s=m.stepChadNeutralBisha(pack,s,{animation:n%2===1,worldRan:!s.casterOnly});cues.push(...s.cues);if(s.spawn&&!shot){shot=m.spawnChadNeutralBisha(pack,s);if(m.spawnChadNeutralBisha(pack,s))throw Error("duplicate");}}
  let original={...shot},x=[];
  for(let n=0;n<4;n++){shot=m.stepChadNeutralProjectile(pack,shot,{animation:n%2===1});x.push([shot.x,shot.vx,shot.frame]);}
  const target=pack.projectileArea(shot.x,shot.y,facing),contact=m.sampleChadNeutralProjectile(pack,shot,target);if(!contact||m.hitChadNeutralProjectile(pack,shot,{...contact}))throw Error("contact receipt");
  let h=m.hitChadNeutralProjectile(pack,shot,contact),frames=[h.frame];if(m.hitChadNeutralProjectile(pack,shot,contact))throw Error("replay");while(h.phase!=="done"){h=m.stepChadNeutralProjectile(pack,h,{animation:true});frames.push(h.frame)}
  results.push({facing,freeze,cues,original,x,damage:contact.hitVO.power,frames,actor:s.frame});
 }return results;
});for(const v of r){assert.equal(v.freeze,26);assert.deepEqual(v.cues,[572,578]);assert.equal(v.original.hp,500);assert.equal(v.damage,290);assert.deepEqual(v.frames,[7,8,9,10,11,12,13]);assert.equal(v.actor,1);}console.log(JSON.stringify(r));}finally{await b.close();}
