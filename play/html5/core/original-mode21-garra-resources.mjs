// Bounded native resources for the signed P2 Garra assist slot only.
// The original actor reader admits both the root and its detached child; the
// flash uses the already-verified common #842 art. This is not battle startup.
import {loadOriginalGarraAssist,isVerifiedOriginalGarraAssist} from "./original-garra-assist.mjs";
import {loadOriginalGarraAudio,isVerifiedOriginalGarraAudio} from "./original-garra-audio.mjs";
import {loadOriginalGarraHitAudio,isVerifiedOriginalGarraHitAudio} from "./original-garra-hit-audio.mjs";
import {loadOriginalGarraEffects,isVerifiedOriginalGarraEffects} from "./original-garra-effects.mjs";
import {loadOriginalKonEffects,isVerifiedOriginalKonEffects} from "./original-kon-effects.mjs";

const plans = [
  ["actor", loadOriginalGarraAssist, isVerifiedOriginalGarraAssist],
  ["audio", loadOriginalGarraAudio, isVerifiedOriginalGarraAudio],
  ["hitAudio", loadOriginalGarraHitAudio, isVerifiedOriginalGarraHitAudio],
  ["effects", loadOriginalGarraEffects, isVerifiedOriginalGarraEffects],
  ["common", loadOriginalKonEffects, isVerifiedOriginalKonEffects],
];

export async function loadOriginalMode21GarraPacks({id,seat,signal} = {}) {
  if (id !== "garra" || seat !== 2 || signal?.aborted) return null;
  // Use the actual same-origin/native decoders and release successfully
  // loaded neighbors if any required resource is missing or was rejected.
  const admission = Promise.allSettled(plans.map(async ([key,load,verify]) => {
    const pack = await load();
    if (!verify(pack)) throw new Error("Original Garra resource not admitted");
    return [key,pack];
  })).then(results => {
    const admitted = results.filter(r=>r.status==="fulfilled").map(r=>r.value);
    if (signal?.aborted || admitted.length !== plans.length) {
      for (const [,pack] of admitted) pack.dispose();
      return null;
    }
    return Object.freeze(Object.fromEntries(admitted));
  });
  if (!signal) return admission;
  let abort;
  try {
    const cancelled = new Promise(resolve => {
      abort = () => resolve(null);
      signal.addEventListener("abort",abort,{once:true});
      if (signal.aborted) abort();
    });
    return await Promise.race([admission,cancelled]);
  } finally {
    if (abort) signal.removeEventListener("abort",abort);
  }
}
