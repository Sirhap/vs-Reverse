// Bounded original Kon resource loader for P1's mode-21 assist job only.
// This is not a fight authorizer and does not dispatch queue callbacks.
import {loadOriginalKonActor,isVerifiedOriginalKonActor} from "./original-kon-actor.mjs";
import {loadOriginalKonAudio,isVerifiedOriginalKonAudio} from "./original-kon-audio.mjs";
import {loadOriginalKonEffects,isVerifiedOriginalKonEffects} from "./original-kon-effects.mjs";
import {loadOriginalKonOwnerBuffEffects,isVerifiedOriginalKonOwnerBuffEffects} from "./original-kon-owner-buff-effects.mjs";

const plans = [
  ["actor", loadOriginalKonActor, isVerifiedOriginalKonActor],
  ["audio", loadOriginalKonAudio, isVerifiedOriginalKonAudio],
  ["effects", loadOriginalKonEffects, isVerifiedOriginalKonEffects],
  ["buff", loadOriginalKonOwnerBuffEffects, isVerifiedOriginalKonOwnerBuffEffects],
];

export async function loadOriginalMode21KonPacks({id,seat,signal} = {}) {
  if (id !== "kon" || seat !== 1 || signal?.aborted) return null;
  // These readers own their pinned URLs and native decoders. Do not provide
  // replacement manifest inputs even to an authenticated stage.
  const admission = Promise.allSettled(plans.map(async ([key,load,verify]) => {
    const pack = await load();
    if (!verify(pack)) throw new Error("Original Kon resource not admitted");
    return [key,pack];
  })).then(results => {
    const retained = results.filter(r=>r.status==="fulfilled").map(r=>r.value);
    if (signal?.aborted || retained.length !== plans.length) {
      for (const [,pack] of retained) pack.dispose();
      return null;
    }
    return Object.freeze(Object.fromEntries(retained));
  });
  if (!signal) return admission;
  let abort;
  try {
    // Cancellation drops this adapter's result immediately even while a
    // native decode is pending; when the readers settle, dispose every
    // partial pack rather than cache/spread it into a future invocation.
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
