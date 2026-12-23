import {createBaseRivalMedia} from "./original-base-rival-media.mjs";
const core=createBaseRivalMedia("lee",472,Object.freeze({
 motion:"4b4a9ddadfd30e7414a75dbc0dbede41249b0a9ccb6802706a6a4abc6a409c76",
 j1:"0f188c33b149980e02223f1cc5c176a7fcde9080196c40d3ec055e350c18e222",
}));
export const isOriginalLeeMotion=pack=>core.is("motion",pack);
export const isOriginalLeeFirstJ=pack=>core.is("j1",pack);
export const loadOriginalLeeMotion=opts=>core.load("motion",opts);
export const loadOriginalLeeFirstJ=opts=>core.load("j1",opts);
