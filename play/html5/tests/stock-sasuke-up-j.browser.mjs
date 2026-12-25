// Independent original base Sasuke W+J #548 source action and signed media.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(root.hostname)&&!root.search);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-sasuke-up-j.mjs",root).href);
 const proof=await p.evaluate(async()=>{
  const {loadOriginalSasukeUpJ,isOriginalSasukeUpJ}=await import(location.href),pack=await loadOriginalSasukeUpJ();
  const {enterSasukeUpJ,stepSasukeUpJ,readSasukeUpJGeometry,readSasukeUpJHit}=await import("./stock-sasuke-up-j.mjs");
  const {createStockWalk}=await import("./stock-walk.mjs"),opts={alive:true,grounded:true};
  const {enterSasukeFirstJ,stepSasukeFirstJ,hasSasukeJ2UpJGrant}=await import("./stock-sasuke-first-j.mjs");
  const second=await(await import("./original-stock-sasuke-second-j.mjs")).loadOriginalSasukeSecondJ();
  if(!isOriginalSasukeUpJ(pack)||!second)throw Error("source packs");
  const walk=facing=>createStockWalk("sasuke",{x:450,y:150,facing}),key={attack:true,up:true};
  const negative=[enterSasukeUpJ(pack,walk(1),{attack:true},opts),enterSasukeUpJ(pack,walk(1),{...key,down:true},opts),enterSasukeUpJ(pack,walk(1),key,{...opts,grounded:false}),enterSasukeUpJ({...pack},walk(1),key,opts)];
  let j=enterSasukeFirstJ(walk(1),{attack:true},opts),grant=[];
  for(let i=0;i<120&&j.pose!=="idle";i++){
   if(j.actionLabel==="砍2"){
    const live=hasSasukeJ2UpJGrant(j);if(live)grant.push(j.frame);
    if(!!enterSasukeUpJ(pack,j,key,{...opts,j2:j})!==live||enterSasukeUpJ(pack,j,key,{...opts,j2:{...j}}))throw Error("J2 source grant");
   }
   j=stepSasukeFirstJ(j,{animation:i%2===1,input:{attack:true},chainPack:second});
  }
  const m=await fetch("../assets/stock-sasuke-up-j/manifest.json").then(r=>r.json()),canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
  canvas.width=900;canvas.height=220;
  const results=[];
  for(const facing of [1,-1]){
   let s=enterSasukeUpJ(pack,walk(facing),key,opts),tick=0;
   const events=[],hits=[],frames=[],cels=new Set(),motion=[],qi=[];
   while(s.pose!=="idle"){
    if(stepSasukeUpJ(pack,s,{animation:true,worldRan:false})!==s)throw Error("frozen world advanced");
    if(tick%2===0){
     frames.push(s.frame);motion.push([s.frame,s.vecX,s.dampingX,s.shine]);
     ctx.clearRect(0,0,900,220);
     if(!pack.draw(ctx,s.frame,s.x,s.y,s.facing)||!ctx.getImageData(0,0,900,220).data.some((v,i)=>i%4===3&&v>0))throw Error("empty W+J pose "+s.frame);
     const id=m.shapes[s.frame-306],cell=m.cells[id];
     if(!cels.has(id)){
      const orig=ctx.drawImage.bind(ctx);
      ctx.drawImage=(img,sx,sy,sw,sh)=>{ctx.resetTransform();ctx.clearRect(0,0,900,220);return orig(img,sx,sy,sw,sh,0,0,sw,sh);};
      pack.draw(ctx,s.frame,0,0,1);delete ctx.drawImage;
      const alpha=ctx.getImageData(0,0,cell.crop[2],cell.crop[3]).data.filter((_,i)=>i%4===3);
      const pin=[...new Uint8Array(await crypto.subtle.digest("SHA-256",alpha))].map(x=>x.toString(16).padStart(2,"0")).join("");
      if(pin!==cell.alpha)throw Error("source alpha mismatch");cels.add(id);
     }
     for(const id of s.soundIds){const bf=pack.sound(id);events.push([s.frame,id,bf.sampleRate,bf.numberOfChannels,bf.length]);}
     if(s.qiDelta)qi.push([s.frame,s.qiDelta]);
     const g=readSasukeUpJGeometry(pack,s)?.attack;
     if(g){const h=readSasukeUpJHit(pack,s,g);if(readSasukeUpJHit(pack,{...s},g))throw Error("forged strike");hits.push([s.frame,h.hitVO,g]);}
    }
    s=stepSasukeUpJ(pack,s,{animation:++tick%2===0});
   }
   results.push({facing,events,hits,frames,shapes:cels.size,motion,qi,idle:s.frame});
  }
  const moving={...walk(1),pose:"walk",frame:10,vecX:8};
  const validWalk=!!enterSasukeUpJ(pack,moving,key,opts);
  pack.dispose();second.dispose();return {validWalk,negative,grant:[...new Set(grant)],results,disposed:!isOriginalSasukeUpJ(pack)&&!pack.draw(ctx,306,0,0,1)&&!pack.sound(115)};
 });
 assert(proof.disposed&&proof.validWalk);assert.deepEqual(proof.negative,[null,null,null,null]);assert.deepEqual(proof.grant,[203,204,205,206,207,208,209]);
 for(const r of proof.results){
  assert.deepEqual(r.frames,Array.from({length:50},(_,i)=>306+i));assert.equal(r.idle,1);assert.equal(r.shapes,19);
  assert.deepEqual(r.events,[[312,155,44100,2,19584],[312,53,44100,1,8064],[320,50,44100,2,11520],[320,53,44100,1,8064],[329,155,44100,2,19584],[329,53,44100,1,8064],[339,115,44100,2,23040],[340,118,22050,2,8261]]);
  assert.deepEqual(r.qi,[[307,10]]);
  assert.deepEqual(r.hits.map(h=>[h[0],h[1].id,h[1].power,h[1].hitx,h[1].hurtType,h[1].hitType]),[312,313,320,321,329,330,331,332].map(f=>[f,"kj21",30,1,0,1]).concat([341,342,343].map(f=>[f,"kj2",80,10,1,9])));
  for(const [frame,x,d,shine] of [[309,13.6,2.4,null],[319,13.6,2.4,null],[327,-13.6,4,null],[340,13.6,1.6,648163]])assert.deepEqual(r.motion.find(v=>v[0]===frame),[frame,x*r.facing,d,shine]);
 }
 for(const file of ["stock-sasuke-up-j/manifest.json","stock-sasuke-up-j/up-j.png","stock-sasuke-up-j/sound-115.wav","stock-sasuke-up-j/sound-155.wav","stock-sasuke-first-j/sound-50.wav","stock-sasuke-first-j/sound-53.wav","stock-sasuke-third-j/sound-118.wav"]){
  const page=await browser.newPage({serviceWorkers:"block"});await page.route("**/"+file,r=>r.fulfill({contentType:file.endsWith("png")?"image/png":file.endsWith("wav")?"audio/wav":"application/json",body:"tampered bytes"}));
  await page.goto(new URL("core/original-stock-sasuke-up-j.mjs",root).href);assert.equal(await page.evaluate(async()=>(await import(location.href)).loadOriginalSasukeUpJ()),null);await page.close();
 }
 console.log(JSON.stringify(proof));
}finally{await browser.close();}
