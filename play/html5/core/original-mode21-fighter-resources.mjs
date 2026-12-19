// Fresh resource packs for the already supported fixed 2P fighter slots.
// This does not authenticate stage/HUD resources, unsupported fighters, or
// battle readiness. The loading executor independently checks each pack brand.
import {loadOriginalWalkPack, isVerifiedOriginalWalkPack} from "./original-walk-pack.mjs";
import {loadOriginalJumpPack, isVerifiedOriginalJumpPack} from "./original-jump-pack.mjs";
import {loadOriginalFirstJPack, isVerifiedOriginalFirstJPack} from "./original-first-j-pack.mjs";
import {loadOriginalSecondJPack, isVerifiedOriginalSecondJPack} from "./original-second-j-pack.mjs";
import {loadOriginalNarutoGuardPack, isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {loadOriginalLocal2pPack, isVerifiedOriginalLocal2pPack} from "./original-local-2p-pack.mjs";

// Exact manifest releases used in preview.mjs. Never take pins, URLs,
// fetchers, or decoders from a job or unverified manifest.
const plans = [
  ["walk", loadOriginalWalkPack, isVerifiedOriginalWalkPack, "cb318d6a5e6a3cdeb35fbcd7155a797bd81e795afcddb9413f0610cd19c984ed"],
  ["jump", loadOriginalJumpPack, isVerifiedOriginalJumpPack, "7de3d20780d96d6ebd6f611d51e89839aec2c7f3df93fabeeee71dcc41b92519"],
  ["basic", loadOriginalFirstJPack, isVerifiedOriginalFirstJPack, "88dd8dfaae1643743c106de2c3d9eb718f64b1e983711eb78bb38901f4fdbe0e"],
  ["chain", loadOriginalSecondJPack, isVerifiedOriginalSecondJPack, "1396b199719a19af7ae3df578f2acd0c124e8386f09397666ca7fabb225d2e4e"],
  ["guard", loadOriginalNarutoGuardPack, isVerifiedOriginalNarutoGuardPack, "1339f2237180880c63c33eb9f08d9dcbfe22fbf65832be76a16745ce9727d43b"],
  ["reciprocal", loadOriginalLocal2pPack, isVerifiedOriginalLocal2pPack, "3a4a526a6eade85cbfb061a0b91ef979445b7f9d7213f9b008504820536b57ff"],
];

export async function loadOriginalMode21FighterPacks({id,seat,signal} = {}) {
  if (!((id === "ichigo" && seat === 1) || (id === "naruto" && seat === 2)) || signal?.aborted) return null;
  // Await all results before disposal so that a late successful neighboring
  // request cannot leak bitmaps after a cancellation or a failed admission.
  const outcomes = await Promise.allSettled(plans.map(async ([name,load,verify,expectedManifestSha256]) => {
    const pack = await load({expectedManifestSha256,signal});
    if (!verify(pack)) throw new Error("Native fighter pack not admitted");
    return [name,pack];
  }));
  const packs = outcomes.filter(result => result.status === "fulfilled").map(result => result.value);
  if (packs.length !== plans.length || signal?.aborted) {
    for (const [,pack] of packs) pack.dispose();
    return null;
  }
  return Object.freeze(Object.fromEntries(packs));
}
