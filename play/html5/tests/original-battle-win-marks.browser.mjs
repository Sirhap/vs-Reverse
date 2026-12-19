// Real Chromium: the private atlas is admitted only at the exact pinned bytes.
// Does not simulate obtaining a game win; the rematch E2E tests that separately.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]});
try{
  const p=await b.newPage();
  await p.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
  assert((await p.goto(url.href)).ok());
  const atlas="**/battle-win-marks/sprite-123.png";
  await p.route(atlas,async route=>{
    const response=await route.fetch(),bytes=Buffer.from(await response.body());
    bytes[42]^=1;
    await route.fulfill({status:200,contentType:"image/png",body:bytes});
  });
  assert(await p.evaluate(async()=>{
    const m=await import("./core/original-battle-win-marks.mjs");
    return await m.loadOriginalBattleWinMarks()===null;
  }));
  await p.unroute(atlas);
  const proof=await p.evaluate(async()=>{
    const m=await import("./core/original-battle-win-marks.mjs");
    const pack=await m.loadOriginalBattleWinMarks();
    const c=document.createElement("canvas");
    c.width=800;c.height=600;
    const ctx=c.getContext("2d",{willReadFrequently:true}),draw=m.createOriginalBattleWinMarkPainter(ctx,pack);
    const palette=new Set(),frames=[];
    for(const [start,x,seat] of [[10,333.5,1],[30,435.5,2]])for(let frame=start;frame<=start+10;frame++){
      ctx.clearRect(0,0,800,600);
      const row=draw([{seat,win:1,start,frame,x,y:71.9}]).at(0);
      const pix=ctx.getImageData(Math.floor(x),71,33,34).data;
      const hash=await crypto.subtle.digest("SHA-256",pix);
      palette.add(Array.from(new Uint8Array(hash)).join(","));
      frames.push([row.frame,row.sx,row.sy]);
    }
    pack.dispose();
    let afterDispose=false;
    try{m.createOriginalBattleWinMarkPainter(ctx,pack);}catch{afterDispose=true;}
    return {rasterCount:palette.size,frames,afterDispose};
  });
  assert.equal(proof.rasterCount,22);
  assert(proof.afterDispose);
  assert.deepEqual(proof.frames,[...Array.from({length:11},(_,i)=>[10+i,31*i,0]),
    ...Array.from({length:11},(_,i)=>[30+i,31*i,32])]);
  console.log(JSON.stringify({alteredAtlasRejected:true,disposedPackRejected:true,distinctCanvasCels:22}));
}finally{await b.close();}
