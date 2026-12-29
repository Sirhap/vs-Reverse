import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const S=await import("./original-stock-sasuke-xz.mjs"),U=await import("./stock-sasuke-xz-super-bisha.mjs"),J=await import("./stock-sasuke-xz-first-j.mjs");
  const [p,chain,j4]=await Promise.all([S.loadOriginalSasukeXzSuperBisha(),S.loadOriginalSasukeXzChain(),S.loadOriginalSasukeXzJ4()]);
  if(!S.isOriginalSasukeXzSuperBisha(p)||S.isOriginalSasukeXzSuperBisha({...p}))throw Error("unsigned super I");
  const cv=new OffscreenCanvas(800,650),ctx=cv.getContext("2d"),draw=ctx.drawImage.bind(ctx);let count=0,rot=0;ctx.drawImage=(...args)=>{count++;const t=ctx.getTransform();if(Math.abs(t.b)>.001||Math.abs(t.c)>.001)rot++;return draw(...args);};
  const root=[];for(let f=1155;f<1285;f++){count=0;rot=0;ctx.clearRect(0,0,800,650);if(!p.draw(ctx,f,250,570,1,f-1155))throw Error("source draw");root.push([f,count,rot,!!p.bodyArea(f,250,570,1)]);}
  const face=p.face("face2");ctx.clearRect(0,0,800,650);ctx.drawImage(face,0,0);const faceProof=[face.width,face.height,ctx.getImageData(0,0,169,120).data.some((v,i)=>i%4===3&&v>0)];
  const pcm=[];for(const f of [1157,1204,"1204:2",1219]){const v=p.sound(f),o=new OfflineAudioContext(v.numberOfChannels,v.length,v.sampleRate),n=o.createBufferSource();n.buffer=v;n.connect(o.destination);n.start();const r=await o.startRendering();pcm.push([f,r.sampleRate,r.numberOfChannels,r.length,r.getChannelData(0).some(n=>n!==0)]);}
  const u=p.sound(1204),v=p.sound("1204:2"),o=new OfflineAudioContext(1,Math.max(u.length,v.length),11025);
  for(const q of [u,v]){const n=o.createBufferSource();n.buffer=q;n.connect(o.destination);n.start(0);}
  const mixed=(await o.startRendering()).getChannelData(0),a0=u.getChannelData(0),b0=v.getChannelData(0);let overlap=0,err=0;for(let i=0;i<mixed.length;i++){if(a0[i]&&b0[i])overlap++;err=Math.max(err,Math.abs(mixed[i]-(a0[i]??0)-(b0[i]??0)));}
  const a={id:"sasuke_xz",actorSymbol:602,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",actionState:0,x:250,y:570,vecX:0,vecY:0,facing:1,qi:300,frame:1},b={id:"ichigo",alive:true,canBeHit:true,isAllowBeHit:true,hitGap:0,x:350,y:570};
  function run(facing){let s=U.enterSasukeXzSuperBisha(p,{...a,facing},{down:true,super:true}),rows=[],hits=[];
   while(s.phase!=="idle"){rows.push(s);const key=s.frame<1224?"cbs1":s.frame<1227?"cbs2":s.frame<1257?"cbs3":"cbs",m=p.superBishaArea(s.frame,s.x,s.y,s.facing,key+"atm");if(m&&s.bodyWarm){const owner={...a,cachedBodyFrame:s.frame,x:s.x,y:s.y,facing:s.facing},h=U.sampleSasukeXzSuperBisha(p,s,owner,b,{x:m.x+m.width-.125,y:m.y+m.height-.125,width:1,height:1},{animation:true});if(!h||U.sampleSasukeXzSuperBisha(p,s,owner,b,{x:m.x+m.width+.001,y:m.y,width:1,height:1},{animation:true}))throw Error("super source intersection");hits.push([h.sourceFrame,h.hitVO.id,h.hitVO.power,h.hitVO.hitType,h.rect.width]);}s=U.stepSasukeXzSuperBisha(p,s,{animation:true,worldRan:!s.casterOnly});}return {rows,hits};
  }
  let j=J.enterSasukeXzFirstJ(a,{attack:true},{alive:true,grounded:true});while(j.frame!==283)j=J.stepSasukeXzFirstJ(j,{animation:true,input:{attack:true},chainPack:chain,j4Pack:j4});
  const derived=U.enterSasukeXzSuperBisha(p,{...a,...j,active:"candidate-j",candidateJ:j},{down:true,super:true},{j4Pack:j4});
  return {root,faceProof,pcm,overlap,err,right:run(1),left:run(-1),derived,low:U.enterSasukeXzSuperBisha(p,{...a,qi:299.99},{down:true,super:true})};
 });
 assert.equal(result.root.length,130);assert.deepEqual(result.root.filter(r=>!r[3]).map(r=>r[0]),Array.from({length:67},(_,i)=>1155+i));assert(result.root.some(r=>r[2]>0));
 assert.deepEqual(result.faceProof,[169,120,true]);assert.deepEqual(result.pcm,[[1157,11025,1,14350,true],[1204,11025,1,16405,true],["1204:2",11025,1,11035,true],[1219,11025,1,45598,true]]);assert(result.overlap>10000&&result.err<1e-6);
 for(const r of [result.right,result.left]){assert(r.rows[0].qi===0&&r.rows[0].actionState===13&&r.rows[0].shine===648163);assert.equal(r.rows.filter(q=>q.casterOnly).length,57);assert.deepEqual(r.rows.find(q=>q.frame===1193).slow,{factor:1.5,durationMs:1000});assert.deepEqual(r.rows.find(q=>q.frame===1204).cues,[439,440]);assert.deepEqual(r.hits.map(h=>h.slice(0,4)),[...Array.from({length:3},(_,i)=>[1219+i,"cbs1",150,5]),...Array.from({length:3},(_,i)=>[1224+i,"cbs2",150,7]),...Array.from({length:30},(_,i)=>[1227+i,"cbs3",20,4]),...Array.from({length:4},(_,i)=>[1257+i,"cbs",20,4])]);assert(r.hits.every(h=>Math.abs(h[4]-.125)<1e-9));}
 assert.equal(result.derived.frame,1155);assert.equal(result.low,null);
 for(const path of ["stock-sasuke-xz-super-bisha/actor.png","stock-sasuke-xz-super-bisha/sound-440.wav","stock-sasuke-xz-upper-bisha/face.png"]){const c=await b.newContext({serviceWorkers:"block"}),p=await c.newPage();let blocked=0;await c.route("**/assets/"+path,r=>{blocked++;return r.abort();});await p.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);assert(await p.evaluate(async()=>!(await (await import("./original-stock-sasuke-xz.mjs")).loadOriginalSasukeXzSuperBisha()))&&blocked>0);await c.close();}
 console.log(JSON.stringify({root:result.root.length,face:result.faceProof,pcm:result.pcm,overlap:result.overlap,err:result.err,hits:result.right.hits,missing:3}));
}finally{await b.close();}
