// Actual Chromium PNG admission against the original private Kon art root.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium} = createRequire(import.meta.url)("playwright");
const root = new URL(process.env.BVN_PREVIEW_URL);
assert.equal(root.protocol, "http:");
assert.equal(root.hostname, "127.0.0.1");
assert.equal(root.pathname, "/html5/");
assert(!root.username && !root.password);
const moduleURL = new URL("core/original-kon-actor.mjs",root).href;
const assetURL = name => new URL("original-assets/kon-actor/" + name,root).href;
const browser = await chromium.launch({
  executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox"],
});
try {
  const page = await browser.newPage();
  const served = new Map();
  page.on("response",res=>served.set(res.url(),[res.status(),res.headers()["content-type"]]));
  await page.goto(moduleURL);
  const inspect = () => page.evaluate(async url => {
    const {loadOriginalKonActor,isVerifiedOriginalKonActor,findOriginalKonActorCell} = await import(url);
    const pack = await loadOriginalKonActor();
    const status = {state:pack.state, verified:isVerifiedOriginalKonActor(pack)};
    if (pack.state !== "verified") return status;
    const {manifest,image} = pack;
    const {source,frames,asset} = manifest;
    const toCel = frame => {
      const row = findOriginalKonActorCell(pack,frame);
      return row ? [row.frame,row.shapeId,row.bitmapId,row.x,row.y,row.sw,row.sh] : null;
    };
    const witnesses = [2,37,62,67,69,100].map(toCel);
    const cell = findOriginalKonActorCell(pack,37);
    const raster = new OffscreenCanvas(cell.sw,cell.sh).getContext("2d");
    raster.drawImage(image,cell.sx,cell.sy,cell.sw,cell.sh,0,0,cell.sw,cell.sh);
    const rgba = raster.getImageData(0,0,cell.sw,cell.sh).data;
    const alphaVisible = rgba.some((n,index)=>index%4===3&&n>0);
    const result = {...status, witnesses, alphaVisible,
      frames: frames.map(row=>row.frame),
      distinctCels: new Set(frames.map(row=>row.shapeId)).size,
      source: [source.fps,source.rootFrames,source.first,source.last,source.remove,source.facing],
      dims: [image.width === asset.width,image.height === asset.height],
      rejectsMissing: [1,101,102,37.5,"37"].every(f=>findOriginalKonActorCell(pack,f) === null),
      rejectsClone: !isVerifiedOriginalKonActor({...pack}) && findOriginalKonActorCell({...pack},37) === null,
      frozen:[pack,manifest,source,asset,frames,...frames].every(Object.isFrozen),
    };
    pack.dispose();
    result.retired = !isVerifiedOriginalKonActor(pack) && findOriginalKonActorCell(pack,37) === null;
    return result;
  },moduleURL);
  const original = await inspect();
  assert.deepEqual(original, {state:"verified",verified:true,witnesses:[
    [2,2,1,-13.85,-35.85,30,40], [37,16,15,-43,-83,185,95], [62,43,42,-43,-83,185,95],
    [67,50,49,-43,-83,185,95], [69,2,1,-13.85,-35.85,30,40], [100,8,7,-13.85,-35.85,30,40],
  ],alphaVisible:true,
    frames:Array.from({length:99},(_,i)=>i+2),distinctCels:23,source:[30,102,2,100,101,"right"],
    dims:[true,true],rejectsMissing:true,rejectsClone:true,frozen:true,retired:true,
  });
  assert.deepEqual(served.get(assetURL("manifest.json")),[200,"application/json"]);
  assert.deepEqual(served.get(assetURL("actor.png")),[200,"image/png"]);
  const unavailable = {state:"unavailable",verified:false};
  const missing = req => req.fulfill({status:404,body:"absent"});
  await page.route(assetURL("actor.png"),missing);
  assert.deepEqual(await inspect(),unavailable);
  await page.unroute(assetURL("actor.png"),missing);
  const modifyByte = async req => {
    const response = await req.fetch();
    const body = await response.body();
    body[body.length-1] ^= 1;
    await req.fulfill({response,body});
  };
  for (const name of ["manifest.json","actor.png"]) {
    await page.route(assetURL(name),modifyByte);
    assert.deepEqual(await inspect(),unavailable,name);
    await page.unroute(assetURL(name),modifyByte);
  }
  console.log(JSON.stringify({frames:original.frames.length, distinctCels:original.distinctCels,
    witnesses:original.witnesses,missingRejected:true,manifestTamperRejected:true,atlasTamperRejected:true}));
} finally {
  await browser.close();
}
