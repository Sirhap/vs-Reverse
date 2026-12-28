import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("core/original-stock-chad.mjs",url).href);
const r=await p.evaluate(async()=>{const {loadOriginalChadSuperBisha}=await import("./original-stock-chad.mjs"),m=await import("./stock-chad-super-bisha.mjs"),pack=await loadOriginalChadSuperBisha(),a={id:"chad",actorSymbol:541,slot:"p2",alive:true,grounded:true,inAir:false,x:400,y:300,facing:1,qi:300,pose:"idle",active:"move",actionState:0},i={down:true,super:true};
const bad=[m.enterChadSuperBisha(pack,{...a,qi:299},i),m.enterChadSuperBisha({...pack},a,i),m.enterChadSuperBisha(pack,{...a,pose:"walk"},i),m.enterChadSuperBisha(pack,a,{super:true}),m.enterChadSuperBisha(pack,{...a,inAir:true,grounded:false},i)];if(bad.some(Boolean))throw Error("false admission");if(!m.enterChadSuperBisha(pack,a,{...i,up:true,jump:true}))throw Error("floor bisha precedence");
const results=[];for(const face of [1,-1])for(const hit of [true,false]){
 let s=m.enterChadSuperBisha(pack,{...a,facing:face},i),frames=[],world=0,freeze=0,hits=[],check=[],sound=[];
 for(let j=0;j<300&&s.frame!==1;j++){const previous=s,animation=j%2===0;const targetBody={x:face===1?(hit?475:-500):(hit?305:1300),y:230,width:20,height:65};
 const options={animation,worldRan:!s.casterOnly,targetBody};if(s.casterOnly){freeze++;if(!animation&&m.stepChadSuperBisha(pack,s,{...options,paused:true})!==s)throw Error("pause");}else world++;
 s=m.stepChadSuperBisha(pack,s,options);if(s.frame!==previous.frame){frames.push(s.frame);if(s.cues.length)sound.push(...s.cues);if(s.checking)check.push([s.frame,s.x,s.vecX,s.steel]);}
 const vo=m.readChadSuperBishaHitVO(pack,s);if(vo&&s.frame!==previous.frame)hits.push([s.frame,vo.power,vo.hitType,vo.hurtType,vo.isBreakDef]);
 if(s.checking&&vo)throw Error("checker damage");
 if(s.frame===768&&(s.vecX||s.shadow||!s.steel))throw Error("branch velocity/shadow/steel");if(s.frame===772&&s.steel)throw Error("release");
 }
 results.push({face,hit,frames,freeze,hits,check,sound,final:{frame:s.frame,x:s.x,qi:s.qi,steel:s.steel,vecX:s.vecX,branch:s.branch}});
}return results;});
for(const q of r){assert.equal(q.freeze,30);assert.equal(q.final.frame,1);assert.equal(q.final.qi,0);assert.equal(q.final.steel,false);assert.equal(q.final.vecX,0);assert.equal(q.check[0][2],18*q.face);if(q.hit){assert.equal(q.final.branch,"hit");assert(q.frames.includes(768));assert(!q.frames.includes(767));assert.deepEqual(q.hits,[[772,200,3,0,true],[773,200,3,0,true],[782,350,5,1,true],[783,350,5,1,true],[784,350,5,1,true]]);assert.deepEqual(q.sound,[742,770]);}else{assert.equal(q.final.branch,"miss");assert(q.frames.includes(819));assert(!q.frames.includes(768));assert.deepEqual(q.hits,[]);assert.deepEqual(q.sound,[742]);assert.equal(q.check.length,25);}}
console.log(JSON.stringify(r.map(q=>({face:q.face,hit:q.hit,freeze:q.freeze,check:q.check.length,hits:q.hits,sound:q.sound,final:q.final}))));
}finally{await b.close()}
