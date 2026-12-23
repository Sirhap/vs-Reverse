import {createBaseRivalMedia} from "./original-base-rival-media.mjs";
const core=createBaseRivalMedia("kakashi",642,Object.freeze({
 motion:"e47d3bfa9525ba53316b433af48d7648855868bbf80bd4194fb48e67ad031a19",
 j1:"89e324186a1a45fd9517478db9cc5e22cc938c3b17853699f4fec9c2432f8864",
}));
export const isOriginalKakashiMotion=pack=>core.is("motion",pack);
export const isOriginalKakashiFirstJ=pack=>core.is("j1",pack);
export const loadOriginalKakashiMotion=opts=>core.load("motion",opts);
export const loadOriginalKakashiFirstJ=opts=>core.load("j1",opts);
