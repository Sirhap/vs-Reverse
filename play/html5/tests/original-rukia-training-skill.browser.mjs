// Exercise signed decoding independently of team assists, including damaged media.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const page=await browser.newPage({serviceWorkers:"block"});
  await page.route("**/media-check",r=>r.fulfill({contentType:"text/html",body:"<!doctype html>"}));
  await page.goto(new URL("media-check",url).href);
  const requests=new Set();let damaged=false;
  await page.route("**/assets/**",async r=>{
    const path=new URL(r.request().url()).pathname;requests.add(path);
    if(damaged&&path.endsWith("/rukia-ground-u-82.wav"))return r.fulfill({contentType:"audio/wav",body:"altered"});
    return r.continue();
  });
  const check=()=>page.evaluate(async()=>{
    const m=await import("./core/original-rukia-training-skill.mjs");
    const pack=await m.loadOriginalRukiaTrainingSkill();
    if(!m.isOriginalRukiaTrainingSkill(pack))return null;
    try{
      return {
        action:pack.art.find(341).frame,fly:pack.victimCell(1046,10).cell.child,
        impact:pack.readImpact(1).frame,expired:pack.readImpact(16),
        floor:[pack.readFloor("normal-floor",1).symbol,pack.readFloor("low-floor",1).symbol],
        audio:[77,82,1,6,16,22].map(id=>pack.audio[id].length),
      };
    }finally{pack.dispose();if(m.isOriginalRukiaTrainingSkill(pack))throw new Error("Disposed capability escaped");}
  });
  assert.deepEqual(await check(),{action:341,fly:10,impact:1,expired:null,floor:[543,261],audio:[25344,11291,10944,9216,26262,15296]});
  assert(![...requests].some(p=>/naruto-portal|ko-impact|ichigo-death|stock-rukia-air|stock-rukia-j3/.test(p)));
  damaged=true;assert.equal(await check(),null,"Corrupted actor cue must close the capability");
  console.log("Verified grounded Rukia U media, independent of assists, rejects altered PCM.");
}finally{await browser.close();}
