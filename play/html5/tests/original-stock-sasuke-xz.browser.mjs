// Layered source pack independently rendered with exact transforms and original audio.
import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-sasuke-xz.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async()=>{
  const S=await import("./original-stock-sasuke-xz.mjs"),J=await import("./stock-sasuke-xz-first-j.mjs");
  const [m,j,e]=await Promise.all([S.loadOriginalSasukeXzMotion(),S.loadOriginalSasukeXzFirstJ(),S.loadOriginalSasukeXzEncounter()]);
  if(!S.isOriginalSasukeXzMotion(m)||!S.isOriginalSasukeXzFirstJ(j)||!S.isOriginalSasukeXzEncounter(e))throw Error("Source #602 pack not admitted");
  const c=new OffscreenCanvas(840,1000).getContext("2d",{willReadFrequently:true}),orig=c.drawImage.bind(c),layers=[];
  c.drawImage=function(im,...args){layers.push({alpha:this.globalAlpha,m:[this.getTransform().a,this.getTransform().d,this.getTransform().e,this.getTransform().f],args});return orig(im,...args);};
  const intro=m.draw(c,1415,400,950,-1,6),introLayers=layers.splice(0);
  const guard=e.draw(c,1294,400,950,1,4),guardLayers=layers.splice(0);
  const walkHashes=[];
  for(let child=0;child<12;child++){
   c.clearRect(0,0,840,1000);m.draw(c,10,400,950,1,child);
   walkHashes.push([...new Uint8Array(await crypto.subtle.digest("SHA-256",c.getImageData(300,800,220,150).data))].map(x=>x.toString(16).padStart(2,"0")).join(""));
  }
  const a=j.attackArea(181,400,570,1),left=j.attackArea(181,400,570,-1),body=m.bodyArea(1,400,570,1);
  let state=J.enterSasukeXzFirstJ({id:"sasuke_xz",actorSymbol:602,x:400,y:570,pose:"idle",frame:1,facing:1,vecX:0,vecY:0},{attack:true},{alive:true,grounded:true});
  state=J.stepSasukeXzFirstJ(J.stepSasukeXzFirstJ(state,{animation:true}),{animation:true});
  const ab=j.attackArea(181,state.x,state.y,state.facing);
  const t={fighterId:"ichigo",actorSymbol:642,frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",grounded:true,alive:true,facing:1,y:570,x:ab.x+ab.width+10.55};
  const h=J.sampleSasukeXzFirstJContact(j,state,{...t,x:t.x-.125},{animationTick:true,opposingPair:true});
  const miss=J.sampleSasukeXzFirstJContact(j,state,{...t,x:t.x+.001},{animationTick:true,opposingPair:true});
  const sounds=[m.sound(37),m.sound(1415),j.sound(180),e.sound(1378),e.sound(1388),e.sound(1523),e.voice("hurt")].map(b=>[b.sampleRate,b.numberOfChannels,b.length,b.getChannelData(0).some(x=>Math.abs(x)>.01)]);
  const pcm=j.sound(180),ac=new OfflineAudioContext(1,pcm.length,pcm.sampleRate),n=ac.createBufferSource();n.buffer=pcm;n.connect(ac.destination);n.start();
  const actual=(await ac.startRendering()).getChannelData(0).some(x=>Math.abs(x)>.01);
  const faces=["small","big","bar","win"].map(n=>[m.face(n).width,m.face(n).height]);
  const row=m.row(1415);if(JSON.stringify(e.row(1542).paint)!==JSON.stringify(e.row(1543).paint)||JSON.stringify(e.row(1570).paint)!==JSON.stringify(e.row(1571).paint))throw Error("terminal source display mismatch");if(!Object.isFrozen(row.paint[0]))throw Error("signed source placement must be immutable");
  const drewAll=[...Array(43)].every((_,i)=>m.draw(c,1403+i,400,950,1,(i+1)%8))&&[1312,1319,1325,1330,1340,1349,1358,1378,1388,1521,1542,1543,1551,1570,1571].every(f=>e.draw(c,f,400,950,-1,2));
  [m,j,e].forEach(p=>p.dispose());
  return {intro,introLayers,guard,guardLayers,walkChildren:new Set(walkHashes).size,a,left,body,hit:h,miss,sounds,actual,faces,drewAll,row,disposed:!S.isOriginalSasukeXzMotion(m)&&!m.row(1)};
 });
 assert(r.intro&&r.guard&&r.drewAll&&r.actual&&r.disposed);assert.equal(r.introLayers.length,2);assert.equal(r.introLayers[1].alpha,205/256);
 assert.equal(r.guardLayers.length,3);assert.deepEqual(r.guardLayers.map(x=>x.alpha),[.5,1,.5]);assert(r.walkChildren>=6);
 assert.deepEqual(r.faces,[[50,48],[245,62],[102,64],[300,250]]);
 assert.equal(r.hit.sourceFrame,181);assert.equal(r.hit.hitVO.power,20);assert(Math.abs(r.hit.rect.width-.125)<1e-8);assert.equal(r.miss,null);
 assert(Math.abs(r.a.x+r.left.x+r.a.width-800)<1e-8);
 assert.deepEqual(r.sounds,[[11025,2,8064,true],[11025,1,9716,true],[44100,1,8064,true],[11025,2,8064,true],[22050,2,4700,true],[11025,1,36250,true],[11025,1,6888,true]]);
 console.log(JSON.stringify({source:602,introLayers:r.introLayers,guardLayers:r.guardLayers,walkChildren:r.walkChildren,faces:r.faces,sounds:r.sounds,hit:r.hit,sourceAll:r.drewAll}));
}finally{await b.close();}
