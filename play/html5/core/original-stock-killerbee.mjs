import {createBaseRivalMedia} from "./original-base-rival-media.mjs";
const core=createBaseRivalMedia("killerbee",759,Object.freeze({
 motion:"9e0ecdeaacad3106c8e49570e7a7ccb5a2267826bdb8528aef12c9abaa31cd3f",
 encounter:"5a29e38ad9bb7d5676bde7a50ee9fccd70986074e8cc028e6235746fadf5eb92",
 j1:"f6064fb32db36064c334157da446446d16a7682ab1ba9d7230685d38a5bd65c5",
}));
export const isOriginalKillerbeeMotion=pack=>core.is("motion",pack);
export const isOriginalKillerbeeFirstJ=pack=>core.is("j1",pack);
export const loadOriginalKillerbeeMotion=opts=>core.load("motion",opts);
export const loadOriginalKillerbeeFirstJ=opts=>core.load("j1",opts);
export const loadOriginalKillerbeeEncounter=opts=>core.load("encounter",opts);
export const isOriginalKillerbeeEncounter=pack=>core.is("encounter",pack);
