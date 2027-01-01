// First-form actor art and original ground #386 + #18. No airborne or alternative fighter data.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {loadOriginalDidalaDash,isOriginalDidalaDash} from "./original-stock-didala.mjs";
import {loadOriginalGrimmjowDash,isOriginalGrimmjowDash} from "./original-stock-grimmjow.mjs";
import {loadOriginalMayuriDash,isOriginalMayuriDash} from "./original-stock-mayuri.mjs";
import {loadOriginalAizenDash,isOriginalAizenDash} from "./original-stock-aizen.mjs";
import {loadOriginalKenpachiDash,isOriginalKenpachiDash} from "./original-stock-kenpachi.mjs";
import {loadOriginalByakuyaWanjieDash,isOriginalByakuyaWanjieDash} from "./original-stock-byakuya-wanjie.mjs";
import {loadOriginalByakuyaDash,isOriginalByakuyaDash} from "./original-stock-byakuya.mjs";
import {ICHIGO_WANJIE_SOURCE,loadOriginalIchigoWanjieDash,isOriginalIchigoWanjieDash} from "./original-stock-ichigo-wanjie.mjs";
import {ICHIGO_XUHUA_SOURCE,loadOriginalIchigoXuhuaDash,isOriginalIchigoXuhuaDash} from "./original-stock-ichigo-xuhua.mjs";
import {ICHIGO_XUHUA_HALF_SOURCE,loadOriginalIchigoXuhuaHalfDash,isOriginalIchigoXuhuaHalfDash} from "./original-stock-ichigo-xuhua-half.mjs";
import {ICHIGO_NEIXU_SOURCE,loadOriginalIchigoNeixuDash,isOriginalIchigoNeixuDash} from "./original-stock-ichigo-neixu.mjs";
import {KENSHIN_SOURCE,loadOriginalKenshinDash,isOriginalKenshinDash} from "./original-stock-kenshin.mjs";
import {loadOriginalToushirouDash,isOriginalToushirouDash} from "./original-stock-toushirou.mjs";
import {loadOriginalToushirouWanjieDash,isOriginalToushirouWanjieDash} from "./original-stock-toushirou-wanjie.mjs";
import {loadOriginalRenjiDash,isOriginalRenjiDash} from "./original-stock-renji.mjs";
import {loadOriginalIkkakuDash,isOriginalIkkakuDash} from "./original-stock-ikkaku.mjs";
import {loadOriginalYinDash,isOriginalYinDash} from "./original-stock-yin.mjs";
import {loadOriginalOrihimeDash,isOriginalOrihimeDash} from "./original-stock-orihime.mjs";
import {loadOriginalNarutoYwDash,isOriginalNarutoYwDash} from "./original-stock-naruto-yw.mjs";
import {loadOriginalObitoDash,isOriginalObitoDash} from "./original-stock-obito.mjs";
import {loadOriginalChadDash,isOriginalChadDash} from "./original-stock-chad.mjs";
import {loadOriginalIchigoZeroDash,isOriginalIchigoZeroDash,ICHIGO_ZERO_SOURCE} from "./original-stock-ichigo-zero.mjs";
import {loadOriginalMadaraDash,isOriginalMadaraDash} from "./original-stock-madara.mjs";
import {loadOriginalPainDash,isOriginalPainDash} from "./original-stock-pain.mjs";
import {loadOriginalItachiDash,isOriginalItachiDash} from "./original-stock-itachi.mjs";
import {loadOriginalJiraiyaDash,isOriginalJiraiyaDash} from "./original-stock-jiraiya.mjs";
import {loadOriginalKonanDash,isOriginalKonanDash} from "./original-stock-konan.mjs";
import {loadOriginalKarinDash} from "./original-stock-karin.mjs";
import {loadOriginalUlquiorraDash,isOriginalUlquiorraDash} from "./original-stock-ulquiorra.mjs";
import {loadOriginalSoifonDash,isOriginalSoifonDash} from "./original-stock-soifon.mjs";
import {loadOriginalKakashiSwDash,isOriginalKakashiSwDash} from "./original-stock-kakashi-sw.mjs";
import {loadOriginalSasukeZyDash,isOriginalSasukeZyDash} from "./original-stock-sasuke-zy.mjs";
import {loadOriginalGroundDashClip} from "./stock-ground-dash-fx.mjs";
const pins={
 uryuu:"fa33dae3543025960289e6d96e5251903a8aefccf16c2a6a78ce149119593438",
 orochimaru:"0c361a2b073bc091e3367469947093f0f9699dd2093ab88214a2aa3cfb56fb8b",
 naruto_xianren:"91229ad3316702280d4c71e80806a7dc0191c05d359f94ece76d1df88838678b",
 juggo:"bb88abc79f87f255995522400686c2958b148fbc0bbf8725a26aa39b2cebea07",
 sasuke_xz:"0c88257119bd48482001400e736acc29722dd7f4753f25d5dd1bfa0df6a85a2e",
 gaara:"b4aa969ae1ec740c59331ab2158ac3b1e02dbf216f4cac8ee4f18dbb27feb00f",
 temari:"8973ba2a3265857ebd94dfcb39b2713c2cdf8b25cdf0844c6626b58d2ce08e90",
 killerbee:"b95af64d15d0d05afbd856c1e738c5740f0d00b4e706ea36a6d10a6eba7be5fe",
 lee:"07424ff4ec6da148795a75299f5f4743c0d6469cfb6092bb6cb8d291cd63af2d",
 kakashi:"5a0376402115677d9da9467c62cb8d512665fb9174d512c45f55628ecb698d28",
 neji:"1445dd4a4d0fefbcf4336fb7231d43c429579ecc04d100d626e586964128ab51",
 sakura:"b3bbe6e0416494e8ab547dceee33eb4aac97545bdda44b74ac4c968fd4dd4028",sasuke:"0cd019f60da62111edf8ff2d10fd5fe3dd6a504ebd558a038a43f6a6cfffdf42"},owned=new WeakSet();
export const isOriginalArcadeCandidateDash=(s,id)=>owned.has(s)&&(id===undefined||s.id===id);
export async function loadOriginalArcadeCandidateDash({id,signal}={}){
 if(signal?.aborted)return null;
 if(id==="sasuke_zy"){
  const actor=await loadOriginalSasukeZyDash({signal});
  if(!isOriginalSasukeZyDash(actor)||signal?.aborted){actor?.dispose();return null;}
  // The original F18 action has no dash(), dashStop(), shadow() or dust.
  // F20 plays its own clipped #588; F22 movePercent(8), F25 stopMove.
  const pack=Object.freeze({id,first:18,cue:20,launch:22,brake:25,idle:30,rawSpeed:80,offset:null,customMove:true,audio:actor.sound(20),
   dust:()=>null,body:({frame,x,y,facing})=>actor.bodyArea(frame,x,y,facing),
   draw:(ctx,{frame,x,y,facing},shadow=false)=>!shadow&&frame>=18&&frame<30&&actor.draw(ctx,frame,x,y,facing,0),
   dispose(){if(owned.delete(pack))actor.dispose();}});
  owned.add(pack);return pack;
 }

 if(id==="kakashi_sw"){
  const [actor,clip]=await Promise.all([loadOriginalKakashiSwDash({signal}),loadOriginalGroundDashClip({signal})]);
  if(!isOriginalKakashiSwDash(actor)||!clip||signal?.aborted){actor?.dispose();clip?.dispose();return null;}
  // Source #551, F35 12*2.7; F37–41 alpha exactly zero with BDMN.
  const pack=Object.freeze({id,first:34,launch:35,brake:42,idle:45,rawSpeed:12*2.7,offset:Object.freeze([-200,-200,-200]),audio:clip.audio[18],
   dust:age=>owned.has(pack)&&clip.read(age),body:({frame,x,y,facing})=>actor.bodyArea(frame,x,y,facing),
   draw:(ctx,{frame,x,y,facing},shadow=false)=>frame>=34&&frame<45&&actor.draw(ctx,frame,x,y,facing,frame>=44?frame-43:0,shadow),
   dispose(){if(owned.delete(pack)){actor.dispose();clip.dispose();}}});
  owned.add(pack);return pack;
 }

 if(id==="soifon"){
  const [actor,clip]=await Promise.all([loadOriginalSoifonDash({signal}),loadOriginalGroundDashClip({signal})]);
  if(!isOriginalSoifonDash(actor)||!clip||signal?.aborted){actor?.dispose();clip?.dispose();return null;}
  // F35 launch at source 12*2.4; F42 both dashStop and endShadow.
  const pack=Object.freeze({id,first:34,launch:35,brake:42,idle:44,shadowStop:42,rawSpeed:12*2.4,offset:Object.freeze([0,0,0]),audio:clip.audio[18],
   dust:age=>owned.has(pack)&&clip.read(age),body:({frame,x,y,facing})=>actor.bodyArea(frame,x,y,facing),
   draw:(ctx,{frame,x,y,facing},shadow=false)=>frame>=34&&frame<44&&actor.draw(ctx,frame,x,y,facing,0,shadow),
   dispose(){if(owned.delete(pack)){actor.dispose();clip.dispose();}}});
  owned.add(pack);return pack;
 }

 if(id==="ulquiorra"){
  const [actor,clip]=await Promise.all([loadOriginalUlquiorraDash({signal}),loadOriginalGroundDashClip({signal})]);
  if(!isOriginalUlquiorraDash(actor)||!clip||signal?.aborted){actor?.dispose();clip?.dispose();return null;}
  // Original #373: F24 launch at 4×12 and shadow(200,200,0).
  const pack=Object.freeze({id,first:23,launch:24,brake:29,idle:32,rawSpeed:48,offset:Object.freeze([200,200,0]),audio:clip.audio[18],
   dust:age=>owned.has(pack)&&clip.read(age),body:({frame,x,y,facing})=>actor.bodyArea(frame,x,y,facing),
   draw:(ctx,{frame,x,y,facing},shadow=false)=>frame>=23&&frame<32&&actor.draw(ctx,frame,x,y,facing,frame>=30?frame-29:0,shadow),
   dispose(){if(owned.delete(pack)){actor.dispose();clip.dispose();}}});
  owned.add(pack);return pack;
 }

 if(id==="didala"){
  const actor=await loadOriginalDidalaDash({signal});
  if(!isOriginalDidalaDash(actor)||signal?.aborted){actor?.dispose();return null;}
  // This timeline never calls dash(), dashStop(), shadow() or ground dust.
  // F30 native #32, F33 movePercent(6), F36 stopMove(), F39 BDMN,
  // F44 idle restores gravity and allowBeHit. It never sets isCross.
  const pack=Object.freeze({id,first:29,cue:30,launch:33,brake:36,idle:44,rawSpeed:60,offset:null,sourceMoveOnly:true,audio:actor.sound(30),
   dust:()=>null,body:({frame,x,y,facing})=>actor.bodyArea(frame,x,y,facing),
   draw:(ctx,{frame,x,y,facing},shadow=false)=>!shadow&&frame>=29&&frame<44&&actor.draw(ctx,frame,x,y,facing),
   dispose(){if(owned.delete(pack))actor.dispose();}});
  owned.add(pack);return pack;
 }
 if(id==="grimmjow"){
  const [actor,clip]=await Promise.all([loadOriginalGrimmjowDash({signal}),loadOriginalGroundDashClip({signal})]);
  if(!isOriginalGrimmjowDash(actor)||!clip||signal?.aborted){actor?.dispose();clip?.dispose();return null;}
  // Original F35 dash(2.5) at speed12, F43 dashStop(), F47 idle.
  // BDMN only F34/F44–46, no actor F37–41, and no shadow().
  const pack=Object.freeze({id,first:34,launch:35,brake:43,idle:47,rawSpeed:30,offset:null,audio:clip.audio[18],
   dust:age=>owned.has(pack)&&clip.read(age),body:({frame,x,y,facing})=>actor.bodyArea(frame,x,y,facing),
   draw:(ctx,{frame,x,y,facing},shadow=false)=>!shadow&&frame>=34&&frame<47&&actor.draw(ctx,frame,x,y,facing),
   dispose(){if(owned.delete(pack)){actor.dispose();clip.dispose();}}});
  owned.add(pack);return pack;
 }
 if(id==="mayuri"){
  const [actor,clip]=await Promise.all([loadOriginalMayuriDash({signal}),loadOriginalGroundDashClip({signal})]);
  if(!isOriginalMayuriDash(actor)||!clip||signal?.aborted){actor?.dispose();clip?.dispose();return null;}
  // F34 dash(4) at original speed 6; source shadow(50,-255,0), F43 brakes and restores #14.
  const pack=Object.freeze({id,first:33,launch:34,brake:43,idle:45,rawSpeed:24,offset:Object.freeze([50,-255,0]),audio:clip.audio[18],
   dust:age=>owned.has(pack)&&clip.read(age),body:({frame,x,y,facing})=>actor.bodyArea(frame,x,y,facing),
   draw:(ctx,{frame,x,y,facing},shadow=false)=>frame>=33&&frame<45&&actor.draw(ctx,frame,x,y,facing,frame>=43?frame-42:0,shadow),
   dispose(){if(owned.delete(pack)){actor.dispose();clip.dispose();}}});
  owned.add(pack);return pack;
 }
 if(id==="aizen"){
  const [actor,clip]=await Promise.all([loadOriginalAizenDash({signal}),loadOriginalGroundDashClip({signal})]);
  if(!isOriginalAizenDash(actor)||!clip||signal?.aborted){actor?.dispose();clip?.dispose();return null;}
  // Two calls to effect.dash() in F40, raw 13*4, no shadow().
  // Masked alpha F40, completely hidden F41–43, BDMN only returns at F45.
  const pack=Object.freeze({id,first:39,cue:40,launch:40,brake:45,idle:48,rawSpeed:52,effectCount:2,offset:null,audio:clip.audio[18],
   dust:age=>owned.has(pack)&&clip.read(age),body:({frame,x,y,facing})=>actor.bodyArea(frame,x,y,facing),
   draw:(ctx,{frame,x,y,facing},shadow=false)=>!shadow&&frame>=39&&frame<48&&actor.draw(ctx,frame,x,y,facing),
   dispose(){if(owned.delete(pack)){actor.dispose();clip.dispose();}}});
  owned.add(pack);return pack;
 }
 if(id==="kenpachi"){
  const [actor,clip]=await Promise.all([loadOriginalKenpachiDash({signal}),loadOriginalGroundDashClip({signal})]);
  if(!isOriginalKenpachiDash(actor)||!clip||signal?.aborted){actor?.dispose();clip?.dispose();return null;}
  // F24 effect only, F26 dash(5) at source speed10, F33 new #12.
  // No body F23–32; no actor art F26–29; no authored shadow().
  const pack=Object.freeze({id,first:23,cue:24,launch:26,brake:30,idle:35,rawSpeed:50,offset:null,audio:clip.audio[18],
   dust:age=>owned.has(pack)&&clip.read(age),body:({frame,x,y,facing})=>actor.bodyArea(frame,x,y,facing),
   draw:(ctx,{frame,x,y,facing},shadow=false)=>!shadow&&frame>=23&&frame<35&&actor.draw(ctx,frame,x,y,facing,frame>=33?frame-32:0),
   dispose(){if(owned.delete(pack)){actor.dispose();clip.dispose();}}});
  owned.add(pack);return pack;
 }
 if(id==="byakuya"){
  const [actor,clip]=await Promise.all([loadOriginalByakuyaDash({signal}),loadOriginalGroundDashClip({signal})]);
  if(!isOriginalByakuyaDash(actor)||!clip||signal?.aborted){actor?.dispose();clip?.dispose();return null;}
  // F31 is dash(3) at source speed10, without shadow(). F32–34 retain
  // BDMN but remove the actor art, F35 has 105/256 alpha, F39 places #15.
  const pack=Object.freeze({id,first:30,launch:31,brake:38,idle:41,rawSpeed:30,offset:null,audio:clip.audio[18],
   dust:age=>owned.has(pack)&&clip.read(age),body:({frame,x,y,facing})=>actor.bodyArea(frame,x,y,facing),
   draw:(ctx,{frame,x,y,facing},shadow=false)=>!shadow&&frame>=30&&frame<41&&actor.draw(ctx,frame,x,y,facing,frame>=39?frame-38:0),
   dispose(){if(owned.delete(pack)){actor.dispose();clip.dispose();}}});
  owned.add(pack);return pack;
 }
 if(id==="byakuya_wanjie"){
  const [actor,clip]=await Promise.all([loadOriginalByakuyaWanjieDash({signal}),loadOriginalGroundDashClip({signal})]);
  if(!isOriginalByakuyaWanjieDash(actor)||!clip||signal?.aborted){actor?.dispose();clip?.dispose();return null;}
  // F24 dash(3) and dust occur together. F28–30 have a hit body but no visible cel.
  const pack=Object.freeze({id,first:24,launch:24,brake:31,idle:36,rawSpeed:39,offset:null,audio:clip.audio[18],
   dust:age=>owned.has(pack)&&clip.read(age),body:({frame,x,y,facing})=>actor.bodyArea(frame,x,y,facing),
   draw:(ctx,{frame,x,y,facing},shadow=false)=>!shadow&&frame>=24&&frame<36&&actor.draw(ctx,frame,x,y,facing,frame>=33?frame-32:0),
   dispose(){if(owned.delete(pack)){actor.dispose();clip.dispose();}}});
  owned.add(pack);return pack;
 }
 if(id==="toushirou"){
  const [actor,clip]=await Promise.all([loadOriginalToushirouDash({signal}),loadOriginalGroundDashClip({signal})]);
  if(!isOriginalToushirouDash(actor)||!clip||signal?.aborted){actor?.dispose();clip?.dispose();return null;}
  const pack=Object.freeze({id,first:36,launch:37,brake:45,idle:48,rawSpeed:24,offset:Object.freeze([0,100,255]),audio:clip.audio[18],
   dust:age=>owned.has(pack)&&clip.read(age),body:({frame,x,y,facing})=>actor.bodyArea(frame,x,y,facing),
   draw:(ctx,{frame,x,y,facing},shadow=false)=>frame>=36&&frame<48&&actor.draw(ctx,frame,x,y,facing,0,shadow),
   dispose(){if(owned.delete(pack)){actor.dispose();clip.dispose();}}});
  owned.add(pack);return pack;
 }
 if(id==="toushirou_wanjie"){
  const [actor,clip]=await Promise.all([loadOriginalToushirouWanjieDash({signal}),loadOriginalGroundDashClip({signal})]);
  if(!isOriginalToushirouWanjieDash(actor)||!clip||signal?.aborted){actor?.dispose();clip?.dispose();return null;}
  const pack=Object.freeze({id,first:20,launch:21,brake:27,idle:30,rawSpeed:32,offset:Object.freeze([0,100,255]),audio:clip.audio[18],
   dust:age=>owned.has(pack)&&clip.read(age),body:({frame,x,y,facing})=>actor.bodyArea(frame,x,y,facing),
   draw:(ctx,{frame,x,y,facing},shadow=false)=>frame>=20&&frame<30&&actor.draw(ctx,frame,x,y,facing,frame<27?frame-20:0,shadow),
   dispose(){if(owned.delete(pack)){actor.dispose();clip.dispose();}}});
  owned.add(pack);return pack;
 }
 if(id==="renji"){
  const [actor,clip]=await Promise.all([loadOriginalRenjiDash({signal}),loadOriginalGroundDashClip({signal})]);
  if(!isOriginalRenjiDash(actor)||!clip||signal?.aborted){actor?.dispose();clip?.dispose();return null;}
  // Source F31/F43–45 #34 and F32–42 #36 are direct shapes, all carry BDMN.
  const pack=Object.freeze({id,first:31,launch:32,brake:43,idle:46,offset:Object.freeze([0,0,255]),audio:clip.audio[18],
   dust:age=>owned.has(pack)&&clip.read(age),body:({frame,x,y,facing})=>actor.bodyArea(frame,x,y,facing),
   draw:(ctx,{frame,x,y,facing},shadow=false)=>frame>=31&&frame<46&&actor.draw(ctx,frame,x,y,facing,0,shadow),
   dispose(){if(owned.delete(pack)){actor.dispose();clip.dispose();}}});
  owned.add(pack);return pack;
 }
 if(id==="ikkaku"){
  const [actor,clip]=await Promise.all([loadOriginalIkkakuDash({signal}),loadOriginalGroundDashClip({signal})]);
  if(!isOriginalIkkakuDash(actor)||!clip||signal?.aborted){actor?.dispose();clip?.dispose();return null;}
  // Source F27/F38–40 #30 and F28–37 #31 are direct shapes, all carry BDMN.
  const pack=Object.freeze({id,first:27,launch:28,brake:38,idle:41,rawSpeed:27.5,offset:Object.freeze([255,0,-255]),audio:clip.audio[18],
   dust:age=>owned.has(pack)&&clip.read(age),body:({frame,x,y,facing})=>actor.bodyArea(frame,x,y,facing),
   draw:(ctx,{frame,x,y,facing},shadow=false)=>frame>=27&&frame<41&&actor.draw(ctx,frame,x,y,facing,0,shadow),
   dispose(){if(owned.delete(pack)){actor.dispose();clip.dispose();}}});
  owned.add(pack);return pack;
 }
 if(id==="yin"){
  const [actor,clip]=await Promise.all([loadOriginalYinDash({signal}),loadOriginalGroundDashClip({signal})]);
  if(!isOriginalYinDash(actor)||!clip||signal?.aborted){actor?.dispose();clip?.dispose();return null;}
  // F30→31 writes dash(2) at original speed10. F42 brakes; F45 immediately idles.
  const pack=Object.freeze({id,first:30,launch:31,brake:42,idle:45,rawSpeed:20,offset:Object.freeze([150,150,150]),audio:clip.audio[18],
   dust:age=>owned.has(pack)&&clip.read(age),body:({frame,x,y,facing})=>actor.bodyArea(frame,x,y,facing),
   draw:(ctx,{frame,x,y,facing},shadow=false)=>frame>=30&&frame<45&&actor.draw(ctx,frame,x,y,facing,0,shadow),
   dispose(){if(owned.delete(pack)){actor.dispose();clip.dispose();}}});
  owned.add(pack);return pack;
 }
 if(id==="orihime"){
  const [actor,clip]=await Promise.all([loadOriginalOrihimeDash({signal}),loadOriginalGroundDashClip({signal})]);
  if(!isOriginalOrihimeDash(actor)||!clip||signal?.aborted){actor?.dispose();clip?.dispose();return null;}
  // F35 calls dash(2.5) with native raw speed6.5. F44 brakes; F49 idles.
  const pack=Object.freeze({id,first:34,launch:35,brake:44,idle:49,rawSpeed:16.25,offset:Object.freeze([255,0,255]),audio:clip.audio[18],
   dust:age=>owned.has(pack)&&clip.read(age),body:({frame,x,y,facing})=>actor.bodyArea(frame,x,y,facing),
   draw:(ctx,{frame,x,y,facing},shadow=false)=>frame>=34&&frame<49&&actor.draw(ctx,frame,x,y,facing,0,shadow),
   dispose(){if(owned.delete(pack)){actor.dispose();clip.dispose();}}});
  owned.add(pack);return pack;
 }
 if(id==="naruto_yw"){
  const [actor,clip]=await Promise.all([loadOriginalNarutoYwDash({signal}),loadOriginalGroundDashClip({signal})]);
  if(!isOriginalNarutoYwDash(actor)||!clip||signal?.aborted){actor?.dispose();clip?.dispose();return null;}
  // F37–45 holds #772, a six-frame independent source child, then F46 brakes.
  const pack=Object.freeze({id,first:37,launch:38,brake:46,idle:50,rawSpeed:25,offset:Object.freeze([255,0,0]),audio:clip.audio[18],
   dust:age=>owned.has(pack)&&clip.read(age),body:({frame,x,y,facing})=>actor.bodyArea(frame,x,y,facing),
   draw:(ctx,{frame,x,y,facing},shadow=false)=>frame>=37&&frame<50&&actor.draw(ctx,frame,x,y,facing,frame<46?frame-37:0,shadow),
   dispose(){if(owned.delete(pack)){actor.dispose();clip.dispose();}}});
  owned.add(pack);return pack;
 }
 if(id==="obito"){
  const [actor,clip]=await Promise.all([loadOriginalObitoDash({signal}),loadOriginalGroundDashClip({signal})]);
  if(!isOriginalObitoDash(actor)||!clip||signal?.aborted){actor?.dispose();clip?.dispose();return null;}
  // Source has a sound cue F38, movePercent(4.5)*12=54 at F41, stopMove() F45, no shadow.
  const pack=Object.freeze({id,first:37,cue:38,launch:41,brake:45,idle:53,rawSpeed:54,offset:null,sourceMoveOnly:true,audio:clip.audio[18],
   dust:age=>owned.has(pack)&&clip.read(age),body:({frame,x,y,facing})=>actor.bodyArea(frame,x,y,facing),
   draw:(ctx,{frame,x,y,facing},shadow=false)=>!shadow&&frame>=37&&frame<53&&actor.draw(ctx,frame,x,y,facing,frame>=49?frame-49:0),
   dispose(){if(owned.delete(pack)){actor.dispose();clip.dispose();}}});
  owned.add(pack);return pack;
 }
 if(id==="chad"){
  const [actor,clip]=await Promise.all([loadOriginalChadDash({signal}),loadOriginalGroundDashClip({signal})]);
  if(!isOriginalChadDash(actor)||!clip||signal?.aborted){actor?.dispose();clip?.dispose();return null;}
  // The source replaces F32's direct cel by nested #35 at F33 (4 frames),
  // then direct #37 at F43, then fresh #14 at F45 (12 frames).
  const pack=Object.freeze({id,first:32,launch:33,brake:44,idle:47,offset:Object.freeze([100,0,-100]),audio:clip.audio[18],
   dust:age=>owned.has(pack)&&clip.read(age),body:({frame,x,y,facing})=>actor.bodyArea(frame,x,y,facing),
   draw:(ctx,{frame,x,y,facing},shadow=false)=>frame>=32&&frame<47&&actor.draw(ctx,frame,x,y,facing,frame>=45?frame-44:frame>=33&&frame<43?frame-32:0,shadow),
   dispose(){if(owned.delete(pack)){actor.dispose();clip.dispose();}}});
  owned.add(pack);return pack;
 }
 if(id==="ichigo_wanjie"){
  const [actor,clip]=await Promise.all([loadOriginalIchigoWanjieDash({signal}),loadOriginalGroundDashClip({signal})]);
  if(!isOriginalIchigoWanjieDash(actor)||!clip||signal?.aborted){actor?.dispose();clip?.dispose();return null;}
  const source=ICHIGO_WANJIE_SOURCE.dash;
  const pack=Object.freeze({id,first:source.start,launch:source.launch,brake:source.brake,idle:source.idle,
   rawSpeed:ICHIGO_WANJIE_SOURCE.speed*source.multiplier,offset:source.shadow,audio:clip.audio[18],
   dust:age=>owned.has(pack)&&clip.read(age)||null,
   body:({frame,x,y,facing})=>owned.has(pack)?actor.bodyArea(frame,x,y,facing):null,
   draw:(ctx,{frame,x,y,facing},shadow=false)=>owned.has(pack)&&actor.draw(ctx,frame,x,y,facing,frame>=48?frame-47:0,shadow),
   dispose(){if(owned.delete(pack)){actor.dispose();clip.dispose();}}});
  owned.add(pack);return pack;
 }
 if(id==="ichigo_xuhua_half"||id==="ichigo_xuhua"){
  const full=id==="ichigo_xuhua",profile=full?ICHIGO_XUHUA_SOURCE:ICHIGO_XUHUA_HALF_SOURCE;
  const load=full?loadOriginalIchigoXuhuaDash:loadOriginalIchigoXuhuaHalfDash,owns=full?isOriginalIchigoXuhuaDash:isOriginalIchigoXuhuaHalfDash;
  const [actor,clip]=await Promise.all([load({signal}),loadOriginalGroundDashClip({signal})]);
  if(!owns(actor)||!clip||signal?.aborted){actor?.dispose();clip?.dispose();return null;}
  const source=profile.dash;
  const pack=Object.freeze({id,first:source.start,launch:source.launch,brake:source.brake,idle:source.idle,
   rawSpeed:profile.speed*source.multiplier,offset:source.shadow,audio:clip.audio[18],
   dust:age=>owned.has(pack)&&clip.read(age)||null,
   body:({frame,x,y,facing})=>owned.has(pack)?actor.bodyArea(frame,x,y,facing):null,
   // F5 places its own twelve-frame idle child #1864 at F37. F4 retains
   // the distinct half-hollow source renderer and never supplies F5 media.
   draw:(ctx,{frame,x,y,facing},shadow=false)=>owned.has(pack)&&actor.draw(ctx,frame,x,y,facing,full&&frame>=37?frame-37:0,shadow),
   dispose(){if(owned.delete(pack)){actor.dispose();clip.dispose();}}});
  owned.add(pack);return pack;
 }
 if(id==="ichigo_neixu"){
  const [actor,clip]=await Promise.all([loadOriginalIchigoNeixuDash({signal}),loadOriginalGroundDashClip({signal})]);
  if(!isOriginalIchigoNeixuDash(actor)||!clip||signal?.aborted){actor?.dispose();clip?.dispose();return null;}
  const source=ICHIGO_NEIXU_SOURCE.dash;
  const pack=Object.freeze({id,first:source.start,launch:source.launch,brake:source.brake,idle:source.idle,
   rawSpeed:ICHIGO_NEIXU_SOURCE.speed*source.multiplier,offset:source.shadow,audio:clip.audio[18],
   dust:age=>owned.has(pack)&&clip.read(age)||null,
   body:({frame,x,y,facing})=>owned.has(pack)?actor.bodyArea(frame,x,y,facing):null,
   draw:(ctx,{frame,x,y,facing},shadow=false)=>owned.has(pack)&&actor.draw(ctx,frame,x,y,facing,0,shadow),
   dispose(){if(owned.delete(pack)){actor.dispose();clip.dispose();}}});
  owned.add(pack);return pack;
 }
 if(id==="kenshin"){
  const [actor,clip]=await Promise.all([loadOriginalKenshinDash({signal}),loadOriginalGroundDashClip({signal})]);
  if(!isOriginalKenshinDash(actor)||!clip||signal?.aborted){actor?.dispose();clip?.dispose();return null;}
  const source=KENSHIN_SOURCE.dash;
  const pack=Object.freeze({id,first:source.start,launch:source.launch,brake:source.brake,idle:source.idle,
   rawSpeed:KENSHIN_SOURCE.speed*source.multiplier,offset:null,dustFrame:source.dust,audio:clip.audio[18],
   dust:age=>owned.has(pack)&&clip.read(age)||null,
   body:({frame,x,y,facing})=>owned.has(pack)?actor.bodyArea(frame,x,y,facing):null,
   draw:(ctx,{frame,x,y,facing},shadow=false)=>owned.has(pack)&&actor.draw(ctx,frame,x,y,facing,0,shadow),
   dispose(){if(owned.delete(pack)){actor.dispose();clip.dispose();}}});
  owned.add(pack);return pack;
 }
 if(id==="ichigo_zero"){
  const [actor,clip]=await Promise.all([loadOriginalIchigoZeroDash({signal}),loadOriginalGroundDashClip({signal})]);
  if(!isOriginalIchigoZeroDash(actor)||!clip||signal?.aborted){actor?.dispose();clip?.dispose();return null;}
  const source=ICHIGO_ZERO_SOURCE.dash;
  const pack=Object.freeze({id,first:source.start,launch:source.launch,brake:source.brake,idle:source.idle,
   rawSpeed:ICHIGO_ZERO_SOURCE.speed*source.multiplier,offset:source.shadow,audio:clip.audio[18],
   dust:age=>owned.has(pack)&&clip.read(age)||null,
   body:({frame,x,y,facing})=>owned.has(pack)?actor.bodyArea(frame,x,y,facing):null,
   draw:(ctx,{frame,x,y,facing},shadow=false)=>owned.has(pack)&&actor.draw(ctx,frame,x,y,facing,0,shadow),
   dispose(){if(owned.delete(pack)){actor.dispose();clip.dispose();}}});
  owned.add(pack);return pack;
 }
 if(id==="pain"){
  const [actor,clip]=await Promise.all([loadOriginalPainDash({signal}),loadOriginalGroundDashClip({signal})]);
  if(!isOriginalPainDash(actor)||!clip||signal?.aborted){actor?.dispose();clip?.dispose();return null;}
  // F25 places the four-frame #28 MC (first render advances its child to F2);
  // color-only PlaceObject2 updates on F27–34 retain that same child.
  const pack=Object.freeze({id,first:25,launch:27,brake:34,idle:36,offset:Object.freeze([-50,-50,-50]),audio:clip.audio[18],
   dust:age=>owned.has(pack)&&clip.read(age),body:({frame,x,y,facing})=>actor.bodyArea(frame,x,y,facing),
   draw:(ctx,{frame,x,y,facing},shadow=false)=>frame>=25&&frame<36&&actor.draw(ctx,frame,x,y,facing,frame-25+1,shadow),
   dispose(){if(owned.delete(pack)){actor.dispose();clip.dispose();}}});
  owned.add(pack);return pack;
 }
 if(id==="konan"){
  const actor=await loadOriginalKonanDash({signal});
  if(!isOriginalKonanDash(actor)||signal?.aborted){actor?.dispose();return null;}
  // The authored F27 StartSound is #46. There is no effect_ctrler.dash
  // call, #386 dust, common #18 sound, or shadow offset in this form.
  const pack=Object.freeze({id,first:26,cue:27,launch:30,brake:36,idle:40,offset:null,audio:actor.sound(27),
   dust:()=>null,body:({frame,x,y,facing})=>actor.bodyArea(frame,x,y,facing),
   draw:(ctx,{frame,x,y,facing},shadow=false)=>!shadow&&actor.draw(ctx,frame,x,y,facing),
   dispose(){if(owned.delete(pack))actor.dispose();}});
  owned.add(pack);return pack;
 }
 if(id==="karin"||id==="itachi"||id==="jiraiya"||id==="madara"){
  // Signed affine actors retain their original body absence, transforms and masks.
  const itachi=id==="itachi",jiraiya=id==="jiraiya",madara=id==="madara",[actor,clip]=await Promise.all([(madara?loadOriginalMadaraDash:jiraiya?loadOriginalJiraiyaDash:itachi?loadOriginalItachiDash:loadOriginalKarinDash)({signal}),loadOriginalGroundDashClip({signal})]);
  if(!actor||(itachi&&!isOriginalItachiDash(actor))||(jiraiya&&!isOriginalJiraiyaDash(actor))||(madara&&!isOriginalMadaraDash(actor))||!clip||signal?.aborted){actor?.dispose();clip?.dispose();return null;}
  const timing=madara?{first:27,launch:29,brake:32,idle:36}:jiraiya?{first:25,cue:26,launch:28,brake:32,idle:40}:itachi?{first:25,launch:27,brake:34,idle:36}:{first:22,launch:25,brake:32,idle:36};
  const pack=Object.freeze({id,...timing,offset:null,audio:clip.audio[18],
   dust:age=>owned.has(pack)&&clip.read(age),body:({frame,x,y,facing})=>actor.bodyArea(frame,x,y,facing),
   draw:(ctx,{frame,x,y,facing},shadow=false)=>!shadow&&actor.draw(ctx,frame,x,y,facing),
   dispose(){if(owned.delete(pack)){actor.dispose();clip.dispose();}}});
  owned.add(pack);return pack;
 }
 if(!Object.hasOwn(pins,id))return null;
 const base=new URL("../assets/candidate-dash/"+id.replace("_","-")+"/",import.meta.url),ims={};let clip;
 const drop=()=>{for(const im of Object.values(ims))im.close();clip?.dispose();};
 async function read(n,mime,pin){const b=await readWinnerAssetBytes(new URL(n,base),mime,30000,{signal});if(await winnerDigest(b)!==pin)throw Error("Dash digest mismatch");return b;}
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",pins[id])));
  if(m.id!==id||m.schema!=="bvn33-ground-dash/1"||m.frames.length!==m.idle-m.first)throw Error("Invalid fighter");
  for(const k of m.offset===null?["dash"]:["dash","shadow"]){const n=k+".png",b=await read(n,"image/png",m.files[n]);const im=ims[k]=await createImageBitmap(new Blob([b],{type:"image/png"}));if(im.width!==m.width||im.height!==m.height)throw Error("Invalid cell bank");}
  clip=await loadOriginalGroundDashClip({signal});if(!clip||signal?.aborted)throw Error("Missing original ground cue");
  const pack=Object.freeze({id,first:m.first,launch:m.launch,...(m.cue!==undefined?{cue:m.cue}:{}),brake:m.brake,idle:m.idle,offset:m.offset&&Object.freeze(m.offset),audio:clip.audio[18],dust:age=>owned.has(pack)&&clip.read(age),
   body({frame,x,y,facing}){if(!owned.has(pack)||!Number.isInteger(frame)||frame<m.first||frame>=m.idle||m.bodies?.[frame-m.first]===false)return null;const [l,t,width,height]=m.body;return {x:x+(facing===1?l:-l-width),y:y+t,width,height};},
   draw(ctx,{frame,x,y,facing},shadow=false){if(!owned.has(pack)||!Number.isInteger(frame)||frame<m.first||frame>=m.idle||shadow&&!ims.shadow)return false;
    const index=m.frames[frame-m.first];if(index===null)return true;const cell=m.cells[index];if(!cell)return false;ctx.save();try{ctx.translate(x,y);ctx.scale(facing,1);ctx.drawImage(ims[shadow?"shadow":"dash"],...cell.src,...cell.dest);}finally{ctx.restore();}return true;},
   dispose(){if(owned.delete(pack))drop();}});owned.add(pack);return pack;
 }catch{drop();return null;}
}
