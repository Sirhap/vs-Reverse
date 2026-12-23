import {createSignedStaticStage} from "./signed-static-stage.mjs";
export const JIANCHANG_MANIFEST_SHA256="bfb86c8b2e1782d7999b309d3eaa194f6b8112157616b96bf5a90553abd26305";
const provider=createSignedStaticStage({scene:"jianchang",pin:JIANCHANG_MANIFEST_SHA256,sampleRate:16000,frames:479808});
export const isVerifiedOriginalMode40JianchangPack=provider.owns;
export const getOriginalJianchangBgmBuffer=provider.sound;
export const loadOriginalMode40JianchangPack=provider.load;
