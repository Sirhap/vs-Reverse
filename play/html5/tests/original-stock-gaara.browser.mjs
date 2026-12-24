// Signed original Gaara planes, collision markers, children, portraits and local PCM.
// This direct browser proof verifies original media; the normal shared host owns battle admission.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});
 await p.goto(new URL("core/original-stock-gaara.mjs",process.env.BVN_PREVIEW_URL).href);
 const result=await p.evaluate(async()=>{
  const G=await import("./original-stock-gaara.mjs"),J=await import("./stock-gaara-first-j.mjs");
  const [motion,first,reaction]=await Promise.all([G.loadOriginalGaaraMotion(),G.loadOriginalGaaraFirstJ(),G.loadOriginalGaaraReactions()]);
  if(!G.isOriginalGaaraMotion(motion)||!G.isOriginalGaaraFirstJ(first)||!G.isOriginalGaaraReactions(reaction))throw Error("source Gaara packs");
  const hash=async data=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",data))].map(x=>x.toString(16).padStart(2,"0")).join("");
  const c=new OffscreenCanvas(240,200).getContext("2d",{willReadFrequently:true}),draw=c.drawImage.bind(c);
  const layers=[];let firstImage=null;
  c.drawImage=function(im,...args){const m=this.getTransform();layers.push([args,[m.a,m.b,m.c,m.d,m.e,m.f]]);firstImage=im;return draw(im,...args);};
  if(!first.draw(c,128,80,120,1,4))throw Error("source layered sand");
  const right=await hash(c.getImageData(0,0,240,200).data);
  const sandLayers=layers.splice(0),probe=new OffscreenCanvas(firstImage.width,firstImage.height).getContext("2d",{willReadFrequently:true});
  probe.drawImage(firstImage,0,0);
  const tint=[...probe.getImageData(5,399,1,1).data]; // independently rasterized original #64 (214,206,156,255) + (-50,-50,-41,0)
  c.clearRect(0,0,240,200);first.draw(c,128,160,120,-1,4);
  const mirror=await hash(c.getImageData(0,0,240,200).data);layers.length=0;
  c.clearRect(0,0,240,200);reaction.draw(c,1018,120,120,1);
  const rotated=layers[0][1];layers.length=0;
  const actual=Array.from({length:18},(_,i)=>first.row(128).layers[0].cells[i]);
  const intro=[0,29,30,88,89].map(age=>motion.introPose(age));
  const introPaint=intro.every(({frame,child})=>motion.draw(c,frame,120,120,-1,child));
  const faces=["small","big","bar","win"].map(role=>[role,motion.face(role).width,motion.face(role).height]);
  const sounds=[first.sounds(128)[0],motion.sounds(1088)[0],reaction.sounds(1065)[0],reaction.sounds(1074)[0],reaction.sounds(1195)[0],
    reaction.voice("hurt",{random:()=>0})].map(buffer=>[buffer.sampleRate,buffer.numberOfChannels,buffer.length,buffer.getChannelData(0).some(x=>Math.abs(x)>.01)]);
  const source=first.sounds(128)[0],audio=new OfflineAudioContext(1,source.length,source.sampleRate),node=audio.createBufferSource();
  node.buffer=source;node.connect(audio.destination);node.start();const sample=await audio.startRendering(),audioReal=sample.getChannelData(0).some(x=>Math.abs(x)>.01);
  let state=J.enterGaaraFirstJ({id:"gaara",x:500,y:570,pose:"idle",frame:1,facing:1,vecX:0,vecY:0},{attack:true},{alive:true,grounded:true});
  state=J.stepGaaraFirstJ(J.stepGaaraFirstJ(state,{animation:true}),{animation:true});
  const a=first.attackArea(128,500,570,1),left=first.attackArea(128,500,570,-1);
  const t={fighterId:"ichigo",actorSymbol:642,frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",grounded:true,alive:true,facing:1,y:570,x:a.x+a.width+10.55};
  const options={animationTick:true,opposingPair:true};
  const hit=J.sampleGaaraFirstJContact(first,state,{...t,x:t.x-.125},options);
  const miss=J.sampleGaaraFirstJContact(first,state,{...t,x:t.x+.001},options);
  let voiceDraws=0;const rng=()=>{voiceDraws++;return .2;};
  const v=reaction.voice("die",{random:rng}),oneDraw=voiceDraws;
  const busy=reaction.voice("die",{busy:true,random:rng}),busyDraws=voiceDraws-oneDraw;
  const blocked=reaction.voice("die",{rate:.19,random:rng}),rejectedDraws=voiceDraws-oneDraw-busyDraws;
  const boundary=reaction.voice("die",{rate:0,random:()=>0});
  const voiceProof=[oneDraw,busyDraws,rejectedDraws,v?.length,busy,blocked,boundary?.length];
  const drawing=document.createElement("canvas");drawing.width=560;drawing.height=220;document.body.replaceChildren(drawing);
  const visible=drawing.getContext("2d");visible.fillStyle="#6f788f";visible.fillRect(0,0,560,220);
  motion.draw(visible,1,85,165,1,3);first.draw(visible,128,240,165,1,4);reaction.draw(visible,981,400,165,-1);
  const report={sandLayers,tint,right,mirror,rotated,children:actual.map(([key,m])=>[key,m[4],m[5]]),
    intro,introPaint,faces,sounds,audioReal,voiceProof,attack:a,left,hit,miss,
    body:motion.bodyArea(1,500,570,1),airFlags:[first.attackArea(127,500,570,1),first.attackArea(130,500,570,1)],
    badChild:first.draw(c,128,80,120,1,0)};
  [motion,first,reaction].forEach(x=>x.dispose());
  return {...report,closed:!G.isOriginalGaaraFirstJ(first)&&first.row(128)===null&&first.sounds(128).length===0};
 });
 console.log(JSON.stringify(result));
 assert.deepEqual(result.tint,[164,156,115,255]);assert.equal(result.sandLayers.length,2);
 assert.equal(result.sandLayers[1][0][1],399);assert.notEqual(result.right,result.mirror);
 assert(result.rotated[1]<0&&result.rotated[2]>0);assert(Math.abs(result.rotated[0]-33868/65536)<1e-8);
 assert.equal(result.children.length,18);assert(result.children.some(row=>row[1]!==0||row[2]!==0));
 assert.deepEqual(result.intro,[{frame:1084,child:2},{frame:1113,child:1},{frame:1114,child:2},{frame:1172,child:6},{frame:1,child:3}]);
 assert(result.introPaint&&result.audioReal&&result.closed);assert.equal(result.faces.length,4);
 assert.deepEqual(result.voiceProof,[1,0,1,15624,null,null,15624]);
 assert.deepEqual(result.sounds,[[44100,1,8064,true],[22050,1,18200,true],[11025,2,8064,true],
   [22050,2,4700,true],[22050,1,32144,true],[22050,1,15624,true]]);
 assert.equal(result.hit.sourceFrame,128);assert.equal(result.hit.hitVO.power,30);assert(Math.abs(result.hit.rect.width-.125)<1e-8);
 assert.equal(result.miss,null);assert.deepEqual(result.airFlags,[null,null]);assert.equal(result.badChild,false);
 assert(Math.abs(result.attack.width-result.left.width)<1e-10);
 assert(Math.abs(result.attack.x+result.left.x+result.attack.width-1000)<1e-8);
 if(process.env.BVN_GAARA_SHOT)await p.screenshot({path:process.env.BVN_GAARA_SHOT});
 for(const [group,file] of [["Motion","gaara-m.png"],["FirstJ","sound-58.wav"],["Reactions","actor.png"]]){
  const path="**/assets/stock-gaara-"+({Motion:"motion",FirstJ:"j1",Reactions:"reactions"}[group])+"/"+file;
  await p.route(path,r=>r.abort());
  assert(await p.evaluate(async group=>!(await (await import("./original-stock-gaara.mjs"))["loadOriginalGaara"+group]() ),group));
  await p.unroute(path);
 }
}finally{await b.close();}
