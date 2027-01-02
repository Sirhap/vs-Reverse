import {createBaseRivalMedia} from "./original-base-rival-media.mjs";
const core=createBaseRivalMedia("kakashi",642,Object.freeze({
 "air-j":"c6b96eab655ec4afdc60e0e9ee15c7df8ecb8718060b9daa0d83dc2c9dca0469",
 motion:"e47d3bfa9525ba53316b433af48d7648855868bbf80bd4194fb48e67ad031a19",
 encounter:"2396b933228f73e553179bfda2767646a383548beb87040aeee0d43a566edddd",
 j1:"89e324186a1a45fd9517478db9cc5e22cc938c3b17853699f4fec9c2432f8864",
}));
export const isOriginalKakashiMotion=pack=>core.is("motion",pack);
export const isOriginalKakashiFirstJ=pack=>core.is("j1",pack);
export const loadOriginalKakashiMotion=opts=>core.load("motion",opts);
export const loadOriginalKakashiFirstJ=opts=>core.load("j1",opts);
export const loadOriginalKakashiEncounter=opts=>core.load("encounter",opts);
export const isOriginalKakashiEncounter=pack=>core.is("encounter",pack);

export const isOriginalKakashiAirJ=pack=>core.is("air-j",pack);
export async function loadKakashiTrainingExtras(signal){
 const kakashiAirJ=await core.load("air-j",{signal});
 return {ready:isOriginalKakashiAirJ(kakashiAirJ),fields:{kakashiAirJ},dispose(){kakashiAirJ?.dispose();}};
}
