// Own-origin, real-Chromium verification of original selection media admission.
// Run against serve-preview.py with the verified, private original art root.
import assert from "node:assert/strict";
import {createRequire} from "node:module";

const {chromium} = createRequire(import.meta.url)("playwright");
const preview = new URL(process.env.BVN_PREVIEW_URL);
assert.equal(preview.protocol, "http:");
assert.equal(preview.hostname, "127.0.0.1");
assert.equal(preview.pathname, "/html5/");
assert(!preview.username && !preview.password);
const loaderUrl = new URL("core/original-selection-contents.mjs", preview);
const routeUrl = name => new URL("original-assets/" + name, preview).href;

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  headless: true,
  args: ["--no-sandbox"],
});
try {
  const context = await browser.newContext();
  const page = await context.newPage();
  const responses = new Map();
  page.on("response", response => {
    if (response.url().startsWith(routeUrl("")))
      responses.set(response.url(), [response.status(), response.headers()["content-type"]]);
  });
  await page.goto(loaderUrl.href);
  const currentPack = () => page.evaluate(async loader => {
    const {loadOriginalSelectionContents, isVerifiedOriginalSelectionContents} = await import(loader);
    const pack = await loadOriginalSelectionContents();
    const result = {
      state: pack.state,
      owned: isVerifiedOriginalSelectionContents(pack),
      frozen: Object.isFrozen(pack),
      keys: Object.keys(pack),
    };
    if (pack.state !== "verified") return result;
    return {
      ...result,
      forgeryRejected: !isVerifiedOriginalSelectionContents({...pack}),
      defaults: pack.grid.defaultSlots.map(index => {
        const {id, x, y} = pack.grid.slots[index];
        return [id, x, y];
      }),
      slots: pack.grid.slots.length,
      empty: pack.grid.slots.filter(slot => slot.id === null).length,
      random: pack.grid.slots.filter(slot => slot.random).map(slot => {
        const auth = pack.portraits.boards.fighter[slot.id];
        return [slot.id, auth.small === slot.tile, auth.big ?? null, slot.panel];
      }),
      images: Object.fromEntries(Object.entries(pack.images).map(([id, image]) =>
        [id, [image.width, image.height]])),
      audio: Object.fromEntries(Object.entries(pack.audio).map(([id, buffer]) =>
        [id, [buffer.sampleRate, buffer.numberOfChannels, buffer.length]])),
      deepFrozen: [pack.grid.slots[0], pack.portraits.boards.fighter.ichigo,
        pack.images, pack.audio].every(Object.isFrozen),
    };
  }, loaderUrl.href);

  const exact = await currentPack();
  assert.deepEqual(exact, {
    state: "verified", owned: true, frozen: true, keys: ["state", "grid", "portraits", "images", "audio"],
    forgeryRejected: true,
    defaults: [["ichigo", 15, 100], ["naruto", 735, 100]], slots: 70, empty: 19,
    random: ["random_bleach", "random", "random_naruto"].map(id => [id, true, null, null]),
    images: {small:[817, 251], big:[1969, 568]},
    audio: {music:[16000, 2, 929088], 223:[22050, 1, 6341], 224:[22050, 1, 13750]},
    deepFrozen: true,
  });
  for (const [name, mime] of Object.entries({
    "character-select/grid.json": "application/json",
    "selection-portraits/manifest.json": "application/json",
    "selection-audio/selection-audio.json": "application/json",
    "selection-portraits/small.png": "image/png",
    "selection-portraits/big.png": "image/png",
    "selection-audio/select.mp3": "audio/mpeg",
    "selection-audio/focus.wav": "audio/wav",
    "selection-audio/confirm.wav": "audio/wav",
  })) assert.deepEqual(responses.get(routeUrl(name)), [200, mime], name);

  const unavailable = {state: "unavailable", owned: false, frozen: true, keys: ["state"]};
  const negatives = [
    ["selection-audio/select.mp3", route => route.fulfill({status: 404, body: "absent"})],
    ["selection-audio/focus.wav", async route => {
      const response = await route.fetch();
      await route.fulfill({response, contentType: "audio/x-wav"});
    }],
    ["selection-audio/confirm.wav", async route => {
      const response = await route.fetch();
      const altered = await response.body();
      altered[altered.length - 1] ^= 1;
      await route.fulfill({response, body: altered, contentType: "audio/wav"});
    }],
  ];
  for (const [name, handler] of negatives) {
    const url = routeUrl(name);
    await page.route(url, handler);
    assert.deepEqual(await currentPack(), unavailable, name);
    await page.unroute(url, handler);
  }
  console.log(JSON.stringify({verified: exact, rejected: negatives.map(([name]) => name)}));
} finally {
  await browser.close();
}
