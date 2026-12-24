import {createSignedStaticStage} from "./signed-static-stage.mjs";
export const PUBU_MANIFEST_SHA256="0a442cf555afd77aeb11397eb7b30f1c691efab7d21a491f2e751aa87da5a048";
const provider=createSignedStaticStage({scene:"pubu",pin:PUBU_MANIFEST_SHA256,sampleRate:16000,frames:488448});
export const isVerifiedOriginalMode40PubuPack=provider.owns;
export const getOriginalPubuBgmBuffer=provider.sound;
export const loadOriginalMode40PubuPack=provider.load;
