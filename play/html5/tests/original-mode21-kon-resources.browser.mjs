// Real browser proof of the limited, fixed P1 Kon loading resources only.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium} = createRequire(import.meta.url)("playwright");
const root = new URL(process.env.BVN_PREVIEW_URL);
assert.equal(root.protocol,"http:");
assert.equal(root.hostname,"127.0.0.1");
assert.equal(root.pathname,"/html5/");
assert(!root.username&&!root.password);
const url = name => new URL(name,root).href;
const adapter = url("core/original-mode21-kon-resources.mjs");
const asset = name => url("original-assets/"+name);
const browser = await chromium.launch({
  executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox"],
});
try {
  const page = await browser.newPage();
  const requests = [];
  page.on("request",r=>requests.push(r.url()));
  await page.goto(adapter);
  await page.evaluate(async adapter => {
    const {loadOriginalMode21KonPacks} = await import(adapter);
    const [actor,audio,effects,buff] = await Promise.all([
      import("./original-kon-actor.mjs"),import("./original-kon-audio.mjs"),
      import("./original-kon-effects.mjs"),import("./original-kon-owner-buff-effects.mjs"),
    ]);
    window.loadBoundedKon = loadOriginalMode21KonPacks;
    window.inspectBoundedKon = async () => {
      const pack = await loadOriginalMode21KonPacks({id:"kon",seat:1});
      if (!pack) return null;
      const validate = p=>[
        actor.isVerifiedOriginalKonActor(p.actor),audio.isVerifiedOriginalKonAudio(p.audio),
        effects.isVerifiedOriginalKonEffects(p.effects),buff.isVerifiedOriginalKonOwnerBuffEffects(p.buff),
      ];
      const row = {
        keys:Object.keys(pack),frozen:Object.isFrozen(pack),brands:validate(pack),
        cels:[2,37,69,100,101].map(f=>actor.findOriginalKonActorCell(pack.actor,f)?.shapeId??null),
        audio:audio.ORIGINAL_KON_AUDIO_IDS.map(id=>{
          const cue=audio.getOriginalKonAudioBuffers(pack.audio)[id];
          return [id,cue.sampleRate,cue.numberOfChannels,cue.length];
        }),
        effects:[pack.effects.manifest.effects.portal.symbolId,pack.effects.manifest.effects.flash.symbolId],
        buff:[pack.buff.manifest.effects.grant.symbolId,pack.buff.manifest.effects.sustain.symbolId],
      };
      for(const value of Object.values(pack)){value.dispose();value.dispose();}
      row.retired=validate(pack);
      row.imagesRetired=[pack.actor.image.width,...Object.values(pack.effects.images).map(img=>img.width),
        ...Object.values(pack.buff.images).map(img=>img.width)].every(width=>width===0);
      return row;
    };
  },adapter);
  const prove = () => page.evaluate(() => window.inspectBoundedKon());
  const report = await prove();
  assert.deepEqual(report,{
    keys:["actor","audio","effects","buff"],frozen:true,brands:[true,true,true,true],
    cels:[2,16,2,8,null],audio:[[19,11025,1,4130],[44,22050,1,35210],[20,22050,1,17952],[8,11025,1,13248]],
    effects:[336,842],buff:[159,141],retired:[false,false,false,false],imagesRetired:true,
  });
  const media=requests.filter(value=>value.includes("/original-assets/"));
  assert.equal(new Set(media).size,13);
  assert(media.every(value=>new URL(value).origin===root.origin&&/\.(?:png|wav|json)$/.test(value)));
  const untouched=requests.length;
  assert.deepEqual(await page.evaluate(async () => {
    const abort=new AbortController();
    abort.abort();
    return Promise.all([
      window.loadBoundedKon({id:"kon",seat:2}),window.loadBoundedKon({id:"garra",seat:1}),
      window.loadBoundedKon({id:"kon",seat:1,signal:abort.signal}),
    ]);
  }),[null,null,null]);
  assert.equal(requests.length,untouched);

  const absent = asset("kon-actor/actor.png");
  const missing = route => route.fulfill({status:404,body:"absent"});
  await page.route(absent,missing);
  assert.equal(await prove(),null);
  await page.unroute(absent,missing);
  const sustain = asset("kon-owner-buff/sustain.png");
  const corrupt = async route => {
    const response=await route.fetch();
    const body=await response.body();
    body[body.length-1]^=1;
    await route.fulfill({response,body});
  };
  await page.route(sustain,corrupt);
  assert.equal(await prove(),null);
  await page.unroute(sustain,corrupt);

  let release,started;
  const pause=new Promise(resolve=>{release=resolve;});
  const actualFetch=new Promise(resolve=>{started=resolve;});
  await page.route(sustain,async route=>{
    started();
    await pause;
    await route.continue().catch(()=>{});
  });
  await page.evaluate(() => {
    const controller=new AbortController();
    const pending=window.loadBoundedKon({id:"kon",seat:1,signal:controller.signal});
    window.cancelBoundedKon=()=>{
      controller.abort();
      return pending;
    };
  });
  try {
    await actualFetch;
    assert.equal(await page.evaluate(()=>window.cancelBoundedKon()),null);
  } finally {release();}
  console.log(JSON.stringify({verified:report,uniqueRequests:new Set(media).size,
    unsupportedNoRequests:true,missingRejected:true,tamperRejected:true,inFlightCancelled:true}));
} finally {
  await browser.close();
}
