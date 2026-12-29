import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{const p=await b.newPage();await p.goto(new URL("assets/stock-sasuke-zy-throws/manifest.json",url).href);
 const all=await p.evaluate(async root=>{
  const {loadOriginalArcadeSecondFighter}=await import(root+"original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(root+"stock-training-candidate-lane.mjs"),
   {createLocalStockActor}=await import(root+"local-duel-actors.mjs"),{XIANSHI_STAGE}=await import(root+"xianshi-stage.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"sasuke_zy",seat:2,training:true}),h=createTrainingCandidateHooks(e),mk=(id,slot,x,facing,qi)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),qi,fzqi:100});
  const {cursedFloorThrows}=await import(root+"stock-sasuke-zy-throws.mjs"),checks=[];
  const out=[];for(const kind of [1,2])for(const initial of [0,295])for(const face of [-1,1]){
   let p1=mk("ichigo","p1",500+21*face,-face,initial),p2=mk("sasuke_zy","p2",500,face,initial),hits=[],freeze=0,world=0,stopped=[];
   for(let i=0;i<230&&hits.length<2;i++){
    if(freeze>1){freeze--;continue;}world++;
    const c={mode:40,stage:XIANSHI_STAGE,animation:world%2===0,actionEnabled:true,tick:world,outerTick:i+1,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
    p1=h.stepActor(p1,p2,{},c);p2=h.stepActor(p2,p1,i<5?{[face===-1?"left":"right"]:true,[kind===1?"attack":"skill"]:i>=2}:{},c);
    ({p1,p2}=h.pushBodies(p1,p2));
    if(c.animation&&p2.zyThrow&&p2.frame===(kind===1?463:487)){
     const rect=e.zyThrows.attackArea(p2.frame,p2.x,p2.y,p2.facing),sample=(s,offset)=>cursedFloorThrows.read(kind,e.zyThrows,s,p2,p1,{x:rect.x+rect.width+offset,y:rect.y,width:2,height:rect.height},c);
     checks.push([!!sample(p2.zyThrow,0),!!sample(p2.zyThrow,-.25),!!sample({...p2.zyThrow},-.25)]);
    }const pair=h.resolveContacts(p1,p2,c);({p1,p2}=pair);freeze=pair.freeze;
    if(hits.length===1&&!pair.contacts.length)stopped.push(p1.frame);
    if(pair.contacts.length)hits.push([pair.contacts[0].id,pair.contacts[0].sourceFrame,p1.hp,p2.qi,p1.qi,freeze,p1.vecX+0,p1.vecY+0,p1.actionState]);}
   out.push({kind,initial,face,hits,stopped});}
  const far=[-1,1].flatMap(face=>[false,true].map(skill=>{
   const p1=mk("ichigo","p1",500+145*face,-face,0),p2=mk("sasuke_zy","p2",500,face,0),c={mode:40,stage:XIANSHI_STAGE,animation:true,actionEnabled:true,tick:2,outerTick:1,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
   const n=h.stepActor(p2,p1,{[face===-1?"left":"right"]:true,[skill?"skill":"attack"]:true},c);return [n.active,n.frame,n.actionLabel,n.zyThrow??null,skill];
  }));e.dispose();return {out,far,checks};
 },new URL("core/",url).href);
 console.log(JSON.stringify(all));assert.equal(all.checks.length,8);assert(all.checks.every(x=>!x[0]&&x[1]&&!x[2]));for(const {kind,initial,face,hits,stopped} of all.out){
  assert.equal(hits.length,2);const cap=Math.min,fin=kind===1?"sh12":"sh22";
  assert.deepEqual(hits[0].slice(0,6),["sh"+kind,kind===1?457:481,1000,initial,initial,24]);
  assert.deepEqual(hits[1].slice(0,6),[fin,kind===1?463:487,kind===1?950:850,cap(300,initial+(kind===1?8.5:15)),cap(300,initial+(kind===1?4:12)),24]);
  assert.deepEqual(hits[0].slice(6),[0,0,21]);assert.deepEqual(hits[1].slice(6),kind===1?[face*5,-9,21]:[face*15,0,22]);
  assert(stopped.length>0&&stopped.every(f=>f===777));
 }assert(all.far.every(x=>x[0]===(x[4]?"zy-ground-u":"candidate-j")&&x[3]===null));
}finally{await b.close();}
