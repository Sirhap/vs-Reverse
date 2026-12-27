import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage();await p.goto(new URL("assets/stock-ground-dash-fx/manifest.json",url).href);
 const proof=await p.evaluate(async root=>{
  const api=await import(root+"original-stock-renji.mjs"),renji=await import(root+"stock-renji-air-dash.mjs"),{loadOriginalArcadeCandidateDash}=await import(root+"original-arcade-candidate-dash.mjs"),
   {createLocalStockActor}=await import(root+"local-duel-actors.mjs"),{XIANSHI_STAGE}=await import(root+"xianshi-stage.mjs");
  const groundBisha=await api.loadOriginalRenjiGroundBisha();
  const [dash,...actions]=await Promise.all([loadOriginalArcadeCandidateDash({id:"renji"}),...["Ground","Upper","Super"].map(async name=>{
    const pack=name==="Ground"?groundBisha:await api["loadOriginalRenji"+name+"Bisha"]({groundBisha}),fn=(await import(root+"stock-renji-"+name.toLowerCase()+"-bisha.mjs"))["enterRenji"+name+"Bisha"];
    return {pack,fn,input:{super:true,up:name==="Upper",down:name==="Super"}};})]);
  const c={stage:XIANSHI_STAGE,mode:40,actionEnabled:true,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}},tick:1,animation:false},
   entry={id:"renji",dash},foe=createLocalStockActor("ichigo",{slot:"p1",x:300,y:570,facing:1}),results=[];
  for(const facing of [-1,1]){
   let a={...createLocalStockActor("renji",{slot:"p2",x:560,y:570,facing}),energy:100,energyMax:100,energyCooldown:0,qi:300};
   for(let i=0;i<30;i++){
    a=renji.stepRenjiGroundDash(entry,a,foe,i?{}:{dash:true},{...c,animation:i>0,tick:i});if(!a||a.active!=="dash")break;
    const allowed=a.frame>=32&&a.frame<43,rows=actions.map(({pack,fn,input})=>{const s=fn(pack,a,input);
      if(!s)return null;const props=renji.endRenjiDashOnBisha(a),r=props.renjiDashReceipt;
      return [s.from,s.actionLabel,s.x-a.x,s.qiDelta,props.isCross,props.isAllowBeHit,r.events[0].type,r.frame];});
    const rejects=actions.map(({pack,fn,input})=>[fn(pack,{...a,airDash:true},input),fn(pack,{...a,renjiDashReceipt:{...a.renjiDashReceipt}},input),fn(pack,{...a,qi:input.down?299.9:99.9},input)]).flat();
    if(rejects.some(Boolean))throw Error("fake, air or insufficient Qi accepted");
    if(allowed){if(renji.stepRenjiGroundDash(entry,{...a,qi:99.9},foe,actions[0].input,{...c,animation:false})?.active!=="dash")throw Error("low Qi canceled movement");}
    results.push({facing,frame:a.frame,rows});}
  }for(const {pack} of actions)pack.dispose();dash.dispose();return results;
 },new URL("core/",url).href);
 for(const {facing,frame,rows} of proof){if(frame<32||frame>=43)assert(rows.every(x=>x===null));else for(const [i,v] of rows.entries()){
  assert.equal(v[0],"dash");assert.equal(v[1],["必杀","上必杀","超必杀"][i]);assert(Math.abs(v[2]-facing*9.2)<1e-6);
  assert.deepEqual(v.slice(3),[i===2?-300:-100,false,true,"dash-cancel",frame]);
 }}assert.equal(proof.length,30);console.log("three native grants, ±9.2 paid once, startup/brake excluded",proof.length);
}finally{await browser.close();}
