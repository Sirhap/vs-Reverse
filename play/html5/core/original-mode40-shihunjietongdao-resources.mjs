import {createSignedStaticStage} from "./signed-static-stage.mjs";
export const SHIHUNJIETONGDAO_MANIFEST_SHA256="8bc705a68f36cd88794579beea90535f36f8d2042c8199aa92485d57c635ca92";
const provider=createSignedStaticStage({scene:"shihunjietongdao",pin:SHIHUNJIETONGDAO_MANIFEST_SHA256,sampleRate:22050,frames:354816});
export const isVerifiedOriginalMode40ShihunjietongdaoPack=provider.owns;
export const getOriginalShihunjietongdaoBgmBuffer=provider.sound;
export const loadOriginalMode40ShihunjietongdaoPack=provider.load;
