// Keep the exact signed waterfall admission for its existing native host.
import {isVerifiedOriginalMode40PubuPack} from "./original-mode40-pubu-resources.mjs";
import {advanceArcadeTieredMovement,readArcadeTieredSurface} from "./stock-arcade-tiered-movement.mjs";
export const readArcadeWaterfallSurface=(actor,map)=>isVerifiedOriginalMode40PubuPack(map)?readArcadeTieredSurface(actor,map):null;
export const advanceArcadeWaterfallMovement=(actor,input,options)=>isVerifiedOriginalMode40PubuPack(options?.map)?advanceArcadeTieredMovement(actor,input,options):null;
