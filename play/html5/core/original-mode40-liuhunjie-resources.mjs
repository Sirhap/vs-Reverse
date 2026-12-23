import {createSignedStaticStage} from "./signed-static-stage.mjs";
export const LIUHUNJIE_MANIFEST_SHA256="dc0f2f77f3d1bd5a15bd98e8260f8d57735fe6ab5c4f1ec3c1ed602f36557078";
const provider=createSignedStaticStage({scene:"liuhunjie",pin:LIUHUNJIE_MANIFEST_SHA256,sampleRate:22050,frames:661248});
export const isVerifiedOriginalMode40LiuhunjiePack=provider.owns;
export const getOriginalLiuhunjieBgmBuffer=provider.sound;
export const loadOriginalMode40LiuhunjiePack=provider.load;
