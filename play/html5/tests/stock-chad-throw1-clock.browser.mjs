import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
 const p=await b.newPage();await p.goto(new URL("core/stock-chad-throw1.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const {loadOriginalChadThrow1}=await import("./original-stock-chad.mjs"),{enterChadThrow1:E,stepChadThrow1:S,readChadThrow1Hit:H}=await import("./stock-chad-throw1.mjs"),pack=await loadOriginalChadThrow1(),cases=[];
  for(const facing of [-1,1]){
   const a={id:"chad",actorSymbol:541,slot:"p2",pose:"idle",active:"move",frame:1,cachedBodyFrame:1,alive:true,grounded:true,inAir:false,actionState:0,x:500,y:570,facing,vecX:0,vec2X:0};
   const t={...a,id:"ichigo",slot:"p1",actorSymbol:642,x:a.x+20*facing,facing:-facing},B={x:490,y:526,width:20,height:44},T={x:facing===1?511.999:468.001,y:526,width:20,height:44},input={left:facing===-1,right:facing===1},opt={attackBuffer:{left:6},body:B,targetBody:T};
   const denied=[E({...pack},a,t,input,opt),E(pack,{...a,actorSymbol:696},t,input,opt),E(pack,a,t,{},opt),E(pack,a,t,input,{...opt,attackBuffer:{left:0}}),E(pack,a,{...t,y:569},input,opt),E(pack,a,{...t,actionState:21},input,opt),E(pack,a,t,input,{...opt,targetBody:{...T,x:facing===1?512:468}}),E(pack,{...a,facing:-facing},t,input,opt)];
   let s=E(pack,a,t,input,opt),rows=[],hits=[],miss=[],freeze=true,forged=false;
   try{S(pack,{...s},{animation:true});}catch{forged=true;}
   for(let i=0;i<16;i++){
    const ae={...a,...s,cachedBodyFrame:s.frame},marker=pack.attackArea(s.frame,ae.x,ae.y,ae.facing);
    const extra=marker?H(pack,s,ae,t,marker,{animation:true}):null;if(extra){hits.push([s.frame,extra.hitVO.id,extra.hitVO.power,extra.hitVO.hitType,extra.hitVO.hitx]);if(!H(pack,s,ae,t,{...marker,x:marker.x+marker.width+.001},{animation:true}))miss.push(s.frame);}
    rows.push([s.frame,s.qiDelta,s.cueFrame]);if(s.phase==="idle")break;
    freeze&&=S(pack,s,{worldRan:false,animation:true})===s;s=S(pack,s,{animation:true});
   }
   cases.push({facing,denied:denied.every(x=>x===null),hits,miss,rows,freeze,forged});
  }pack.dispose();return cases;
 });
 for(const r of result){assert(r.denied&&r.forged&&r.freeze);assert.deepEqual(r.hits,[[506,"sh1",0,11,0],[507,"sh1",0,11,0],[514,"sh12",50,3,5],[515,"sh12",50,3,5]]);assert.deepEqual(r.miss,[506,507,514,515]);assert.deepEqual(r.rows.filter(x=>x[1]||x[2]),[[506,10,null],[514,0,514]]);assert.equal(r.rows.at(-1)[0],1);}
 console.log(JSON.stringify(result));
}finally{await b.close();}
