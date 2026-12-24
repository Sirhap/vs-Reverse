import {createSignedStaticStage} from "./signed-static-stage.mjs";
export const SHUANGJI_MANIFEST_SHA256="d402b01e3615be613b0722eb221c4e6f3666fc248a763341be8894a0c0f342eb";
const provider=createSignedStaticStage({scene:"shuangji",pin:SHUANGJI_MANIFEST_SHA256,sampleRate:16000,frames:479808});
export const isVerifiedOriginalMode40ShuangjiPack=provider.owns;
export const getOriginalShuangjiBgmBuffer=provider.sound;
export const loadOriginalMode40ShuangjiPack=provider.load;
