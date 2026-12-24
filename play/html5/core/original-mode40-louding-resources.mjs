import {createSignedStaticStage} from "./signed-static-stage.mjs";
export const LOUDING_MANIFEST_SHA256="331afa39737588c43607a07af706bd065a084266e0f225f2dab9179677ee8893";
const provider=createSignedStaticStage({scene:"louding",pin:LOUDING_MANIFEST_SHA256,sampleRate:16000,frames:479808});
export const isVerifiedOriginalMode40LoudingPack=provider.owns;
export const getOriginalLoudingBgmBuffer=provider.sound;
export const loadOriginalMode40LoudingPack=provider.load;
