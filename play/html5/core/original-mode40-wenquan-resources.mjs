import {createSignedStaticStage} from "./signed-static-stage.mjs";
export const WENQUAN_MANIFEST_SHA256="5dfcd1585ae04c9015c4d11a88e96a6deafc859581123bbf1d0d60dfa478a94b";
const provider=createSignedStaticStage({scene:"wenquan",pin:WENQUAN_MANIFEST_SHA256,sampleRate:16000,frames:542592});
export const isVerifiedOriginalMode40WenquanPack=provider.owns;
export const getOriginalWenquanBgmBuffer=provider.sound;
export const loadOriginalMode40WenquanPack=provider.load;
