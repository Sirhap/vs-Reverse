import {createSignedStaticStage} from "./signed-static-stage.mjs";
export const JINGYANTIN_MANIFEST_SHA256="9fdb3511ddb17ac39c952b0dfc8738f0dfccb7b900786c53013805dc2c4e3b68";
const provider=createSignedStaticStage({scene:"jingyantin",pin:JINGYANTIN_MANIFEST_SHA256,sampleRate:16000,frames:479808});
export const isVerifiedOriginalMode40JingyantinPack=provider.owns;
export const getOriginalJingyantinBgmBuffer=provider.sound;
export const loadOriginalMode40JingyantinPack=provider.load;
