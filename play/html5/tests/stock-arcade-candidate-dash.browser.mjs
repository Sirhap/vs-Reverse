// Independent component: choose a P1 starting anchor to test brake-only interruption (not a menu result).
import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});try{
 const p=await b.newPage();await p.goto(new URL("assets/stock-arcade/mission.json",url).href);
 const out=await p.evaluate(async root=>{
  const get=k=>import(new URL("core/"+k+".mjs",root)),ok=(v,m)=>{if(!v)throw Error(m);};
  const [m,en,d,k,h]=await Promise.all(["stock-arcade-mission","original-arcade-candidate-entry","stock-arcade-candidate-dash","stock-arcade-candidate-strike","stock-arcade-candidate-hurt"].map(get));
  const catalog=await m.loadOriginalArcadeMission(),audio=new AudioContext(),out=[];
  for(const [id,roll] of [["sakura",.5],["sasuke",.95]]){
   const e=await en.loadOriginalArcadeCandidateEntry({id,seat:2,combat:true}),mission=m.createStockSingleArcade(catalog,{comicType:0,p1:"ichigo",assist:"kon"},()=>roll);
   ok(e?.dash&&!d.createArcadeCandidateDash({mission:{...mission},pack:e.dash,play(){}}),"reject forged mission");const s=id==="sakura",samples=[];
   const sim=d.createArcadeCandidateDash({mission,pack:e.dash,play(buf){samples.push(buf.length);const src=audio.createBufferSource();src.buffer=buf;src.connect(audio.destination);src.start();}});
   const base=new URL("assets/candidate-dash/"+id+"/",root),media=await(await fetch(new URL("manifest.json",base))).json();
   const images=await Promise.all(["dash.png","shadow.png"].map(async n=>createImageBitmap(await(await fetch(new URL(n,base))).blob())));
   const cx=images.map(im=>{const ct=new OffscreenCanvas(im.width,im.height).getContext("2d",{willReadFrequently:true});ct.drawImage(im,0,0);return ct;});
   let pixelChecks=0;for(const row of media.cells){
    const [normal,shadow]=cx.map(ctx=>ctx.getImageData(...row.src).data);
    const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",normal)),x=>x.toString(16).padStart(2,"0")).join("");
    ok(hash===row.pixels,"original FFDec full role pixels "+id+":"+row.shape);
    for(let i=0;i<normal.length;i+=4){ok(shadow[i+3]===normal[i+3],"alpha");if(normal[i+3])for(let j=0;j<3;j++)ok(shadow[i+j]===Math.min(255,normal[i+j]+media.offset[j]),"original shadow offset");pixelChecks++;}
   }for(const im of images)im.close();
   const actor={id,actorSymbol:s?629:548,slot:"p2",facing:-1,x:820,y:570,actionState:0,pose:"idle",frame:1,child:2,cachedBodyFrame:1,
    grounded:true,inAir:false,alive:true,isTouchBottom:true,isTouchSide:false,hitGap:0,energy:100,hp:500,hpMax:500,qi:0,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,vecX:0,vecY:0};
   const key={action:"dash",left:true};let a=sim.enter(actor,key,false);
   ok(a.energy===80&&a.frame===e.dash.first&&!a.isAllowBeHit,"entry");
   function opposedHit(v){const p1={...actor,id:"ichigo",actorSymbol:642,slot:"p1",x:v.x-24,facing:1,isAllowBeHit:true},strike=k.openArcadeCandidateStrike({mission,entry:e,seat:1,attacker:p1,input:{attack:true},enabled:true,preempted:false});
    let hit=null;for(let t=0;t<12&&!hit;t++){strike.step({animationTick:t%2===1,worldRan:true});hit=strike.contact(v,{hitEnabled:true,simultaneous:false,earlierContact:false});}return hit;}
   let captures=0,wasCold=false,got=null;const ctx=new OffscreenCanvas(800,600).getContext("2d");
   for(let t=1;t<40;t++){const anim=t%2===1;sim.advance(anim,a);a=sim.step(a,anim);if(a.frame===e.dash.launch){ok(!opposedHit(a)&&a.isCross,"invulnerable source");wasCold=true;}
    if(sim.read().shadows.length){captures++;sim.drawShadows(ctx);}
    if(a.frame===e.dash.brake){got=opposedHit(a);ok(got&&got.hpAfter===460&&a.isAllowBeHit&&!a.isCross,"real brake hurt");break;}}
   ok(wasCold&&captures>0&&samples.length===1&&samples[0]===17952,"FX");sim.interrupt(a);
   const hit=h.beginArcadeCandidateHurt({hit:got,entry:e,mission,victim:a});ok(hit?.read().frame===(s?932:798),"original hurt phase");
   let pending=sim.read().shadows.length;ok(pending>0,"keep retained shadows");for(let t=0;t<30;t++)sim.advance(true,a);ok(!sim.read().shadows.length&&!sim.read().dust.length,"retained cels drained");
   out.push({id,pixelChecks,frames:[e.dash.first,e.dash.launch,e.dash.brake,e.dash.idle],samples,captures,pending,hurt:hit.read().frame});e.dispose();
  }await audio.close();return out;
 },url.href);assert.equal(out.length,2);console.log(JSON.stringify(out));
}finally{await b.close();}
