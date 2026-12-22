import { test } from "node:test";
import assert from "node:assert/strict";
import { matchesOriginalAssetMime } from "../core/original-asset-mime.mjs";
import { readWinnerAssetBytes } from "../core/original-winner-actors.mjs";

test("WAV aliases and parameters are accepted without broadening other types", () => {
  assert.ok(matchesOriginalAssetMime("Audio/X-WAV ; rate=44100", "audio/wav"));
  assert.ok(matchesOriginalAssetMime("application/json; charset=utf-8", "application/json"));
  for (const type of [null, "audio/mpeg", "audio/x-wav-invalid", "application/octet-stream"]) {
    assert.equal(matchesOriginalAssetMime(type, "audio/wav"), false);
  }
  assert.equal(matchesOriginalAssetMime("audio/x-wav", "image/png"), false);
});

test("shared reader propagates cancellation and rejects other origins before fetch", async t => {
  const prior = Object.getOwnPropertyDescriptor(globalThis, "location");
  const url = new URL("https://example.test/audio.wav");
  Object.defineProperty(globalThis, "location", { value: url, configurable: true });
  t.after(() => {
    if (prior) Object.defineProperty(globalThis, "location", prior);
    else delete globalThis.location;
  });
  const controller = new AbortController();
  controller.abort();
  const fetch = t.mock.method(globalThis, "fetch", async (_, options) => {
    options.signal.throwIfAborted();
    assert.fail("aborted signal required");
  });
  await assert.rejects(readWinnerAssetBytes(url, "audio/wav", 100, {signal: controller.signal}), {name: "AbortError"});
  await assert.rejects(readWinnerAssetBytes(new URL("https://other.test/"), "audio/wav", 100), /asset origin/);
  assert.equal(fetch.mock.callCount(), 1);
});
