import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-uryuu.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const m=await import("./original-stock-uryuu.mjs"),clock=await import("./stock-uryuu-throws.mjs"),cv=document.createElement("canvas");cv.width=800;cv.height=600;const ctx=cv.getContext("2d"),out=[];
  for(const k of [1,2]){
   const pack=await m.loadOriginalUryuuThrow(k);if(!m.isOriginalUryuuThrow(pack,k))throw Error("missing signed throw"+k);
   const enter=clock[`enterUryuuThrow${k}`],step=clock[`stepUryuuThrow${k}`],read=clock[`readUryuuThrow${k}Hit`];
   for(const d of [-1,1]){
    const a={id:"uryuu",actorSymbol:387,slot:"p2",alive:true,grounded:true,inAir:false,pose:"idle",active:"move",actionState:0,frame:1,cachedBodyFrame:1,x:400,y:400,facing:d};
    const t={id:"ichigo",slot:"p1",alive:true,grounded:true,inAir:false,actionState:0,frame:1,cachedBodyFrame:1,x:400+d*20,y:400};
    const body={x:390,y:340,width:20,height:60},targetBody={x:d===1?410:370,y:340,width:20,height:60};
    const opts={animation:false,body,targetBody,attackBuffer:k===1?{left:6}:null,skillBuffer:k===2?{left:6}:null};
    const input=d===1?{right:true}:{left:true};let s=enter(pack,a,t,input,opts);if(!s)throw Error("source genuine capture geometry");
    if(enter(pack,a,t,input,{...opts,targetBody:{...targetBody,x:targetBody.x+100*d}}))throw Error("remote catch");
    const frames=[],hits=[],cues=[];let qi=0;
    for(let i=0;i<100&&s.phase!=="idle";i++){
     if(!pack.draw(ctx,s.frame,400,400,d))throw Error("draw");frames.push(s.frame);
     s=step(pack,s,{animation:true});qi+=s.qiDelta;for(const c of s.cueFrames??[]){const z=pack.sound(c);if(!z)throw Error("cue");cues.push([c,z.sampleRate,z.length]);}
     if(s.phase==="idle")break;const area=pack.attackArea(s.frame,a.x,a.y,d);
     if(area){const hit=read(pack,s,{...a,frame:s.frame,cachedBodyFrame:s.frame},t,area,{animation:true});if(!hit)throw Error("marker contact"+s.frame);if(pack.attackLabel(s.frame)!==hit.hitVO.id)throw Error("native label");hits.push([s.frame,hit.hitVO]);}
    }
    out.push({k,d,qi,frames,cues,hits});
   }
   pack.dispose();
  }return {out,pixels:ctx.getImageData(0,0,800,600).data.some(v=>v!==0)};
 });
 assert(proof.pixels);for(const x of proof.out){assert.equal(x.qi,15);assert.deepEqual(x.hits.map(a=>a[0]),x.k===1?[452,453,457,458]:[475,476,481,482,494,495]);assert.deepEqual(x.hits.map(a=>a[1].power),x.k===1?[0,0,50,50]:[0,0,20,20,150,150]);assert.deepEqual(x.cues,x.k===1?[[4561,22050,8996],[4562,22050,8261]]:[[4801,22050,16405],[4802,44100,8064],[493,22050,27078]]);}
 const blocked=[];for(const path of ["stock-uryuu-throw-1/manifest.json","stock-uryuu-throw-1/actor.png","stock-uryuu-throw-1/sound-208.wav","stock-uryuu-throw-2/manifest.json","stock-uryuu-throw-2/actor.png","stock-uryuu-throw-2/sound-213.wav"]){const glob="**/assets/"+path,kind=path.includes("throw-1")?1:2;let denied=0;await p.route(glob,r=>{denied++;return r.abort();});assert.equal(await p.evaluate(async k=>(await (await import("./original-stock-uryuu.mjs")).loadOriginalUryuuThrow(k))===null,kind),true);assert(denied);await p.unroute(glob);blocked.push(path);}
 console.log(JSON.stringify({...proof,blocked}));
}finally{await b.close();}
