import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
const all=await p.evaluate(async()=>{
 const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),C=await import("./game-camera.mjs");
 const e=await R.loadOriginalArcadeSecondFighter({id:"chad",seat:2,training:true}),h=H.createTrainingCandidateHooks(e),mk=(id,slot,x,facing,qi)=>({...A.createLocalStockActor(id,{slot,x,y:570,facing}),qi,fzqi:100});
 const output=[];
 for(const face of [-1,1])for(const gap of [35,50,70,100,130])for(const delay of [0,1,2,3,4,5,6,7,8,9,10]){
 let p1=mk("ichigo","p1",500+gap*face,-face,0),p2=mk("chad","p2",500,face,300),world=0,freeze=0,contacts=[],after=0,camera=C.createBattleCamera({stageWidth:S.XIANSHI_STAGE.stageWidth,stageHeight:S.XIANSHI_STAGE.stageHeight,mapBottom:S.XIANSHI_STAGE.bottom,playerBottom:S.XIANSHI_STAGE.playerBottom});
 for(let i=0;i<130;i++){if(freeze>1){freeze--;continue;}const animation=i%2===0;
 // Use the same signed candidate-only cut-in source as the normal training world, with authentic camera state.
 const prior=H.advanceTrainingSasukeCutIn(e,{p1,p2,outerTick:i,camera},{animation});if(prior){({p1,p2}=prior);continue;}world++;
 if(p2.chadSuperBisha&&p2.frame>=741)after++;
 const c={mode:40,stage:S.XIANSHI_STAGE,animation,actionEnabled:true,tick:world,outerTick:i+1,camera};
 p1=h.stepActor(p1,p2,after>delay&&after<=delay+8?{attack:true}:{},c);p2=h.stepActor(p2,p1,{super:i===0,down:i===0},c);
 ({p1,p2}=h.pushBodies(p1,p2));const pair=h.resolveContacts(p1,p2,c);({p1,p2}=pair);freeze=pair.freeze;for(const x of pair.contacts)if(x.attacker==="p1")contacts.push({hit:x,frame:p2.frame,steel:p2.steelBody,energy:p2.energy,active:p2.active});
 }
 if(contacts.length)output.push({face,gap,delay,contacts});
 }e.dispose();return output;
});
const steels=all.filter(q=>q.contacts.some(x=>x.hit.kind==="steel"));
console.log(JSON.stringify({steel:steels.map(x=>({face:x.face,gap:x.gap,delay:x.delay,contacts:x.contacts})),ordinary:all.filter(q=>q.contacts.some(x=>x.hit.kind==="hit")).map(x=>[x.face,x.gap,x.delay,x.contacts[0].frame])}));assert(steels.some(x=>x.face===1)&&steels.some(x=>x.face===-1));for(const q of steels)for(const x of q.contacts)if(x.hit.kind==="steel"){assert(x.steel);assert(x.hit.superSteel);assert.equal(x.hit.hpBefore-x.hit.hpAfter,12);assert.equal(x.hit.energyBefore-x.hit.energyAfter,8);assert.equal(x.active,"chad-super-bisha");}
}finally{await b.close()}
