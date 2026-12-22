import {loadOriginalStockRukiaJ3} from "./original-stock-rukia-walk.mjs";
import {loadOriginalStockRukiaJ3Slash} from "./original-stock-rukia-j3-slash.mjs";
import {loadOriginalStockRukiaJ3Audio} from "./original-stock-rukia-j3-audio.mjs";
import {loadOriginalStockHeavyHit,isVerifiedOriginalStockHeavyHit} from "./original-stock-heavy-hit.mjs";

export async function loadOriginalRukiaTrainingFinisher(){
  const [finish,slash,cues,heavy]=await Promise.all([loadOriginalStockRukiaJ3(),loadOriginalStockRukiaJ3Slash(),
    loadOriginalStockRukiaJ3Audio(),loadOriginalStockHeavyHit()]);
  function dispose(){for(const pack of [finish,slash,heavy])pack?.dispose();}
  if(!finish||!slash||!cues||!isVerifiedOriginalStockHeavyHit(heavy)){dispose();return null;}
  return Object.freeze({finish,slash,cues,heavy,dispose});
}
