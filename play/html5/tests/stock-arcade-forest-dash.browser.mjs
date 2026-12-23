// Component at two platform anchors; a true two-win village series and six original
// loading callbacks precede each case. Does not prescribe the AI's random action.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {playWinnerSeries} from "./helpers/arcade-winner-series.mjs";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-arcade-candidate-dash.mjs",url).href);
 await p.evaluate("globalThis.firstSeries="+playWinnerSeries.toString());
 const out=await p.evaluate(async()=>{
  const [m,w,l,c,media,d]=await Promise.all(["stock-arcade-mission","stock-arcade-winner-flow","stock-arcade-winner-loading","original-loading-catalog","original-arcade-candidate-dash","stock-arcade-candidate-dash"].map(k=>import("./"+k+".mjs")));
  const [catalog,lc,geo]=await Promise.all([m.loadOriginalArcadeMission(),c.loadOriginalLoadingCatalog(),fetch("../assets/muyecun/stage.json").then(r=>r.json()).then(r=>r.geometry)]);
  const ck=(a,n)=>{if(!a)throw Error(n);},audio=new AudioContext(),log=[];
  const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",b)),x=>x.toString(16).padStart(2,"0")).join("");
  for(const [id,roll,sym,speed,frames,rgb] of [["lee",.5,472,25,[27,28,35,38],[0,200,0]],["kakashi",0,642,30,[28,29,36,39],[50,50,255]]]){
   const prev=m.createStockSingleArcade(catalog,{comicType:0,p1:"ichigo",assist:"kon"},()=>0);
   const receipt=await globalThis.firstSeries(prev,geo,new URL(".",location.href));
   const flow=w.createArcadeWinnerFlow({mission:prev,...receipt,quotes:["original"],random:()=>roll});
   for(let i=0;i<91;i++)flow.tick();flow.goNext();while(flow.read().phase==="transition")flow.tick();
   const mission=flow.read().next;let ms=0;const load=l.createArcadeWinnerLoading({mission,catalog:lc,now:()=>ms});
   for(let i=0;i<1000&&load.read().state.phase!=="ready-boundary"&&!load.read().boundary;i++){ms+=125;load.tick();await new Promise(r=>setTimeout(r,10));}
   const {resources,receipts}=load.takeReady(),floor=resources.map.stage.floors[1];
   const pack=await media.loadOriginalArcadeCandidateDash({id}),plays=[];
   const options={resources,receipts,mission,pack,play(buf){plays.push(buf.length);const s=audio.createBufferSource();s.buffer=buf;s.connect(audio.destination);s.start();}};
   const open=d.createArcadeCandidateDash;ck(!open({...options,mission:prev})&&!open({...options,pack:{...pack}})&&!open({...options,receipts:receipts.map(r=>({...r}))}),"unsigned arena");
   const sim=open(options);ck(sim&&frames.join()===[pack.first,pack.launch,pack.brake,pack.idle].join()&&rgb.join()===pack.offset.join(),"source frames/tint");
   const base="../assets/candidate-dash/"+id+"/",manifest=await(await fetch(base+"manifest.json")).json(),normal=[];
   for(const name of ["dash.png","shadow.png"]){
    const im=await createImageBitmap(await(await fetch(base+name)).blob()),c=new OffscreenCanvas(im.width,im.height).getContext("2d",{willReadFrequently:true});c.drawImage(im,0,0);
    for(const [i,cell] of manifest.cells.entries()){
     const px=c.getImageData(...cell.src).data;
     if(name==="dash.png"){ck(await hash(px)===cell.pixels,"source RGBA");normal[i]=px;}
     else{for(let n=0;n<px.length;n+=4){ck(px[n+3]===normal[i][n+3],"alpha");if(px[n+3])for(let k=0;k<3;k++)ck(px[n+k]===Math.min(255,normal[i][n+k]+rgb[k]),"offset");}}
    }
    im.close();
   }
   const ctx=new OffscreenCanvas(800,600).getContext("2d",{willReadFrequently:true}),visible=()=>ctx.getImageData(0,0,800,600).data.some((v,i)=>i%4===3&&v);
   const born=(facing,x)=>({id,slot:"p2",actorSymbol:sym,frame:1,child:2,pose:"idle",alive:true,grounded:true,x,y:floor.y,facing,
    platformContact:floor,inAir:false,isTouchBottom:false,isTouchSide:false,vecX:0,vecY:0,actionState:0,energy:100,energyOverLoad:false});
   const a0=born(1,500),key={action:"dash"};
   for(const change of [{energy:19,energyOverLoad:true},{platformContact:{...floor}},{actorSymbol:1},{inAir:true},{isTouchBottom:true},{y:floor.y+.01},{x:floor.xTo}])ck(!sim.enter({...a0,...change},key,false),"entry proof");
   for(const direction of [1,-1]){
    sim.clear();const x=direction===1?480:610;const actor=born(direction,x);
    let a=sim.enter({...actor,energy:direction===1?19:20},key,false),shadowSeen=false,dustSeen=false,all=new Set(),body=new Set(),launches=plays.length;
    ck(a&&a.energy===0&&a.energyOverLoad===(direction===1)&&a.energyCooldown===24&&!a.isAllowBeHit&&!a.isApplyG&&a.frame===pack.first,"source entry");
    for(let t=0;t<50&&a.pose==="dash";t++){
     all.add(a.frame);
     const bodyBox=pack.body(a);ck(bodyBox&&bodyBox.width>0&&bodyBox.y<a.y,"real authored marker");body.add(bodyBox.width.toFixed(4));
     ctx.clearRect(0,0,800,600);ck(pack.draw(ctx,a)&&visible(),"paint root");
     ctx.clearRect(0,0,800,600);sim.drawShadows(ctx);shadowSeen||=visible();
     ctx.clearRect(0,0,800,600);sim.drawDust(ctx);dustSeen||=visible();
     const anim=t%2===0;sim.advance(anim,a);a=sim.step(a,anim);ck(a,"lost dash");
     if(a.frame===pack.launch)ck(a.vecX===direction*speed&&a.isCross&&!a.isAllowBeHit,"invulnerable launch");
     if(a.frame===pack.brake)ck(a.dampingX===speed*.5&&!a.isCross&&a.isAllowBeHit&&a.actionState===0,"source braking");
    }
    ck(a.pose==="idle"&&a.frame===1&&a.isApplyG&&a.x===x+direction*(speed*7.75)&&a.vecX===0&&all.size===pack.idle-pack.first,"source end");
    ck(plays.length===launches+1&&plays.at(-1)===17952&&shadowSeen&&dustSeen,"emissions");
    for(let i=0;i<32;i++)sim.advance(true,a);ck(!sim.read().shadows.length&&!sim.read().dust.length,"no residual");
    log.push({id,direction,inTravel:direction*(a.x-x),frames:[...all],body:[...body],shadowSeen,dustSeen,sample:plays.at(-1)});
   }
   const over=sim.enter({...a0,energy:19},key,true);ck(over&&over.energyOverLoad,"overdraft");
   const fake=sim.step({...over,platformContact:{...floor}},true);ck(!fake,"foreign floor");sim.clear();
   pack.dispose();ck(!media.isOriginalArcadeCandidateDash(pack)&&!sim.enter(a0,key,false),"released");resources.dispose();load.dispose();flow.dispose();
  }
  await audio.close();return log;
 });assert.equal(out.length,4);
 for(const [id,file] of [["lee","shadow.png"],["kakashi","dash.png"]]){
  await p.route("**/candidate-dash/"+id+"/"+file,r=>r.fulfill({status:200,contentType:"image/png",body:"changed"}));
  assert(await p.evaluate(async id=>!(await(await import("./original-arcade-candidate-dash.mjs")).loadOriginalArcadeCandidateDash({id})),id));
 }
 console.log(JSON.stringify(out));
}finally{await b.close();}
