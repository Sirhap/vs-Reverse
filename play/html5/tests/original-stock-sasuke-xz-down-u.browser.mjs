import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const S=await import("./original-stock-sasuke-xz.mjs"),U=await import("./stock-sasuke-xz-down-u.mjs"),p=await S.loadOriginalSasukeXzDownU();
  if(!S.isOriginalSasukeXzDownU(p)||S.isOriginalSasukeXzDownU({...p}))throw Error("unsigned #602");
  const cv=new OffscreenCanvas(800,650),ctx=cv.getContext("2d"),draw=ctx.drawImage.bind(ctx);let count=0;ctx.drawImage=function(...args){count++;return draw(...args);};
  const paint=[];
  for(const f of [...Array.from({length:31},(_,i)=>596+i),...Array.from({length:40},(_,i)=>629+i)]){
   count=0;ctx.clearRect(0,0,800,650);if(!p.draw(ctx,f,400,450,1,f-596))throw Error("missing source");paint.push([f,count,ctx.getImageData(0,0,800,650).data.some((v,i)=>i%4===3&&v>0)]);
  }
  const cues=[];
  for(const f of [598,610,631,644]){const s=p.sound(f),o=new OfflineAudioContext(1,s.length,s.sampleRate),n=o.createBufferSource();n.buffer=s;n.connect(o.destination);n.start();const rendered=await o.startRendering();cues.push([f,rendered.sampleRate,rendered.length,rendered.getChannelData(0).some(v=>v!==0)]);}
  const actor={id:"sasuke_xz",actorSymbol:602,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",actionState:0,x:400,y:570,vecX:0,facing:1},victim={id:"ichigo",alive:true,canBeHit:true,isAllowBeHit:true,hitGap:0};
  const run=(kind,facing)=>{let s=U.enterSasukeXzDownU(p,{...actor,facing},{skill:true,down:true}),rows=[],hits=[],prior=null;
   for(let i=0;i<85;i++){
    rows.push([s.frame,s.qiDelta,s.soundFrame,s.shine]);if(s.phase==="idle")break;
    const r=p.attackArea(s.frame,s.x,s.y,s.facing);
    if(r){let body={x:r.x+r.width-.125,y:r.y+r.height-.125,width:1,height:1};if(kind==="miss")body={...body,x:r.x+r.width+.001};
     const h=U.sampleSasukeXzDownU(p,s,victim,body,{animation:true});if(h&&hits.at(-1)?.id!==h.hitVO.id){hits.push({id:h.hitVO.id,source:s.frame,power:h.hitVO.power,rect:h.rect});if(h.hitVO.id==="zh2")prior=h;}
    }
    s=U.stepSasukeXzDownU(p,s,{animation:true,targetReceipt:kind==="fake"&&prior?{...prior}:prior});
   }
   return {rows,hits};
  };
  const hit=run("hit",1),rev=run("hit",-1),miss=run("miss",1),fake=run("fake",1),forged=U.enterSasukeXzDownU({},actor,{skill:true,down:true});p.dispose();
  return {paint,cues,hit,rev,miss,fake,forged,revoked:S.isOriginalSasukeXzDownU(p)};
 });
 assert(result.paint.every(r=>r[1]>=1&&r[2]));assert.equal(result.paint.length,71);
 assert.deepEqual(result.cues,[[598,11025,9716,true],[610,11025,4130,true],[631,11025,4130,true],[644,11025,4130,true]]);
 for(const d of [result.hit,result.rev]){assert.deepEqual(d.hits.map(h=>[h.id,h.source,h.power]),[["zh2",610,50],["zh21",631,50],["zh22",644,50]]);assert(d.hits.every(h=>Math.abs(h.rect.width-.125)<1e-8&&Math.abs(h.rect.height-.125)<1e-8));assert(d.rows.some(r=>r[0]===629));assert(!d.rows.some(r=>r[0]===620));assert.equal(d.rows.at(-1)[0],1);assert.equal(d.rows.reduce((n,r)=>n+r[1],0),10);}
 for(const d of [result.miss,result.fake]){assert(d.rows.some(r=>r[0]===626));assert(!d.rows.some(r=>r[0]===629));assert.equal(d.rows.at(-1)[0],1);}
 assert.equal(result.miss.hits.length,0);assert.equal(result.fake.hits.length,1);assert.equal(result.forged,null);assert.equal(result.revoked,false);
 for(const missing of ["stock-sasuke-xz-down-u/actor.png","stock-sasuke-xz-air-u/sound-73.wav"]){const c=await b.newContext({serviceWorkers:"block"}),p=await c.newPage();let blocked=0;await c.route("**/assets/"+missing,r=>{blocked++;return r.abort();});await p.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);assert(await p.evaluate(async()=>!(await (await import("./original-stock-sasuke-xz.mjs")).loadOriginalSasukeXzDownU()))&&blocked>0);await c.close();}
 console.log(JSON.stringify({draws:result.paint.reduce((s,r)=>s+r[1],0),pcm:result.cues,hit:result.hit.hits,rev:result.rev.hits,miss:result.miss.rows.map(r=>r[0]),missing:2}));
}finally{await b.close();}
