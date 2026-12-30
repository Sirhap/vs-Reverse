import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-karin.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const S=await import("./original-stock-karin.mjs"),T=await import("./stock-karin-throws.mjs"),U=await import("./stock-karin-upper-bisha.mjs"),throws=await S.loadOriginalKarinThrows(),upper=await S.loadOriginalKarinUpperBisha(),cases=[];
  if(!S.isOriginalKarinThrows(throws)||!S.isOriginalKarinUpperBisha(upper))throw Error("unsigned source");
  const base={id:"karin",actorSymbol:425,slot:"p2",pose:"idle",active:"move",frame:1,cachedBodyFrame:1,alive:true,grounded:true,inAir:false,actionState:0,x:500,y:570,facing:1,vecX:0,vec2X:0,qi:300};
  for(const kind of [1,2])for(const facing of [-1,1]){
    const a={...base,facing},t={...a,id:"ichigo",actorSymbol:642,slot:"p1",x:a.x+20*facing,facing:-facing},B={x:490,y:526,width:20,height:44},target={x:facing===1?511.999:468.001,y:526,width:20,height:44},i={left:facing===-1,right:facing===1},o={attackBuffer:{left:kind===1?6:0},skillBuffer:{left:kind===2?6:0},body:B,targetBody:target},K=T.karinFloorThrows;
    const denied=[K.enter(kind,{...throws},a,t,i,o),K.enter(kind,throws,{...a,actorSymbol:426},t,i,o),K.enter(kind,throws,a,t,{},o),K.enter(kind,throws,a,t,i,{...o,targetBody:{...target,x:facing===1?512:468}}),K.enter(kind,throws,a,t,i,{...o,attackBuffer:{left:0},skillBuffer:{left:0}})];
    let s=K.enter(kind,throws,a,t,i,o),rows=[],hits=[],miss=[],pause=true;while(s.phase!=="idle"){
     const ae={...a,...s,cachedBodyFrame:s.frame},marker=throws.attackArea(s.frame,s.x,s.y,s.facing),hit=marker&&K.read(kind,throws,s,ae,t,marker,{animation:true});
     if(hit){hits.push([s.frame,hit.hitVO.id,hit.hitVO.power,hit.hitVO.hitType]);if(!K.read(kind,throws,s,ae,t,{...marker,x:marker.x+marker.width+.001},{animation:true}))miss.push(s.frame);}
     if(s.qiDelta||s.cueFrames.length)rows.push([s.frame,s.qiDelta,s.cueFrames]);pause&&=K.step(kind,throws,s,{worldRan:false,animation:true})===s;s=K.step(kind,throws,s,{animation:true});
    }
    cases.push({kind,facing,denied:denied.every(x=>x===null),hits,miss,rows,pause,idle:s.frame});
  }
  const invalid=U.enterKarinUpperBisha(upper,{...base,qi:99},{up:true,super:true})===null&&U.enterKarinUpperBisha({...upper},base,{up:true,super:true})===null;
  let u=U.enterKarinUpperBisha(upper,base,{up:true,super:true}),heals=[],cues=[],hits=[],open=[],grants=[],pause=true;const deniedAtEntry=u.qi===200&&!u.bodyWarm;
  const canvas=document.createElement("canvas");canvas.width=500;canvas.height=400;const ctx=canvas.getContext("2d");
  let screenDraws=0;const draw=ctx.drawImage.bind(ctx);ctx.drawImage=function(...v){if(this.globalCompositeOperation==="screen")screenDraws++;return draw(...v);};
  while(u.phase!=="idle"){
   const marker=upper.attackArea(u.frame,u.x,u.y,u.facing),h=marker&&U.sampleKarinUpperBisha(upper,u,u,marker);
   if(h)hits.push([u.frame,h.hitVO.power,h.hitVO.hitType]);if(u.healPercent)heals.push([u.frame,u.healPercent]);if(u.cues.length)cues.push(...u.cues);
   if(u.frame===670||u.frame===718)open.push([u.frame,u.casterOnly]);if(u.frame===729)grants.push([u.loops,u.free]);
   if(u.frame===730||u.frame===743)upper.draw(ctx,u.frame,240,250,1,u.childTick);
   pause&&=U.stepKarinUpperBisha(upper,u,{paused:true,animation:true})===u;
   u=U.stepKarinUpperBisha(upper,u,{animation:true,worldRan:!u.casterOnly});
  }
  const mix=async(f,g)=>{const x=throws.sound(f),y=throws.sound(g),len=Math.max(x.length,y.length),c=new OfflineAudioContext(1,len,x.sampleRate),nodes=[x,y].map(z=>{const s=c.createBufferSource();s.buffer=z;s.connect(c.destination);s.start();return s;});const out=await c.startRendering();let overlap=0;for(let i=0;i<Math.min(x.length,y.length);i++)if(x.getChannelData(0)[i]!==0&&y.getChannelData(0)[i]!==0)overlap++;return [out.length,out.sampleRate,overlap];};
  const pixels=ctx.getImageData(0,0,500,400).data;let visible=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i])visible++;
  return {cases,upper:{invalid,deniedAtEntry,heals,cues,hits,open,grants,pause,idle:u.frame,screenDraws,visible,face:[upper.face("bisha").width,upper.face("bisha").height]},mix:[await mix(535,5351),await mix(557,5571)]};
 });
 for(const r of result.cases){assert(r.denied&&r.pause);assert.equal(r.idle,1);const expected=r.kind===1?[[531,"sh1",0,11],[532,"sh1",0,11],[536,"sh12",50,3],[537,"sh12",50,3]]:[[551,"sh2",0,11],[552,"sh2",0,11],[557,"sh22",150,6],[558,"sh22",150,6]];assert.deepEqual(r.hits,expected);assert.deepEqual(r.miss,expected.map(x=>x[0]));assert.deepEqual(r.rows,r.kind===1?[[531,10,[]],[535,0,[535,5351]]]:[[551,20,[]],[557,0,[557,5571]]]);}
 const u=result.upper;assert(u.invalid&&u.deniedAtEntry&&u.pause);assert.equal(u.idle,1);assert.deepEqual(u.open,[[670,true],[718,false]]);assert.deepEqual(u.hits,[[721,100,5],[722,100,5],[723,100,5]]);assert.deepEqual(u.heals,Array.from({length:10},()=>[736,.03]));assert.deepEqual(u.cues,[675,721,...Array(10).fill(732)]);assert.deepEqual(u.grants,Array.from({length:10},(_,i)=>[i,i!==0]));assert.equal(u.screenDraws,20);assert(u.visible>100&&u.face.join()==="170,120");assert(result.mix[0][0]===8261&&result.mix[0][2]>1000&&result.mix[1][0]===16871&&result.mix[1][2]>1000);
 console.log(JSON.stringify({cases:result.cases,upper:u,mix:result.mix}));
}finally{await b.close();}
