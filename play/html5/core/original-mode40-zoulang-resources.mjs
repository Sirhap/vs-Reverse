import {createSignedStaticStage} from "./signed-static-stage.mjs";
export const ZOULANG_MANIFEST_SHA256="87e372f592b10ae2dd8ae062ef023b053aa68ecf2b37432ae57e857a4970fe59";
const provider=createSignedStaticStage({scene:"zoulang",pin:ZOULANG_MANIFEST_SHA256,sampleRate:22050,frames:661248});
export const isVerifiedOriginalMode40ZoulangPack=provider.owns;
export const getOriginalZoulangBgmBuffer=provider.sound;
export const loadOriginalMode40ZoulangPack=provider.load;
