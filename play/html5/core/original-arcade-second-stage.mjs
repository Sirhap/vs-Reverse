import {loadOriginalStockShockImpact,isOriginalStockShockImpact} from "./original-stock-shock-impact.mjs";
import {loadOriginalJiraiyaMotion,loadOriginalJiraiyaFirstJ,loadOriginalJiraiyaReactions,isOriginalJiraiyaMotion,isOriginalJiraiyaFirstJ,isOriginalJiraiyaReactions} from "./original-stock-jiraiya.mjs";
import {loadOriginalOrochimaruMotion,loadOriginalOrochimaruFirstJ,loadOriginalOrochimaruEncounter,isOriginalOrochimaruMotion,isOriginalOrochimaruFirstJ,isOriginalOrochimaruEncounter} from "./original-stock-orochimaru.mjs";
import {loadOriginalNarutoXianrenMotion,loadOriginalNarutoXianrenFirstJ,loadOriginalNarutoXianrenEncounter,isOriginalNarutoXianrenMotion,isOriginalNarutoXianrenFirstJ,isOriginalNarutoXianrenEncounter} from "./original-stock-naruto-xianren.mjs";
import {loadOriginalStockFireImpact,isOriginalStockFireImpact} from "./original-stock-fire-impact.mjs";
import {loadOriginalIchigoZhao3Hurt,isVerifiedOriginalIchigoZhao3Hurt} from "./original-ichigo-zhao3-hurt.mjs";
import {loadOriginalGroundKoArt,isVerifiedOriginalGroundKoArt} from "./original-ground-ko-art.mjs";
import {loadOriginalJuggoMotion,loadOriginalJuggoFirstJ,loadOriginalJuggoEncounter,isOriginalJuggoMotion,isOriginalJuggoFirstJ,isOriginalJuggoEncounter} from "./original-stock-juggo.mjs";
import {loadOriginalTentenType6,isOriginalTentenType6} from "./original-tenten-type6.mjs";
import {loadOriginalSasukeXzAirJ,isOriginalSasukeXzAirJ,loadOriginalSasukeXzJ5,isOriginalSasukeXzJ5,loadOriginalSasukeXzJ4,isOriginalSasukeXzJ4,loadOriginalSasukeXzChain,isOriginalSasukeXzChain,loadOriginalSasukeXzMotion,loadOriginalSasukeXzFirstJ,loadOriginalSasukeXzEncounter,isOriginalSasukeXzMotion,isOriginalSasukeXzFirstJ,isOriginalSasukeXzEncounter} from "./original-stock-sasuke-xz.mjs";
import {loadOriginalArcadeCandidateDash,isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
// Authenticated first-form Arcade rival media; mission admission is checked separately.
// This identity proves neither damage/KO coverage nor a battle outcome.
import {loadOriginalStockFootsteps,isOriginalStockFootsteps} from "./original-stock-footsteps.mjs";
import {loadOriginalLeeEncounter,isOriginalLeeEncounter,loadOriginalLeeMotion,loadOriginalLeeFirstJ,isOriginalLeeMotion,isOriginalLeeFirstJ} from "./original-stock-lee.mjs";
import {loadOriginalKakashiEncounter,isOriginalKakashiEncounter,loadOriginalKakashiMotion,loadOriginalKakashiFirstJ,isOriginalKakashiMotion,isOriginalKakashiFirstJ} from "./original-stock-kakashi.mjs";
import {loadOriginalNejiReactions,isOriginalNejiReactions,loadOriginalNejiMotion,loadOriginalNejiFirstJ,isOriginalNejiMotion,isOriginalNejiFirstJ} from "./original-stock-neji.mjs";
import {loadOriginalGaaraMotion,isOriginalGaaraMotion,loadOriginalGaaraFirstJ,isOriginalGaaraFirstJ,loadOriginalGaaraReactions,isOriginalGaaraReactions} from "./original-stock-gaara.mjs";
import {loadOriginalTemariEncounter,isOriginalTemariEncounter,loadOriginalTemariMotion,loadOriginalTemariFirstJ,isOriginalTemariMotion,isOriginalTemariFirstJ} from "./original-stock-temari.mjs";
import {loadOriginalKillerbeeEncounter,isOriginalKillerbeeEncounter,loadOriginalKillerbeeMotion,loadOriginalKillerbeeFirstJ,isOriginalKillerbeeMotion,isOriginalKillerbeeFirstJ} from "./original-stock-killerbee.mjs";
import {loadOriginalKarinMotion,isOriginalKarinMotion,loadOriginalKarinFirstJ,isOriginalKarinFirstJ,loadOriginalKarinReactions,isOriginalKarinReactions} from "./original-stock-karin.mjs";
import {loadOriginalItachiMotion,isOriginalItachiMotion,loadOriginalItachiFirstJ,isOriginalItachiFirstJ,loadOriginalItachiReactions,isOriginalItachiReactions} from "./original-stock-itachi.mjs";
const defs={jiraiya:[1095,1179,18,loadOriginalJiraiyaMotion,loadOriginalJiraiyaFirstJ,isOriginalJiraiyaMotion,isOriginalJiraiyaFirstJ,loadOriginalJiraiyaReactions,isOriginalJiraiyaReactions],orochimaru:[1112,1201,12,loadOriginalOrochimaruMotion,loadOriginalOrochimaruFirstJ,isOriginalOrochimaruMotion,isOriginalOrochimaruFirstJ,loadOriginalOrochimaruEncounter,isOriginalOrochimaruEncounter],naruto_xianren:[1182,1228,12,loadOriginalNarutoXianrenMotion,loadOriginalNarutoXianrenFirstJ,isOriginalNarutoXianrenMotion,isOriginalNarutoXianrenFirstJ,loadOriginalNarutoXianrenEncounter,isOriginalNarutoXianrenEncounter],itachi:[1060,1100,8,loadOriginalItachiMotion,loadOriginalItachiFirstJ,isOriginalItachiMotion,isOriginalItachiFirstJ,loadOriginalItachiReactions,isOriginalItachiReactions],juggo:[1170,1239,12,loadOriginalJuggoMotion,loadOriginalJuggoFirstJ,isOriginalJuggoMotion,isOriginalJuggoFirstJ,loadOriginalJuggoEncounter,isOriginalJuggoEncounter],sasuke_xz:[1403,1446,8,loadOriginalSasukeXzMotion,loadOriginalSasukeXzFirstJ,isOriginalSasukeXzMotion,isOriginalSasukeXzFirstJ,loadOriginalSasukeXzEncounter,isOriginalSasukeXzEncounter],karin:[1076,1135,15,loadOriginalKarinMotion,loadOriginalKarinFirstJ,isOriginalKarinMotion,isOriginalKarinFirstJ,loadOriginalKarinReactions,isOriginalKarinReactions],gaara:[1084,1173,18,loadOriginalGaaraMotion,loadOriginalGaaraFirstJ,isOriginalGaaraMotion,isOriginalGaaraFirstJ,loadOriginalGaaraReactions,isOriginalGaaraReactions],temari:[1051,1098,18,loadOriginalTemariMotion,loadOriginalTemariFirstJ,isOriginalTemariMotion,isOriginalTemariFirstJ,loadOriginalTemariEncounter,isOriginalTemariEncounter],
 killerbee:[1109,1163,21,loadOriginalKillerbeeMotion,loadOriginalKillerbeeFirstJ,isOriginalKillerbeeMotion,isOriginalKillerbeeFirstJ,loadOriginalKillerbeeEncounter,isOriginalKillerbeeEncounter],
 lee:[1078,1139,24,loadOriginalLeeMotion,loadOriginalLeeFirstJ,isOriginalLeeMotion,isOriginalLeeFirstJ,loadOriginalLeeEncounter,isOriginalLeeEncounter],
 kakashi:[1249,1310,12,loadOriginalKakashiMotion,loadOriginalKakashiFirstJ,isOriginalKakashiMotion,isOriginalKakashiFirstJ,loadOriginalKakashiEncounter,isOriginalKakashiEncounter],
 neji:[1050,1139,18,loadOriginalNejiMotion,loadOriginalNejiFirstJ,isOriginalNejiMotion,isOriginalNejiFirstJ,loadOriginalNejiReactions,isOriginalNejiReactions]};
const owned=new WeakSet();
export const isOriginalArcadeSecondFighter=(p,id)=>owned.has(p)&&(id===undefined||p.id===id);
export async function loadOriginalArcadeSecondFighter({id,seat,signal}={}){
 if(seat!==2||signal?.aborted||!Object.hasOwn(defs,id))return null;
 const [start,idle,idleFrames,getM,getJ,isM,isJ,getR,isR]=defs[id],[move,j,reactions,steps,dash,chain,j4,impact,j5,fire,fly,ko,airJ,shock]=await Promise.all([getM({signal}),getJ({signal}),getR({signal}),loadOriginalStockFootsteps({signal}),loadOriginalArcadeCandidateDash({id,signal}),id==="sasuke_xz"?loadOriginalSasukeXzChain({signal}):null,id==="sasuke_xz"?loadOriginalSasukeXzJ4({signal}):null,id==="sasuke_xz"?loadOriginalTentenType6({signal}):null,id==="sasuke_xz"?loadOriginalSasukeXzJ5({signal}):null,id==="sasuke_xz"?loadOriginalStockFireImpact({signal}):null,id==="sasuke_xz"?loadOriginalIchigoZhao3Hurt({signal}):null,id==="sasuke_xz"?loadOriginalGroundKoArt():null,id==="sasuke_xz"?loadOriginalSasukeXzAirJ({signal}):null,id==="sasuke_xz"?loadOriginalStockShockImpact({signal}):null]);
 const dispose=()=>{move?.dispose();j?.dispose();reactions?.dispose();steps?.dispose();dash?.dispose();chain?.dispose();j4?.dispose();impact?.dispose();j5?.dispose();fire?.dispose();fly?.dispose();airJ?.dispose();shock?.dispose();for(const image of Object.values(ko?.images??{}))image.close();};
 if(signal?.aborted||!isM(move)||!isJ(j)||!isR(reactions)||!isOriginalStockFootsteps(steps)||!isOriginalArcadeCandidateDash(dash,id)||![["small",50,id==="naruto_xianren"?49:48],["big",245,62],["bar",102,64],["win",300,250]].every(([r,w,h])=>move.face(r)?.width===w&&move.face(r).height===h)){dispose();return null;}
 const p=Object.freeze({id,start,idle,idleFrames,movement:move,firstJ:j,reactions,steps,dash,...(isOriginalSasukeXzChain(chain)?{chain,...(isOriginalSasukeXzJ4(j4)&&isOriginalTentenType6(impact)?{j4,j4Impact:impact,...(isOriginalSasukeXzJ5(j5)&&isOriginalStockFireImpact(fire)&&isVerifiedOriginalIchigoZhao3Hurt(fly)&&isVerifiedOriginalGroundKoArt(ko)?{j5,j5Fire:fire,j5Fly:fly,j5Ko:ko}:{})}:{})}:{}),...(isOriginalSasukeXzChain(chain)&&isOriginalSasukeXzAirJ(airJ)&&isOriginalStockShockImpact(shock)&&isOriginalSasukeXzJ4(j4)&&isOriginalTentenType6(impact)?{airJ,shock}:{}),face:r=>move.face(r),body:a=>move.bodyArea(a.frame,a.x,a.y,a.facing),
   sounds:frame=>id==="neji"||id==="gaara"?move.sounds(frame):[move.sound(frame)].filter(Boolean),
   draw(ctx,a){if(!owned.has(p))return false;const infant=a.frame===1?a.child:id==="neji"||id==="gaara"?(move.introPose(a.frame-start)?.child??0):
       id==="orochimaru"&&a.frame>=1169&&a.frame<1201?(a.frame-1169+1)%12+1:
       id==="itachi"&&a.frame>=10&&a.frame<23?Math.max(1,a.child??1):
       id==="juggo"&&a.frame>=1223&&a.frame<1239?(a.frame-1223+1)%12+1:
       id==="sasuke_xz"&&a.frame>=1403&&a.frame<1446?(a.frame-1403+1)%8+1:
       id==="karin"&&a.frame>=1110&&a.frame<1135?(a.frame-1110+1)%15+1:
       id==="temari"&&a.frame>=1088&&a.frame<1098?(a.frame-1088+1)%18+1:
       id==="killerbee"&&a.frame>=1157&&a.frame<1163?(a.frame-1157+1)%21+1:0;
     return move.draw(ctx,a.frame,a.x,a.y,a.facing,id==="neji"||id==="gaara"?infant:Math.max(0,infant-1));},
   dispose(){if(owned.delete(p))dispose();}});owned.add(p);return p;
}
