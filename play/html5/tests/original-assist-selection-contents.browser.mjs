// Actual Chromium admission, against native loopback and the verified private art root.
import assert from "node:assert/strict";
import {createRequire} from "node:module";

const {chromium} = createRequire(import.meta.url)("playwright");
const preview = new URL(process.env.BVN_PREVIEW_URL);
assert.equal(preview.protocol, "http:");
assert.equal(preview.hostname, "127.0.0.1");
assert.equal(preview.pathname, "/html5/");
assert(!preview.username && !preview.password);
const fighterURL = new URL("core/original-selection-contents.mjs", preview).href;
const assistURL = new URL("core/original-assist-selection-contents.mjs", preview).href;
const assetURL = new URL("original-assets/assist-select/grid.json", preview).href;

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH, headless: true, args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage();
  await page.goto(assistURL);
  const response = page.waitForResponse(r => r.url() === assetURL);
  const result = await page.evaluate(async ({fighterURL, assistURL}) => {
    const {loadOriginalSelectionContents} = await import(fighterURL);
    const api = await import(assistURL);
    const original = await loadOriginalSelectionContents();
    const impostor = await api.loadOriginalAssistSelectionContents({...original});
    const pack = await api.loadOriginalAssistSelectionContents(original);
    const describe = pack => ({
      state: pack.state, accepted: api.isVerifiedOriginalAssistSelectionContents(pack),
    });
    window.runOriginalAssistAdmission = async () => describe(await api.loadOriginalAssistSelectionContents(original));
    const grid = pack.grid;
    return {
      pack: describe(pack), impostor: describe(impostor),
      neverOwnCopies: !api.isVerifiedOriginalAssistSelectionContents({...pack}),
      sameAtlasesAndAudio: ["portraits", "images", "audio"].every(key => pack[key] === original[key]),
      immutable: [pack, grid, grid.defaultSlots, grid.slots, ...grid.slots].every(Object.isFrozen),
      schema: grid.schema, dimensions: [grid.columns, grid.rows, grid.slots.length],
      counts: [grid.slots.filter(s => s.id && !s.random).length,
              grid.slots.filter(s => s.random).length, grid.slots.filter(s => s.id === null).length],
      defaults: grid.defaultSlots.map(index => {
        const {id, x, y, panel} = grid.slots[index];
        return [id, x, y, panel];
      }),
      cells: [3, 4, 5, 10, 30, 43, 44, 45, 53, 54, 55].map(index => {
        const {id, x, y, name} = grid.slots[index];
        return [id, x, y, name];
      }),
    };
  }, {fighterURL, assistURL});
  const served = await response;
  assert.equal(served.status(), 200);
  assert.equal(served.headers()["content-type"], "application/json");
  assert.deepEqual(result, {
    pack: {state: "verified", accepted: true}, impostor: {state: "unavailable", accepted: false},
    neverOwnCopies: true, sameAtlasesAndAudio: true, immutable: true,
    schema: "bvn33-assist-grid/v1", dimensions: [10, 6, 60], counts: [34, 3, 23],
    defaults: [["kon", 15, 100, "assets/face/kon_b.png"], ["garra", 735, 100, "assets/face/gaara_b.png"]],
    cells: [
      ["uryuu", 250, 120, "石田·雨龙"], ["kenpachi", 320, 120, "更木·剑八"],
      ["itachi", 430, 120, "宇智波·鼬"], ["ichigo_white2", 15, 188, "一护·虚·二段"],
      ["byakuya", 15, 364, "朽木·白哉"], ["yamamoto", 305, 412, "山本元柳斎重国"],
      ["shishio", 375, 412, "志志雄·真实"], ["madara", 445, 412, "宇智波·斑"],
      ["random_bleach", 305, 500, "随机死神人物"], ["random", 375, 500, "随机人物"],
      ["random_naruto", 445, 500, "随机火影人物"],
    ],
  });
  await page.route(assetURL, async route => {
    const original = await route.fetch();
    const body = (await original.text()).replace('"columns":10', '"columns":11');
    await route.fulfill({response: original, body});
  });
  const tamper = await page.evaluate(() => window.runOriginalAssistAdmission());
  assert.deepEqual(tamper, {state: "unavailable", accepted: false});
  console.log(JSON.stringify({result, tamper}));
} finally {
  await browser.close();
}
