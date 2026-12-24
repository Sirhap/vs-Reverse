import {createSignedStaticStage} from "./signed-static-stage.mjs";
export const YUZHIBOCUN_MANIFEST_SHA256="8fffeb2aef0e016c189b0a85f525a39704e1e40605ae7ea14827ccf23d9e13ab";
const provider=createSignedStaticStage({scene:"yuzhibocun",pin:YUZHIBOCUN_MANIFEST_SHA256,sampleRate:22050,frames:661248});
export const isVerifiedOriginalMode40YuzhibocunPack=provider.owns;
export const getOriginalYuzhibocunBgmBuffer=provider.sound;
export const loadOriginalMode40YuzhibocunPack=provider.load;
