// Real Chromium, exact P2 Garra resource admission. No engine or rematch.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium} = createRequire(import.meta.url)("playwright");
const root = new URL(process.env.BVN_PREVIEW_URL);
assert.equal(root.protocol,"http:");
assert.equal(root.hostname,"127.0.0.1");
assert.equal(root.pathname,"/html5/");
assert(!root.username&&!root.password);
const url=name=>new URL(name,root).href;
const adapter=url("core/original-mode21-garra-resources.mjs");
const asset=name=>url("original-assets/"+name);
const browser=await chromium.launch({
  executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox"],
});
try {
  const page=await browser.newPage(), requests=[];
  page.on("request",r=>requests.push(r.url()));
  await page.goto(adapter);
  await page.evaluate(async moduleURL=>{
    const {loadOriginalMode21GarraPacks}=await import(moduleURL);
    const [actor,audio,hitAudio,effects,common]=await Promise.all([
      import("./original-garra-assist.mjs"),import("./original-garra-audio.mjs"),
      import("./original-garra-hit-audio.mjs"),import("./original-garra-effects.mjs"),
      import("./original-kon-effects.mjs"),
    ]);
    window.loadBoundedGarra=loadOriginalMode21GarraPacks;
    window.inspectBoundedGarra=async()=>{
      const pack=await loadOriginalMode21GarraPacks({id:"garra",seat:2});
      if(!pack)return null;
      const brands=p=>[
        actor.isVerifiedOriginalGarraAssist(p.actor),audio.isVerifiedOriginalGarraAudio(p.audio),
        hitAudio.isVerifiedOriginalGarraHitAudio(p.hitAudio),effects.isVerifiedOriginalGarraEffects(p.effects),
        common.isVerifiedOriginalKonEffects(p.common),
      ];
      const orig=(kind,frame)=>actor.findOriginalGarraAssistCell(pack.actor,kind,frame)?.shapeId??null;
      const info=b=>[b.sampleRate,b.numberOfChannels,b.length];
      const row={
        keys:Object.keys(pack),frozen:Object.isFrozen(pack),brands:brands(pack),
        root:[2,44,83,84].map(f=>orig("actor",f)),
        detached:[1,7,29,30].map(f=>orig("attacker",f)),
        voices:audio.ORIGINAL_GARRA_AUDIO_IDS.map(id=>[id,...info(audio.getOriginalGarraAudioBuffers(pack.audio)[id])]),
        conditionalHit:info(hitAudio.getOriginalGarraHitAudioBuffer(pack.hitAudio)),
        effectSymbols:["naruto-portal","hit-type5"].map(k=>pack.effects.manifest.effects[k].symbolId),
        flash:pack.common.manifest.effects.flash.symbolId,
      };
      for(const packPart of Object.values(pack)){packPart.dispose();packPart.dispose();}
      row.retired=brands(pack);
      row.imagesRetired=[...Object.values(pack.actor.images),...Object.values(pack.effects.images),
        ...Object.values(pack.common.images)].every(image=>image.width===0);
      return row;
    };
  },adapter);
  const inspect=()=>page.evaluate(()=>window.inspectBoundedGarra());
  const verified=await inspect();
  assert.deepEqual(verified,{
    keys:["actor","audio","hitAudio","effects","common"],frozen:true,brands:[true,true,true,true,true],
    root:[2,29,77,null],detached:[31,37,49,null],
    voices:[[27,22050,1,11520],[53,11025,1,4130],[10,22050,1,8992],[8,11025,1,13248]],
    conditionalHit:[11025,1,9216],effectSymbols:[776,679],flash:842,
    retired:[false,false,false,false,false],imagesRetired:true,
  });
  const media=requests.filter(value=>value.includes("/original-assets/"));
  assert.equal(new Set(media).size,16);
  assert(media.every(value=>new URL(value).origin===root.origin&&/\.(?:png|wav|json)$/.test(value)));
  const before=requests.length;
  assert.deepEqual(await page.evaluate(async()=>{
    const abort=new AbortController();abort.abort();
    return Promise.all([
      window.loadBoundedGarra({id:"garra",seat:1}),
      window.loadBoundedGarra({id:"gaara",seat:2}),
      window.loadBoundedGarra({id:"kon",seat:2}),
      window.loadBoundedGarra({id:"garra",seat:2,signal:abort.signal}),
    ]);
  }),[null,null,null,null]);
  assert.equal(requests.length,before);

  const missingUrl=asset("garra-assist/attacker.png");
  const notFound=route=>route.fulfill({status:404,body:"absent"});
  await page.route(missingUrl,notFound);
  assert.equal(await inspect(),null);
  await page.unroute(missingUrl,notFound);
  const corruptUrl=asset("garra-hit-audio/garra-type5-hit.wav");
  const corrupt=async route=>{
    const response=await route.fetch();
    const body=await response.body();
    body[body.length-1]^=1;
    await route.fulfill({response,body});
  };
  await page.route(corruptUrl,corrupt);
  assert.equal(await inspect(),null);
  await page.unroute(corruptUrl,corrupt);

  let release,started;
  const pause=new Promise(resolve=>{release=resolve;});
  const fetchStarted=new Promise(resolve=>{started=resolve;});
  const flashUrl=asset("kon-effects/flash.png");
  await page.route(flashUrl,async route=>{
    started();await pause;await route.continue().catch(()=>{});
  });
  await page.evaluate(()=>{
    const controller=new AbortController();
    const pending=window.loadBoundedGarra({id:"garra",seat:2,signal:controller.signal});
    window.cancelBoundedGarra=()=>{controller.abort();return pending;};
  });
  try {
    await fetchStarted;
    assert.equal(await page.evaluate(()=>window.cancelBoundedGarra()),null);
  } finally {release();}
  console.log(JSON.stringify({verified,uniqueRequests:new Set(media).size,
    unsupportedNoRequests:true,missingDetachedRejected:true,tamperHitCueRejected:true,inFlightCancelled:true}));
} finally{
  await browser.close();
}
