// Native browser admission test for all 15 original map-menu thumbnails.
import assert from "node:assert/strict";
import {createRequire} from "node:module";

const {chromium} = createRequire(import.meta.url)("playwright");
const preview = new URL(process.env.BVN_PREVIEW_URL);
assert.equal(preview.protocol, "http:");
assert.equal(preview.hostname, "127.0.0.1");
assert.equal(preview.pathname, "/html5/");
assert(!preview.username && !preview.password);
const moduleURL = new URL("core/original-map-selection-contents.mjs", preview).href;
const assetURL = name => new URL("original-assets/map-thumbnails/" + name, preview).href;
const sourceRows = [
  ["random","随机场景"], ["xianshi","现世"], ["liuhunjie","流魂街"], ["jingyantin","静涎亭"],
  ["shuangji","双极"], ["shihunjietongdao","尸魂界通道"], ["jianchang","斩魂刀冢"],
  ["zoulang","十三番队"], ["muyecun","木叶村"], ["wenquan","温泉"], ["pubu","火影瀑布"],
  ["louding","楼顶"], ["yuzhibocun","宇智波村"], ["senlin","森林"], ["wuyingcun","水影村"],
];
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH, headless: true, args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage();
  const seen = new Map();
  page.on("response", response => seen.set(response.url(), [response.status(), response.headers()["content-type"]]));
  await page.goto(moduleURL);
  const inspect = () => page.evaluate(async moduleURL => {
    const api = await import(moduleURL);
    const pack = await api.loadOriginalMapSelectionContents();
    const type = {state:pack.state, accepted:api.isVerifiedOriginalMapSelectionContents(pack), keys:Object.keys(pack)};
    if (pack.state !== "verified") return type;
    return {...type, clone:api.isVerifiedOriginalMapSelectionContents({...pack}),
      frozen:[pack, pack.maps, pack.images, ...pack.maps].every(Object.isFrozen),
      maps:pack.maps.map(({id,name,random}) => [id,name,random]),
      bitmaps:pack.maps.map(({id}) => [pack.images[id].width,pack.images[id].height])};
  }, moduleURL);
  const genuine = await inspect();
  assert.deepEqual(genuine, {state:"verified", accepted:true, keys:["state", "maps", "images"], clone:false, frozen:true,
    maps:sourceRows.map(([id,name], i) => [id,name,i === 0]),
    bitmaps:sourceRows.map(() => [450,240])});
  assert.deepEqual(seen.get(assetURL("manifest.json")), [200,"application/json"]);
  for (const [id] of sourceRows) assert.deepEqual(seen.get(assetURL(id + ".png")), [200,"image/png"]);
  const absent = {state:"unavailable", accepted:false, keys:["state"]};
  const route = assetURL("xianshi.png");
  const missing = req => req.fulfill({status:404,body:"absent"});
  await page.route(route,missing);
  assert.deepEqual(await inspect(),absent);
  await page.unroute(route,missing);
  await page.route(route, async req => {
    const res = await req.fetch();
    const body = await res.body();
    body[body.length - 1] ^= 1;
    await req.fulfill({response:res,body});
  });
  assert.deepEqual(await inspect(),absent);
  console.log(JSON.stringify({verified:genuine.maps.length, originalPixelDimensions:[450,240], missingRejected:true, tamperRejected:true}));
} finally {
  await browser.close();
}
