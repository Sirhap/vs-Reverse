import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

import {getOriginalZoulangBgmBuffer} from "./original-mode40-zoulang-resources.mjs";
import {getOriginalShihunjietongdaoBgmBuffer} from "./original-mode40-shihunjietongdao-resources.mjs";
import {getOriginalShuangjiBgmBuffer} from "./original-mode40-shuangji-resources.mjs";
import {getOriginalJingyantinBgmBuffer} from "./original-mode40-jingyantin-resources.mjs";
import {getOriginalMuyecunBgmBuffer} from "./original-mode40-muyecun-resources.mjs";
import {getOriginalLiuhunjieBgmBuffer} from "./original-mode40-liuhunjie-resources.mjs";
import {getOriginalWuyingcunBgmBuffer} from "./original-mode40-wuyingcun-resources.mjs";
import {getOriginalWenquanBgmBuffer} from "./original-mode40-wenquan-resources.mjs";
import {getOriginalYuzhibocunBgmBuffer} from "./original-mode40-yuzhibocun-resources.mjs";
import {getOriginalPubuBgmBuffer} from "./original-mode40-pubu-resources.mjs";
import {getOriginalLoudingBgmBuffer} from "./original-mode40-louding-resources.mjs";
import {getOriginalSenlinBgmBuffer} from "./original-mode40-senlin-resources.mjs";
import {getOriginalJianchangBgmBuffer} from "./original-mode40-jianchang-resources.mjs";

const root=new URL("../assets/fight-bgm/",import.meta.url);
const unavailable=Object.freeze({state:"unavailable"}), audio=new WeakMap();
const rows=Object.freeze({
  ichigo:Object.freeze({file:"ichigo.mp3",bytes:177087,frames:691200,
    sha:"82dcb3e4e9daee4ca4ceaeba5aa6460af4ca2665686bda5d2c40da5eca48db36"}),
  rukia:Object.freeze({file:"bleach.mp3",bytes:179404,frames:658368,sampleRate:22050,rate:.7,
    sha:"e89815b745d1a3ee809c88ded5d05fba6376b6ffebdafe52dfba21431de5aae8"}),
  naruto:Object.freeze({file:"minren.mp3",bytes:196985,frames:770688,
    sha:"e6a96cf53c1a936f7697ef9f2a27581ac5e072f80d65df2590a02e5b7fcdfb34"}),
  sakura:Object.freeze({file:"naruto.mp3",bytes:199758,frames:732096,rate:.7,
    sha:"6ae6358f662ab8c12b88ffa9887a01584a6e8296eba0190d68a6afd482641f22"}),
  sasuke:Object.freeze({file:"sasuke.mp3",bytes:191335,frames:740160,
    sha:"3edd302c787427dcb5a48221e45cfc3a06c4c6e688a68e78713cc2c020746866"}),
  madara:Object.freeze({file:"narutoboss.mp3",bytes:306828,frames:1113408,rate:1,
    sha:"4b23ac284bb7c6987156c5ba5f56a2472baf1e35cfde567291af206a277717bc"}),
  mayuri:Object.freeze({file:"bleachboss.mp3",bytes:229783,frames:893952,rate:1,
    sha:"1d0b4685eb500ad67bc6e20ff4c158577342ad78f03516ad15e7fa5984e26cec"}),
  map:Object.freeze({file:"city.mp3",bytes:126247,frames:479808,
    sha:"18c8cfa46e6fc4501e3121beadeb0304989ce84e43572723fa086c02b31566f4"}),
});
const bleachTrackRivals=new Map([["uryuu",.7],["chad",.7],["rukia_shijie",.7],["grimmjow",.7],["ikkaku",.7],["toushirou",.7],["toushirou_wanjie",.9],["yin",.7],["orihime",.7],["renji",.7],["byakuya",.7],["soifon",.7],["byakuya_wanjie",.9],["kenpachi",.8]]); // Original fighter.xml selects bleach.mp3 with exact rates.
const narutoTrackRivals=new Set(["didala","kakashi","kakashi_sw","lee","neji","temari","killerbee","gaara","jiraiya","orochimaru","pain","konan"]); // fighter.xml: these base forms explicitly select naruto.mp3 at rate 70.
const sasukeTrackRivals=new Map([["sasuke_xz",1],["sasuke_zy",1],["karin",.8],["juggo",.8],["itachi",.7]]); // Original fighter.xml.
const bleachBossRivals=new Set(["mayuri","ulquiorra","ulquiorra_guiren","aizen","ichigo_neixu_wanjie","kenshin","kenshin_bdz"]); // Seven exact fighter.xml entries; not general roster admission.
// fighter.xml binds each exact Ichigo form to the same original track.
const ichigoTrackForms=new Set(["ichigo_zero","ichigo_wanjie","ichigo_xuhua_half","ichigo_xuhua","ichigo_neixu"]);
const channels=2;

export const isVerifiedOriginalFightBgmTrack=pack=>audio.has(pack);
export const getOriginalFightBgmBuffer=pack=>audio.get(pack);

// Load one original LoadingState track at a time. Decode performs no
// playback, consumes no RNG, and does not synthesize a missing sound.
export async function loadOriginalFightBgmTrack(track){
  if(track?.id==="map"&&["assets/bgm/village.mp3","assets/bgm/wind.mp3","assets/bgm/pubu.mp3","assets/bgm/water.mp3","assets/bgm/shandong.mp3"].includes(track.url)&&track.rate===1){
    const buffer=track.url==="assets/bgm/shandong.mp3"?getOriginalShihunjietongdaoBgmBuffer(track.mapPack):track.url==="assets/bgm/water.mp3"?getOriginalWenquanBgmBuffer(track.mapPack):track.url==="assets/bgm/pubu.mp3"?getOriginalPubuBgmBuffer(track.mapPack):track.url==="assets/bgm/wind.mp3"?(getOriginalJianchangBgmBuffer(track.mapPack)??getOriginalSenlinBgmBuffer(track.mapPack)??getOriginalLoudingBgmBuffer(track.mapPack)??getOriginalShuangjiBgmBuffer(track.mapPack)??getOriginalJingyantinBgmBuffer(track.mapPack)):getOriginalLiuhunjieBgmBuffer(track.mapPack)??getOriginalMuyecunBgmBuffer(track.mapPack)??getOriginalYuzhibocunBgmBuffer(track.mapPack)??getOriginalWuyingcunBgmBuffer(track.mapPack)??getOriginalZoulangBgmBuffer(track.mapPack);
    if(!buffer||track.signal?.aborted)return unavailable;
    const pack=Object.freeze({state:"verified",id:"map",url:track.url,rate:1,sampleRate:buffer.sampleRate,
      channels:buffer.numberOfChannels,frames:buffer.length,dispose(){audio.delete(pack);}});
    audio.set(pack,buffer);return pack;
  }
  if(!((Object.hasOwn(rows,track?.id)||track?.id==="obito")||bleachBossRivals.has(track?.id)||["naruto_yw","naruto_xianren"].includes(track?.id)||ichigoTrackForms.has(track?.id)||bleachTrackRivals.has(track?.id)||narutoTrackRivals.has(track?.id)||sasukeTrackRivals.has(track?.id))||root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||
      !globalThis.OfflineAudioContext)return unavailable;
  const {id,url,rate}=track, source=id==="obito"?rows.madara:bleachBossRivals.has(id)?rows.mayuri:ichigoTrackForms.has(id)?rows.ichigo:bleachTrackRivals.has(id)?rows.rukia:["naruto_yw","naruto_xianren"].includes(id)?rows.naruto:sasukeTrackRivals.has(id)?rows.sasuke:narutoTrackRivals.has(id)?rows.sakura:rows[id];
  const sampleRate=source.sampleRate??16000;
  if(url!==`assets/bgm/${source.file}`||rate!==(bleachTrackRivals.get(id)??sasukeTrackRivals.get(id)??source.rate??1))return unavailable;
  try{
    const data=await readWinnerAssetBytes(new URL(source.file,root),"audio/mpeg",source.bytes);
    if(data.length!==source.bytes||await winnerDigest(data)!==source.sha)return unavailable;
    const pc=await new OfflineAudioContext(channels,1,sampleRate).decodeAudioData(data.buffer);
    if(track.signal?.aborted||pc.sampleRate!==sampleRate||pc.numberOfChannels!==channels||pc.length!==source.frames)return unavailable;
    const pack=Object.freeze({state:"verified",id,url,rate,sampleRate,channels,frames:pc.length,
      dispose(){audio.delete(pack);}});
    audio.set(pack,pc);
    return pack;
  }catch{return unavailable;}
}
