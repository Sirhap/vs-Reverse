// Actual Chromium proof of the original Garra assist and independent child art.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium} = createRequire(import.meta.url)("playwright");
const root = new URL(process.env.BVN_PREVIEW_URL);
assert.equal(root.protocol,"http:");
assert.equal(root.hostname,"127.0.0.1");
assert.equal(root.pathname,"/html5/");
assert(!root.username&&!root.password);
const moduleURL=new URL("core/original-garra-assist.mjs",root).href;
const asset=name=>new URL("original-assets/garra-assist/"+name,root).href;
const browser=await chromium.launch({
  executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox"],
});
try {
  const page=await browser.newPage();
  const seen=new Map();
  page.on("response",response=>seen.set(response.url(),[response.status(),response.headers()["content-type"]]));
  await page.goto(moduleURL);
  const inspect=()=>page.evaluate(async url=>{
    const {loadOriginalGarraAssist,isVerifiedOriginalGarraAssist,findOriginalGarraAssistCell}=await import(url);
    const pack=await loadOriginalGarraAssist();
    const result={state:pack.state, verified:isVerifiedOriginalGarraAssist(pack)};
    if(!result.verified)return result;
    const {manifest,images}=pack;
    const core=(kind,frames)=>frames.map(frame=>{
      const r=findOriginalGarraAssistCell(pack,kind,frame);
      return r ? [r.frame,r.shapeId,r.sx,r.sy,r.sw,r.sh,r.x,r.y] : null;
    });
    const visible=(kind,frame)=>{
      const r=findOriginalGarraAssistCell(pack,kind,frame);
      const ctx=new OffscreenCanvas(r.sw,r.sh).getContext("2d");
      ctx.drawImage(images[kind],r.sx,r.sy,r.sw,r.sh,0,0,r.sw,r.sh);
      return ctx.getImageData(0,0,r.sw,r.sh).data.some((n,i)=>i%4===3&&n>0);
    };
    Object.assign(result,{
      scope:manifest.source.id, defaultFacing:manifest.source.facing, clock:manifest.source.fps,
      sizes:[images.actor.width,images.actor.height,images.attacker.width,images.attacker.height],
      counts:[manifest.actor.frames.length, manifest.attacker.frames.length],
      actor:core("actor",[1,2,18,44,46,83,84,85]),
      attacker:core("attacker",[0,1,7,9,29,30,31]),
      markers:manifest.attacker.marker.childFrames,
      distinct: [new Set(manifest.actor.frames.map(r=>r.shapeId)).size,
        new Set(manifest.attacker.frames.map(r=>r.shapeId)).size],
      visible:[visible("actor",44),visible("attacker",7)],
      deepFrozen:[pack,manifest.attacker.marker,manifest.actor.frames[0],manifest.attacker.marker.childFrames].every(Object.isFrozen),
      rejectsClone:!isVerifiedOriginalGarraAssist({...pack})&&findOriginalGarraAssistCell({...pack},"actor",2)===null,
      rejectsBadRole:findOriginalGarraAssistCell(pack,"garra",2)===null&&findOriginalGarraAssistCell(pack,"actor","44")===null,
    });
    pack.dispose();pack.dispose();
    result.disposed=!isVerifiedOriginalGarraAssist(pack)&&images.actor.width===0&&images.attacker.width===0;
    return result;
  },moduleURL);
  const admitted=await inspect();
  assert.deepEqual(admitted,{
    state:"verified",verified:true,scope:"garra",defaultFacing:"right",clock:30,
    sizes:[62,1513,108,802],counts:[82,29],
    actor:[null,[2,2,1,1,34,54,-18.65,-53],[18,4,1,56,34,54,-18.65,-53],
      [44,29,1,729,59,63,-18.65,-62],[46,52,1,793,60,60,-18.65,-59],
      [83,77,1,1459,32,53,-22.7,-52.75],null,null],
    attacker:[null,[1,31,1,1,106,104,-50,0],[7,37,1,296,80,93,-38.05,11.5],
      [9,41,1,390,80,93,-38.05,11.5],[29,49,1,763,34,38,-15.55,37],null,null],
    markers:[7,8,9],distinct:[27,9],visible:[true,true],deepFrozen:true,rejectsClone:true,rejectsBadRole:true,disposed:true,
  });
  assert.deepEqual(seen.get(asset("manifest.json")),[200,"application/json"]);
  for(const png of ["actor.png","attacker.png"]) assert.deepEqual(seen.get(asset(png)),[200,"image/png"]);
  const unavailable={state:"unavailable",verified:false};
  const missing=route=>route.fulfill({status:404,body:"absent"});
  await page.route(asset("attacker.png"),missing);
  assert.deepEqual(await inspect(),unavailable);
  await page.unroute(asset("attacker.png"),missing);
  const corrupt=async route=>{
    const response=await route.fetch();
    const body=await response.body();
    body[body.length-1]^=1;
    await route.fulfill({response,body});
  };
  for(const name of ["manifest.json","actor.png","attacker.png"]){
    await page.route(asset(name),corrupt);
    assert.deepEqual(await inspect(),unavailable,name);
    await page.unroute(asset(name),corrupt);
  }
  console.log(JSON.stringify({admitted,missingAttackerRejected:true,tamperRejected:["manifest","actor","attacker"]}));
} finally {
  await browser.close();
}
