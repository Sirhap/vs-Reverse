import {loadOriginalFistHeavyGuard,isVerifiedOriginalFistHeavyGuard} from "./original-zhao3-contact-fx.mjs";
import {loadOriginalStockRukiaJ3} from "./original-stock-rukia-walk.mjs";
import {loadOriginalStockRukiaJ3Slash} from "./original-stock-rukia-j3-slash.mjs";
import {loadOriginalStockRukiaJ3Audio} from "./original-stock-rukia-j3-audio.mjs";
import {loadOriginalStockHeavyHit,isVerifiedOriginalStockHeavyHit} from "./original-stock-heavy-hit.mjs";

export async function loadOriginalRukiaTrainingFinisher({signal,heavyGuardNeeded=true}={}){
  const [finish,slash,cues,heavy,guard]=await Promise.all([loadOriginalStockRukiaJ3(),loadOriginalStockRukiaJ3Slash(),
    loadOriginalStockRukiaJ3Audio(),loadOriginalStockHeavyHit(),heavyGuardNeeded?loadOriginalFistHeavyGuard({signal}):null]);
  function dispose(){for(const pack of [finish,slash,heavy,guard])pack?.dispose();}
  if(!finish||!slash||!cues||!isVerifiedOriginalStockHeavyHit(heavy)||heavyGuardNeeded&&!isVerifiedOriginalFistHeavyGuard(guard)){dispose();return null;}
  return Object.freeze({finish,slash,cues,heavy,guard,dispose});
}
