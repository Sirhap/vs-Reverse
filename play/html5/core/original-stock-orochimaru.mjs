import {createBaseRivalMedia} from "./original-base-rival-media.mjs";
const core=createBaseRivalMedia("orochimaru",559,Object.freeze({
 motion:"059b82f418c372cf7f798f94102430a53bd8dafbd47eec38f4ec3730395e0e4d",
 j1:"cc131727855848f3aa20f4dad0ae002d5df948dfd33fa1970d5c2e90ca64f806",
 encounter:"c84a5afcb2f54bb8af3638477c537ffb68753cebf7478d6624f2fdb4a3dcb931",
}));
export const loadOriginalOrochimaruMotion=opts=>core.load("motion",opts);
export const loadOriginalOrochimaruFirstJ=opts=>core.load("j1",opts);
export const loadOriginalOrochimaruEncounter=opts=>core.load("encounter",opts);
export const isOriginalOrochimaruMotion=pack=>core.is("motion",pack);
export const isOriginalOrochimaruFirstJ=pack=>core.is("j1",pack);
export const isOriginalOrochimaruEncounter=pack=>core.is("encounter",pack);
