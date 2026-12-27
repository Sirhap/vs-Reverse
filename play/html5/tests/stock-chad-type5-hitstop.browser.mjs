import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),K=await import("./local-duel-input.mjs"),S=await import("./xianshi-stage.mjs");
  const pack=await R.loadOriginalArcadeSecondFighter({id:"chad",seat:2,training:true}),hooks=H.createTrainingCandidateHooks(pack),input=K.bindLocalDuelInput(window,{p2Skill:true});
  window.go=(dir,gap)=>{let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"chad",{...pos,x:pos.slot==="p2"?430:430+gap*dir,facing:pos.slot==="p2"?dir:-dir}),hp:1000,hpMax:1000,qi:0,fzqi:100})});
   for(let i=0;i<80;i++){w=D.stepLocalDuel(w,input.sample(),hooks);if(!w.contacts.length)continue;
    const c=w.contacts[0],paused=w.freeze,at=w.tick,frame=w.p2.frame,hp=w.p1.hp;let stopped=0,changed=false;
    for(let j=0;j<35;j++){w=D.stepLocalDuel(w,input.sample(),hooks);if(w.tick!==at)break;stopped++;if(w.p2.frame!==frame||w.p1.hp!==hp||w.contacts.length)changed=true;}
    return {id:c.id,source:c.sourceFrame,paused,stopped,changed,hp,advanced:w.tick>at};
   }return null;};
 });
 for(const [keys,id,frame,hp] of [[["ArrowUp","Numpad1"],"kj2",406,920],[["Numpad4"],"zh1",321,870],[["ArrowUp","Numpad4"],"zh3",434,850]]){
  for(const k of keys)await p.keyboard.down(k);
  for(const d of [1,-1]){const r=await p.evaluate(d=>window.go(d,31),d);console.log(JSON.stringify([id,d,r]));assert.deepEqual(r,{id,source:frame,paused:24,stopped:23,changed:false,hp,advanced:true});}
  assert.equal(await p.evaluate(()=>window.go(1,450)),null);for(const k of keys)await p.keyboard.up(k);
 }
}finally{await b.close();}
