import {createSignedStaticStage} from "./signed-static-stage.mjs";
export const SENLIN_MANIFEST_SHA256="934155a7b017e0dc038e8418f0d3fd4492e1ecc3b672f1abc390b884c03160ed";
const provider=createSignedStaticStage({scene:"senlin",pin:SENLIN_MANIFEST_SHA256,sampleRate:16000,frames:479808});
export const isVerifiedOriginalMode40SenlinPack=provider.owns;
export const getOriginalSenlinBgmBuffer=provider.sound;
export const loadOriginalMode40SenlinPack=provider.load;
