import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
 const p=await b.newPage();await p.goto(new URL("core/stock-ulquiorra-throws.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const {loadOriginalUlquiorraThrow}=await import("./original-stock-ulquiorra.mjs"),M=await import("./stock-ulquiorra-throws.mjs"),cases=[];
for(const kind of [1,2]){const pack=await loadOriginalUlquiorraThrow(kind),E=M["enterUlquiorraThrow"+kind],S=M["stepUlquiorraThrow"+kind],H=M["readUlquiorraThrow"+kind+"Hit"];
  for(const facing of [-1,1]){
   const a={id:"ulquiorra",actorSymbol:373,slot:"p2",pose:"idle",active:"move",frame:1,cachedBodyFrame:1,alive:true,grounded:true,inAir:false,actionState:0,x:500,y:570,facing,vecX:0,vec2X:0};
   const t={...a,id:"ichigo",slot:"p1",actorSymbol:642,x:a.x+20*facing,facing:-facing},B={x:490,y:526,width:20,height:44},T={x:facing===1?511.999:468.001,y:526,width:20,height:44},input={left:facing===-1,right:facing===1},opt={attackBuffer:{left:kind===1?6:0},skillBuffer:{left:kind===2?6:0},body:B,targetBody:T};
   const denied=[E({...pack},a,t,input,opt),E(pack,{...a,actorSymbol:696},t,input,opt),E(pack,a,t,{},opt),E(pack,a,t,input,{...opt,attackBuffer:{left:0},skillBuffer:{left:0}}),E(pack,a,{...t,y:569},input,opt),E(pack,a,{...t,actionState:21},input,opt),E(pack,a,t,input,{...opt,targetBody:{...T,x:facing===1?512:468}}),E(pack,{...a,facing:-facing},t,input,opt)];
   let s=E(pack,a,t,input,opt),rows=[],hits=[],miss=[],freeze=true,forged=false;
   try{S(pack,{...s},{animation:true});}catch{forged=true;}
   for(let i=0;i<23;i++){
    const ae={...a,...s,cachedBodyFrame:s.frame},marker=pack.attackArea(s.frame,ae.x,ae.y,ae.facing);
    const extra=marker?H(pack,s,ae,t,marker,{animation:true}):null;if(extra){hits.push([s.frame,extra.hitVO.id,extra.hitVO.power,extra.hitVO.hitType,extra.hitVO.hitx]);if(!H(pack,s,ae,t,{...marker,x:marker.x+marker.width+.001},{animation:true}))miss.push(s.frame);}
    rows.push([s.frame,s.qiDelta,s.cueFrame,s.isCross]);if(s.phase==="idle")break;
    freeze&&=S(pack,s,{worldRan:false,animation:true})===s;s=S(pack,s,{animation:true});
   }
   cases.push({kind,facing,denied:denied.every(x=>x===null),hits,miss,rows,freeze,forged});
  }pack.dispose();}return cases;
 });
 for(const r of result){assert(r.denied&&r.forged&&r.freeze);assert.deepEqual(r.hits,r.kind===1?[[454,"sh1",0,11,0],[455,"sh1",0,11,0],[459,"sh12",50,0,-7],[460,"sh12",50,0,-7]]:[[426,"sh2",0,11,0],[427,"sh2",0,11,0],[433,"sh22",150,5,15],[434,"sh22",150,5,15]]);assert.deepEqual(r.miss,r.hits.map(x=>x[0]));assert.deepEqual(r.rows.filter(x=>x[1]||x[2]).map(x=>x.slice(0,3)),r.kind===1?[[454,20,null],[458,0,458]]:[[426,10,null],[430,0,430]]);assert.deepEqual(r.rows.filter(x=>x[3]).map(x=>x[0]),r.kind===1?[458,459,460,461,462,463,464]:[]);assert.equal(r.rows.at(-1)[0],1);}
 console.log(JSON.stringify(result));
}finally{await b.close();}
