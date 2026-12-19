// Real localhost admission + WebAudio transport isolation. This exercises the
// audio handoff itself, not the visual LoadingState lifecycle or resource jobs.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {assertSelectionBgmHandsToLoading, assertSelectionCueDelta, installStockSelectionAudioProbe,
  readStockSelectionAudioProbe} from "./stock-selection-audio-probe.mjs";

const {chromium}=createRequire(import.meta.url)("playwright");
const base=new URL(process.env.BVN_PREVIEW_URL);
assert(base.protocol==="http:"&&["127.0.0.1","localhost"].includes(base.hostname)&&!base.username&&!base.password);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox"]});

try{
  const page=await browser.newPage(), errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await installStockSelectionAudioProbe(page);
  await page.addInitScript(() => {
    window.__loadingGainProbe = [];
    const connect = AudioBufferSourceNode.prototype.connect;
    AudioBufferSourceNode.prototype.connect = function(destination, ...args) {
      if (this.loop && this.buffer?.length === 991872 && destination instanceof GainNode)
        window.__loadingGainProbe.push(destination);
      return connect.call(this, destination, ...args);
    };
  });
  await page.goto(base.href);
  const pack=await page.evaluate(async()=>{
    const admission=await import("./core/original-loading-audio.mjs"), build=await import("./core/stock-loading-audio.mjs");
    const selected=await import("./core/original-selection-contents.mjs"), audio=await import("./core/stock-character-select-audio.mjs");
    const loading=await admission.loadOriginalLoadingAudio(), selection=await selected.loadOriginalSelectionContents();
    if(!admission.isVerifiedOriginalLoadingAudio(loading)||!selected.isVerifiedOriginalSelectionContents(selection))
      throw new Error("Original audio packs not admitted");
    if(admission.isVerifiedOriginalLoadingAudio({...loading}))throw new Error("Cloned pack was admitted");
    const next=build.createStockLoadingAudio(loading), previous=audio.createStockCharacterSelectAudio(selection.audio);
    window.__stockTrackProbe={next, previous};
    const button=document.createElement("button");
    button.id="stock-track-test-unlock";button.textContent="Audio probe activation";document.body.prepend(button);
    button.onclick=async event=>{
      if(event.isTrusted) window.__stockTrackReady=(await Promise.all([previous.unlock(),next.unlock()])).every(Boolean);
    };
    return loading;
  });
  assert.deepEqual(pack,{state:"verified",rate:16000,channels:2,frames:991872});
  await page.locator("#stock-track-test-unlock").click();
  await page.waitForFunction(()=>window.__stockTrackReady===true);
  assert.deepEqual(await readStockSelectionAudioProbe(page),[],"unlock is not a start signal");
  await page.evaluate(()=>window.__stockTrackProbe.previous.start());
  const fighter=await readStockSelectionAudioProbe(page);
  await page.evaluate(()=>window.__stockTrackProbe.previous.play(224));
  const pending=await readStockSelectionAudioProbe(page);
  assertSelectionCueDelta(fighter,pending,[224]);
  assert.deepEqual(await page.evaluate(()=>{
    const {next,previous}=window.__stockTrackProbe;
    return [next.handoffFrom(previous),next.handoffFrom(previous)];
  }),[true,false]);
  const loading=await readStockSelectionAudioProbe(page);
  assert.deepEqual(await page.evaluate(() => {
    const [gain] = window.__loadingGainProbe;
    const before = gain.gain.value;
    window.__stockTrackProbe.next.setMusicGain(0.25);
    return [Math.fround(before), gain.gain.value, window.__loadingGainProbe.length];
  }), [Math.fround(0.7), 0.25, 1], "live loading gain updates the same loop");
  assert.deepEqual(await readStockSelectionAudioProbe(page), loading, "setting loading gain does not restart music");
  assertSelectionBgmHandsToLoading(fighter,pending,loading);
  assert(!loading.slice(pending.length).some(e=>e.type==="stop"&&e.id===224),"map confirm tail is not stopped by BGM handoff");
  await page.evaluate(()=>{
    const {next,previous}=window.__stockTrackProbe;next.destroy();next.destroy();previous.destroy({preserveCues:true});
  });
  const ended=await readStockSelectionAudioProbe(page), start=loading.find(e=>e.type==="start"&&e.id==="loading");
  assert.deepEqual(ended.slice(loading.length), [{type:"stop",id:"loading",voice:start.voice}]);
  assert.deepEqual(errors,[]);

  const negative=await browser.newPage();
  await negative.route("**/loading-audio/loading.mp3",async route=>{
    const reply=await route.fetch(), bytes=Buffer.from(await reply.body());
    bytes[bytes.length-1]^=1;
    await route.fulfill({response:reply,body:bytes});
  });
  await negative.goto(base.href);
  assert.deepEqual(await negative.evaluate(async()=>{
    const {loadOriginalLoadingAudio}=await import("./core/original-loading-audio.mjs");return loadOriginalLoadingAudio();
  }),{state:"unavailable"},"same-size tampered bytes are refused");
  console.log(JSON.stringify({result:"pass",pack,events:ended,tampered:"refused"}));
}finally{await browser.close();}
