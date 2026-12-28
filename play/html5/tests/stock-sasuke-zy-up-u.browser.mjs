import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(base.hostname,"127.0.0.1");const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-sasuke-zy.mjs",base).href);
 const out=await p.evaluate(async()=>{
  const M=await import("./original-stock-sasuke-zy.mjs"),U=await import("./stock-sasuke-zy-up-u.mjs"),J=await import("./stock-sasuke-zy-first-j.mjs"),W=await import("./stock-sasuke-zy-up-j.mjs");
  const [pack,chain,wj]=await Promise.all([M.loadOriginalSasukeZyUpU(),M.loadOriginalSasukeZyChain(),M.loadOriginalSasukeZyUpJ()]);
  if(!M.isOriginalSasukeZyUpU(pack)||!chain||!wj)throw Error("signed #966 upper U source");
  const spec=pack.bullet(),c=new OffscreenCanvas(800,650),ctx=c.getContext("2d",{willReadFrequently:true}),rows=[];
  if(spec.symbol!==764||Math.abs(spec.y-1.2)>1e-8||Math.abs(spec.scaleY-.79998779296875)>1e-9)throw Error("child registration");
  for(const d of [-1,1]){
   const a={id:"sasuke_zy",actorSymbol:966,slot:"p2",active:"move",pose:"idle",frame:1,actionState:0,alive:true,grounded:true,x:350,y:570,vecX:0,vecY:0,facing:d},i={up:true,skill:true};
   const target={id:"ichigo",slot:"p1",alive:true,x:350+d*160,y:570,frame:1,cachedBodyFrame:1,hitGap:0};
   const body={x:target.x-18,y:490,width:36,height:68};let s=U.enterSasukeZyUpU(pack,a,i),shot=null,totalQi=0,draws=0,hit=null,sounds=[];
   if(!s||U.enterSasukeZyUpU(chain,a,i)||U.enterSasukeZyUpU(pack,{...a,actorSymbol:548},i)||U.enterSasukeZyUpU(pack,a,{skill:true})||U.enterSasukeZyUpU(pack,{...a,grounded:false},i))throw Error("entry refusals");
   for(let f=425;f<=453;f++){
    s=U.stepSasukeZyUpU(pack,s,{animation:true});totalQi+=s.qiDelta;
    const owner={...a,...s};
    if(s.frame!==1){if(!pack.draw(ctx,s.frame,s.x,s.y,d))throw Error("parent draw");draws++;}
    if(s.soundFrame){const q=pack.sound(s.soundFrame);sounds.push([q.length,q.sampleRate,q.numberOfChannels]);}
    if(s.fire){shot=U.fireSasukeZyUpU(pack,s,owner,target,f);if(!shot||shot.x!==target.x||Math.abs(shot.y-571.2)>1e-8||U.fireSasukeZyUpU(pack,s,owner,target,f))throw Error("one target snapshot");}
    if(shot){shot=U.advanceSasukeZyUpUChild(pack,shot,{animation:true});if(shot){
     if(!pack.drawBullet(ctx,shot.frame,shot.x,shot.y,d))throw Error("child draw");draws++;
     if(shot.soundFrame){const q=pack.sound(shot.soundFrame);sounds.push([q.length,q.sampleRate,q.numberOfChannels]);}
     if(shot.x!==target.x)throw Error("non-follow");
     const h=U.sampleSasukeZyUpUChild(pack,shot,target,body,{animation:true});
     if(h){if(hit||h.detachedSymbol!==764||h.sourceFrame!==6||h.hitVO.hitx!==-8||h.hitVO.hity!==-7||h.hitVO.hurtType!==0||h.hitVO.power!==100||h.ownerQiGain!==13)throw Error("hit source");if(U.hitSasukeZyUpUChild(pack,shot,{...h})||U.sampleSasukeZyUpUChild(pack,shot,{...target,hitGap:1},body,{animation:true})||U.sampleSasukeZyUpUChild(pack,shot,target,{...body,x:2000},{animation:true}))throw Error("hit rejection");hit=h;shot=U.hitSasukeZyUpUChild(pack,shot,h);if(!shot?.hit)throw Error("child contact");}
    }}
    if(s.frame!==1){if(U.sasukeZyUpUGrant(pack,s,"up-j")!==(f>=439)||U.sasukeZyUpUGrant(pack,s,"upper-bisha")!==(f>=443))throw Error("exact granted frames");}
   }
   if(totalQi!==5||shot||s.frame!==1||!hit||draws!==39||JSON.stringify(sounds)!=="[[8064,44100,1],[8261,22050,2]]")throw Error("full source clock "+JSON.stringify({totalQi,draws,sounds,hit}));
   let j=J.enterSasukeZyFirstJ(a,{attack:true},{alive:true,grounded:true});
   while(j.frame<139)j=J.stepSasukeZyFirstJ(j,{animation:true,chainPack:chain});
   j=J.stepSasukeZyFirstJ(j,{input:{attack:true},chainPack:chain});while(j.frame<160)j=J.stepSasukeZyFirstJ(j,{animation:true,chainPack:chain});
   j=J.stepSasukeZyFirstJ(j,{input:{attack:true},chainPack:chain});
   for(let f=181;f<208;f++){const actor={...a,...j,active:"candidate-j",candidateJ:j};if(!!U.enterSasukeZyUpU(pack,actor,i)!==(f>=193&&f<201))throw Error("J3 grant "+f);j=J.stepSasukeZyFirstJ(j,{animation:true,chainPack:chain});}
   let w=W.enterSasukeZyUpJ(wj,a,{up:true,attack:true});for(let f=212;f<249;f++){const actor={...a,...w,active:"zy-up-j",zyUpJ:w};if(!!U.enterSasukeZyUpU(pack,actor,i,{upJPack:wj})!==(f>=230&&f<239))throw Error("WJ grant "+f);w=W.stepSasukeZyUpJ(wj,w,{animation:true});}
   const px=ctx.getImageData(0,0,800,650).data;let nonempty=0;for(let k=3;k<px.length;k+=4)if(px[k])nonempty++;
   rows.push({facing:d,draws,totalQi,sounds,hit:hit.hitVO,childRect:spec.rect,nonempty});
  }
  for(const q of [pack,chain,wj])q.dispose();return rows;
 });
 assert(out.every(r=>r.nonempty>1000));console.log(JSON.stringify(out));
 for(const name of ["stock-sasuke-zy-upu/manifest.json","stock-sasuke-zy-upu/actor.png","stock-sasuke-zy-j1/sound-53.wav","stock-chad-j234/sound-57.wav"]){
  await p.route("**/assets/"+name,r=>r.abort());
  assert.equal(await p.evaluate(async()=>{const m=await import("./original-stock-sasuke-zy.mjs");return await m.loadOriginalSasukeZyUpU();}),null,name);
  await p.unroute("**/assets/"+name);
 }
}finally{await b.close();}
