import {createSignedStaticStage} from "./signed-static-stage.mjs";
export const MUYECUN_MANIFEST_SHA256="cae6872cc8e26f990edd9eae82e5c481b396ee99b782ce974b46113af2988fe1";
const provider=createSignedStaticStage({scene:"muyecun",pin:MUYECUN_MANIFEST_SHA256,sampleRate:22050,frames:661248});
export const isVerifiedOriginalMode40MuyecunPack=provider.owns;
export const getOriginalMuyecunBgmBuffer=provider.sound;
export const loadOriginalMode40MuyecunPack=provider.load;
