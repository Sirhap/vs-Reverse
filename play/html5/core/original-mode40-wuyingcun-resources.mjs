import {createSignedStaticStage} from "./signed-static-stage.mjs";
export const WUYINGCUN_MANIFEST_SHA256="cc5309698b0b0769f0be387e41157a35856df91cf4ff10ca63b55800a5e8a493";
const provider=createSignedStaticStage({scene:"wuyingcun",pin:WUYINGCUN_MANIFEST_SHA256,sampleRate:22050,frames:661248});
export const isVerifiedOriginalMode40WuyingcunPack=provider.owns;
export const getOriginalWuyingcunBgmBuffer=provider.sound;
export const loadOriginalMode40WuyingcunPack=provider.load;
