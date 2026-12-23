import {createBaseRivalMedia} from "./original-base-rival-media.mjs";
const core=createBaseRivalMedia("lee",472,Object.freeze({
 motion:"4b4a9ddadfd30e7414a75dbc0dbede41249b0a9ccb6802706a6a4abc6a409c76",
 encounter:"d3b0f8f2220a234424ca0cb1a78fce18050b5e442dc45e4c9d9f4bcf473473e5",
 j1:"0f188c33b149980e02223f1cc5c176a7fcde9080196c40d3ec055e350c18e222",
}));
export const isOriginalLeeMotion=pack=>core.is("motion",pack);
export const isOriginalLeeFirstJ=pack=>core.is("j1",pack);
export const loadOriginalLeeMotion=opts=>core.load("motion",opts);
export const loadOriginalLeeFirstJ=opts=>core.load("j1",opts);
export const loadOriginalLeeEncounter=opts=>core.load("encounter",opts);
export const isOriginalLeeEncounter=pack=>core.is("encounter",pack);
