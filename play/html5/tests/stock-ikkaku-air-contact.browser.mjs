import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const out=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),
   D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs");
  const e=await R.loadOriginalArcadeSecondFighter({id:"ikkaku",seat:2,training:true}),h=H.createTrainingCandidateHooks(e),out=[];
  for(const face of [-1,1])for(const gap of [28,60,100,350])for(const kind of ["J","U","chain"]){
   let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({
    ...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"ikkaku",{...pos,x:500+(pos.slot==="p1"?gap*face:0),facing:pos.slot==="p1"?-face:face}),
    hp:1000,hpMax:1000,qi:0,energy:100,energyMax:100,fzqi:100})});
   const hits=[],seq=[];let entered=false,chained=false;
   for(let i=0;i<320;i++){
    const a=w.p2,input={};
    if(i===6)input.jump=true;
    if(!entered&&a.pose==="jump"&&a.y<545){input[kind==="U"?"skill":"attack"]=true;entered=true;}
    if(!chained&&kind==="chain"&&a.frame===98){input.skill=true;chained=true;}
    w=D.stepLocalDuel(w,[{},input],h);
    const n=w.p2;if(a.frame!==n.frame)seq.push([a.frame,n.frame,n.y]);
    for(const z of w.contacts)hits.push([z.id,z.sourceFrame,z.hitType,z.hpAfter,z.hurtVelocity.x,z.hurtVelocity.y]);
    if(i>25&&n.pose==="idle"&&w.p1.pose==="idle")break;
   }
   out.push({face,gap,kind,entered,chained,hits,frames:[...new Set(seq.map(s=>s[1]))],end:[w.p1.hp,w.p2.hp,w.p1.qi,w.p2.qi,w.p1.energy,w.p2.energy,w.p2.pose,w.p2.y]});
  }e.dispose();return out;
 });
 for(const row of out)console.log(JSON.stringify(row));
 assert(out.every(r=>r.entered&&r.end[6]==="idle"));
 assert(out.every(r=>r.kind!=="chain"||r.chained));
 assert(out.every(r=>r.gap!==350||!r.hits.length));
 const expected={28:{J:[["tk",93,6,950,5,5]],U:[["tz1",113,1,990,10,10],["tz1",117,1,980,10,10],["tz",132,3,900,10,-16]],chain:[["tk",93,6,950,5,5],["tz1",113,1,940,10,10],["tz1",117,1,930,10,10],["tz",132,3,850,10,-16]]},60:{J:[["tk",93,6,950,5,5]],U:[["tz1",113,1,990,10,10],["tz1",117,1,980,10,10],["tz",132,3,900,10,-16]],chain:[["tk",93,6,950,5,5],["tz1",117,1,940,10,10],["tz",132,3,860,10,-16]]},100:{J:[["tk",93,6,950,5,5]],U:[["tz1",115,1,990,10,10],["tz",131,3,910,10,-16]],chain:[["tk",93,6,950,5,5],["tz",131,3,870,10,-16]]}};
 for(const r of out){
  const hits=(expected[r.gap]?.[r.kind]??[]).map(x=>[...x.slice(0,4),x[4]*r.face,x[5]]);
  assert.deepEqual(r.hits,hits);const loss=1000-(hits.at(-1)?.[3]??1000);
  assert(Math.abs(r.end[2]-loss*.08)<1e-8);assert(Math.abs(r.end[3]-loss*.17)<1e-8);
  assert.deepEqual(r.end.slice(4),[100,100,"idle",570]);
 }
}finally{await b.close();}
