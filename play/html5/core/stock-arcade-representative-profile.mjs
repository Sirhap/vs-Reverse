// Optional, explicitly selected P0 representative route. Original random
// arcade remains default. This selects an original pool entry once, never
// mutates the catalog, and cannot own a mission, battle, loading or result.
import {originalArcadeDesign} from "./stock-arcade-mission.mjs";
const f=Object.freeze;
const profiles=f([
 f({comicType:0,hero:"ichigo",opponents:f(["sakura","kakashi","gaara","juggo","itachi","naruto_xianren","pain","madara"])}),
 f({comicType:1,hero:"naruto",opponents:f(["uryuu","renji","ichigo_wanjie","kenpachi","ichigo_xuhua","toushirou_wanjie","yin","aizen"])}),
]);
export function representativeArcadeProfile(enabled,pick){
 if(enabled!==true||pick?.assist!=="kon"||![0,1].includes(pick.comicType))return null;
 const profile=profiles[pick.comicType];return pick.p1===profile.hero?profile:null;
}
export function createRepresentativeMissionDraw(catalog,profile,index){
 if(!profiles.includes(profile))throw TypeError("Invalid representative selection");
 const stage=originalArcadeDesign(catalog,profile.comicType,1)?.stages[index];
 const target=profile.opponents[index],at=stage?.fighters.indexOf(target);
 if(!Number.isInteger(index)||!target||!stage||at<0)throw RangeError("Missing original stage representative");
 let used=false;
 return ()=>{if(used)throw Error("Original representative already selected");used=true;return (at+.5)/stage.fighters.length;};
}
