import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/stock-byakuya-direction-j.mjs",url).href);
 const out=await page.evaluate(async()=>{
  const D=await import("./stock-byakuya-direction-j.mjs"),M=await import("./original-stock-byakuya.mjs"),J=await import("./stock-byakuya-first-j.mjs");
  const [p,c]=await Promise.all([M.loadOriginalByakuyaDirectionJ(),M.loadOriginalByakuyaChain()]);if(!p||!c)throw Error("source");
  const actor=facing=>({id:"byakuya",actorSymbol:640,slot:"p2",active:"move",pose:"idle",frame:1,actionState:0,alive:true,grounded:true,x:400,y:570,facing,vecX:0,vecY:0});
  const enter=(a,dir,opts)=>D.enterByakuyaDirectionJ(p,a,{attack:true,[dir]:true},opts),rows=[],denied=[],grants=["up-j","down-j","up-u","neutral-bisha","upper-bisha","super-bisha","j2"];
  for(const face of [-1,1])for(const phase of [false,true])for(const dir of ["up","down"]){
   let s=enter(actor(face),dir);const start=s.frame,trail=[];
   for(let tick=0;s.pose!=="idle"&&tick<90;tick++){
    const before=s;s=D.stepByakuyaDirectionJ(p,s,{animation:(tick%2===0)===phase});
    trail.push({frame:s.frame,pose:s.pose,state:s.actionState,x:s.x,raw:s.vecX,d:s.dampingX,qi:s.qiDelta,dust:s.dustCue,shadow:s.shadow,shine:s.shine,sound:s.soundFrame,hit:D.readByakuyaDirectionJHitVO(p,s),grants:grants.filter(k=>D.hasByakuyaDirectionGrant(p,s,k))});
    if(D.isByakuyaDirectionJ(p,s)){
     const a={...actor(face),...s,active:"byakuya-direction-j",byakuyaDirectionJ:s};
     if(s.frame===199||s.frame===207)denied.push(!enter(a,"up"));if(s.frame===200){const up=enter(a,"up");denied.push(up?.frame===235&&up?.qiDelta===15,Math.abs(up.x-(s.x+s.vecX/2))<1e-8);}
     denied.push(D.stepByakuyaDirectionJ(p,s,{worldRan:false,animation:true})===s);
    }
    if(tick>0&&s.pose!=="idle"&&Math.abs(s.x-before.x-before.vecX*.5)>1e-8)throw Error("bad old-vector order");
   }
   rows.push({face,phase,dir,start,trail});
  }
  const a=actor(1),opts={alive:true,grounded:true},walk={...a,pose:"walk",frame:13,vecX:10},key={attack:true};
  let j=J.enterByakuyaFirstJ(a,key,opts);const floor=q=>({...a,...q,active:"candidate-j",candidateJ:q}),step=(q,input)=>J.stepByakuyaFirstJ(q,{animation:true,input,chainPack:c});
  while(j.frame<136)j=step(j);denied.push(!enter(floor(j),"up"));j=step(j);denied.push(enter(floor(j),"up")?.frame===235,!enter(floor(j),"down"));j=step(j,key);
  while(j.frame<155)j=step(j);denied.push(!enter(floor(j),"down"));j=step(j);denied.push(enter(floor(j),"down")?.frame===191,!enter(floor(j),"up"));
  const d=enter(a,"down"),up=enter(a,"up"),both=D.enterByakuyaDirectionJ(p,a,{attack:true,up:true,down:true});
  denied.push(enter(walk,"up")?.x===405,!enter(walk,"down"),!enter({...walk,frame:27},"up"),both?.frame===235,!enter({...a,actorSymbol:1054},"down"),!enter({...a,inAir:true},"up"),!enter({...a,slot:"p1"},"up"),!enter(a,"up",{preempted:true}),!D.enterByakuyaDirectionJ(c,a,{attack:true,up:true}),!D.isByakuyaDirectionJ(p,{...d}),!D.isByakuyaDirectionJ(c,up));
  p.dispose();c.dispose();denied.push(!D.isByakuyaDirectionJ(p,d));return {rows,denied};
 });
 assert(out.denied.every(Boolean));for(const {face,phase,dir,trail,start} of out.rows){
  const down=dir==="down",f=start+Number(phase);assert.deepEqual([trail[0].frame,trail[0].x],[f,400]);assert.equal(trail.at(-1).pose,"idle");assert.equal(trail.at(-1).frame,1);
  const states=trail.filter(s=>s.pose!=="idle"),unique=states.filter((s,i)=>!i||s.frame!==states[i-1].frame),expectEnd=down?216:268;
  assert.deepEqual(unique.map(q=>q.frame),Array.from({length:expectEnd-f+1},(_,i)=>f+i));
  assert.deepEqual(states.filter(q=>q.sound!==null).map(q=>q.sound),down?[194,195]:[238,245]);assert.deepEqual(states.filter(q=>q.shine).map(q=>[q.frame,q.shine]),[[down?196:248,0x7dd1ec]]);
  assert.equal(states.filter(q=>q.dust).length,down?1:0);const qi=states.filter(q=>q.qi);assert.deepEqual(qi.map(q=>[q.frame,q.qi]),[[down?192:f,down?10:15]]);
  for(const q of unique){
   assert.equal(q.shadow,q.frame<(down?200:252));assert.equal(q.state,q.frame<(down?207:247)?11:40);
   assert.deepEqual(q.grants,down&&q.frame>=200&&q.frame<207?["up-j"]:!down&&q.frame>=255&&q.frame<262?["up-u","neutral-bisha"]:[]);
   if(down&&q.frame===195){assert.equal(q.raw,15*face);assert.equal(q.d,1);}
   if(!down&&(q.frame===237||q.frame===246)){assert.equal(q.raw,(q.frame===237?5:3)*face);assert.equal(q.d,q.frame===237?.5:.3);}
  }
  assert.deepEqual(unique.filter(q=>q.hit).map(q=>[q.frame,q.hit.id,q.hit.power,q.hit.hitType,q.hit.hitx,q.hit.hity,q.hit.hurtTime,q.hit.hurtType,q.hit.isBreakDef]),down?[196,197].map(f=>[f,"kj1",60,6,8,0,300,0,false]):[240,241,247,248].map(f=>f<247?[f,"kj21",30,1,1,0,300,0,false]:[f,"kj2",50,5,5,-10,600,0,false]));
 }
 console.log(JSON.stringify({runs:out.rows.length,checks:out.denied.length,grants:[[200,206,"up-j"],[255,261,"neutral-bisha/up-u"]],contacts:[[196,197],[240,241],[247,248]]}));
}finally{await b.close();}
