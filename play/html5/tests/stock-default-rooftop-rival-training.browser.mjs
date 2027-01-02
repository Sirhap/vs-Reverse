import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const fighter=process.env.BVN_ROOFTOP_FIGHTER;
const mayuriLanding=fighter==="mayuri"&&process.env.BVN_MAYURI_LANDING_J==="1",mayuriJ2=fighter==="mayuri"&&process.env.BVN_MAYURI_J2==="1",mayuriJ3=fighter==="mayuri"&&process.env.BVN_MAYURI_J3==="1",mayuriDownJ=fighter==="mayuri"&&process.env.BVN_MAYURI_DOWN_J==="1";
const renjiUGroundTest=fighter==="renji"&&process.env.BVN_RENJI_GROUND_U==="1";
const renjiDirectionTest=fighter==="renji"&&process.env.BVN_RENJI_DIRECTION==="1";
const renjiChainTest=fighter==="renji"&&process.env.BVN_RENJI_CHAIN==="1";
const spec={kenshin:{slot:54,tap:[400,450],symbol:618,art:[326,3420],jArt:[66,259],sound:39,power:20,hit:[158,159],jump:[43,48,53,63],hitSound:16128},obito:{slot:48,tap:[690,418],symbol:449,art:[87,2540],jArt:[172,243],sound:74,power:20,hit:[135,136],jump:[56,61,66,76],hitSound:16128},grimmjow:{slot:40,tap:[40,417],symbol:515,art:[82,1114],jArt:[67,291],sound:86,power:30,hit:[136,137],jump:[52,57,62,72],hitSound:16128},sasuke_zy:{slot:5,tap:[455,145],symbol:966,art:[195,6784],jArt:[120,370],sound:53,power:30,hit:[134,135],jump:[33,38,43,53]},naruto_yw:{slot:6,tap:[525,145],symbol:1302,art:[306,2457],jArt:[102,356],sound:58,power:20,hit:[135,136,137],jump:[55,60,65,76],hitSound:7423},kakashi_sw:{slot:47,tap:[620,418],symbol:551,art:[67,1533],jArt:[66,213],sound:53,power:40,hit:[149,150],jump:[50,55,60,70]},ichigo_neixu:{slot:33,tap:[275,364],symbol:729,art:[263,11957],jArt:[97,385],sound:48,power:30,hit:[177,178],jump:[48,52,58,68],hitSound:7423},didala:{slot:15,tap:[455,217],symbol:524,art:[152,2576],jArt:[102,304],sound:46,power:20,hit:[127,128],jump:[45,50,55,65],hitSound:16128},orihime:{slot:31,tap:[110,344],symbol:503,art:[61,1503],jArt:[47,252],sound:111,power:20,hit:[371,372],jump:[54,59,64,74],hitSound:16128},soifon:{slot:32,tap:[180,345],symbol:492,art:[75,1224],jArt:[49,217],sound:94,power:20,hit:[376,377],jump:[54,59,64,74]},ichigo_xuhua_half:{slot:34,tap:[345,364],symbol:1855,art:[263,11118],jArt:[92,277],sound:73,power:30,hit:[152,153],jump:[42,47,52,62],hitSound:7423},yin:{slot:12,tap:[180,198],symbol:435,art:[60,816],jArt:[61,162],sound:48,power:20,hit:[153,154],jump:[50,55,60,70],hitSound:16128},ulquiorra:{slot:41,tap:[110,418],symbol:373,art:[46,770],jArt:[60,228],sound:40,power:20,hit:[120,121],jump:[40,45,50,60]},aizen:{slot:53,tap:[330,450],symbol:638,art:[928,2203],jArt:[928,655],sound:97,soundCount:8064,power:30,hit:[180,181],jump:[53,58,63,73],hitSound:7423},mayuri:{slot:22,tap:[180,271],symbol:474,art:[49,988],jArt:[42,291],sound:43,power:20,hit:[146,147],jump:[53,58,63,73]},byakuya_wanjie:{slot:24,tap:[345,291],symbol:1054,art:[602,8501],jArt:[502,1670],sound:724,soundCount:29191,power:20,hit:[158,159,160,161,162],jump:[41,46,51,61],hitSound:7423},toushirou_wanjie:{slot:23,tap:[260,271],symbol:894,art:[382,3858],jArt:[164,369],sound:48,power:30,hit:[152,153,154,155],jump:[35,40,45,55],hitSound:7423},toushirou:{slot:20,tap:[40,271],symbol:612,art:[102,2596],jArt:[102,251],sound:48,power:30,hit:[151,152],jump:[53,58,63,73],hitSound:7423},ikkaku:{slot:11,tap:[113,198],symbol:437,art:[90,1137],jArt:[134,177],sound:48,soundCount:2778,power:50,hit:[155,156],jump:[50,55,60,70],hitSound:7423},kenpachi:{slot:10,tap:[40,198],symbol:503,art:[102,2092],jArt:[152,1058],sound:55,power:40,hit:[137,138],jump:[43,48,53,63],hitSound:7423},ichigo_wanjie:{slot:3,tap:[275,144],symbol:1168,art:[306,3641],jArt:[102,325],sound:703,power:30,hit:[148,149],jump:[55,62,70,82],hitSound:7423},byakuya:{slot:21,tap:[110,271],symbol:640,art:[59,1336],jArt:[93,424],sound:124,power:30,hit:[133,134],jump:[46,51,56,66],hitSound:7423},renji:{slot:2,tap:[180,125],symbol:696,art:[94,1966],jArt:[127,340],sound:57,power:20,hit:[135,136],jump:[50,55,60,70],hitSound:7423},ichigo_zero:{slot:30,tap:[40,344],symbol:270,art:[78,559],jArt:[89,273],sound:48,power:40,hit:[102,103],jump:[48,53,58,68],hitSound:7423},chad:{slot:13,tap:[274,216],symbol:541,art:[104,2463],jArt:[152,506],sound:114,power:20,hit:[165,166],jump:[52,57,62,72]},madara:{slot:55,tap:[470,453],symbol:906,art:[67,1635],jArt:[60,291],sound:113,power:30,hit:[117,118],jump:[41,46,51,61]},konan:{slot:35,tap:[452,362],symbol:561,art:[512,638],jArt:[512,109],sound:113,soundCount:5088,power:20,hit:[163,164,165],jump:[53,58,63,73]},pain:{slot:36,tap:[520,364],symbol:622,art:[57,1297],jArt:[63,346],sound:43,power:30,hit:[172,173],jump:[41,46,51,61],hitSound:7423},jiraiya:{slot:39,tap:[757,342],symbol:371,art:[779,2094],jArt:[79,152],sound:37,power:20,hit:[134,135],jump:[45,50,55,65]},orochimaru:{slot:38,tap:[687,340],symbol:559,art:[65,1174],jArt:[60,190],sound:55,power:20,hit:[166,167],jump:[47,52,57,67],hitSound:7423},naruto_xianren:{slot:49,tap:[757,417],symbol:539,art:[512,353],jArt:[512,89],sound:57,power:30,hit:[148,149],jump:[50,55,60,70]},itachi:{slot:16,tap:[522,198],symbol:566,art:[102,1701],jArt:[102,607],sound:88,power:30,hit:[139,140],jump:[41,46,51,61],hitSound:7423},juggo:{slot:17,tap:[617,194],symbol:505,art:[49,885],jArt:[55,157],sound:53,power:40,hit:[121,122],jump:[44,49,54,64]},sasuke_xz:{slot:19,tap:[757,193],symbol:602,art:[512,870],jArt:[512,96],sound:105,power:20,hit:[181,182],jump:[35,40,45,55],hitSound:7423},karin:{slot:18,tap:[690,198],symbol:425,art:[70,1588],jArt:[60,270],sound:44,power:20,hit:[167,168],jump:[49,54,59,69]},gaara:{slot:26,tap:[522,287],symbol:500,art:[49,1221],jArt:[90,663],sound:58,power:30,hit:[128,129],jump:[45,50,55,65]},
 temari:{slot:25,tap:[452,287],symbol:505,art:[122,2188],sound:59,power:30,hit:[180,181,182],jump:[46,51,56,66]},
 killerbee:{slot:37,tap:[617,340],symbol:759,art:[102,2324],sound:49,power:20,hit:[147,148],jump:[40,45,50,60]}}[fighter];
assert(spec);
const chainTest=fighter==="sasuke_xz"&&process.env.BVN_SASUKE_XZ_CHAIN==="1",chainMissing=chainTest&&process.env.BVN_SASUKE_XZ_CHAIN_MISSING==="1";
const j4Test=chainTest&&process.env.BVN_SASUKE_XZ_J4==="1",j4Missing=j4Test&&process.env.BVN_SASUKE_XZ_J4_MISSING==="1";
const j5Test=j4Test&&process.env.BVN_SASUKE_XZ_J5==="1",j5Missing=j5Test&&process.env.BVN_SASUKE_XZ_J5_MISSING==="1";
const xzAirDashTest=fighter==="sasuke_xz"&&process.env.BVN_XZ_AIR_DASH==="1",xzAirDashMissing=xzAirDashTest&&process.env.BVN_XZ_AIR_DASH_MISSING;
const xzAirBishaTest=fighter==="sasuke_xz"&&process.env.BVN_XZ_AIR_BISHA==="1",xzAirBishaMissing=xzAirBishaTest&&process.env.BVN_XZ_AIR_BISHA_MISSING;
const xzUpJTest=fighter==="sasuke_xz"&&process.env.BVN_XZ_UP_J==="1",xzUpJMissing=xzUpJTest&&process.env.BVN_XZ_UP_J_MISSING;
const xzDownJEndTest=fighter==="sasuke_xz"&&process.env.BVN_XZ_DOWN_J_END==="1",xzDownJEndMissing=xzDownJEndTest&&process.env.BVN_XZ_DOWN_J_END_MISSING,xzDownJEndLate=xzDownJEndTest&&process.env.BVN_XZ_DOWN_J_END_LATE==="1",xzDownJEndDown=xzDownJEndTest&&process.env.BVN_XZ_DOWN_J_END_DOWN==="1";
const xzDownJStartTest=fighter==="sasuke_xz"&&process.env.BVN_XZ_DOWN_J_START==="1",xzDownJStartMissing=xzDownJStartTest&&process.env.BVN_XZ_DOWN_J_START_MISSING;
const xzJ2DownJTest=fighter==="sasuke_xz"&&process.env.BVN_XZ_J2_DOWN_J==="1",xzJ2DownJWall=xzJ2DownJTest&&process.env.BVN_XZ_J2_DOWN_J_WALL==="1";
const xzDownUTest=fighter==="sasuke_xz"&&process.env.BVN_XZ_DOWN_U==="1",xzDownUMissing=xzDownUTest&&process.env.BVN_XZ_DOWN_U_MISSING;
const xzUpUTest=fighter==="sasuke_xz"&&process.env.BVN_XZ_UP_U==="1",xzUpUMissing=xzUpUTest&&process.env.BVN_XZ_UP_U_MISSING;
const xzGroundUTest=fighter==="sasuke_xz"&&process.env.BVN_XZ_GROUND_U==="1",xzGroundUMissing=xzGroundUTest&&process.env.BVN_XZ_GROUND_U_MISSING;
const xzAirUTest=fighter==="sasuke_xz"&&process.env.BVN_XZ_AIR_U==="1",xzAirUMissing=xzAirUTest&&process.env.BVN_XZ_AIR_U_MISSING;
const airJTest=fighter==="sasuke_xz"&&process.env.BVN_SASUKE_XZ_AIR_J==="1",airJMissing=airJTest&&process.env.BVN_SASUKE_XZ_AIR_J_MISSING;
const id=fighter.replaceAll("_","-"),missing=process.env.BVN_ROOFTOP_RIVAL_MISSING,parts={actor:"stock-"+id+"-motion/actor.png",voice:"stock-"+id+"-j1/sound-"+spec.sound+".wav",face:"stock-"+id+"-motion/"+(fighter==="toushirou_wanjie"?"toushirou-wj":fighter==="naruto_xianren"?"naruto-xr":fighter==="ichigo_neixu"?"ichigo-neixu":fighter==="ichigo_xuhua_half"?"ichigo-xh-half":fighter==="ichigo_wanjie"?"ichigo-wj":fighter==="byakuya_wanjie"?"byakuya-wj":id)+"-m.png",...(fighter==="ichigo_xuhua_half"?{dash:"stock-ichigo-xuhua-half-dash/actor.png",openVoice:"stock-ichigo-xuhua-half-motion/sound-613.wav",winVoice:"stock-ichigo-xuhua-half-encounter/sound-1821.wav",hurt:"stock-ichigo-xuhua-half-encounter/sound-3.wav",encounter:"stock-ichigo-xuhua-half-encounter/actor.png",bgm:"fight-bgm/ichigo.mp3"}:{}),...(fighter==="ichigo_neixu"?{dash:"stock-ichigo-neixu-dash/actor.png",openVoice:"stock-ichigo-neixu-motion/sound-710.wav",openCode:"stock-ichigo-neixu-motion/sound-2.wav",winVoice:"stock-ichigo-neixu-encounter/sound-719.wav",hurt:"stock-ichigo-neixu-encounter/sound-4.wav",encounter:"stock-ichigo-neixu-encounter/actor.png",bgm:"fight-bgm/ichigo.mp3"}:{}),...(fighter==="kenshin"?{dash:"stock-kenshin-dash/actor.png",openVoice:"stock-kenshin-motion/sound-57.wav",openVoice2:"stock-kenshin-motion/sound-572.wav",openStereo:"stock-kenshin-motion/sound-443.wav",winVoice:"stock-kenshin-encounter/sound-617.wav",encounter:"stock-kenshin-encounter/actor.png",bgm:"fight-bgm/bleachboss.mp3"}:{}),...(fighter==="konan"?{dash:"stock-konan-dash/actor.png",hurt:"stock-konan-encounter/sound-1.wav",dashVoice:"stock-konan-motion/sound-46.wav"}:{}),...(fighter==="orochimaru"?{dash:"candidate-dash/orochimaru/dash.png",hurt:"stock-orochimaru-encounter/sound-2.wav"}:{}),...(fighter==="naruto_xianren"?{dash:"candidate-dash/naruto-xianren/dash.png"}:{}),...(fighter==="byakuya_wanjie"?{dash:"stock-byakuya-wanjie-dash/actor.png",openVoice:"stock-byakuya-wanjie-motion/sound-1008.wav",winVoice:"stock-byakuya-wanjie-reactions/sound-1053.wav",defeat:"stock-byakuya-wanjie-reactions/actor.png",bgm:"fight-bgm/bleach.mp3"}:{}),...(fighter==="kakashi_sw"?{dash:"stock-kakashi-sw-dash/actor.png",startVoice:"stock-kakashi-sw-j1/sound-97.wav",hurt:"stock-kakashi-sw-reactions/sound-1.wav",hurt2:"stock-kakashi-sw-reactions/sound-2.wav",literalDie:"stock-kakashi-sw-reactions/sound-3.wav",openVoice:"stock-kakashi-sw-motion/sound-456.wav",openVoice2:"stock-kakashi-sw-motion/sound-457.wav",loseVoice:"stock-kakashi-sw-reactions/sound-476.wav",react:"stock-kakashi-sw-reactions/actor.png",bgm:"fight-bgm/naruto.mp3"}:{}),...(fighter==="sasuke_zy"?{dash:"stock-sasuke-zy-dash/actor.png",dashVoice:"stock-sasuke-zy-dash/sound-588.wav",startVoice:"stock-sasuke-zy-j1/sound-50.wav",hurt:"stock-sasuke-zy-reactions/sound-1.wav",openVoice:"stock-sasuke-zy-motion/sound-62.wav",openVoice2:"stock-sasuke-zy-motion/sound-684.wav",winVoice:"stock-sasuke-zy-reactions/sound-62.wav",react:"stock-sasuke-zy-reactions/actor.png",bgm:"fight-bgm/sasuke.mp3"}:{}),...(fighter==="soifon"?{dash:"stock-soifon-dash/actor.png",hurt:"stock-soifon-reactions/sound-1.wav",hurt2:"stock-soifon-reactions/sound-2.wav",hurt3:"stock-soifon-reactions/sound-3.wav",openVoice:"stock-soifon-motion/sound-62.wav",winVoice:"stock-soifon-reactions/sound-77.wav",loseVoice:"stock-soifon-reactions/sound-86.wav",getup:"stock-soifon-reactions/sound-58.wav",breakfall:"stock-soifon-reactions/sound-59.wav",react:"stock-soifon-reactions/actor.png",bgm:"fight-bgm/bleach.mp3"}:{}),...(fighter==="ulquiorra"?{dash:"stock-ulquiorra-dash/actor.png",openVoice:"stock-ulquiorra-motion/sound-369.wav",introImpact:"stock-ulquiorra-motion/sound-185.wav",winVoice:"stock-ulquiorra-reactions/sound-369.wav",breakfall:"stock-ulquiorra-reactions/sound-356.wav",defeat:"stock-ulquiorra-reactions/actor.png",bgm:"fight-bgm/bleachboss.mp3"}:{}),...(fighter==="mayuri"?{j2:"stock-mayuri-j2/sound-65.wav",j3:"stock-mayuri-j3/sound-83.wav","down-j":"stock-mayuri-down-j/sound-93.wav",dash:"stock-mayuri-dash/actor.png",hurt:"stock-mayuri-reactions/sound-1.wav",hurt2:"stock-mayuri-reactions/sound-2.wav",openVoice:"stock-mayuri-motion/sound-472.wav",winVoice:"stock-mayuri-reactions/sound-472.wav",windup:"stock-mayuri-motion/sound-35.wav",breakfall:"stock-mayuri-reactions/sound-467.wav",react:"stock-mayuri-reactions/actor.png",bgm:"fight-bgm/bleachboss.mp3"}:{}),...(fighter==="kenpachi"?{dash:"stock-kenpachi-dash/actor.png",hurt:"stock-kenpachi-reactions/sound-1.wav",openVoice:"stock-kenpachi-motion/sound-498.wav",winVoice:"stock-kenpachi-reactions/sound-277.wav",bgm:"fight-bgm/bleach.mp3"}:{}),...(fighter==="byakuya"?{dash:"stock-byakuya-dash/actor.png",hurt:"stock-byakuya-reactions/actor.png",openVoice:"stock-byakuya-motion/sound-629.wav",winVoice:"stock-byakuya-reactions/sound-344.wav",bgm:"fight-bgm/bleach.mp3"}:{}),...(fighter==="aizen"?{dash:"stock-aizen-dash/actor.png",shadow:"stock-aizen-dash/manifest.json",hurt:"stock-aizen-reactions/sound-1.wav",openVoice:"stock-aizen-motion/sound-623.wav",secondVoice:"stock-aizen-motion/sound-636.wav",winVoice:"stock-aizen-reactions/sound-454.wav",bgm:"fight-bgm/bleachboss.mp3"}:{}),...(fighter==="toushirou"?{dash:"stock-toushirou-dash/actor.png",shadow:"stock-toushirou-dash/shadow.png",hurt:"stock-toushirou-reactions/sound-1.wav",fly:"stock-toushirou-reactions/sound-2.wav",intro:"stock-toushirou-motion/sound-538.wav",bgm:"fight-bgm/bleachboss.mp3"}:{}),...(fighter==="toushirou_wanjie"?{dash:"stock-toushirou-wanjie-dash/actor.png",shadow:"stock-toushirou-wanjie-dash/shadow.png",hurt:"stock-toushirou-wanjie-reactions/sound-1.wav",fly:"stock-toushirou-wanjie-reactions/sound-2.wav",intro:"stock-toushirou-wanjie-motion/sound-666.wav",bgm:"fight-bgm/bleachboss.mp3"}:{}),...(fighter==="didala"?{dash:"stock-didala-dash/actor.png",shadow:"stock-didala-dash/sound-32.wav",hurt:"stock-didala-reactions/sound-1.wav",openVoice:"stock-didala-motion/sound-358.wav",secondVoice:"stock-didala-motion/sound-522.wav",winVoice:"stock-didala-reactions/sound-523.wav",bgm:"fight-bgm/naruto.mp3"}:{}),...(fighter==="toushirou"?{dash:"stock-toushirou-dash/actor.png",shadow:"stock-toushirou-dash/shadow.png",hurt:"stock-toushirou-reactions/sound-1.wav",fly:"stock-toushirou-reactions/sound-2.wav",intro:"stock-toushirou-motion/sound-538.wav",bgm:"fight-bgm/naruto.mp3"}:{}),...(fighter==="toushirou_wanjie"?{dash:"stock-toushirou-wanjie-dash/actor.png",shadow:"stock-toushirou-wanjie-dash/shadow.png",hurt:"stock-toushirou-wanjie-reactions/sound-1.wav",fly:"stock-toushirou-wanjie-reactions/sound-2.wav",intro:"stock-toushirou-wanjie-motion/sound-666.wav",bgm:"fight-bgm/naruto.mp3"}:{}),...(fighter==="yin"?{dash:"stock-yin-dash/actor.png",shadow:"stock-yin-dash/shadow.png",hurt:"stock-yin-reactions/sound-2.wav",fly:"stock-yin-reactions/sound-3.wav",die:"stock-yin-reactions/sound-1.wav",intro:"stock-yin-motion/sound-431.wav",bgm:"fight-bgm/naruto.mp3"}:{}),...(fighter==="orihime"?{dash:"stock-orihime-dash/actor.png",shadow:"stock-orihime-dash/shadow.png",hurt:"stock-orihime-reactions/sound-1.wav",fly:"stock-orihime-reactions/sound-3.wav",die:"stock-orihime-reactions/sound-2.wav",intro:"stock-orihime-motion/sound-76.wav",bgm:"fight-bgm/naruto.mp3"}:{}),...(fighter==="grimmjow"?{dash:"stock-grimmjow-dash/actor.png",dashManifest:"stock-grimmjow-dash/manifest.json",hurt:"stock-grimmjow-reactions/sound-1.wav",hurt2:"stock-grimmjow-reactions/sound-2.wav",die:"stock-grimmjow-reactions/sound-3.wav",fly:"stock-grimmjow-reactions/sound-4.wav",fly2:"stock-grimmjow-reactions/sound-5.wav",openVoice:"stock-grimmjow-motion/sound-503.wav",winVoice:"stock-grimmjow-reactions/sound-513.wav",winVoice2:"stock-grimmjow-reactions/sound-514.wav",bgm:"fight-bgm/bleach.mp3"}:{}),...(fighter==="ikkaku"?{dash:"stock-ikkaku-dash/actor.png",shadow:"stock-ikkaku-dash/shadow.png",hurt:"stock-ikkaku-reactions/sound-1.wav",openVoice:"stock-ikkaku-motion/sound-420.wav",secondVoice:"stock-ikkaku-motion/sound-425.wav",winVoice:"stock-ikkaku-reactions/sound-430.wav",bgm:"fight-bgm/bleach.mp3"}:{}),...(fighter==="toushirou"?{dash:"stock-toushirou-dash/actor.png",shadow:"stock-toushirou-dash/shadow.png",hurt:"stock-toushirou-reactions/sound-1.wav",fly:"stock-toushirou-reactions/sound-2.wav",intro:"stock-toushirou-motion/sound-538.wav",bgm:"fight-bgm/bleach.mp3"}:{}),...(fighter==="toushirou_wanjie"?{dash:"stock-toushirou-wanjie-dash/actor.png",shadow:"stock-toushirou-wanjie-dash/shadow.png",hurt:"stock-toushirou-wanjie-reactions/sound-1.wav",fly:"stock-toushirou-wanjie-reactions/sound-2.wav",intro:"stock-toushirou-wanjie-motion/sound-666.wav",bgm:"fight-bgm/bleach.mp3"}:{}),...(fighter==="yin"?{dash:"stock-yin-dash/actor.png",shadow:"stock-yin-dash/shadow.png",hurt:"stock-yin-reactions/sound-2.wav",fly:"stock-yin-reactions/sound-3.wav",die:"stock-yin-reactions/sound-1.wav",intro:"stock-yin-motion/sound-431.wav",bgm:"fight-bgm/bleach.mp3"}:{}),...(fighter==="orihime"?{dash:"stock-orihime-dash/actor.png",shadow:"stock-orihime-dash/shadow.png",hurt:"stock-orihime-reactions/sound-1.wav",fly:"stock-orihime-reactions/sound-3.wav",die:"stock-orihime-reactions/sound-2.wav",intro:"stock-orihime-motion/sound-76.wav",bgm:"fight-bgm/bleach.mp3"}:{}),...(fighter==="naruto_yw"?{dash:"stock-naruto-yw-dash/actor.png",shadow:"stock-naruto-yw-dash/shadow.png",hurt:"stock-naruto-yw-reactions/sound-1.wav",fly:"stock-naruto-yw-reactions/sound-603.wav",intro:"stock-naruto-yw-motion/sound-736.wav",bgm:"fight-bgm/minren.mp3"}:{}),...(fighter==="obito"?{dash:"stock-obito-dash/actor.png",hurt:"stock-obito-reactions/actor.png",victory:"stock-obito-reactions/sound-56.wav",intro:"stock-obito-motion/manifest.json",bgm:"fight-bgm/narutoboss.mp3"}:{}),...(fighter==="renji"?{bishaSource:"stock-renji-ground-bisha/manifest.json",bishaArt:"stock-renji-ground-bisha/actor.png",bishaAudio:"stock-renji-ground-bisha/sound-331.wav",bishaFace:"stock-renji-bisha-faces/bsface1.png",throwSource:"stock-renji-throw1/manifest.json",catchSound:"stock-catch-hit/catch-hit.wav",heavySound:"stock-rukia-j3-impact-audio/impact.wav",dash:"stock-renji-dash/actor.png",shadow:"stock-renji-dash/shadow.png",hurt:"stock-renji-reactions/sound-1.wav",chain:"stock-renji-j23/actor.png",chainManifest:"stock-renji-j23/manifest.json",chainVoice:"stock-renji-j23/sound-73.wav",chainVoice2:"stock-renji-j23/sound-112.wav",directionManifest:"stock-renji-direction-j/manifest.json",directionActor:"stock-renji-direction-j/actor.png",directionVoice1:"stock-renji-direction-j/sound-137.wav",directionVoice2:"stock-renji-direction-j/sound-184.wav",directionVoice3:"stock-renji-direction-j/sound-187.wav",airActor:"stock-renji-air/actor.png",airVoice:"stock-renji-air/sound-66.wav",airFloor:"stock-rukia-air-u-floor-audio/heavy-floor.wav",downUActor:"stock-renji-down-u/actor.png",downUVoice:"stock-renji-down-u/sound-248.wav",downUManifest:"stock-renji-down-u/manifest.json",uManifest:"stock-renji-ground-u/manifest.json",uActor:"stock-renji-ground-u/actor.png",uVoice:"stock-renji-ground-u/sound-296.wav",bgm:"fight-bgm/bleach.mp3"}:{}),...(fighter==="chad"?{dash:"stock-chad-dash/actor.png",shadow:"stock-chad-dash/shadow.png",hurt:"stock-chad-reactions/sound-1.wav",bgm:"fight-bgm/bleach.mp3"}:{}),...(fighter==="ichigo_wanjie"?{dash:"stock-ichigo-wanjie-dash/actor.png",hurt:"stock-ichigo-wanjie-encounter/sound-3.wav",intro:"stock-ichigo-wanjie-motion/sound-1134.wav",bgm:"fight-bgm/ichigo.mp3"}:{}),...(fighter==="ichigo_zero"?{dash:"stock-ichigo-zero-dash/actor.png",hurt:"stock-ichigo-zero-encounter/sound-5.wav",intro:"stock-ichigo-zero-motion/sound-250.wav"}:{}),...(fighter==="madara"?{dash:"stock-madara-dash/actor.png",guard:"stock-madara-guard/actor.png",hurt:"stock-madara-reactions/sound-2.wav",bgm:"fight-bgm/narutoboss.mp3"}:{}),...(fighter==="pain"?{dash:"stock-pain-dash/actor.png",shadow:"stock-pain-dash/shadow.png",hurt:"stock-pain-reactions/sound-1.wav"}:{}),...(fighter==="jiraiya"?{dash:"stock-jiraiya-dash/actor.png",hurt:"stock-jiraiya-reactions/sound-1.wav"}:{}),...(fighter==="itachi"?{dash:"stock-itachi-dash/actor.png",hurt:"stock-itachi-reactions/sound-2.wav"}:{})};
if(fighter==="kenshin")Object.assign(parts,{air:"stock-kenshin-air/actor.png",airVoice:"stock-kenshin-air/sound-60.wav",kenshinChain:"stock-kenshin-chain/actor.png",kenshinChainVoice:"stock-kenshin-chain/sound-154.wav",kenshinDownJ:"stock-kenshin-down-j/actor.png",kenshinDownJVoice:"stock-kenshin-down-j/sound-184.wav",kenshinUpJ:"stock-kenshin-up-j/actor.png",kenshinUpJVoice:"stock-kenshin-up-j/sound-237.wav",kenshinGroundU:"stock-kenshin-ground-u/actor.png",kenshinGroundUVoice:"stock-kenshin-ground-u/sound-263.wav",kenshinDownU:"stock-kenshin-down-u/actor.png",kenshinDownUVoice:"stock-kenshin-down-u/sound-39.wav",kenshinUpU:"stock-kenshin-up-u/actor.png",kenshinUpUVoice:"stock-kenshin-up-u/sound-60.wav",kenshinThrow1:"stock-kenshin-throw1/actor.png",kenshinThrow1Voice:"stock-kenshin-throw1/sound-399.wav",kenshinThrow2:"stock-kenshin-throw2/actor.png",kenshinThrow2Voice:"stock-kenshin-throw2/sound-399.wav",kenshinBishaVoice:"stock-kenshin-bisha/sound-184.wav",kenshinBisha:"stock-kenshin-bisha/actor.png",kenshinUpperBishaVoice:"stock-kenshin-upper-bisha/sound-434.wav",kenshinUpperBisha:"stock-kenshin-upper-bisha/actor.png",kenshinSuperBishaVoice:"stock-kenshin-super-bisha/sound-263.wav",kenshinSuperBisha:"stock-kenshin-super-bisha/actor.png"});
if(fighter==="temari"){parts.downJ="stock-temari-down-j/actor.png";parts.upJ="stock-temari-up-j/actor.png";}
if(fighter==="renji")parts.energyBurst="stock-energy-burst/snd_baoqi.wav";
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(chainMissing)await c.route("**/assets/stock-sasuke-xz-chain/actor.png",r=>{blocked++;return r.abort();});
 if(fighter==="sasuke_xz"&&process.env.BVN_XZ_SUPER_MISSING){const file={actor:"stock-sasuke-xz-super-bisha/actor.png",sound:"stock-sasuke-xz-super-bisha/sound-440.wav",face:"stock-sasuke-xz-upper-bisha/face.png"}[process.env.BVN_XZ_SUPER_MISSING];assert(file);await c.route("**/assets/"+file,r=>{blocked++;return r.abort();});}
 if(fighter==="sasuke_xz"&&process.env.BVN_XZ_UPPER_BISHA_MISSING){const file={actor:"actor.png",voice:"sound-330.wav",face:"face.png"}[process.env.BVN_XZ_UPPER_BISHA_MISSING];assert(file);await c.route("**/assets/stock-sasuke-xz-upper-bisha/"+file,r=>{blocked++;return r.abort();});}
 if(fighter==="sasuke_xz"&&process.env.BVN_XZ_GROUND_BISHA_MISSING){const file={actor:"actor.png",voice:"sound-303.wav",face:"face.png"}[process.env.BVN_XZ_GROUND_BISHA_MISSING];assert(file);await c.route("**/assets/stock-sasuke-xz-ground-bisha/"+file,r=>{blocked++;return r.abort();});}
 if(j4Missing)await c.route("**/assets/stock-sasuke-xz-j4/actor.png",r=>{blocked++;return r.abort();});
 if(j5Missing)await c.route("**/assets/stock-sasuke-xz-j5/actor.png",r=>{blocked++;return r.abort();});
 if(airJMissing)await c.route("**/assets/"+(airJMissing==="shock"?"stock-shock-impact/shock-701.png":"stock-sasuke-xz-air-j/actor.png"),r=>{blocked++;return r.abort();});
 if(xzAirDashMissing)await c.route("**/assets/stock-air-dash-fx/air.png",r=>{blocked++;return r.abort();});
 if(xzAirBishaMissing)await c.route("**/assets/stock-sasuke-xz-air-bisha/"+(xzAirBishaMissing==="voice"?"sound-320.wav":"actor.png"),r=>{blocked++;return r.abort();});
 if(fighter==="sasuke_xz"&&process.env.BVN_XZ_THROW1_MISSING){await c.route("**/assets/stock-sasuke-xz-throw1/actor.png",r=>{blocked++;return r.abort();});}
 if(fighter==="sasuke_xz"&&process.env.BVN_XZ_THROW2_MISSING){await c.route("**/assets/stock-sasuke-xz-throw2/actor.png",r=>{blocked++;return r.abort();});}
 if(xzUpJMissing)await c.route("**/assets/"+(xzUpJMissing==="voice"?"stock-sasuke-xz-up-j/sound-206.wav":"stock-sasuke-xz-up-j/actor.png"),r=>{blocked++;return r.abort();});
 if(xzDownJEndMissing)await c.route("**/assets/"+(xzDownJEndMissing==="voice"?"stock-sasuke-xz-down-j-end/sound-185.wav":"stock-sasuke-xz-down-j-end/actor.png"),r=>{blocked++;return r.abort();});
 if(xzDownJStartMissing)await c.route("**/assets/"+(xzDownJStartMissing==="voice"?"stock-sasuke-xz-down-j-start/sound-176.wav":"stock-sasuke-xz-down-j-start/actor.png"),r=>{blocked++;return r.abort();});
 if(xzDownUMissing)await c.route("**/assets/"+(xzDownUMissing==="voice"?"stock-sasuke-xz-air-u/sound-73.wav":"stock-sasuke-xz-down-u/actor.png"),r=>{blocked++;return r.abort();});
 if(xzUpUMissing)await c.route("**/assets/"+(xzUpUMissing==="voice"?"stock-sasuke-xz-up-u/sound-290.wav":"stock-sasuke-xz-up-u/actor.png"),r=>{blocked++;return r.abort();});
 if(xzGroundUMissing)await c.route("**/assets/"+(xzGroundUMissing==="voice"?"stock-sasuke-xz-air-j/sound-59.wav":"stock-sasuke-xz-ground-u/actor.png"),r=>{blocked++;return r.abort();});
 if(xzAirUMissing)await c.route("**/assets/"+(xzAirUMissing==="floor"?"stock-rukia-air-u-floor-audio/heavy-floor.wav":"stock-sasuke-xz-air-u/actor.png"),r=>{blocked++;return r.abort();});
 if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(({art,jArt})=>{
  const m=window.rooftopObserved={sounds:[],formats:[],actor:0,ink:0,clips:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  document.addEventListener("touchstart",e=>{if(e.isTrusted&&e.target.closest?.('#local-duel-controls [data-key="Numpad1"]'))m.temariChainTouch=(m.temariChainTouch??0)+1;},true);
  const fill=CanvasRenderingContext2D.prototype.fillRect;CanvasRenderingContext2D.prototype.fillRect=function(...a){if(this.canvas.id==="duel"&&this.fillStyle==="#1090e0"&&this.globalCompositeOperation==="darken")(m.kenshinUpperUShine??=[]).push(this.globalAlpha);if(this.canvas.id==="duel"&&this.fillStyle==="#5ab5ce"&&this.globalCompositeOperation==="darken")(m.kenshinUpShine??=[]).push(this.globalAlpha);if(this.canvas.id==="duel"&&this.fillStyle==="#484848"&&this.globalCompositeOperation==="darken")(m.kenshinDownShine??=[]).push(this.globalAlpha);if(this.canvas.id==="duel"&&this.fillStyle==="#49b4ff"&&this.globalCompositeOperation==="darken")(m.kenshinChainShine??=[]).push(this.globalAlpha);if(this.canvas.id==="duel"&&this.fillStyle==="#93f6f6"&&this.globalCompositeOperation==="lighter")m.zeroBlueShine=(m.zeroBlueShine??0)+1;if(this.canvas.id==="duel"&&this.fillStyle==="#000000"&&a[0]===0&&a[1]===0&&a[2]>=800&&a[3]>=600)m.xzBlack=(m.xzBlack??0)+1;return fill.apply(this,a);};
  const clip=CanvasRenderingContext2D.prototype.clip;CanvasRenderingContext2D.prototype.clip=function(...a){if(this.canvas.id==="duel"&&a[0] instanceof Path2D&&a[1]==="evenodd")m.clips++;return clip.apply(this,a);};
  for(const type of ["keydown","keyup"])document.addEventListener(type,e=>{if(e.code==="Numpad1"){const r=window.bvnStockTrainingFightEvidence?.rows?.at(-1);(m.madaraKeyEvents??=[]).push({type,code:e.code,repeat:e.repeat,trusted:e.isTrusted,tick:r?.tick,frame:r?.p2?.frame,time:performance.now()});}},true);
  window.madaraPcmFingerprint=buffer=>{const f=buffer.getChannelData(0),bits=new Uint32Array(f.buffer,f.byteOffset,f.length);let hash=2166136261;for(const x of bits)hash=Math.imul(hash^x,16777619)>>>0;return hash;};
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.sampleRate,this.buffer.numberOfChannels,this.buffer.length]);if(this.buffer.numberOfChannels===1&&(this.buffer.sampleRate===44100&&this.buffer.length===8064||this.buffer.sampleRate===11025&&[3175,4130].includes(this.buffer.length))){const row=window.bvnStockTrainingFightEvidence?.rows?.at(-1);(m.madaraPcmStarts??=[]).push({sig:window.madaraPcmFingerprint(this.buffer),frame:row?.p2?.frame,tick:row?.tick,origin:new Error().stack?.split("\n").slice(1,5)});}}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(this.canvas.id==="duel"){if(image.width===67&&image.height===338)(m.madaraJ2Paint??=[]).push(this.getTransform().a);if(image.width===55&&image.height===307)(m.madaraJ3Paint??=[]).push(this.getTransform().a);if(image.width===62&&image.height===223)(m.madaraJ4Paint??=[]).push(this.getTransform().a);if(image.width===57&&image.height===492)m.kenshinUpperUPaint=(m.kenshinUpperUPaint??0)+1;if(image instanceof OffscreenCanvas&&a.length===2)m.kenshinOffscreenDraw=(m.kenshinOffscreenDraw??0)+1;if(image.width===286&&image.height===4306)m.kenshinDownUPaint=(m.kenshinDownUPaint??0)+1;if(image.width===66&&image.height===1058)m.kenshinOwnDefPaint=(m.kenshinOwnDefPaint??0)+1;if(image.width===162&&image.height===1135)m.kenshinSlashGuardPaint=(m.kenshinSlashGuardPaint??0)+1;if(image.width===82&&image.height===2069)m.kenshinGroundUPaint=(m.kenshinGroundUPaint??0)+1;if(image.width===59&&image.height===185)m.kenshinMagicPaint=(m.kenshinMagicPaint??0)+1;if(image.width===90&&image.height===594)m.kenshinMagicGuardPaint=(m.kenshinMagicGuardPaint??0)+1;if(image.width===139&&image.height===983)m.kenshinUpPaint=(m.kenshinUpPaint??0)+1;if(image.width===178&&image.height===2587)m.kenshinDownPaint=(m.kenshinDownPaint??0)+1;if(image.width===121&&image.height===1847)m.kenshinChainPaint=(m.kenshinChainPaint??0)+1;if(image.width===302&&image.height===2039){m.temariUpJ=(m.temariUpJ??0)+1;if(this.globalAlpha===205/256)m.temariUpTint=(m.temariUpTint??0)+1;}if(image.width===102&&image.height===829)m.temariDownJ=(m.temariDownJ??0)+1;if(image.width===197&&image.height===1773)m.temariHeavy=(m.temariHeavy??0)+1;if(image.width===122&&image.height===1054)m.temariChain=(m.temariChain??0)+1;if(image.width===992&&image.height===132)m.replacementPaint=(m.replacementPaint??0)+1;if(image.width===62&&image.height===1513)m.garraActor=(m.garraActor??0)+1;if(image.width===108&&image.height===802)m.garraChild=(m.garraChild??0)+1;}if(this.canvas.id==="duel"){if(image.width===342&&image.height===22)m.xzGroundJumpPaint=(m.xzGroundJumpPaint??0)+1;if(image.width===111&&image.height===101&&this.globalCompositeOperation==="lighter")m.xzAirJumpPaint=(m.xzAirJumpPaint??0)+1;if(image.width===333&&image.height===17)m.xzLandPaint=(m.xzLandPaint??0)+1;}if(this.canvas.id==="duel"){if(image.width===82&&image.height===244)m.xzDashPaint=(m.xzDashPaint??0)+1;if(image.width===69&&image.height===1028)m.xzDashFxPaint=(m.xzDashFxPaint??0)+1;}if(this.canvas.id==="duel"){if(image.width===512&&image.height===4420&&this.canvas.id==="duel"){m.xzUpJPaint=(m.xzUpJPaint??0)+1;if(a[2]===89&&a[3]===90)m.xzUpJBlur=(m.xzUpJBlur??0)+1;}if(image.width===512&&image.height===1070)m.xzAirBisha=(m.xzAirBisha??0)+1;if(image.width===738&&image.height===424&&this.globalCompositeOperation==="lighter")m.xzFlash=(m.xzFlash??0)+1;if(image.width===800&&image.height===669)m.xzFaceStrip=(m.xzFaceStrip??0)+1;}if(this.canvas.id==="duel"&&image.width===512&&image.height===3060){m.xzAirUPaints=(m.xzAirUPaints??0)+1;if(this.globalAlpha<.8)m.xzAirUShadow=(m.xzAirUShadow??0)+1;if(this.filter==="brightness(0)")m.xzAirUBlack=(m.xzAirUBlack??0)+1;}if(this.canvas.id==="duel"&&image.width===202&&image.height===2942)m.renjiDownUInk=(m.renjiDownUInk??0)+1;if(this.canvas.id==="duel"&&image.width===202&&image.height===2406)m.renjiAirInk=(m.renjiAirInk??0)+1;if(this.canvas.id==="duel"&&image.width===110&&image.height===538)(m.obitoDustCels??=[]).push(a[1]);if(this.canvas.id==="duel"&&image.width===52&&image.height===870)(m.obitoDashCels??=[]).push(a[1]);if(image.width===102&&image.height===1617&&this.canvas.id==="duel")(m.didalaTeleportCells??=[]).push([a[0],a[1]]);if(image.width===art[0]&&image.height===art[1]&&this.canvas.id==="duel"){m.actor++;if(a.length===8){(m.sourceCels??=[]).push(a[1]);(m.sourceCellPairs??=[]).push(a[0]+","+a[1]);}}if(image.width===102&&image.height===1701&&this.canvas.id==="duel"&&a.length===8){(m.ownCells??=[]).push(a[1]);}if(jArt&&image.width===jArt[0]&&image.height===jArt[1]&&this.canvas.id==="duel")m.ink++;if(image.width===252&&image.height===3908&&this.canvas.id==="duel")m.renjiUInk=(m.renjiUInk??0)+1;if(image.width===170&&image.height===5469&&this.canvas.id==="duel")m.renjiDirectionInk=(m.renjiDirectionInk??0)+1;if(image.width===92&&image.height===245&&this.canvas.id==="duel")m.zeroAirJInk=(m.zeroAirJInk??0)+1;if(image.width===290&&image.height===1685&&this.canvas.id==="duel")m.zeroDownUInk=(m.zeroDownUInk??0)+1;if(image.width===304&&image.height===1387&&this.canvas.id==="duel"){m.zeroProjectileInk=(m.zeroProjectileInk??0)+1;if(Math.abs(this.getTransform().b)>.1)m.zeroProjectileRotated=(m.zeroProjectileRotated??0)+1;}if(image.width===252&&image.height===1287&&this.canvas.id==="duel")m.zeroDirectionInk=(m.zeroDirectionInk??0)+1;if(image.width===92&&image.height===604&&this.canvas.id==="duel")m.zeroChainInk=(m.zeroChainInk??0)+1;if(image.width===152&&image.height===1170&&this.canvas.id==="duel")m.renjiChainInk=(m.renjiChainInk??0)+1;if(image.width===512&&image.height===178&&this.canvas.id==="duel")m.chainInk=(m.chainInk??0)+1;if(image.width===512&&image.height===164&&this.canvas.id==="duel")m.j4Ink=(m.j4Ink??0)+1;if(image.width===283&&image.height===2547&&this.canvas.id==="duel")m.j4Fx=(m.j4Fx??0)+1;if(image.width===137&&image.height===5024&&this.canvas.id==="duel")m.bankaiHurt=(m.bankaiHurt??0)+1;if(image.width===137&&image.height===1920&&this.canvas.id==="duel")m.zeroHurt=(m.zeroHurt??0)+1;if(image.width===69&&image.height===1602&&this.canvas.id==="duel")m.orochHurt=(m.orochHurt??0)+1;if(image.width===342&&image.height===22&&this.canvas.id==="duel")m.orochJumpFX=(m.orochJumpFX??0)+1;if(image.width===333&&image.height===17&&this.canvas.id==="duel")m.orochLandFX=(m.orochLandFX??0)+1;if(image.width===512&&image.height===1523&&this.canvas.id==="duel")m.xzDownJEndPaint=(m.xzDownJEndPaint??0)+1;if(image.width===512&&image.height===96&&this.canvas.id==="duel"){const q=new OffscreenCanvas(1,1).getContext("2d");q.drawImage(image,222,20,1,1,0,0,1,1);const color=[...q.getImageData(0,0,1,1).data].join();if(color==="85,77,75,255"||color==="195,27,255,255")m.xzDownJPaint=(m.xzDownJPaint??0)+1;if(color==="195,27,255,255")m.xzDownJShadowPaint=1;}if(image.width===520&&image.height===4700&&this.canvas.id==="duel")m.xzDownUPaint=(m.xzDownUPaint??0)+1;if(image.width===756&&image.height===756&&this.canvas.id==="duel")m.xzDownUType5=(m.xzDownUType5??0)+1;if(image.width===512&&image.height===2085&&this.canvas.id==="duel")m.xzUpUPaint=(m.xzUpUPaint??0)+1;if(image.width===197&&image.height===1773&&this.canvas.id==="duel")m.xzUpHeavyPaint=(m.xzUpHeavyPaint??0)+1;if(image.width===59&&image.height===184&&this.canvas.id==="duel")m.xzUpType2Paint=(m.xzUpType2Paint??0)+1;if(image.width===512&&image.height===1466&&this.canvas.id==="duel"){m.xzGroundUPaint=(m.xzGroundUPaint??0)+1;}if(image.width===512&&image.height===608&&this.canvas.id==="duel"){m.j5Ink=(m.j5Ink??0)+1;if(Math.abs(this.getTransform().b)>.1)m.j5Detached=(m.j5Detached??0)+1;}if(image.width===209&&image.height===1773&&this.canvas.id==="duel")m.j5Fire=(m.j5Fire??0)+1;if(image.width===78&&image.height===1235&&this.canvas.id==="duel")m.j5Attached=(m.j5Attached??0)+1;if(image.width===101&&image.height===649&&this.canvas.id==="duel")m.j5Fly=(m.j5Fly??0)+1;if(image.width===101&&image.height===145&&this.canvas.id==="duel")m.j5Down=(m.j5Down??0)+1;if(image.width===512&&image.height===294&&this.canvas.id==="duel")m.xzAirJ=(m.xzAirJ??0)+1;if(image.width===154&&image.height===725&&this.canvas.id==="duel"&&this.globalCompositeOperation==="hard-light")m.shockHit=(m.shockHit??0)+1;if(image.width===113&&image.height===1283&&this.canvas.id==="duel"&&this.globalCompositeOperation==="lighter")m.shockAttached=(m.shockAttached??0)+1;if(image.width===77&&image.height===269&&image instanceof OffscreenCanvas&&this.canvas.id==="duel")m.shockTint=(m.shockTint??0)+1;if(image.width===102&&image.height===64&&this.canvas.width===110)m.portrait=true;return orig.call(this,image,...a);};
 },{art:spec.art,jArt:spec.jArt});
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),hitRows:window.bvnStockTrainingFightEvidence?.rows?.filter(r=>r.contacts?.length)??[],pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
 async function wait(fn,label,step=22){for(let elapsed=0;elapsed<14300;elapsed+=step){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(step);await sleep(4);}const w=await read();throw Error(label+" "+JSON.stringify({s:w.s?.stage,ids:w.s?.seats?.map(x=>[x.id,x.frame]),loading:w.s?.loading,events:w.s?.events?.slice(-5),notice:w.notice,t:w.t?.phase,f:w.f}));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
 const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 let w=await wait(w=>w.t?.boot?.button&&Math.abs(w.t.boot.panelY-100)<.001,"UPDATE",mayuriLanding||mayuriJ2||mayuriJ3||mayuriDownJ||fighter==="mayuri"&&["j2","j3","down-j"].includes(missing)?5:22);await mid(w.t.boot.button);
 const titleGeneration=(await wait(w=>w.t.titleInput,"title")).t.generation;await tap(396,300);w=await wait(w=>w.t.menuInput,"menu");
 let row=w.t.rows.find(r=>r.key==="training");await mid(row);await p.clock.runFor(260);row=(await read()).t.rows.find(r=>r.key==="training");await mid(row);
 if(xzAirDashMissing){
  const fail=await wait(w=>w.notice?.includes("暂时无法进入练习"),"Shared #365 missing practice package rejected");
  assert(blocked>0&&!fail.admitted&&!fail.f&&await p.locator("#local-duel-controls").isHidden());
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({missing:"stock-air-dash-fx/air.png",blocked,admitted:false}));
 }else{
 w=await wait(w=>w.s?.stage==="fighter"||w.t?.menuInput&&w.notice?.startsWith("练习素材已准备好"),"stock practice package",fighter==="kenshin"&&(process.env.BVN_KENSHIN_GHOST_CANCEL||process.env.BVN_KENSHIN_GROUND_CHAIN||process.env.BVN_KENSHIN_DOWN_J||process.env.BVN_KENSHIN_UP_J||process.env.BVN_KENSHIN_GROUND_U||process.env.BVN_KENSHIN_DOWN_U||process.env.BVN_KENSHIN_DOWN_J_GRANTS||process.env.BVN_KENSHIN_UP_U||process.env.BVN_KENSHIN_FLOOR_DASH||process.env.BVN_KENSHIN_J3_JUMP||process.env.BVN_KENSHIN_FLOOR_DIRECTION||process.env.BVN_KENSHIN_THROW1||process.env.BVN_KENSHIN_THROW2||process.env.BVN_KENSHIN_SUPER_BISHA||process.env.BVN_KENSHIN_WANKAI||process.env.BVN_KENSHIN_GROUND_GHOST)?5:22);
 if(!w.s)await mid(w.t.rows.find(r=>r.key==="training"));
 await wait(w=>w.s?.stage==="fighter"&&w.s.inputReady,"fighters");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1");
 await tap(...spec.tap);await wait(w=>w.s.seats[1].slot===spec.slot,"P2 original rival focus");
 if(!(await read()).s.seats[1].frame)await tap(...spec.tap);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo",fighter]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing rooftop rival asset admitted");
  const expected=missing==="bgm"?5:1;
  assert(blocked>0);assert.equal(fail.s.loading.completed,expected);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),missing==="bgm"?["ichigo",fighter,"kon","garra","xianshi"]:["ichigo"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&(missing==="bgm"?e.job.kind==="fight-bgm":e.job.id===fighter&&e.job.seat===2)));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.rooftopObserved);assert.equal(paints.ink+paints.actor,0);
  assert(!paints.sounds.includes(spec.soundCount??8064));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:expected,admitted:false}));
 }else{
 w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"six source packages");
 assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo",fighter,"kon","garra","xianshi",null]);
 if(fighter==="konan")assert.deepEqual(w.s.events.find(e=>e.type==="load-complete"&&e.job.kind==="fight-bgm").job.tracks[1],{id:"konan",url:"assets/bgm/naruto.mp3",rate:.7});
 if(fighter==="orochimaru")assert.deepEqual(w.s.events.find(e=>e.type==="load-complete"&&e.job.kind==="fight-bgm").job.tracks[1],{id:"orochimaru",url:"assets/bgm/naruto.mp3",rate:.7});
 if(fighter==="naruto_xianren")assert.deepEqual(w.s.events.find(e=>e.type==="load-complete"&&e.job.kind==="fight-bgm").job.tracks[1],{id:"naruto_xianren",url:"assets/bgm/minren.mp3",rate:1});
 if(fighter==="didala")assert.deepEqual(w.s.events.find(e=>e.type==="load-complete"&&e.job.kind==="fight-bgm").job.tracks[1],{id:"didala",url:"assets/bgm/naruto.mp3",rate:.7});
 if(fighter==="grimmjow")assert.deepEqual(w.s.events.find(e=>e.type==="load-complete"&&e.job.kind==="fight-bgm").job.tracks[1],{id:"grimmjow",url:"assets/bgm/bleach.mp3",rate:.7});
 if(fighter==="aizen")assert.deepEqual(w.s.events.find(e=>e.type==="load-complete"&&e.job.kind==="fight-bgm").job.tracks[1],{id:"aizen",url:"assets/bgm/bleachboss.mp3",rate:1});
 if(fighter==="kenpachi")assert.deepEqual(w.s.events.find(e=>e.type==="load-complete"&&e.job.kind==="fight-bgm").job.tracks[1],{id:"kenpachi",url:"assets/bgm/bleach.mp3",rate:.8});
 if(fighter==="byakuya_wanjie")assert.deepEqual(w.s.events.find(e=>e.type==="load-complete"&&e.job.kind==="fight-bgm").job.tracks[1],{id:fighter,url:"assets/bgm/bleach.mp3",rate:.9});
 if(fighter==="ulquiorra"||fighter==="mayuri")assert.deepEqual(w.s.events.find(e=>e.type==="load-complete"&&e.job.kind==="fight-bgm").job.tracks[1],{id:fighter,url:"assets/bgm/bleachboss.mp3",rate:1});
 if(fighter==="kakashi_sw")assert.deepEqual(w.s.events.find(e=>e.type==="load-complete"&&e.job.kind==="fight-bgm").job.tracks[1],{id:fighter,url:"assets/bgm/naruto.mp3",rate:.7});
 if(fighter==="sasuke_zy")assert.deepEqual(w.s.events.find(e=>e.type==="load-complete"&&e.job.kind==="fight-bgm").job.tracks[1],{id:fighter,url:"assets/bgm/sasuke.mp3",rate:1});
 if(fighter==="soifon")assert.deepEqual(w.s.events.find(e=>e.type==="load-complete"&&e.job.kind==="fight-bgm").job.tracks[1],{id:fighter,url:"assets/bgm/bleach.mp3",rate:.7});
 if(fighter==="byakuya")assert.deepEqual(w.s.events.find(e=>e.type==="load-complete"&&e.job.kind==="fight-bgm").job.tracks[1],{id:"byakuya",url:"assets/bgm/bleach.mp3",rate:.7});
 if(["renji","ikkaku"].includes(fighter))assert.deepEqual(w.s.events.find(e=>e.type==="load-complete"&&e.job.kind==="fight-bgm").job.tracks[1],{id:fighter,url:"assets/bgm/bleach.mp3",rate:.7});
 if(fighter==="chad")assert.deepEqual(w.s.events.find(e=>e.type==="load-complete"&&e.job.kind==="fight-bgm").job.tracks[1],{id:"chad",url:"assets/bgm/bleach.mp3",rate:.7});
 if(["ichigo_zero","ichigo_wanjie","ichigo_xuhua_half","ichigo_neixu"].includes(fighter))assert.deepEqual(w.s.events.find(e=>e.type==="load-complete"&&e.job.kind==="fight-bgm").job.tracks[1],{id:fighter,url:"assets/bgm/ichigo.mp3",rate:1});
 if(fighter==="madara")assert.deepEqual(w.s.events.find(e=>e.type==="load-complete"&&e.job.kind==="fight-bgm").job.tracks[1],{id:"madara",url:"assets/bgm/narutoboss.mp3",rate:1});
 if(fighter==="pain")assert.deepEqual(w.s.events.find(e=>e.type==="load-complete"&&e.job.kind==="fight-bgm").job.tracks[1],{id:"pain",url:"assets/bgm/naruto.mp3",rate:.7});
 if(fighter==="jiraiya")assert.deepEqual(w.s.events.find(e=>e.type==="load-complete"&&e.job.kind==="fight-bgm").job.tracks[1],{id:"jiraiya",url:"assets/bgm/naruto.mp3",rate:.7});
 if(fighter==="itachi")assert.deepEqual(w.s.events.find(e=>e.type==="load-complete"&&e.job.kind==="fight-bgm").job.tracks[1],{id:"itachi",url:"assets/bgm/sasuke.mp3",rate:.7});
 if(fighter==="kenshin")assert.deepEqual(w.s.events.find(e=>e.type==="load-complete"&&e.job.kind==="fight-bgm").job.tracks[1],{id:"kenshin",url:"assets/bgm/bleachboss.mp3",rate:1});
 w=await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"original training");assert.equal(w.f.p2.id,fighter);assert.equal(w.f.p2.frame,1);
 assert.equal(await p.locator('#local-duel-controls [data-key="Numpad3"]').isHidden(),!["kenshin","konan","didala","obito","renji","chad","sasuke_xz","ichigo_zero","ichigo_neixu","gaara"].includes(fighter));
 await p.keyboard.down("ArrowLeft");await wait(w=>w.f?.p2.pose==="walk","keyboard rooftop rival walk");await p.keyboard.up("ArrowLeft");
 await wait(w=>w.f.p2.pose==="idle","settled after walk");
 const start=(await read()).f.p2.x;
 const cdp=await c.newCDPSession(p),hold=async(key,ms)=>{
  const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:4}]});
  await p.clock.runFor(ms);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 };
 if(fighter==="ulquiorra"){
  await p.keyboard.down("ArrowLeft");
  await wait(w=>w.f.p2.frame===16,"source walk stop F16");
  const x=(await read()).f.p2.x,begin=(await read()).f.tick;
  await p.clock.runFor(180);const end=await read();
  assert(end.f.p2.x<x&&end.f.p2.frame===16&&end.f.p2.vecX===-12);
  const stopped=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),begin);
  assert(stopped.length>4&&stopped.every(r=>r.p2.frame===16));
  await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","walk released");
 }
 await hold("ArrowLeft",300);await wait(w=>w.f.p2.pose==="idle","touch walk");assert((await read()).f.p2.x<start);
 await hold("Numpad2",120);await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<570,"touch jump");await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"rooftop rival land");
 assert(await p.evaluate(([a,b])=>bvnStockTrainingFightEvidence.rows.some(r=>r.p2.frame===a||r.p2.frame===b),spec.jump),"rooftop original jump frames");
 await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<31,"approach");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.x-w.f.p1.x<35&&w.f.p2.facing===-1&&w.f.p1.facing===1,"near standing");
 if(process.env.BVN_ROOFTOP_SCREENSHOT)await p.screenshot({path:process.env.BVN_ROOFTOP_SCREENSHOT});
 const konanIntro=fighter==="konan"?await p.evaluate(()=>bvnStockTrainingFightEvidence.rows):[];
 if(fighter==="konan"&&process.env.BVN_KONAN_SUPER_BISHA){const {verifyKonanSuperBisha}=await import("./helpers/konan-super-bisha.mjs");await verifyKonanSuperBisha({p,cdp,wait,read});}
 else if(fighter==="konan"&&process.env.BVN_KONAN_AIR_BISHA){const {verifyKonanAirBisha}=await import("./helpers/konan-air-bisha.mjs");await verifyKonanAirBisha({p,cdp,wait,read});}
 else if(fighter==="konan"&&process.env.BVN_KONAN_UP_BISHA){const {verifyKonanUpperBisha}=await import("./helpers/konan-up-bisha.mjs");await verifyKonanUpperBisha({p,cdp,wait,read});}
 else if(fighter==="konan"&&process.env.BVN_KONAN_BISHA){const {verifyKonanBisha}=await import("./helpers/konan-bisha.mjs");await verifyKonanBisha({p,cdp,wait,read});}
 else if(fighter==="konan"&&process.env.BVN_KONAN_THROWS){const {verifyKonanThrows}=await import("./helpers/konan-throws.mjs");await verifyKonanThrows({p,cdp,wait,read});}
 else if(fighter==="konan"&&process.env.BVN_KONAN_AIR_GHOST){const {verifyKonanAirGhost}=await import("./helpers/konan-air-ghost.mjs");await verifyKonanAirGhost({p,cdp,wait,read});}
 else if(fighter==="konan"&&process.env.BVN_KONAN_AIR_HURT){const {verifyKonanAirHurt}=await import("./helpers/konan-air-hurt.mjs");await verifyKonanAirHurt({p,cdp,wait,read});}
 else if(fighter==="konan"&&process.env.BVN_KONAN_LANDING_J){const {verifyKonanLandingJ}=await import("./helpers/konan-landing-j.mjs");await verifyKonanLandingJ({p,cdp,wait,read});}
 else if(fighter==="konan"&&process.env.BVN_KONAN_AIR_DASH){const {verifyKonanAirDash}=await import("./helpers/konan-air-dash.mjs");await verifyKonanAirDash({p,cdp,wait,read});}
 else if(fighter==="konan"&&process.env.BVN_KONAN_AIR_U){const {verifyKonanAirU}=await import("./helpers/konan-air-u.mjs");await verifyKonanAirU({p,cdp,wait,read});}
 else if(fighter==="konan"&&process.env.BVN_KONAN_AIR_J){const {verifyKonanAirJ}=await import("./helpers/konan-air-j.mjs");await verifyKonanAirJ({p,cdp,wait,read});}
 else if(fighter==="konan"&&process.env.BVN_KONAN_AIR_JUMP){const {verifyKonanAirJump}=await import("./helpers/konan-air-jump.mjs");await verifyKonanAirJump({p,cdp,wait,read});}
 else if(fighter==="konan"&&process.env.BVN_KONAN_GROUND_DROP){const {verifyKonanGroundDrop}=await import("./helpers/konan-ground-drop.mjs");await verifyKonanGroundDrop({p,cdp,wait,read});}
 else if(fighter==="konan"&&process.env.BVN_KONAN_GROUND_GUARD){const {verifyKonanGroundGuard}=await import("./helpers/konan-ground-guard.mjs");await verifyKonanGroundGuard({p,cdp,wait,read});}
 else if(fighter==="konan"&&process.env.BVN_KONAN_GROUND_DASH){const {verifyKonanGroundDash}=await import("./helpers/konan-ground-dash.mjs");await verifyKonanGroundDash({p,cdp,wait,read});}
 else if(fighter==="konan"&&process.env.BVN_KONAN_UP_U){const {verifyKonanUpU}=await import("./helpers/konan-up-u.mjs");await verifyKonanUpU({p,cdp,wait,read});}
 else if(fighter==="konan"&&process.env.BVN_KONAN_DOWN_U_CANCEL){const {verifyKonanDownUCancel}=await import("./helpers/konan-down-u-cancel.mjs");await verifyKonanDownUCancel({p,cdp,wait,read});}
 else if(fighter==="konan"&&process.env.BVN_KONAN_DOWN_U){const {verifyKonanDownU}=await import("./helpers/konan-down-u.mjs");await verifyKonanDownU({p,cdp,wait,read});}
 else if(fighter==="konan"&&process.env.BVN_KONAN_GROUND_U){const {verifyKonanGroundU}=await import("./helpers/konan-ground-u.mjs");await verifyKonanGroundU({p,cdp,wait,read});}
 else if(fighter==="konan"&&process.env.BVN_KONAN_UP_J_JUMP){const {verifyKonanUpJJump}=await import("./helpers/konan-up-j-jump.mjs");await verifyKonanUpJJump({p,cdp,wait,read});}
 else if(fighter==="konan"&&process.env.BVN_KONAN_UP_J){const {verifyKonanUpJ}=await import("./helpers/konan-up-j.mjs");await verifyKonanUpJ({p,cdp,wait,read});}
 else if(fighter==="konan"&&process.env.BVN_KONAN_DOWN_FOLLOW){const {verifyKonanDownFollow}=await import("./helpers/konan-down-follow.mjs");await verifyKonanDownFollow({p,cdp,wait,read});}
 else if(fighter==="konan"&&process.env.BVN_KONAN_DOWN_J){const {verifyKonanDownJ}=await import("./helpers/konan-down-j.mjs");await verifyKonanDownJ({p,cdp,wait,read});}
 else if(fighter==="konan"&&process.env.BVN_KONAN_J3){const {verifyKonanJ3}=await import("./helpers/konan-j3.mjs");await verifyKonanJ3({p,cdp,wait,read});}
 else if(fighter==="konan"&&process.env.BVN_KONAN_J2){const {verifyKonanJ2}=await import("./helpers/konan-j2.mjs");await verifyKonanJ2({p,cdp,wait,read});}
 else if(fighter==="temari"&&process.env.BVN_TEMARI_UP_J){const {verifyTemariUpJ}=await import("./helpers/temari-up-j.mjs");await verifyTemariUpJ({p,cdp,wait,read});}
 else if(fighter==="temari"&&process.env.BVN_TEMARI_DOWN_J){const {verifyTemariDownJ}=await import("./helpers/temari-down-j.mjs");await verifyTemariDownJ({p,cdp,wait,read});}
 else if(fighter==="temari"&&process.env.BVN_TEMARI_J2){const {verifyTemariJ2}=await import("./helpers/temari-j2.mjs");await verifyTemariJ2({p,cdp,wait,read,third:process.env.BVN_TEMARI_J2==="3"});}
 else if(airJTest){
  const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),start=(await read()).f.tick;
  await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<565&&w.f.p2.y>540,"Normal keyboard air launch");await p.keyboard.up("Numpad2");
  await p.keyboard.down("Numpad1");
  if(airJMissing){
   await p.clock.runFor(300);await p.keyboard.up("Numpad1");
   await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"Missing air J leaves normal jump");
   const rows=(await trace()).filter(r=>r.tick>=start);assert(blocked>0&&!rows.some(r=>r.p2.active==="xz-air-j"||r.contacts.some(c=>c.id==="tk")));
   await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="candidate-j","Base J remains");await p.keyboard.up("Numpad1");
   await wait(w=>w.hitRows.some(r=>r.contacts.some(c=>c.attacker==="p2"&&c.id==="k1"&&c.sourceFrame===181&&c.hpAfter===980)),"J1 remains verified");
   await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Base recovery");
  }else{
   await wait(w=>w.f.p2.active==="xz-air-j","Real keyboard Air J entered");
   await wait(w=>w.hitRows.some(r=>r.contacts.some(c=>c.id==="tk"&&c.sourceFrame===76&&c.hpBefore===1000&&c.hpAfter===970)),"Original airborne Type9");
   await wait(w=>w.f.p2.frame>=50&&w.f.p2.frame<=59&&w.f.p2.pose==="jump","Air J source F86 returns to fall/land while J held");await p.keyboard.up("Numpad1");
   await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Both original post-shock land and recover");
   const rows=(await trace()).filter(r=>r.tick>=start),hits=rows.flatMap(r=>r.contacts);
   assert.deepEqual(hits.filter(h=>h.attacker==="p2").map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter]),[["tk",76,1000,970]]);
   assert(rows.some(r=>r.p2.frame===50&&r.p2.pose==="jump"));assert(rows.some(r=>r.xzAirJ?.effects.some(e=>e.source===701)));assert(rows.some(r=>r.xzAirJ?.attached?.tinted));assert(rows.some(r=>r.xzAirJ?.attached?.finished));assert(!rows.some(r=>r.p1.actionState===22));
   await wait(w=>w.f.p1.hp===1000,"Original Mode40 HP restore");
   await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x-w.f.p1.x>245,"Prepare far air whiff");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","Far standing");
   const far=(await read()).f.tick;await hold("Numpad2",110);await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<550,"Touch K source air");
   const r=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox(),left=await p.locator('#local-duel-controls [data-key="ArrowLeft"]').boundingBox();assert(r&&left);
   const farX=(await read()).f.p2.x;
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:5,x:r.x+r.width/2,y:r.y+r.height/2},{id:6,x:left.x+left.width/2,y:left.y+left.height/2}]});
   const air=await wait(w=>w.f.p2.frame===76||w.f.p2.frame===77,"Touch left+J real air strike");assert(air.f.p2.x<farX-40&&air.f.p2.facing===1,"Source air move does not change facing");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
   await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"Touch J source fall/land");assert(!(await trace()).filter(r=>r.tick>=far).some(r=>r.contacts.length));
   await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<35,"Return close for Ichigo response");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","Close again");
  }
 }else if(chainTest){
  const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
  const begin=(await read()).f.tick;
  await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="candidate-j","keyboard real J");
  if(chainMissing){
   await wait(w=>w.f.p2.frame===188,"Missing chain should proceed independent J1");
   await p.keyboard.up("Numpad1");
   await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","independent source recovery");
   assert(blocked>0);assert(!(await trace()).filter(r=>r.tick>=begin).some(r=>r.p2.frame>=205&&r.p2.frame<=225));
   assert.deepEqual((await trace()).filter(r=>r.tick>=begin).flatMap(r=>r.contacts).map(h=>[h.id,h.sourceFrame,h.hpAfter]),[["k1",181,980]]);
   console.log(JSON.stringify({chainMissing:true,blocked,baseJ1:true}));
  }else{
   await wait(w=>w.f.p2.frame===205||w.f.p2.frame===206,"Held J must consume F185 grant");
   await wait(w=>w.f.p2.frame===237||w.f.p2.frame===238,"Held J must consume F213 grant");
   if(j4Test&&!j4Missing){await wait(w=>w.f.p2.frame===274||w.f.p2.frame===275,"J4 cancel at F247");}
   if(j4Missing)await wait(w=>w.f.p2.frame===252,"Missing J4 keeps J3 end");
   if(j5Test&&!j5Missing)await wait(w=>w.f.p2.frame===316||w.f.p2.frame===317,"J5 cancel at F283");
   if(j5Missing)await wait(w=>w.f.p2.frame===293,"Missing J5 keeps J4 end");
   await p.keyboard.up("Numpad1");
   await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","combo original end");
   const hits=(await trace()).filter(r=>r.tick>=begin).flatMap(r=>r.contacts);
   assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter]),[["k1",181,1000,980],["k2",209,980,960],["k3",241,960,920],...(j4Test&&!j4Missing?[["k4",278,920,860]]:[]),...(j5Test&&!j5Missing?[["k5",3,860,780]]:[])]);
   if(j4Test&&!j4Missing){const rows=(await trace()).filter(r=>r.tick>=begin);assert(rows.some(r=>r.p1.pose==="hurt"&&r.p1.y<550&&r.p1.actionState===21));assert(rows.some(r=>r.xzJ4?.effects?.some(m=>m.source===507)));if(!j5Test||j5Missing)assert(!rows.some(r=>r.p1.actionState===22));assert.deepEqual(hits.find(h=>h.id==="k4").hurtVelocity,{x:-8,y:-13});}
   if(j5Test&&!j5Missing){const rows=(await trace()).filter(r=>r.tick>=begin),h=hits.at(-1);assert.equal(h.detachedSymbol,166);assert.deepEqual(h.hurtVelocity,{x:-8,y:-11});
    assert(rows.some(r=>r.p2.frame===320&&r.xzJ5?.shots?.[0]?.frame===2));assert(rows.some(r=>r.p2.frame===321&&r.xzJ5?.shots?.[0]?.frame===3&&r.contacts.some(c=>c.id==="k5")));
    assert(rows.some(r=>r.xzJ5?.attached?.tinted&&r.p1.actionState===22));for(const f of [790,795,805,814,823])assert(rows.some(r=>r.p1.frame===f),"missing original Ichigo fly recovery "+f);
    assert(rows.some(r=>r.xzJ5?.effects.some(e=>e.source===825)));assert.deepEqual(rows.at(-1).xzJ5?.shots,[]);
   }
   if(j5Missing){assert(blocked>0);assert(!(await trace()).filter(r=>r.tick>=begin).some(r=>r.p2.frame>=316&&r.p2.frame<=339));}
   if(j4Missing){assert(blocked>0);assert(!(await trace()).filter(r=>r.tick>=begin).some(r=>r.p2.frame>=274&&r.p2.frame<=300));}
   await wait(w=>w.f.p1.hp===1000,"Training original HP recovery");
   // Actual touched neutral J from reverse facing: all three source actions must
   // still animate, with no contact on the enemy behind.
   await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk","Touch reverse preparation");await p.keyboard.up("ArrowRight");
   await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.facing===1,"Reverse idle");
   const touchBefore=(await read()).f.tick;
   const r=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();assert(r);
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:5,x:r.x+r.width/2,y:r.y+r.height/2}]});
   await wait(w=>w.f.p2.frame===205||w.f.p2.frame===206,"Touch reverse J2");
   await wait(w=>w.f.p2.frame===237||w.f.p2.frame===238,"Touch reverse J3");
   if(j4Test&&!j4Missing)await wait(w=>w.f.p2.frame===274||w.f.p2.frame===275,"Touch reverse J4");
   if(j5Test&&!j5Missing)await wait(w=>w.f.p2.frame===316||w.f.p2.frame===317,"Touch reverse J5");
   await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
   await wait(w=>w.f.p2.pose==="idle","Touch reverse recovers");
   assert(!(await trace()).filter(r=>r.tick>=touchBefore).some(r=>r.contacts.length));
   // Source W+J cannot take the ordinary J2 grant, even when held across it.
   await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame>=179&&w.f.p2.frame<=182,"Fresh J1");
   const veto=(await read()).f.tick;await p.keyboard.down("ArrowUp");
   await wait(w=>w.f.p2.frame===188,"W+J veto keeps original J1");
   await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowUp");await wait(w=>w.f.p2.pose==="idle","Veto recovers");
   assert(!(await trace()).filter(r=>r.tick>=veto).some(r=>r.p2.frame>=205&&r.p2.frame<=225));
   await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.facing===-1,"Prepare facing");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","Prepare counter");
   const audio=await p.evaluate(()=>rooftopObserved.formats);
   for(const f of [[44100,1,8064],[11025,1,2044],[11025,2,4130],[22050,1,7423]])assert(audio.some(v=>v.join()===f.join()),"Missing exact combo PCM "+f);
   console.log(JSON.stringify({chain:true,keyboardHits:hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter]),reverseTouchWhiff:true,wVeto:true,pcm:audio.filter(v=>[[44100,1,8064],[11025,1,2044],[11025,2,4130],[22050,1,7423]].some(f=>f.join()===v.join()))}));
  }
 }else if(fighter==="madara"&&(process.env.BVN_MADARA_J2||process.env.BVN_MADARA_J3||process.env.BVN_MADARA_J4)){const {verifyMadaraJ2}=await import("./helpers/madara-ground-j2.mjs");await verifyMadaraJ2({p,wait,read,hold,third:!!process.env.BVN_MADARA_J3,fourth:!!process.env.BVN_MADARA_J4});await wait(w=>w.f.p1.pose==="idle","Madara chained victim real recovery");
 }else{
 await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="candidate-j","keyboard real J");await p.keyboard.up("Numpad1");
 await wait(w=>w.hitRows.some(r=>r.contacts.some(c=>c.attacker==="p2"&&c.hitVO.power===spec.power&&spec.hit.includes(c.sourceFrame)&&c.hpBefore===1000&&c.hpAfter===1000-spec.power)&&r.p1.hp===1000-spec.power),"real rooftop rival hit");
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","J source return and Ichigo recover");
 }
 if((j5Test||fighter==="madara"&&process.env.BVN_MADARA_J4)&&(await read()).f.p1.y<570){
  await p.keyboard.down("d");await wait(w=>w.f.p1.y===570,"Walk off roof to ground");await p.keyboard.up("d");await wait(w=>w.f.p1.pose==="idle","Land before counter");
 }
 if(fighter==="konan"){const audio=await p.evaluate(()=>rooftopObserved.formats);assert(!audio.some(f=>f[0]===44100&&f[1]===2&&[13824,16128].includes(f[2])),"Konan source motion has no footsteps");}
 if(fighter==="madara"&&process.env.BVN_MADARA_J4){
  const c0=(await read()).f;const dir=c0.p2.x<c0.p1.x?"a":"d";
  if(Math.abs(c0.p2.x-c0.p1.x)>24||c0.p1.facing!==Math.sign(c0.p2.x-c0.p1.x)){
   await p.keyboard.down(dir);await wait(w=>w.f.p1.y===570&&Math.abs(w.f.p2.x-w.f.p1.x)<25&&w.f.p1.facing===Math.sign(w.f.p2.x-w.f.p1.x),"P1 actual same-height approach after J4 roof/cross",5);await p.keyboard.up(dir);
  }
  await wait(w=>w.f.p1.y===570&&w.f.p1.pose==="idle"&&w.f.p1.facing===Math.sign(w.f.p2.x-w.f.p1.x)&&Math.abs(w.f.p2.x-w.f.p1.x)<30,"P1 grounded facing real counter",5);const c1=(await read()).f;console.log(JSON.stringify({madaraCounterReady:{p1:c1.p1,p2:c1.p2}}));
 }
 if((await read()).f.p2.x-(await read()).f.p1.x>39){await p.keyboard.down("d");await wait(w=>w.f.p2.x-w.f.p1.x<39,"P1 close enough");await p.keyboard.up("d");await wait(w=>w.f.p1.pose==="idle","P1 settles");}
 await p.keyboard.down("j");await wait(w=>w.f.p1.pose==="attack","P1 response");await p.keyboard.up("j");
 await wait(w=>w.hitRows.some(r=>r.contacts.some(c=>c.attacker==="p1"&&c.hitVO.power===40&&c.sourceFrame===131&&c.hpBefore===1000&&c.hpAfter===960)&&r.p2.hp===960),"real Ichigo hit on rooftop rival");
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","rooftop rival source hurt recovery");
 if(fighter==="ichigo_wanjie"){
  await wait(w=>w.f.p1.hp===1000&&w.f.p2.hp===1000,"Bankai Mode40 restores");
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===1&&w.f.p2.x-w.f.p1.x>110,"Bankai reverse separate from source rear marker");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","Bankai reverse stand");const before=(await read()).f.tick;
  await hold("Numpad1",100);await wait(w=>w.f.p2.pose==="idle","Bankai reverse touch J returns");
  const miss=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
  assert(miss.some(r=>r.p2.frame===148)&&!miss.some(r=>r.contacts.length));
  await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<31,"Bankai touch approach");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","Bankai touch ready");
  const touch=(await read()).f.tick;await hold("Numpad1",100);
  await wait(w=>w.hitRows.some(r=>r.tick>=touch&&r.contacts.some(h=>h.attacker==="p2"&&[148,149].includes(h.sourceFrame)&&h.hpBefore===1000&&h.hpAfter===970)),"Bankai genuine touch 30 hit");
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Bankai touch recovery");
 }
 if(fighter==="ichigo_xuhua_half"){
  await wait(w=>w.f.p1.hp===1000&&w.f.p2.hp===1000,"Half-hollow Mode40 restores");
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===1&&w.f.p2.x-w.f.p1.x>110,"Half-hollow reverse separate from source rear marker");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","Half-hollow reverse stand");const before=(await read()).f.tick;
  await hold("Numpad1",100);await wait(w=>w.f.p2.pose==="idle","Half-hollow reverse touch J returns");
  const miss=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
  assert(miss.some(r=>r.p2.frame===152)&&!miss.some(r=>r.contacts.length));
  await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<31,"Half-hollow touch approach");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","Half-hollow touch ready");
  const touch=(await read()).f.tick;await hold("Numpad1",100);
  await wait(w=>w.hitRows.some(r=>r.tick>=touch&&r.contacts.some(h=>h.attacker==="p2"&&[152,153].includes(h.sourceFrame)&&h.hpBefore===1000&&h.hpAfter===970)),"Half-hollow genuine touch 30 hit");
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Half-hollow touch recovery");
 }
 if(fighter==="ichigo_neixu"){
  await wait(w=>w.f.p1.hp===1000&&w.f.p2.hp===1000,"Inner-hollow Mode40 restores");
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===1&&w.f.p2.x-w.f.p1.x>110,"Inner-hollow reverse separate from source rear marker");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","Inner-hollow reverse stand");const before=(await read()).f.tick;
  await hold("Numpad1",100);await wait(w=>w.f.p2.pose==="idle","Inner-hollow reverse touch J returns");
  const miss=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
  assert(miss.some(r=>r.p2.frame===177)&&!miss.some(r=>r.contacts.length));
  await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<31,"Inner-hollow touch approach");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","Inner-hollow touch ready");
  const touch=(await read()).f.tick;await hold("Numpad1",100);
  await wait(w=>w.hitRows.some(r=>r.tick>=touch&&r.contacts.some(h=>h.attacker==="p2"&&[177,178].includes(h.sourceFrame)&&h.hpBefore===1000&&h.hpAfter===970)),"Inner-hollow genuine touch 30 hit");
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Inner-hollow touch recovery");
 }
 if(fighter==="kenshin"){
  await wait(w=>w.f.p1.hp===1000&&w.f.p2.hp===1000,"Kenshin Mode40 restores");
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===1&&w.f.p2.x-w.f.p1.x>110,"Kenshin reverse separate from source rear marker");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","Kenshin reverse stand");const before=(await read()).f.tick;
  await hold("Numpad1",100);await wait(w=>w.f.p2.pose==="idle","Kenshin reverse touch J returns");
  const miss=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
  assert(miss.some(r=>r.p2.frame===158)&&!miss.some(r=>r.contacts.length));
  await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<31,"Kenshin touch approach");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","Kenshin touch ready");
  const touch=(await read()).f.tick;await hold("Numpad1",100);
  await wait(w=>w.hitRows.some(r=>r.tick>=touch&&r.contacts.some(h=>h.attacker==="p2"&&[158,159].includes(h.sourceFrame)&&h.hpBefore===1000&&h.hpAfter===980)),"Kenshin genuine touch 20 hit");
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Kenshin touch recovery");
 }
 if(fighter==="ichigo_zero"){
  await wait(w=>w.f.p1.hp===1000&&w.f.p2.hp===1000,"Both original Mode40 restores");
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===1,"Zero form reverse direction");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","Original reverse stand");const before=(await read()).f.tick;
  await hold("Numpad1",100);await wait(w=>w.f.p2.pose==="idle","Zero source reverse touch J1 returns");
  const miss=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
  assert(miss.some(r=>r.p2.frame===102)&&!miss.some(r=>r.contacts.length));
  await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<31,"Zero touch hit approach");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","Zero touch hit ready");
  const touch=(await read()).f.tick;await hold("Numpad1",100);
  await wait(w=>w.hitRows.some(r=>r.tick>=touch&&r.contacts.some(h=>h.attacker==="p2"&&h.sourceFrame===102&&h.hpBefore===1000&&h.hpAfter===960)),"True Zero touch 40 hit");
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Original Zero touch hit and recovery");
 }
 if(fighter==="konan"){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk","Konan reverse direction");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","Konan reverse stand");const before=(await read()).f.tick;
  await hold("Numpad1",100);await wait(w=>w.f.p2.pose==="idle","Konan reverse touch source J return");
  const after=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
  assert(after.some(r=>r.p2.frame===163));assert(after.some(r=>r.p2.frame===175));assert(!after.some(r=>r.contacts.length),"reverse original J must whiff");
 }
 if(fighter==="orochimaru"){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk","Orochi reverse direction");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","Orochi reverse stand");
  const before=(await read()).f.tick;await hold("Numpad1",90);
  await wait(w=>w.f.p2.frame===174,"Orochi F174 endAct");
  await wait(w=>w.f.p2.pose==="idle","Orochi reverse touch return");
  const after=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
  assert(after.some(r=>r.p2.frame===166||r.p2.frame===167));assert(!after.some(r=>r.contacts.length),"reverse source J must whiff");
 }
 if(fighter==="sasuke_zy"||fighter==="kakashi_sw"||fighter==="soifon"||fighter==="ulquiorra"||fighter==="aizen"||fighter==="mayuri"||fighter==="byakuya_wanjie"||fighter==="kenpachi"){
  // Original k1 extends 39.4px behind the facing origin. Near reverse
  // must not be mislabeled a whiff; move beyond that rear reach first.
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.x-w.f.p1.x>62,"Kenpachi reverse beyond source rear reach");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","Kenpachi far stand");
  const before=(await read()).f.tick;
  await hold("Numpad1",100);
  await wait(w=>w.f.p2.pose==="idle","Kenpachi reverse touch J returns standing");
  const after=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
  assert(after.some(r=>r.p2.frame===spec.hit[0]));assert(!after.some(r=>r.contacts.length),"far reverse Kenpachi J must whiff");
  await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<31,"Kenpachi reapproach");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.x-w.f.p1.x<35&&w.f.p2.facing===-1&&w.f.p1.facing===1,"Kenpachi near stand");
 }
 if(fighter==="byakuya"){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk","Byakuya reverse direction");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","Byakuya reverse stand");
  const before=(await read()).f.tick;
  await hold("Numpad1",100);
  await wait(w=>w.f.p2.pose==="idle","Byakuya reverse touch J returns standing");
  const after=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
  assert(after.some(r=>r.p2.frame===133));assert(!after.some(r=>r.contacts.length),"reverse Byakuya J must whiff");
 }
 if(fighter==="obito"){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk","Obito reverse direction");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","Obito reverse stand");
  const before=(await read()).f.tick;
  await hold("Numpad1",100);
  await wait(w=>w.f.p2.pose==="idle","Obito reverse touch J returns standing");
  const after=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
  assert(after.some(r=>r.p2.frame===135));assert(!after.some(r=>r.contacts.length),"reverse Obito J must whiff");
  // True Numpad3 and trusted CDP touch both enter the actor-owned phased displacement
  // route. Keep departure away from P1; wall clipping may shorten motion.
  for(const touch of [false,true]){
   const initial=(await read()).f;
   if(touch)await hold("Numpad3",80);else{await p.keyboard.down("Numpad3");await wait(w=>w.f.p2.active==="candidate-dash","keyboard source teleport");await p.keyboard.up("Numpad3");}
   await wait(w=>w.f.p2.active==="candidate-dash","source teleport visible");
   await wait(w=>w.f.p2.active==="move"&&w.f.p2.pose==="idle","source teleport idle");
   const traces=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),initial.tick);
   const active=traces.filter(r=>r.p2.sourceTeleport);
   assert(active.some(r=>r.p2.frame===38&&r.p2.sourceTeleport.soundFrame===38));
   assert(active.some(r=>r.p2.frame===41&&r.p2.vecX===54));
   assert(active.some(r=>r.p2.frame===45&&r.p2.vecX===0));
   assert(active.some(r=>r.p2.frame===49&&r.p2.sourceTeleport.body));
   assert(active.filter(r=>r.p2.frame<49).every(r=>!r.p2.sourceTeleport.body));
   assert(active.every(r=>!r.p2.sourceTeleport.cross&&!r.p2.sourceTeleport.allowBeHit&&!r.p2.sourceTeleport.applyG));
   assert(active.some(r=>Math.abs(r.p2.energy-(initial.p2.energy-20))<.001));
   assert(traces.at(-1).p2.hp===initial.p2.hp&&traces.at(-1).p1.hp===initial.p1.hp);
  }

 }
 if(fighter==="grimmjow"){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk","Grimmjow reverse direction");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","Grimmjow reverse stand");
  const before=(await read()).f.tick;
  await hold("Numpad1",100);
  await wait(w=>w.f.p2.pose==="idle","Grimmjow reverse touch J returns standing");
  const after=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
  assert(after.some(r=>r.p2.frame===136));assert(!after.some(r=>r.contacts.length),"reverse Grimmjow J must whiff");
 }
 if(fighter==="didala"){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk","Didala reverse direction");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","Didala reverse stand");
  const before=(await read()).f.tick;
  await hold("Numpad1",100);
  await wait(w=>w.f.p2.pose==="idle","Didala reverse touch J returns standing");
  const after=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
  assert(after.some(r=>r.p2.frame===127));assert(!after.some(r=>r.contacts.length),"reverse Didala J must whiff");
  // True Numpad3 and trusted CDP touch both enter the actor-owned white-flash
  // route. Keep departure away from P1; wall clipping may shorten motion.
  for(const touch of [false,true]){
   const initial=(await read()).f;
   if(touch)await hold("Numpad3",80);else{await p.keyboard.down("Numpad3");await wait(w=>w.f.p2.active==="candidate-dash","keyboard source teleport");await p.keyboard.up("Numpad3");}
   await wait(w=>w.f.p2.active==="candidate-dash","source teleport visible");
   await wait(w=>w.f.p2.active==="move"&&w.f.p2.pose==="idle","source teleport idle");
   const traces=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),initial.tick);
   const active=traces.filter(r=>r.p2.sourceTeleport);
   assert(active.some(r=>r.p2.frame===30&&r.p2.sourceTeleport.soundFrame===30));
   assert(active.some(r=>r.p2.frame===33&&r.p2.vecX===60));
   assert(active.some(r=>r.p2.frame===36&&r.p2.vecX===0));
   assert(active.some(r=>r.p2.frame===39&&r.p2.sourceTeleport.body));
   assert(active.filter(r=>r.p2.frame<39).every(r=>!r.p2.sourceTeleport.body));
   assert(active.every(r=>!r.p2.sourceTeleport.cross&&!r.p2.sourceTeleport.allowBeHit&&!r.p2.sourceTeleport.applyG));
   assert(active.some(r=>Math.abs(r.p2.energy-(initial.p2.energy-20))<.001));
   assert(traces.at(-1).p2.hp===initial.p2.hp&&traces.at(-1).p1.hp===initial.p1.hp);
  }

 }
 if(fighter==="grimmjow"){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk","Grimmjow reverse direction");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","Grimmjow reverse stand");
  const before=(await read()).f.tick;
  await hold("Numpad1",100);
  await wait(w=>w.f.p2.pose==="idle","Grimmjow reverse touch J returns standing");
  const after=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
  assert(after.some(r=>r.p2.frame===136));assert(!after.some(r=>r.contacts.length),"reverse Grimmjow J must whiff");
 }
 if(fighter==="ikkaku"){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk","Ikkaku reverse direction");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","Ikkaku reverse stand");
  const before=(await read()).f.tick;
  await hold("Numpad1",100);
  await wait(w=>w.f.p2.pose==="idle","Ikkaku reverse touch J returns standing");
  const after=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
  assert(after.some(r=>r.p2.frame===155));assert(!after.some(r=>r.contacts.length),"reverse Ikkaku J must whiff");
 }
 if(fighter==="toushirou"){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk"&&w.f.p2.x-w.f.p1.x>85,"Toushirou backs away");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","Toushirou faces away");const before=(await read()).f.tick;
  await hold("Numpad1",100);await wait(w=>w.f.p2.pose==="idle","Toushirou reverse touch J ends");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
  assert(rows.some(r=>r.p2.frame===151)&&!rows.some(r=>r.contacts.length));
  await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<35,"return to Ichigo");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","idle");
 }
 if(fighter==="toushirou_wanjie"){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk"&&w.f.p2.x-w.f.p1.x>85,"ToushirouWanjie backs away");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","ToushirouWanjie faces away");const before=(await read()).f.tick;
  await hold("Numpad1",100);await wait(w=>w.f.p2.pose==="idle","ToushirouWanjie reverse touch J ends");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
  assert(rows.some(r=>r.p2.frame===152)&&!rows.some(r=>r.contacts.length));
  await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<35,"return to Ichigo");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","idle");
 }
 if(fighter==="yin"){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk"&&w.f.p2.x-w.f.p1.x>80,"Yin backs away");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","Yin faces away");const before=(await read()).f.tick;
  await hold("Numpad1",100);await wait(w=>w.f.p2.pose==="idle","Yin reverse touch J ends");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
  assert(rows.some(r=>r.p2.frame===153)&&!rows.some(r=>r.contacts.length));
  await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<35,"return to Ichigo");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","idle");
 }
 if(fighter==="orihime"){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk"&&w.f.p2.x-w.f.p1.x>80,"Orihime backs away");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","Orihime faces away");const before=(await read()).f.tick;
  await hold("Numpad1",100);await wait(w=>w.f.p2.pose==="idle","Orihime reverse touch J ends");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
  assert(rows.some(r=>r.p2.frame===371)&&!rows.some(r=>r.contacts.length));
  await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<35,"return to Ichigo");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","idle");
 }
 if(fighter==="naruto_yw"){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk"&&w.f.p2.x-w.f.p1.x>100,"One-tail backs away");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","One-tail faces away");const before=(await read()).f.tick;
  await hold("Numpad1",100);await wait(w=>w.f.p2.pose==="idle","One-tail reverse touch J ends");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
  assert(rows.some(r=>r.p2.frame===135)&&!rows.some(r=>r.contacts.length));
  await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<35,"return to Ichigo");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","idle");
 }
 if(fighter==="obito"){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk"&&w.f.p2.x-w.f.p1.x>80,"Obito backs away");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","Obito faces away");const before=(await read()).f.tick;
  await hold("Numpad1",100);await wait(w=>w.f.p2.pose==="idle","Obito reverse touch J ends");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
  assert(rows.some(r=>r.p2.frame===135)&&!rows.some(r=>r.contacts.length));
  await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<35,"return to Ichigo");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","idle");
 }
 if(fighter==="renji"){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk","Renji reverse direction");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","Renji reverse stand");
  const before=(await read()).f.tick;
  await hold("Numpad1",100);
  await wait(w=>w.f.p2.pose==="idle","Renji reverse touch J returns standing");
  const after=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
  assert(after.some(r=>r.p2.frame===135));assert(!after.some(r=>r.contacts.length),"reverse Renji J must whiff");
 }
 if(fighter==="chad"){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk","Chad reverse direction");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","Chad reverse stand");
  const before=(await read()).f.tick;
  await hold("Numpad1",100);
  await wait(w=>w.f.p2.pose==="idle","Chad reverse touch J returns standing");
  const after=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
  assert(after.some(r=>r.p2.frame===165));assert(!after.some(r=>r.contacts.length),"reverse Chad J must whiff");
 }
 if(fighter==="madara"){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk","Madara reverse direction");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","Madara reverse stand");
  const before=(await read()).f.tick;
  if(process.env.BVN_MADARA_J4){
   const {verifyMadaraJ2}=await import("./helpers/madara-ground-j2.mjs");const near=(await read()).f;assert(near.p1.x>near.p2.x&&near.p1.x-near.p2.x<35&&near.p1.y===near.p2.y&&near.p2.facing===1,"actual right-facing touch target is now near after J4 cross");
   await verifyMadaraJ2({p,wait,read,hold,reverse:true,fourth:true,expectHit:true});await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle","right touch victim recovery");
   await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p1.x-w.f.p2.x>185,"real left retreat creates right-facing far whiff",5);await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","far retreat settles",5);
   await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk","far right-facing physical orientation",5);await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","far right stand",5);const far=(await read()).f;assert(far.p2.facing===1&&far.p1.x-far.p2.x>170);
   await verifyMadaraJ2({p,wait,read,hold,reverse:true,fourth:true,expectHit:false});
  }else{
   if(process.env.BVN_MADARA_J2||process.env.BVN_MADARA_J3){const {verifyMadaraJ2}=await import("./helpers/madara-ground-j2.mjs");await verifyMadaraJ2({p,wait,read,hold,reverse:true,third:!!process.env.BVN_MADARA_J3});}
   else await hold("Numpad1",100);
   await wait(w=>w.f.p2.pose==="idle","Madara reverse touch J returns standing");
   const after=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
   assert(after.some(r=>r.p2.frame===117));assert(!after.some(r=>r.contacts.length),"reverse Madara J must whiff");
  }
 }
 if(fighter==="pain"){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk","Pain reverse direction");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","Pain reverse stand");
  const before=(await read()).f.tick;
  await hold("Numpad1",100);
  await wait(w=>w.f.p2.pose==="idle","Pain reverse touch J returns standing");
  const after=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
  assert(after.some(r=>r.p2.frame===172));assert(!after.some(r=>r.contacts.length),"reverse Pain J must whiff");
 }
 if(fighter==="jiraiya"){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk","Jiraiya reverse direction");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","Jiraiya reverse stand");
  const before=(await read()).f.tick;
  await hold("Numpad1",100);
  await wait(w=>w.f.p2.pose==="idle","Jiraiya reverse touch J returns standing");
  const after=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
  assert(after.some(r=>r.p2.frame===134));assert(!after.some(r=>r.contacts.length),"reverse Jiraiya J must whiff");
 }
 if(fighter==="naruto_xianren"){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk","source reverse direction");await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.pose==="idle","source reverse stand");
  const before=(await read()).f.tick;
  await hold("Numpad1",90);
  await wait(w=>w.f.p2.frame===45||w.f.p2.frame===46,"source reverse touch J must recover 收");
  await wait(w=>w.f.p2.pose==="idle","source reverse touch J returns standing");
  const after=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before);
  assert(after.some(r=>r.p2.frame===148||r.p2.frame===149));assert(after.some(r=>r.p2.frame===45&&r.p2.actionState===0));
  assert(!after.some(r=>r.contacts.length),"reverse source J must whiff");
 }
 const d=await p.evaluate(()=>({rows:window.bvnStockTrainingFightEvidence.rows,hud:window.bvnStockTrainingFightEvidence.hud,obs:window.rooftopObserved}));
 assert(d.hud.draws.some(r=>r.id==="portrait-"+fighter&&r.seat==="p2"));assert(d.obs.actor>0);if(spec.jArt&&(!airJTest||airJMissing))assert(d.obs.ink>0,"Original rival J atlas never painted");assert(d.obs.sounds.includes(spec.soundCount??8064)&&d.obs.sounds.includes(spec.hitSound??16128));
 if(fighter==="ichigo_wanjie"){
  assert(new Set(d.obs.sourceCels).size>=8,"Bankai source motion cels");
  for(const f of [[44100,1,8064],[22050,1,7423],[11025,1,8064],[22050,1,3990]])assert(d.obs.formats.some(v=>v.join()===f.join()),"Missing original Bankai cue "+f);
  assert(d.obs.formats.some(v=>v[0]===44100&&v[1]===2&&[13824,16128].includes(v[2])));
  assert(!d.obs.formats.some(v=>v[0]===22050&&v[1]===1&&[11635,15868].includes(v[2])),"Light J must not play Bankai heavy hurt voice");
  assert(d.obs.bankaiHurt>0&&d.obs.orochJumpFX>0&&d.obs.orochLandFX>0);
  assert(d.rows.some(r=>r.p2.frame===11&&r.p2.vecX===-12));assert(d.rows.some(r=>r.p2.frame===62&&r.p2.vecY===-17));
  assert(d.rows.some(r=>r.p2.frame===146&&Math.abs(r.p2.vecX)===3));assert(d.rows.some(r=>r.p2.frame===151&&r.p2.vecX===0));assert(d.rows.some(r=>r.p2.frame===826)&&d.rows.some(r=>r.p2.frame===833));
 }
 if(fighter==="ichigo_xuhua_half"){
  assert(new Set(d.obs.sourceCels).size>=7,"Half-hollow source motion cels");
  for(const f of [[44100,1,8064],[22050,1,7423],[11025,1,8064],[22050,1,3990]])assert(d.obs.formats.some(v=>v.join()===f.join()),"Missing original Half-hollow cue "+f);
  assert(d.obs.formats.some(v=>v[0]===44100&&v[1]===2&&[13824,16128].includes(v[2])));
  assert(!d.obs.formats.some(v=>v[0]===22050&&v[1]===1&&[11635,15868].includes(v[2])),"Light J must not play Half-hollow heavy hurt voice");
  assert(d.obs.orochJumpFX>0&&d.obs.orochLandFX>0);
  assert(d.rows.some(r=>r.p2.frame===11&&r.p2.vecX===-12));assert(d.rows.some(r=>r.p2.frame===47&&r.p2.vecY===-16));
  assert(d.rows.some(r=>r.p2.frame===150&&Math.abs(Math.abs(r.p2.vecX)-3.6)<1e-8));assert(d.rows.some(r=>r.p2.frame===156&&r.p2.vecX===0));assert(d.rows.some(r=>r.p2.frame===964)&&d.rows.some(r=>r.p2.frame===971));
 }
 if(fighter==="ichigo_neixu"){
  assert(new Set(d.obs.sourceCels).size>=7,"Inner-hollow source motion cels");
  for(const f of [[44100,1,8064],[22050,1,7423],[11025,1,8064],[22050,1,3990]])assert(d.obs.formats.some(v=>v.join()===f.join()),"Missing original Inner-hollow cue "+f);
  assert(d.obs.formats.some(v=>v[0]===44100&&v[1]===2&&[13824,16128].includes(v[2])));
  assert(!d.obs.formats.some(v=>v[0]===22050&&v[1]===1&&[11635,15868].includes(v[2])),"Light J must not play Inner-hollow heavy hurt voice");
  assert(d.obs.orochJumpFX>0&&d.obs.orochLandFX>0);
  assert(d.rows.some(r=>r.p2.frame===12&&r.p2.vecX===-9));assert(d.rows.some(r=>r.p2.frame===52&&r.p2.vecY===-15));
  assert(d.rows.some(r=>r.p2.frame===176&&Math.abs(Math.abs(r.p2.vecX)-4.5)<1e-8));assert(d.rows.some(r=>r.p2.frame===186&&Math.abs(r.p2.vecX)<1e-8));assert(d.rows.some(r=>r.p2.frame===1038)&&d.rows.some(r=>r.p2.frame===1045));
 }
 if(fighter==="kenshin"){
  assert(d.rows.some(r=>r.p2.frame===20&&Math.abs(r.p2.vecX)===12));
  assert(d.rows.some(r=>r.p2.frame===48&&r.p2.vecY===-17));
  assert(d.rows.some(r=>r.p2.frame===158&&Math.abs(r.p2.vecX)===6));
  assert(d.rows.some(r=>r.p2.frame===845)&&d.rows.some(r=>r.p2.frame===852));
  assert(d.rows.some(r=>r.kenshinWalkShadow?.starts>0&&r.kenshinWalkShadow?.paintOrder.length>0));
  assert(d.rows.some(r=>r.kenshinWalkShadow?.starts>0&&!r.kenshinWalkShadow?.active&&r.kenshinWalkShadow?.paintOrder.length===0));
  assert(d.rows.some(r=>r.kenshinWalkShadow?.paintOrder.some(x=>x.alpha>.69&&x.alpha<.71&&x.frame>=10&&x.frame<=20)));
 }
 if(fighter==="ichigo_zero"){
  assert(new Set(d.obs.sourceCels).size>=7,"Original Zero motion cels");
  for(const f of [[44100,1,8064],[22050,1,7423],[11025,1,8064],[22050,1,3990]])assert(d.obs.formats.some(v=>v.join()===f.join()),"Missing original Zero cue "+f);
  assert(d.obs.formats.some(v=>v[0]===44100&&v[1]===2&&[13824,16128].includes(v[2])));
  assert(!d.obs.formats.some(v=>v[0]===22050&&v[1]===1&&[11635,15868].includes(v[2])),"Light J should not play Zero heavy hurt voice");
  assert(d.obs.zeroHurt>0&&d.obs.orochJumpFX>0&&d.obs.orochLandFX>0);
  assert(d.rows.some(r=>r.p2.frame===12&&r.p2.vecX===-7));assert(d.rows.some(r=>r.p2.frame===53&&r.p2.vecY===-15));
  assert(d.rows.some(r=>r.p2.frame===100&&Math.abs(r.p2.vecX)===3.5));assert(d.rows.some(r=>r.p2.frame===604)&&d.rows.some(r=>r.p2.frame===611));
 }
 if(fighter==="konan"){
  assert(d.obs.formats.some(f=>f.join()==="22050,1,5088"),"Missing original Konan #113 PCM");
  assert(konanIntro.some(r=>r.p2.frame===14&&r.p2.vecX===-10));
  assert(konanIntro.some(r=>r.p2.frame===58&&r.p2.vecY===-16));
  assert(d.rows.some(r=>r.p2.frame===946));assert(d.rows.some(r=>r.p2.frame===175));
 }
 if(fighter==="orochimaru"){
  for(const f of [[44100,1,8064],[22050,1,7423],[11025,1,8064],[22050,1,3990]])assert(d.obs.formats.some(v=>v.join()===f.join()),"Missing original Orochi audio "+f);
  assert(d.obs.formats.some(f=>f[0]===44100&&f[1]===2&&[13824,16128].includes(f[2])),"Missing source footsteps");
  assert(d.obs.orochHurt>0&&d.obs.orochJumpFX>0&&d.obs.orochLandFX>0);
  assert(d.rows.some(r=>r.p2.frame===14&&r.p2.vecX===-10));assert(d.rows.some(r=>r.p2.frame===52&&r.p2.vecY===-15));assert(d.rows.some(r=>r.p2.frame===1022));
 }

 if(fighter==="kenpachi"){
  assert(new Set(d.obs.sourceCels).size>=12,"original Kenpachi idle/walk/jump cels");
  assert(d.obs.formats.some(f=>f.join()==="44100,1,8064"));
  assert(!d.obs.formats.some(f=>f.join()==="11025,1,7200"),"light J hit must not request Kenpachi hurt voice");
  assert(d.rows.some(r=>r.p2.frame===12&&r.p2.vecX===-10));assert(d.rows.some(r=>r.p2.frame===48&&r.p2.vecY===-16));
  assert(d.rows.some(r=>r.p2.frame===1060)&&d.rows.some(r=>r.p2.frame===1067));
 }
 if(fighter==="byakuya_wanjie"){
  assert(new Set(d.obs.sourceCels).size>=12);assert(d.obs.formats.some(f=>f.join()==="22050,1,29191"));
  assert(d.rows.some(r=>r.p2.pose==="walk"&&r.p2.vecX===-13));assert(d.rows.some(r=>r.p2.frame===46&&r.p2.vecY===-17));
  assert(d.rows.some(r=>r.p2.frame===954)&&d.rows.some(r=>r.p2.frame===961));
 }
 if(fighter==="kakashi_sw"){
  assert(new Set(d.obs.sourceCels).size>=10);assert(d.obs.formats.some(f=>f.join()==="44100,1,8064"));
  // Each actual J1 entry must play #97 exactly once, including world-only entries.
  const starts=d.obs.formats.filter(f=>f.join()==="22050,1,10944").length;
  const entries=d.rows.filter((r,i)=>r.p2.active==="candidate-j"&&d.rows[i-1]?.p2.active!=="candidate-j").length;assert(entries>=2&&starts===entries,JSON.stringify({starts,entries}));assert(!d.obs.formats.some(f=>f[0]===22050&&f[1]===1&&[14400,18432,73728].includes(f[2])),"light hit must not request dedicated hurt/death sound");
  assert(d.rows.some(r=>r.p2.pose==="walk"&&r.p2.vecX===-12));assert(d.rows.some(r=>r.p2.frame===55&&r.p2.vecY===-16));
  assert(d.rows.some(r=>r.p2.frame===1192)&&d.rows.some(r=>r.p2.frame===1199));
 }
 if(fighter==="sasuke_zy"){
  assert(new Set(d.obs.sourceCels).size>=14);assert(d.obs.formats.some(f=>f.join()==="44100,1,8064"));
  assert(d.obs.formats.some(f=>f.join()==="44100,2,11520"));assert(!d.obs.formats.some(f=>f.join()==="44100,2,23040"),"light hit must not request dedicated hurt sound");
  assert(d.rows.some(r=>r.p2.pose==="walk"&&r.p2.vecX===-10));assert(d.rows.some(r=>r.p2.frame===38&&r.p2.vecY===-15));
  assert(d.rows.some(r=>r.p2.frame===811)&&d.rows.some(r=>r.p2.frame===818));
 }
 if(fighter==="soifon"){
  assert(new Set(d.obs.sourceCels).size>=10);assert(d.obs.formats.some(f=>f.join()==="44100,1,8064"));
  assert(!d.obs.formats.some(f=>f[0]===22050&&f[1]===2&&[6144,7100,7560].includes(f[2])),"light hit must not request dedicated hurt sound");
  assert(d.rows.some(r=>r.p2.pose==="walk"&&r.p2.vecX===-12));assert(d.rows.some(r=>r.p2.frame===59&&r.p2.vecY===-16));
  assert(d.rows.some(r=>r.p2.frame===103)&&d.rows.some(r=>r.p2.frame===110));
 }
 if(fighter==="ulquiorra"){
  assert(new Set(d.obs.sourceCels).size>=8);assert(d.obs.formats.some(f=>f.join()==="44100,1,8064"));
  assert(d.rows.some(r=>r.p2.pose==="walk"&&r.p2.vecX===-12));assert(d.rows.some(r=>r.p2.frame===45&&r.p2.vecY===-15));
  assert(d.rows.some(r=>r.p2.frame===831)&&d.rows.some(r=>r.p2.frame===838));
 }
 if(fighter==="mayuri"){
  assert(new Set(d.obs.sourceCels).size>=10);assert(d.obs.formats.some(f=>f.join()==="44100,1,8064"));
  assert(!d.obs.formats.some(f=>f.join()==="11025,2,6339"),"natural jump freezes F53 then goes directly F58, no F55 cue");
  assert(d.rows.some(r=>r.p2.pose==="walk"&&r.p2.vecX===-6));assert(d.rows.some(r=>r.p2.frame===58&&r.p2.vecY===-15));
  assert(d.rows.some(r=>r.p2.frame===1010)&&d.rows.some(r=>r.p2.frame===1017));
 }
 if(fighter==="byakuya"){
  assert(new Set(d.obs.sourceCels).size>=12,"original Byakuya idle/walk/jump cels");
  assert(d.obs.formats.some(f=>f.join()==="44100,1,8064"));
  assert(d.rows.some(r=>r.p2.frame===12&&r.p2.vecX===-10));assert(d.rows.some(r=>r.p2.frame===51&&r.p2.vecY===-15));
  assert(d.rows.some(r=>r.p2.frame===878)&&d.rows.some(r=>r.p2.frame===885));
  assert(d.obs.orochJumpFX>0&&d.obs.orochLandFX>0);
 }
 if(fighter==="aizen"){
  assert(new Set(d.obs.sourceCellPairs).size>=6,"original Aizen idle/walk/jump atlas cells");
  assert(d.obs.formats.some(f=>f.join()==="44100,1,8064"));
  assert(!d.obs.formats.some(f=>f.join()==="22050,1,6944"),"light J hit must not request Aizen hurt voice");
  assert(d.rows.some(r=>r.p2.frame===12&&r.p2.vecX===-13));assert(d.rows.some(r=>r.p2.frame===58&&r.p2.vecY===-15));
  assert(d.rows.some(r=>r.p2.frame===1464)&&d.rows.some(r=>r.p2.frame===1471));
  assert(d.obs.orochJumpFX>0&&d.obs.orochLandFX>0);
 }
 if(fighter==="didala"){
  assert(new Set(d.obs.sourceCellPairs).size>=8,"original Didala idle/walk/jump atlas cells");
  assert(d.obs.formats.some(f=>f.join()==="44100,1,8064"));
  assert(!d.obs.formats.some(f=>f.join()==="11025,1,3289"),"light J hit must not request Didala hurt voice");
  assert(d.rows.some(r=>r.p2.frame===14&&r.p2.vecX===-10));assert(d.rows.some(r=>r.p2.frame===50&&r.p2.vecY===-16));
  assert(d.rows.some(r=>r.p2.frame===907)&&d.rows.some(r=>r.p2.frame===914));
  assert(d.obs.orochJumpFX>0&&d.obs.orochLandFX>0);
  assert(d.obs.formats.filter(f=>f.join()==="11025,1,7933").length===2,"two native teleport audio cues");
  assert(d.obs.didalaTeleportCells.length>=12&&new Set(d.obs.didalaTeleportCells.map(x=>x.join())).size>=4,"native white flash atlas drawn");
 }
 if(fighter==="grimmjow"){
  assert(new Set(d.obs.sourceCellPairs).size>=8,"original Grimmjow idle/walk/jump cels");
  assert(d.obs.formats.some(f=>f.join()==="44100,1,8064"));
  assert(!d.obs.formats.some(f=>f[0]===22050&&f[1]===1&&[10944,11520].includes(f[2])),"light J hit must not request either Grimmjow hurt voice");
  assert(d.rows.some(r=>r.p2.frame===12&&r.p2.vecX===-12));assert(d.rows.some(r=>r.p2.frame===57&&r.p2.vecY===-15));
  assert(d.rows.some(r=>r.p2.frame===837)&&d.rows.some(r=>r.p2.frame===844));
  assert(d.obs.orochJumpFX>0&&d.obs.orochLandFX>0);
 }
 if(fighter==="ikkaku"){
  assert(new Set(d.obs.sourceCels).size>=12,"original Ikkaku idle/walk/jump cels");
  assert(d.obs.formats.some(f=>f.join()==="44100,1,2778"));
  assert(!d.obs.formats.some(f=>f.join()==="22050,1,7565"),"light J hit must not request Ikkaku hurt voice");
  assert(d.rows.some(r=>r.p2.frame===12&&r.p2.vecX===-11));assert(d.rows.some(r=>r.p2.frame===55&&r.p2.vecY===-15));
  assert(d.rows.some(r=>r.p2.frame===859)&&d.rows.some(r=>r.p2.frame===866));
  assert(d.obs.orochJumpFX>0&&d.obs.orochLandFX>0);
 }
 if(fighter==="toushirou"){
  assert(d.rows.some(r=>r.p2.frame===58&&r.p2.vecY===-16));assert(d.rows.some(r=>r.p2.vecX===-8&&r.p2.pose==="walk"));
  assert(d.rows.some(r=>r.p2.frame===873)&&d.rows.some(r=>r.p2.frame===880));
  assert(d.obs.formats.some(f=>f.join()==="44100,1,8064"));assert(d.obs.orochJumpFX>0&&d.obs.orochLandFX>0);
 }
 if(fighter==="toushirou_wanjie"){
  assert(d.rows.some(r=>r.p2.frame===40&&r.p2.vecY===-18));assert(d.rows.some(r=>r.p2.vecX===-10&&r.p2.pose==="walk"));
  assert(d.rows.some(r=>r.p2.frame===1039)&&d.rows.some(r=>r.p2.frame===1046));
  assert(d.obs.formats.some(f=>f.join()==="44100,1,8064"));assert(d.obs.orochJumpFX>0&&d.obs.orochLandFX>0);
 }
 if(fighter==="yin"){
  assert(d.rows.some(r=>r.p2.frame===55&&r.p2.vecY===-16));assert(d.rows.some(r=>r.p2.vecX===-10&&r.p2.pose==="walk"));
  assert(d.rows.some(r=>r.p2.frame===938)&&d.rows.some(r=>r.p2.frame===945));
  assert(d.obs.formats.some(f=>f.join()==="44100,1,8064"));assert(d.obs.orochJumpFX>0&&d.obs.orochLandFX>0);
  assert(d.rows.some(r=>r.contacts.some(c=>c.attacker==="p2"&&c.hitType===2&&c.hitVO.hitx===5)));
 }
 if(fighter==="orihime"){
  assert(d.rows.some(r=>r.p2.frame===59&&r.p2.vecY===-15));assert(d.rows.some(r=>r.p2.vecX===-6.5&&r.p2.pose==="walk"));
  assert(d.rows.some(r=>r.p2.frame===103)&&d.rows.some(r=>r.p2.frame===110));
  assert(d.obs.formats.some(f=>f.join()==="44100,1,8064"));assert(d.obs.orochJumpFX>0&&d.obs.orochLandFX>0);
  assert(d.rows.some(r=>r.contacts.some(c=>c.attacker==="p2"&&c.hitType===2&&c.hitVO.hitx===2)));
 }
 if(fighter==="naruto_yw"){
  assert(d.rows.some(r=>r.p2.frame===60&&r.p2.vecY===-15));assert(d.rows.some(r=>r.p2.vecX===-10&&r.p2.pose==="walk"));
  assert(d.rows.some(r=>r.p2.frame===801)&&d.rows.some(r=>r.p2.frame===808));
  assert(d.obs.formats.some(f=>f.join()==="44100,1,8064"));assert(d.obs.orochJumpFX>0&&d.obs.orochLandFX>0);
  assert(d.rows.some(r=>r.contacts.some(c=>c.attacker==="p2"&&c.hitType===1&&c.hitVO.hitx===2)));
 }
 if(fighter==="obito"){
  assert.equal(d.obs.sounds.filter(n=>n===17952).length,2,"two authentic F38 dash cues");
  assert(new Set(d.obs.obitoDustCels).size>=4&&new Set(d.obs.obitoDashCels).size>=4,"signed dust and phased actor cels drawn from original atlases");
  assert(d.rows.some(r=>r.p2.frame===61&&r.p2.vecY===-16));assert(d.rows.some(r=>r.p2.vecX===-12&&r.p2.pose==="walk"));
  assert(d.rows.some(r=>r.p2.frame===1042)&&d.rows.some(r=>r.p2.frame===1049));
  assert(d.obs.formats.some(f=>f.join()==="44100,1,8064"));assert(d.obs.orochJumpFX>0&&d.obs.orochLandFX>0);
  assert(d.rows.some(r=>r.contacts.some(c=>c.attacker==="p2"&&c.hitType===2&&c.hitVO.hitx===1)));
 }
 if(fighter==="renji"){
  assert(new Set(d.obs.sourceCels).size>=12,"original Renji idle/walk/jump cels");
  assert(d.obs.formats.some(f=>f.join()==="44100,1,8064"));
  assert(!d.obs.formats.some(f=>f.join()==="44100,2,18432"),"light J hit must not request Renji hurt voice");
  assert(d.rows.some(r=>r.p2.frame===12&&r.p2.vecX===-8));assert(d.rows.some(r=>r.p2.frame===55&&r.p2.vecY===-15));
  assert(d.rows.some(r=>r.p2.frame===1035)&&d.rows.some(r=>r.p2.frame===1042));
  assert(d.obs.orochJumpFX>0&&d.obs.orochLandFX>0);
 }
 if(fighter==="chad"){
  assert(new Set(d.obs.sourceCels).size>=12,"original Chad idle/walk/jump cels");
  assert(d.obs.formats.some(f=>f.join()==="44100,1,8064"));
  assert(d.obs.formats.some(f=>f[0]===44100&&f[1]===2&&[13824,16128].includes(f[2])));
  assert(!d.obs.formats.some(f=>f.join()==="44100,1,13824"),"light J hit must not request Chad hurt voice");
  assert(d.rows.some(r=>r.p2.frame===16&&r.p2.vecX===-6));assert(d.rows.some(r=>r.p2.frame===57&&r.p2.vecY===-15));
  assert(d.rows.some(r=>r.p2.frame===859)&&d.rows.some(r=>r.p2.frame===866));
  assert(d.obs.orochJumpFX>0&&d.obs.orochLandFX>0);
 }
 if(fighter==="madara"){
  assert(new Set(d.obs.sourceCels).size>=10,"original Madara idle/walk/jump cels");
  assert(d.obs.formats.some(f=>f.join()==="44100,1,8064"));
  assert(d.obs.formats.some(f=>f[0]===44100&&f[1]===2&&[13824,16128].includes(f[2])));
  assert(!d.obs.formats.some(f=>f[0]===11025&&f[1]===1&&[4788,5027,6350].includes(f[2])));
  assert(d.rows.some(r=>r.p2.frame===11&&r.p2.vecX===-14));assert(d.rows.some(r=>r.p2.frame===46&&r.p2.vecY===-16));
  assert(d.rows.some(r=>r.p2.frame===935)&&d.rows.some(r=>r.p2.frame===942));
  assert(d.obs.orochJumpFX>0&&d.obs.orochLandFX>0);
 }
 if(fighter==="pain"){
  assert(new Set(d.obs.sourceCels).size>=10,"original Pain retained idle/walk/jump child cels");
  assert(d.obs.formats.some(f=>f.join()==="44100,1,8064"));
  assert(d.obs.formats.some(f=>f.join()==="22050,1,7423"));
  assert(d.obs.formats.some(f=>f[0]===44100&&f[1]===2&&[13824,16128].includes(f[2])));
  assert(!d.obs.formats.some(f=>f.join()==="11025,1,3219"),"light J punish must not play the heavy-victim voice");
  assert(d.rows.some(r=>r.p2.frame===14&&r.p2.vecX===-10));assert(d.rows.some(r=>r.p2.frame===46&&r.p2.vecY===-15));
  assert(d.rows.some(r=>r.p2.frame===1151)&&d.rows.some(r=>r.p2.frame===1158));
  assert(d.obs.orochJumpFX>0&&d.obs.orochLandFX>0);
 }
 if(fighter==="jiraiya"){
  assert(d.obs.clips>0,"masked jump and hurt must actually clip in the live canvas");
  assert(d.obs.formats.some(f=>f.join()==="44100,1,8064"));
  assert(d.obs.formats.some(f=>f[0]===44100&&f[1]===2&&[13824,16128].includes(f[2])));
  assert(!d.obs.formats.some(f=>f.join()==="11025,1,4979"),"light J punish must not play the heavy-victim voice");
  assert(d.rows.some(r=>r.p2.frame===14&&r.p2.vecX===-10));assert(d.rows.some(r=>r.p2.frame===50&&r.p2.vecY===-15));
  assert(d.rows.some(r=>r.p2.frame===1001)&&d.rows.some(r=>r.p2.frame===1008));
 }
 if(fighter==="naruto_xianren"){
  assert(d.obs.formats.some(f=>f.join()==="44100,1,8064"),"Missing source J sound");
  assert(d.obs.formats.some(f=>f[0]===44100&&f[1]===2&&[13824,16128].includes(f[2])),"Missing source footsteps");
  assert(d.rows.some(r=>r.p2.frame===14&&r.p2.vecX===-9));
  assert(d.rows.some(r=>r.p2.frame===55&&r.p2.vecY===-15));
  assert(d.rows.some(r=>r.p2.frame===45&&r.p2.pose==="recover"));
  assert(d.rows.some(r=>r.p2.frame===46&&r.p2.pose==="recover"));
 }
 if(fighter==="itachi"){
  assert(d.obs.formats.some(f=>f.join()==="44100,1,8064"));
  assert(d.obs.formats.some(f=>f.join()==="22050,1,7423"));
  assert(d.obs.formats.some(f=>f[0]===44100&&f[1]===2&&[13824,16128].includes(f[2])),"Missing original footsteps");
  assert(d.rows.some(r=>r.p2.frame===14&&r.p2.vecX===-10));assert(d.rows.some(r=>r.p2.frame===46&&r.p2.vecY===-16));
  assert(new Set(d.obs.ownCells).size>=12,"Original child cels frozen");
 }
 if(fighter==="juggo"){
  for(const format of [[44100,1,8064],[11025,2,8064]])assert(d.obs.formats.some(f=>f.join()===format.join()),"Missing original Juggo J/jump format "+format);
  assert(d.obs.formats.some(f=>f[0]===44100&&f[1]===2&&[13824,16128].includes(f[2])),"Missing source step1–3");
  assert(d.rows.some(r=>r.p2.frame===15&&r.p2.vecX===-7));assert(d.rows.some(r=>r.p2.frame===49&&r.p2.vecY===-14));
 }
 if(chainTest&&!chainMissing)assert(d.obs.chainInk>0,"Original J2/J3 atlas never painted");
 if(j4Test&&!j4Missing){assert(d.obs.j4Ink>0&&d.obs.j4Fx>0);for(const f of [[11025,1,2100],[22050,1,9024]])assert(d.obs.formats.some(v=>v.join()===f.join()));}
 if(j4Missing)assert(!d.obs.j4Ink&&!d.obs.j4Fx);
 if(j5Test&&!j5Missing){assert(d.obs.j5Ink>0&&d.obs.j5Detached>0&&d.obs.j5Fire>0&&d.obs.j5Attached>0&&d.obs.j5Fly>0&&d.obs.j5Down>0);for(const f of [[11025,1,4536],[11025,1,8732],[22050,1,51350]])assert(d.obs.formats.some(v=>v.join()===f.join()),"Missing J5 PCM "+f);}
 if(j5Missing)assert(!d.obs.j5Ink&&!d.obs.j5Fire&&!d.obs.j5Attached);
 if(airJTest&&!airJMissing){assert(d.obs.xzAirJ>0&&d.obs.shockHit>0&&d.obs.shockAttached>0&&d.obs.shockTint>0);for(const f of [[11025,1,5645],[22050,1,17792]])assert(d.obs.formats.some(v=>v.join()===f.join()),"Missing original air J/Type9 sound "+f);}
 if(airJMissing)assert(!d.obs.xzAirJ&&!d.obs.shockHit&&!d.obs.shockAttached);
 if(fighter==="sasuke_xz"&&(!airJTest||airJMissing)){for(const format of [[44100,1,8064],[11025,2,8064],[22050,1,7423]])assert(d.obs.formats.some(f=>f.join()===format.join()),"Missing authored sound format "+format);}
 if(fighter==="renji"&&process.env.BVN_RENJI_GUARD==="1"){const {verifyRenjiGuard}=await import("./verify-renji-guard.mjs");await verifyRenjiGuard({p,cdp,wait,read});}
 if(fighter==="renji"&&process.env.BVN_RENJI_ROOF_SUPER==="1"){const {verifyRenjiRoofSuper}=await import("./verify-renji-roof-super.mjs");await verifyRenjiRoofSuper({p,cdp,wait,read});}
 if(fighter==="renji"&&process.env.BVN_RENJI_SUPER_BISHA==="1"){const {verifyRenjiSuperBisha}=await import("./verify-renji-super-bisha.mjs");await verifyRenjiSuperBisha({p,cdp,wait,read});}
 if(fighter==="renji"&&process.env.BVN_RENJI_UPPER_BISHA==="1"){const {verifyRenjiUpperBisha}=await import("./verify-renji-upper-bisha.mjs");await verifyRenjiUpperBisha({p,cdp,wait,read});}
 if(fighter==="renji"&&process.env.BVN_RENJI_BISHA==="1"){const {verifyRenjiGroundBisha}=await import("./verify-renji-ground-bisha.mjs");await verifyRenjiGroundBisha({p,cdp,wait,read});}
 if(fighter==="renji"&&process.env.BVN_RENJI_THROW2==="1"){const {verifyRenjiThrow2}=await import("./verify-renji-throw2.mjs");await verifyRenjiThrow2({p,cdp,wait,read});}
 if(fighter==="renji"&&process.env.BVN_RENJI_THROW1==="1"){const {verifyRenjiThrow1}=await import("./verify-renji-throw1.mjs");await verifyRenjiThrow1({p,wait,read});}
 if(xzAirUTest){
   await wait(w=>w.f.p1.hp===1000&&w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Ready for original air U");
   const start=(await read()).f.tick,trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
   await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<565&&w.f.p2.y>540,"Original K launch");await p.keyboard.up("Numpad2");
   await p.keyboard.down("Numpad4");
   if(xzAirUMissing){await p.clock.runFor(300);await p.keyboard.up("Numpad4");await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"Missing source U leaves original K landing");
    assert(blocked>0&&!(await trace()).filter(r=>r.tick>=start).some(r=>r.p2.active==="xz-air-u"||r.contacts.some(c=>c.id==="tz")));
    assert(!(await p.evaluate(()=>rooftopObserved)).xzAirUPaints);
   }else{
    await wait(w=>w.f.p2.active==="xz-air-u","Original air U entry");await p.keyboard.up("Numpad4");
    await wait(w=>w.hitRows.some(r=>r.tick>=start&&r.contacts.some(h=>h.id==="tz"&&h.hpBefore===1000&&h.hpAfter===870)),"Air U authentic 130 hit");
    await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Both original heavy-floor recovery");
    const t=(await trace()).filter(r=>r.tick>=start),h=t.flatMap(r=>r.contacts);
    assert.deepEqual(h.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y]),[["tz",108,1000,870,-5,10]]);
    assert(t.some(r=>r.p2.frame===140)&&t.some(r=>r.p2.frame===158));
    assert(t.some(r=>r.xzJ5?.blue>0)&&t.some(r=>r.xzJ5?.stamps>0));
    for(const n of [825,280,246])assert(t.some(r=>r.xzJ5?.effects?.some(e=>e.source===n)));
    assert(t.some(r=>r.p1.frame===795)&&t.filter(r=>r.p1.frame===814).length>=59&&!t.some(r=>r.p1.frame===805));
    const obs=await p.evaluate(()=>rooftopObserved);
    for(const f of [[11025,1,4718],[11025,1,4130],[11025,1,9216],[22050,1,51350],[22050,1,33888]])assert(obs.formats.some(v=>v.join()===f.join()),"Missing exact original PCM "+f);
    assert(obs.xzAirUPaints>0&&obs.xzAirUShadow>0&&obs.j5Fire>0&&obs.j5Attached>0&&obs.j5Down>0);
    await wait(w=>w.f.p1.hp===1000,"Training restored");await p.keyboard.down("ArrowRight");
    await wait(w=>w.f.p2.x-w.f.p1.x>280,"Far reverse position");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","Far idle");
    const far=(await read()).f.tick;await hold("Numpad2",100);await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<550,"Touch K");
    const r=await p.locator('#local-duel-controls [data-key="Numpad4"]').boundingBox();assert(r);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:r.x+r.width/2,y:r.y+r.height/2}]});
    await wait(w=>w.f.p2.active==="xz-air-u","Trusted touch reverse air U");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"Touch U own landing");
    assert(!(await trace()).filter(r=>r.tick>=far).some(r=>r.contacts.length));
    console.log("XZ U",JSON.stringify({hit:h,frames:[...new Set(t.filter(r=>r.p2.active==="xz-air-u").map(r=>r.p2.frame))],victim:[...new Set(t.map(r=>r.p1.frame))],paints:obs.xzAirUPaints,shadow:obs.xzAirUShadow,sounds:obs.formats}));
   }
 }
 if(fighter==="sasuke_xz"&&process.env.BVN_XZ_AIR_CHAIN==="1"){
   await wait(w=>w.f.p1.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle","Chain ready");
   const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),near=(await read()).f.tick;
   await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<29,"Close chain origin");await p.keyboard.up("ArrowLeft");
   await wait(w=>w.f.p2.pose==="idle","Chain close");
   await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<565&&w.f.p2.y>540,"Chain K");await p.keyboard.up("Numpad2");
   await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===76,"Original shock from J");await p.keyboard.up("Numpad1");
   await wait(w=>w.f.p2.frame===82,"Original Air U grant frame 82");await p.keyboard.down("Numpad4");
   await wait(w=>w.f.p2.active==="xz-air-u","J grant enters original U");await p.keyboard.up("Numpad4");
   await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Chain recover");
   const t=(await trace()).filter(r=>r.tick>=near),h=t.flatMap(r=>r.contacts);
   console.log("XZ CHAIN",JSON.stringify(h));
   assert.deepEqual(h.map(c=>[c.id,c.sourceFrame,c.hpBefore,c.hpAfter]),[["tk",76,1000,970],["tz",108,970,840]]);
   assert(t.some(r=>r.p2.frame===82)&&t.some(r=>r.p2.frame===99)&&t.some(r=>r.p2.frame===140));
   await wait(w=>w.f.p1.hp===1000,"Chain restore");
   await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<29,"Late test close");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","Late test idle");
   const rejected=(await read()).f.tick;await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<565&&w.f.p2.y>540,"Late K");await p.keyboard.up("Numpad2");
   await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===76,"Late J hit");await p.keyboard.up("Numpad1");
   await wait(w=>w.f.p2.frame===78,"No grant before F82");await p.keyboard.down("Numpad4");await p.clock.runFor(18);await p.keyboard.up("Numpad4");
   await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Early U tap did not chain");
   const denied=(await trace()).filter(r=>r.tick>=rejected);
   assert(!denied.some(r=>r.p2.active==="xz-air-u")&&denied.flatMap(r=>r.contacts).every(h=>h.id==="tk"));

 }
 if(fighter==="sasuke_xz"&&process.env.BVN_XZ_DOUBLE_JUMP==="1"){
   await wait(w=>w.f.p1.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle","Double jump ready");
   const start=(await read()).f.tick,trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),oldAudio=await p.evaluate(()=>rooftopObserved.formats);
   await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.y<350,"Original second K apex");
   await wait(w=>w.f.p2.frame===56,"No third jump while K held");await p.keyboard.up("Numpad2");
   await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"Original #602 landing F60");
   const rows=(await trace()).filter(r=>r.tick>=start),launch=rows.filter((r,i)=>r.p2.frame===40&&r.p2.vecY===-17&&rows[i-1]?.p2.vecY!==-17);
   assert.equal(launch.length,2);assert(rows.some(r=>r.p2.frame===45)&&rows.some(r=>r.p2.frame===59)&&!rows.some(r=>r.contacts.length));
   const result=await p.evaluate(()=>rooftopObserved),sound=result.formats;
   if(process.env.BVN_XZ_ROOF_DROP==="1"){assert(rows.some(r=>r.narutoJump?.fx?.some(f=>f.key==="launch"))&&rows.some(r=>r.narutoJump?.fx?.some(f=>f.key==="air"))&&rows.some(r=>r.narutoJump?.fx?.some(f=>f.key==="land")));const added=sound.slice(oldAudio.length);assert.equal(added.filter(f=>f.join()==="11025,1,8064").length,2);assert.equal(added.filter(f=>f.join()==="11025,2,8064").length,1);assert.equal(added.filter(f=>f.join()==="22050,1,3990").length,1);assert(result.xzGroundJumpPaint>0&&result.xzAirJumpPaint>0&&result.xzLandPaint>0);}
   console.log("XZ K",JSON.stringify({launch:launch.map(r=>[r.p2.frame,r.p2.y,r.p2.vecY]),apex:Math.min(...rows.map(r=>r.p2.y)),sound}));
 }
 if(fighter==="sasuke_xz"&&process.env.BVN_XZ_UPPER_BISHA==="1"){
   await wait(w=>w.f.p1.hp===1000&&w.f.p2.qi===300&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle","Upper I ready");
   const route=process.env.BVN_XZ_UPPER_BISHA_ROUTE,missing=process.env.BVN_XZ_UPPER_BISHA_MISSING,trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
   if(route==="miss"){await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x-w.f.p1.x>550,"Far bounded position");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","Far idle");await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===-1,"Far face");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","Far face idle");}
   else if(route==="j4"||route==="j5"||route==="steel"){
    await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<26,"Source close");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","Source anchor");
    if(route==="steel"){await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===1,"Steel reverse away");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","Steel anchor");}
    else{await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===(route==="j4"?278:330),"Original chain");await p.keyboard.up("Numpad1");await wait(w=>w.f.p2.frame===(route==="j4"?283:332),"Original WI grant");}
   }else if(route==="wu"){await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad4");await wait(w=>w.f.p2.active==="xz-up-u","True W+U");await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowUp");await wait(w=>w.f.p2.frame===719,"Original WI grant");}
   const start=(await read()).f.tick,audio0=await p.evaluate(()=>rooftopObserved.formats.length);
   if(route==="miss"){const d=await p.locator('#local-duel-controls [data-key="ArrowUp"]').boundingBox(),i=await p.locator('#local-duel-controls [data-key="Numpad5"]').boundingBox();assert(d&&i);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:1,x:d.x+d.width/2,y:d.y+d.height/2},{id:2,x:i.x+i.width/2,y:i.y+i.height/2}]});}
   else{await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad5");}
   if(missing){await p.clock.runFor(180);await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowUp");await p.clock.runFor(600);assert(blocked>0);assert(!(await trace()).filter(r=>r.tick>=start).some(r=>r.p2.active==="xz-upper-bisha"||r.xzJ5?.upperBishaShots?.length));}
   else{
    await wait(w=>w.f.p2.active==="xz-upper-bisha","Original W+I");if(route==="miss")await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else{await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowUp");}
    await wait(w=>w.f.xzJ5?.groundFace!=null,"Original face2");
    if(route==="steel"){await wait(w=>w.f.p2.frame===977,"Steel source boundary");await p.keyboard.down("KeyJ");await wait(w=>w.f.p1.active==="attack"||w.f.p1.frame>=128&&w.f.p1.frame<=140,"True P1 attack");await p.keyboard.up("KeyJ");}
    await wait(w=>w.f.xzJ5?.upperBishaShots?.length,"Original #382");await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.xzJ5?.upperBishaShots?.length,"Original W+I recovery");
    const rows=(await trace()).filter(r=>r.tick>=start),hits=rows.flatMap(r=>r.contacts),obs=await p.evaluate(()=>rooftopObserved),cut=rows.filter(r=>r.xzJ5?.groundFace!=null),shots=rows.flatMap(r=>r.xzJ5?.upperBishaShots??[]);
    console.log("XZ UPPER BISHA",JSON.stringify({route,hits,cut:cut.length,frames:rows.filter((r,i)=>i===0||r.p2.frame!==rows[i-1].p2.frame).map(r=>[r.p2.frame,r.p2.qi,r.xzJ5?.upperBisha?.steel,r.xzJ5?.upperBishaShots?.[0]?.frame]),shot:shots[0],last:shots.at(-1),audio:obs.formats.slice(audio0),face:obs.xzFaceStrip}));
    assert([57,58].includes(cut.length));assert.deepEqual([...new Set(cut.map(r=>r.xzJ5.upperBisha?.frame))],Array.from({length:29},(_,i)=>949+i));assert(cut.slice(1).every(r=>!r.worldRan&&r.p1.frame===cut[0].p1.frame&&r.p2.qi===200));assert(obs.xzFaceStrip>0);
    assert(rows.some(r=>r.p2.frame===978&&r.xzJ5?.upperBisha?.steel));assert(shots.every(q=>q.x===shots[0].x&&q.y===shots[0].y&&q.facing===shots[0].facing));assert.equal(Math.max(...shots.map(s=>s.frame)),86);
    const own=hits.filter(h=>h.detachedSymbol===382);
    if(route==="miss"){assert.equal(own.length,0);assert.equal(rows.at(-1).p1.hp,1000);}
    else if(route==="steel"){const h=hits.find(h=>h.kind==="steel"&&h.target==="p2"),r=rows.find(r=>r.contacts.includes(h));assert(h&&h.hpBefore-h.hpAfter===26&&r.p2.active==="xz-upper-bisha"&&r.p2.energy===84);}
    else if(!route){assert.deepEqual(own.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter]),[["sbs",4,1000,740]]);}
    else if(route==="j4")assert.deepEqual(own.map(h=>[h.id,h.hpBefore,h.hpAfter]),[["sbs",860,600]]);
    else if(route==="j5")assert.equal(own.length,0);
    else if(route==="wu")assert.deepEqual(own.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter]),[["sbs",6,880,620]]);
    for(const f of [[11025,1,13248],[11025,1,15920],[11025,1,15752]])assert(obs.formats.slice(audio0).some(v=>v.join()===f.join()));
   }
 }
 if(fighter==="sasuke_xz"&&(process.env.BVN_XZ_THROW1==="1"||process.env.BVN_XZ_THROW2==="1")){
   const second=process.env.BVN_XZ_THROW2==="1",key=second?"Numpad4":"Numpad1",active=second?"xz-throw2":"xz-throw1",catchId=second?"sh2":"sh1",strikeId=second?"sh22":"sh12";
   await wait(w=>w.f.p1.hp===1000&&w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Throw1 ready");
   const route=process.env[second?"BVN_XZ_THROW2_ROUTE":"BVN_XZ_THROW1_ROUTE"],missing=process.env[second?"BVN_XZ_THROW2_MISSING":"BVN_XZ_THROW1_MISSING"],trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
   if(route==="mirror"){
    await p.keyboard.down("ArrowLeft");await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.y<550,"True jump cross");await p.keyboard.up("Numpad2");await wait(w=>w.f.p2.x<w.f.p1.x-45,"Cross target");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","Cross landing");
    if((await read()).f.p2.y<570){await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.y===570,"Roof floor drop");await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowDown");await wait(w=>w.f.p2.pose==="idle","Floor idle");}
    await p.keyboard.down("ArrowRight");await wait(w=>w.f.p1.x-w.f.p2.x<31,"Mirror catch approach");await p.keyboard.up("ArrowRight");
   }else if(route==="far"){await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x-w.f.p1.x>170,"Far anchor");await p.keyboard.up("ArrowRight");}
   else{await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<31,"Throw1 approach");await p.keyboard.up("ArrowLeft");}
   await wait(w=>w.f.p2.pose==="idle","Throw1 anchor");
   // Returning from walk first reports F1 while cached BDMN is still F13.
   // A ground catch reads the real warmed F1 body, not the previous drawing.
   if(second)await p.clock.runFor(80);
   const t=(await read()).f.tick,audio0=await p.evaluate(()=>rooftopObserved.formats.length);
   const dir=route==="mirror"?"ArrowRight":"ArrowLeft";
   const warmApproach=async()=>{if(second){await wait(w=>w.f.p2.pose==="walk","real directional approach");await p.clock.runFor(80);}};
   if(route==="mirror"){const d=await p.locator('#local-duel-controls [data-key="ArrowRight"]').boundingBox(),j=await p.locator(`#local-duel-controls [data-key="${key}"]`).boundingBox();assert(d&&j);const points=[{id:1,x:d.x+d.width/2,y:d.y+d.height/2},{id:2,x:j.x+j.width/2,y:j.y+j.height/2}];if(second){await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points.slice(0,1)});await warmApproach();}await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});}
   else{await p.keyboard.down(dir);await warmApproach();await p.keyboard.down(key);}
   if(route==="far"||missing){await p.clock.runFor(100);await p.keyboard.up(key);await p.keyboard.up(dir);await wait(w=>w.f.p2.pose==="idle","Unadmitted catch returns");const after=(await trace()).filter(r=>r.tick>=t);assert(!after.some(r=>r.p2.active===active||r.contacts.some(h=>[catchId,strikeId].includes(h.id))));if(second)assert(after.some(r=>r.p2.active==="xz-ground-u"),"unavailable catch retains native U");if(missing)assert(blocked>0);}
   else{
    await wait(w=>w.f.p2.active===active,"Original buffered horizontal catch");if(route==="mirror")await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else{await p.keyboard.up(key);await p.keyboard.up(dir);}
    await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Both throw recovery");
    const rows=(await trace()).filter(r=>r.tick>=t),hits=rows.flatMap(r=>r.contacts),obs=await p.evaluate(()=>rooftopObserved);
    console.log(second?"XZ THROW2":"XZ THROW1",JSON.stringify({route,hits,frames:rows.filter((r,i)=>i===0||r.p2.frame!==rows[i-1].p2.frame||r.p1.frame!==rows[i-1].p1.frame).map(r=>[r.p2.frame,r.p2.x,r.p1.frame,r.p1.hp,r.p1.actionState,r.p1.x,r.p1.y]),audio:obs.formats.slice(audio0)}));
    assert.deepEqual(hits.map(h=>[h.id,h.hitType,h.hpBefore,h.hpAfter]),[[catchId,11,1000,1000],[strikeId,second?7:9,1000,second?850:950]]);assert.equal(Math.abs(hits.at(-1).hurtVelocity.x),second?0:3);if(!second)assert.equal(hits.at(-1).hurtVelocity.x,route==="mirror"?3:-3);
    const h0=rows.findIndex(r=>r.contacts.some(h=>h.id===catchId));let held=0;while(rows[h0+1+held]&&!rows[h0+1+held].worldRan)held++;assert([23,24].includes(held),"Native catch freeze "+held);console.log(second?"XZ THROW2 FREEZE":"XZ THROW1 FREEZE",held);
    for(const f of second?[[44100,2,53525],[22050,1,5344]]:[[11025,1,2044],[11025,1,4130],[22050,1,17792],[22050,1,5344]])assert(obs.formats.slice(audio0).some(v=>v.join()===f.join()));
   }
 }
 if(fighter==="sasuke_xz"&&process.env.BVN_XZ_O){
   const q=await import("./stock-sasuke-o-proof.mjs"),observe=()=>({...rooftopObserved,sounds:rooftopObserved.formats.map(v=>v[2])});
   if(process.env.BVN_XZ_O==="assist")await q.proveSasukeAssist(p,c,read,wait,{guardFrame:1297,observe});
   else if(process.env.BVN_XZ_O==="held"){
    await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x-w.f.p1.x>160,"True empty J anchor");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p1.hp===1000,"Remote owner ready");await q.proveSasukeAssistHeld(p,read,wait,{requireContact:true});
   }
   else if(process.env.BVN_XZ_O==="replace")await q.proveSasukeReplacement(p,c,read,wait,{observe});
   else throw Error("Unknown XZ O scenario");
 }
 if(fighter==="sasuke_xz"&&process.env.BVN_XZ_GUARD==="1"){
   const route=process.env.BVN_XZ_GUARD_ROUTE;
   await wait(w=>w.f.p1.hp===1000&&w.f.p2.hp===1000&&w.f.p2.energy===100&&w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Guard ready");
   if(route==="break"){
    const targetX=(await read()).f.p2.x-241.5;
    await p.keyboard.down("KeyA");await wait(w=>w.f.p1.x<targetX-18,"Guard break P1 anchor");await p.keyboard.up("KeyA");await wait(w=>w.f.p1.pose==="idle"&&w.f.p1.facing===1,"Guard break P1 face");
    for(let i=0;i<5;i++){const dir=i%2?"ArrowRight":"ArrowLeft";await p.keyboard.down(dir);await p.keyboard.down("Numpad3");await wait(w=>w.f.p2.frame===23,"Original spend dash "+i);await p.keyboard.up("Numpad3");await p.keyboard.up(dir);await wait(w=>w.f.p2.pose==="idle","Dash idle "+i);}
    let now=(await read()).f;console.log("XZ GUARD BREAK ANCHOR",JSON.stringify({x:[now.p1.x,now.p2.x],energy:now.p2.energy,faces:[now.p1.facing,now.p2.facing],cooldown:now.p2.energyCooldown}));assert(now.p2.energy<8);
    if(now.p2.x-now.p1.x>29){await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<29,"Break guard close");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","Break guard anchor");}
   }else{await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<30,"Guard close");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","Guard anchor");}
   const t=(await read()).f.tick,trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),audio0=await p.evaluate(()=>rooftopObserved.formats.length);
   await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.active==="guard"&&w.f.p2.guarding&&w.f.p2.frame===1297,"True front hold");if(route==="rear"){await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.frame===1297&&w.f.p2.facing===1&&w.f.p2.guarding,"Guard reface actual");await p.keyboard.up("ArrowRight");}await p.keyboard.down("KeyJ");await wait(w=>w.f.p1.active==="attack","True P1 J");await p.keyboard.up("KeyJ");await wait(w=>w.f.p2.hp===(route==="rear"?960:route==="break"?994:998),"Fist guard contact");await p.keyboard.up("ArrowDown");
   await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Original guard recovery");
   const rows=(await trace()).filter(r=>r.tick>=t),hits=rows.flatMap(r=>r.contacts),obs=await p.evaluate(()=>rooftopObserved);console.log("XZ GUARD",JSON.stringify({hits,frames:rows.filter((r,i)=>i===0||r.p2.frame!==rows[i-1].p2.frame).map(r=>[r.p2.frame,r.p2.energy,r.p2.ownGuard]),audio:obs.formats.slice(audio0)}));
   if(route==="rear"){assert.deepEqual(hits.map(h=>[h.kind,h.hpBefore,h.hpAfter]),[["hit",1000,960]]);assert.equal(rows.at(-1).p2.energy,100);assert(!rows.some(r=>r.xzJ5?.effects?.some(e=>e.source===571)));}else if(route==="break"){assert.deepEqual(hits.map(h=>[h.kind,h.hpBefore,h.hpAfter]),[["break",1000,994]]);assert(hits[0].energyBefore<8&&hits[0].energyAfter===0);assert(rows.some(r=>r.xzJ5?.effects?.some(e=>e.source===679)));}else{assert.deepEqual(hits.map(h=>[h.kind,h.hpBefore,h.hpAfter,h.energyBefore,h.energyAfter]),[["block",1000,998,100,92]]);assert(rows.some(r=>r.p2.frame===1300));assert(rows.some(r=>r.xzJ5?.effects?.some(e=>e.source===571)));assert(obs.formats.slice(audio0).some(f=>f.join()==="22050,1,13824"));}
 }
 if(fighter==="sasuke_xz"&&process.env.BVN_XZ_SUPER==="1"){
   const route=process.env.BVN_XZ_SUPER_ROUTE,missing=process.env.BVN_XZ_SUPER_MISSING,trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
   await wait(w=>w.f.p1.hp===1000&&w.f.p2.qi===300&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle","Super ready");
   if(route==="miss"){await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x-w.f.p1.x>550,"Distant super anchor");await p.keyboard.up("ArrowRight");}
   else{await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<31,"Super approach");await p.keyboard.up("ArrowLeft");}
   await wait(w=>w.f.p2.pose==="idle","Settle super anchor");
   if(route==="j4"){await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===281,"J4 original");await p.keyboard.up("Numpad1");await wait(w=>w.f.p2.frame===283,"J4 super cancel open");}
   const t=(await read()).f.tick,audio0=await p.evaluate(()=>rooftopObserved.formats.length);
   if(route==="guard"){await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.active==="guard"&&w.f.p2.frame===1297,"Signed guard ready");await p.keyboard.down("Numpad5");}
   else if(route==="miss"){const rect=async key=>{const r=await p.locator(`#local-duel-controls [data-key="${key}"]`).boundingBox();assert(r);return {x:r.x+r.width/2,y:r.y+r.height/2};};await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:1,...await rect("ArrowDown")},{id:2,...await rect("Numpad5")}]});}
   else{await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad5");}
   if(missing){await p.clock.runFor(180);await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");await p.clock.runFor(600);assert(blocked>0);assert(!(await trace()).filter(r=>r.tick>=t).some(r=>r.p2.active==="xz-super-bisha"));}
   else{await wait(w=>w.f.p2.active==="xz-super-bisha","Genuine super entry");if(route==="miss")await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else{await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");}
    await wait(w=>w.f.xzJ5?.groundFace!=null,"Source registered face");await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Super actual recovery");
    const rows=(await trace()).filter(r=>r.tick>=t),hp=rows.at(-1).p1.hp,hits=rows.flatMap(r=>r.contacts).filter(h=>h.id.startsWith("cbs")),cut=rows.filter(r=>r.xzJ5?.groundFace!=null),obs=await p.evaluate(()=>rooftopObserved);
    console.log("XZ SUPER",JSON.stringify({route,hp,hits,cut:cut.length,cutFrames:[...new Set(cut.map(r=>r.p2.frame))],audio:obs.formats.slice(audio0),slow:rows.filter(r=>r.xzJ5?.upJSlow?.left>0).length,face:obs.xzFaceStrip}));
    assert.deepEqual([...new Set(cut.map(r=>r.p2.frame))],Array.from({length:57},(_,i)=>1158+i));assert(obs.xzFaceStrip>0);assert(cut.slice(1).every(r=>!r.worldRan&&r.p2.qi===0));assert(rows.some(r=>r.xzJ5?.upJSlow?.left===60));
    if(route==="miss")assert.deepEqual([hits.length,hp],[0,1000]);else{
     assert(!route||route==="guard"||route==="j4");const prior=route==="j4"?140:0;
     assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hpAfter]),[["cbs1",1219,850-prior],["cbs2",1224,700-prior],...Array.from({length:8},(_,i)=>["cbs3",1228+4*i,680-20*i-prior]),["cbs",1260,520-prior]]);
    }
    for(const f of [[11025,1,14350],[11025,1,16405],[11025,1,11035],[11025,1,45598],[22050,1,29952]])assert(obs.formats.slice(audio0).some(v=>v.join()===f.join()));
   }
 }
 if(fighter==="sasuke_xz"&&process.env.BVN_XZ_GROUND_BISHA==="1"){
   await wait(w=>w.f.p1.hp===1000&&w.f.p2.qi===300&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle","Neutral I ready");
   const route=process.env.BVN_XZ_GROUND_BISHA_ROUTE,missing=process.env.BVN_XZ_GROUND_BISHA_MISSING,trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
   if(route==="miss"){
    await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x-w.f.p1.x>550,"Remote original I anchor");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","Far idle");
   }else if(route==="j3"||route==="j5"){
    await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<29,"Chain close");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","Chain anchor");
    await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===(route==="j3"?241:330),"Original chain strike");await p.keyboard.up("Numpad1");await wait(w=>w.f.p2.frame===(route==="j3"?247:332),"Original I grant");
   }else if(route==="sj"){
    await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x-w.f.p1.x>140,"S+J anchor");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","S+J stand");
    await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===-1,"S+J face");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","S+J ready");
    await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="xz-down-j-start","S+J source");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowDown");await wait(w=>w.f.p2.frame===394,"Original I grant");
   }
   const start=(await read()).f.tick,audio0=await p.evaluate(()=>rooftopObserved.formats.length);
   if(route==="miss"){const r=await p.locator('#local-duel-controls [data-key="Numpad5"]').boundingBox();assert(r);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:5,x:r.x+r.width/2,y:r.y+r.height/2}]});}else await p.keyboard.down("Numpad5");
   if(missing){await p.clock.runFor(180);await p.keyboard.up("Numpad5");await p.clock.runFor(600);assert(blocked>0);assert(!(await trace()).filter(r=>r.tick>=start).some(r=>r.p2.active==="xz-ground-bisha"||r.xzJ5?.groundBishaShots?.length));}
   else{
    await wait(w=>w.f.p2.active==="xz-ground-bisha","Original neutral I");if(route==="miss")await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up("Numpad5");
    await wait(w=>w.f.xzJ5?.groundFace!=null,"Original registered face");await wait(w=>w.f.xzJ5?.groundBishaShots?.length,"Original #319");
    await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.xzJ5?.groundBishaShots?.length,"Original I recovery");
    const rows=(await trace()).filter(r=>r.tick>=start),hits=rows.flatMap(r=>r.contacts),obs=await p.evaluate(()=>rooftopObserved),cut=rows.filter(r=>r.xzJ5?.groundFace!=null),shot=rows.flatMap(r=>r.xzJ5?.groundBishaShots??[]);
    console.log("XZ GROUND BISHA",JSON.stringify({route,hits,cut:cut.length,face:cut.map(r=>r.xzJ5.groundFace),p2:rows.filter((r,i)=>i===0||r.p2.frame!==rows[i-1].p2.frame).map(r=>[r.p2.frame,r.p2.x,r.p2.qi,r.p2.vecX,r.xzJ5?.groundBishaShots?.[0]?.frame]),shot:shot.slice(0,10),audio:obs.formats.slice(audio0),facePixels:obs.xzFaceStrip}));
    assert([57,58].includes(cut.length));assert.deepEqual([...new Set(cut.map(r=>r.xzJ5.groundBisha?.frame))],Array.from({length:29},(_,i)=>835+i));assert(cut.slice(1).every(r=>!r.worldRan&&r.p1.frame===cut[0].p1.frame&&r.p2.qi===200));assert(obs.xzFaceStrip>0);
    const own=hits.filter(h=>h.detachedSymbol===319);
    if(route==="miss"){assert.equal(own.length,0);assert.equal(Math.max(...shot.map(s=>s.frame)),23);assert.equal(rows.at(-1).p1.hp,1000);}
    else if(!route){assert.deepEqual(own.map(h=>[h.id,h.detachedSymbol,h.hpBefore,h.hpAfter]),[["bs",319,1000,720]]);assert(rows.some(r=>r.p2.frame===864&&r.p2.vecX<0));assert(Math.max(...shot.map(s=>s.frame))===43);assert(rows.some(r=>Math.abs(r.p2.qi-236.4)<1e-7));}
    else if(route==="j3")assert.deepEqual(own.map(h=>[h.id,h.hpBefore,h.hpAfter]),[["bs",920,640]]);
    else if(route==="j5"){assert.equal(own.length,0);assert.equal(Math.max(...shot.map(s=>s.frame)),23);assert(rows.some(r=>r.p2.qi===200));}
    else if(route==="sj")assert.deepEqual(own.map(h=>[h.id,h.hpBefore,h.hpAfter]),[["bs",960,680]]);
    for(const f of [[11025,1,13248],[11025,1,30958],[11025,1,15752]])assert(obs.formats.slice(audio0).some(v=>v.join()===f.join()));
   }
 }
 if(xzAirBishaTest){
   await wait(w=>w.f.p1.hp===1000&&w.f.p2.qi===300&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle","Air Bisha ready");
   await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<29,"Close Bisha");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","Close idle");
   const start=(await read()).f.tick,trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
   await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<565&&w.f.p2.y>540,"Bisha K");await p.keyboard.up("Numpad2");
   await p.keyboard.down("Numpad5");
   if(xzAirBishaMissing){await p.clock.runFor(350);await p.keyboard.up("Numpad5");await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"Missing air Bisha preserves original K");
    assert(blocked>0&&!(await trace()).filter(r=>r.tick>=start).some(r=>r.p2.active==="xz-air-bisha"||r.contacts.some(h=>h.id==="kbs")));assert(!(await p.evaluate(()=>rooftopObserved)).xzAirBisha);
   }else{
    await wait(w=>w.f.p2.active==="xz-air-bisha","Original airborne Bisha");await p.keyboard.up("Numpad5");
    await wait(w=>w.f.p2.frame===1067&&w.f.xzJ5?.black,"Original no-face black start");
    await wait(w=>w.f.p2.frame===1087&&!w.f.xzJ5?.black,"Original black end");
    await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Both recover from Bisha");
    const rows=(await trace()).filter(r=>r.tick>=start),hits=rows.flatMap(r=>r.contacts),obs=await p.evaluate(()=>rooftopObserved),black=rows.filter(r=>r.xzJ5?.black);
    assert(rows.some(r=>r.p2.frame===1089&&r.p2.vecX===5&&r.p2.vecY===-10));
    assert.equal(black.length,40);assert(black.slice(1).every(r=>!r.worldRan&&r.p1.frame===black[0].p1.frame&&r.p1.x===black[0].p1.x&&r.p2.qi===200&&r.p2.y===black[0].p2.y));
    for(const f of [[11025,1,13248],[11025,1,14288],[11025,1,15752],[22050,1,51350],[22050,1,33888]])assert(obs.formats.some(v=>v.join()===f.join()),"Missing original PCM "+f);
    assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y]),[["kbs",1091,1000,740,-10,10]]);
    assert(rows.filter(r=>r.p1.frame===814).length>=59&&!rows.some(r=>r.p1.frame===805));
    assert.equal(rows.at(-1).p2.qi,200);assert.equal(rows.at(-1).p2.y,570);assert(obs.xzAirBisha>0&&obs.xzBlack>0&&obs.xzFlash>0&&!obs.xzFaceStrip);
    await wait(w=>w.f.p1.hp===1000&&w.f.p2.qi===300,"Bisha resources recovered");await p.keyboard.down("ArrowRight");
    await wait(w=>w.f.p2.x-w.f.p1.x>330,"Far reverse position");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","Far idle");
    const far=(await read()).f.tick;await hold("Numpad2",100);await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<550,"Touch K");
    const r=await p.locator('#local-duel-controls [data-key="Numpad5"]').boundingBox();assert(r);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:r.x+r.width/2,y:r.y+r.height/2}]});
    await wait(w=>w.f.p2.active==="xz-air-bisha","Trusted touch air Bisha");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"Touch Bisha recovered");
    assert(!(await trace()).filter(r=>r.tick>=far).some(r=>r.contacts.length));
    console.log("XZ BISHA",JSON.stringify({hits,black: black.length,paint:[obs.xzAirBisha,obs.xzBlack,obs.xzFlash,obs.xzFaceStrip??0],sound:obs.formats.slice(-7)}));
   }
 }
 if(fighter==="sasuke_xz"&&process.env.BVN_XZ_AIR_BISHA_CHAIN==="1"){
   await wait(w=>w.f.p1.hp===1000&&w.f.p2.qi===300&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle","Air chain ready");
   await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<29,"Close chain I");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","Chain idle");
   const start=(await read()).f.tick,trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
   await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<565&&w.f.p2.y>540,"Chain K");await p.keyboard.up("Numpad2");
   await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===76,"Chain original air J");await p.keyboard.up("Numpad1");
   await wait(w=>w.f.p2.frame===82,"F82 original air Bisha authorization");await p.keyboard.down("Numpad5");await wait(w=>w.f.p2.active==="xz-air-bisha","Air I granted by J");await p.keyboard.up("Numpad5");
   await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Chain + heavy fall recovery");
   const rows=(await trace()).filter(r=>r.tick>=start),hits=rows.flatMap(r=>r.contacts);console.log("XZ JI",JSON.stringify(hits));
   assert.deepEqual(hits.map(h=>[h.id,h.hpBefore,h.hpAfter]),[["tk",1000,970],["kbs",970,710]]);assert.equal(hits[0].sourceFrame,76);assert(hits[1].sourceFrame>=1089&&hits[1].sourceFrame<=1096);
   assert(rows.some(r=>r.p2.frame===82)&&rows.some(r=>r.p2.frame===1067&&r.xzJ5?.black)&&rows.some(r=>r.p2.frame===1087&&!r.xzJ5?.black));
   await wait(w=>w.f.p1.hp===1000&&w.f.p2.qi===300,"Chain resources restored");
   await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<29,"Early I close");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","Early I idle");
   const early=(await read()).f.tick;await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<565&&w.f.p2.y>540,"Early K");await p.keyboard.up("Numpad2");
   await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===76,"Early original air J");await p.keyboard.up("Numpad1");
   await wait(w=>w.f.p2.frame===78,"I ungranted at F78");await p.keyboard.down("Numpad5");await p.clock.runFor(18);await p.keyboard.up("Numpad5");
   await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Ungrant I recovers normally");
   const denied=(await trace()).filter(r=>r.tick>=early);assert(!denied.some(r=>r.p2.active==="xz-air-bisha"||r.xzJ5?.black||r.p2.qi!==300)&&denied.flatMap(r=>r.contacts).every(h=>h.id==="tk"));

 }
 if(xzAirDashTest){
   await wait(w=>w.f.p1.hp===1000&&w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Air dash ready");
   const start=(await read()).f.tick,trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
   await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<565&&w.f.p2.y>540,"Dash K");await p.keyboard.up("Numpad2");
   await p.keyboard.down("Numpad3");
   {
    await wait(w=>w.f.p2.active==="dash","Original #602 air dash");await p.keyboard.up("Numpad3");
    await wait(w=>w.f.p2.frame===23,"F23 raw dash");await wait(w=>w.f.p2.frame===28,"F28 brake");
    await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"F30 to real air fall and landing");
    const rows=(await trace()).filter(r=>r.tick>=start),motion=rows.filter(r=>r.p2.active==="dash"),first=motion.find(r=>r.p2.frame===23),stop=motion.find(r=>r.p2.frame===28);
    assert.equal(first.p2.vecX,-42);assert(first.p2.energy===70);assert(motion.every(r=>r.p2.y===first.p2.y));
    assert(stop.p2.vecX===-42&&stop.p2.actionState===0);assert(rows.some(r=>r.p2.frame===50)&&!rows.some(r=>r.contacts.length));
    assert.equal(first.p2.x-rows.at(-1).p2.x,241.5);assert(motion.every(r=>r.p1.x===first.p1.x));assert(rows.some(r=>r.xzAirDash?.effects.length>0));assert(rows.every(r=>!r.xzAirDash?.shadow.length));
    const seen=await p.evaluate(()=>rooftopObserved),sound=seen.formats;assert(sound.some(f=>f.join()==="22050,1,17952"));assert(seen.xzDashPaint>0&&seen.xzDashFxPaint>0);
    await wait(w=>w.f.p2.energy===100,"Dash cooldown restores energy");const double=(await read()).f.tick;
    await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.y<350,"Second K spent jump");await p.keyboard.up("Numpad2");
    await p.keyboard.down("Numpad3");await p.clock.runFor(100);await p.keyboard.up("Numpad3");await wait(w=>w.f.p2.pose==="idle"&&Math.abs(w.f.p2.y-493.2)<1e-6,"Spent jump refuses dash on original rooftop");
    assert(!(await trace()).filter(r=>r.tick>=double).some(r=>r.p2.active==="dash"||r.p2.energy!==100));
    await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk"&&w.f.p2.x>w.f.p1.x-145,"Reverse facing");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","Reverse idle");
    const reverse=(await read()).f.tick;await hold("Numpad2",100);await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<550,"Touch K");
    const r=await p.locator('#local-duel-controls [data-key="Numpad3"]').boundingBox();assert(r);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:r.x+r.width/2,y:r.y+r.height/2}]});
    await wait(w=>w.f.p2.frame===23&&w.f.p2.vecX===42,"Trusted touch reverse dash");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"Touch dash return");
    const rev=(await trace()).filter(r=>r.tick>=reverse),la=rev.find(r=>r.p2.frame===23&&r.p2.vecX===42);assert.equal(rev.at(-1).p2.x-la.p2.x,241.5);assert(rev.every(r=>!r.contacts.length));
    console.log("XZ DASH",JSON.stringify({left:[first.p2.x,rows.at(-1).p2.x],right:[la.p2.x,rev.at(-1).p2.x],height:first.p2.y,energy:[first.p2.energy,rows.at(-1).p2.energy],paint:[seen.xzDashPaint,seen.xzDashFxPaint],sound:sound.slice(-2)}));
   }
 }
 if(fighter==="sasuke_xz"&&process.env.BVN_XZ_AIR_DASH_COUNTER==="1"){
   await wait(w=>w.f.p1.hp===1000&&w.f.p2.hp===1000&&w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Counter ready");
   await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x-w.f.p1.x>238,"Dash approach source anchor");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","Anchor");
   await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.facing===-1&&w.f.p2.pose==="walk","Source reverse facing");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","Reverse anchor");
   const start=(await read()).f.tick,trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
   await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<565&&w.f.p2.y>540,"Counter K");await p.keyboard.up("Numpad2");
   await p.keyboard.down("Numpad3");await wait(w=>w.f.p2.frame===23,"Counter dash launch");await p.keyboard.up("Numpad3");
   await wait(w=>w.f.p2.frame===25,"Prepare original brake counter");await p.keyboard.down("KeyJ");
   await wait(w=>w.f.p1.active==="attack","Real P1 J");await p.keyboard.up("KeyJ");
   await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Counter recover");
   const rows=(await trace()).filter(r=>r.tick>=start),hits=rows.flatMap(r=>r.contacts),h=rows.find(r=>r.contacts.some(h=>h.attacker==="p1"));
   console.log("XZ DASH COUNTER",JSON.stringify({hits,before:h&&rows[rows.indexOf(h)-1],hit:h,frames:rows.map(r=>[r.p1.frame,r.p2.frame,r.p2.x,r.p2.y])}));
   assert.deepEqual(hits.map(c=>[c.attacker,c.id,c.sourceFrame,c.hpBefore,c.hpAfter,c.hurtVelocity.x,c.hurtVelocity.y]),[["p1","k1",131,1000,960,3,-3]]);
   const previous=rows[rows.indexOf(h)-1];
   assert.equal(previous.p2.frame,28);assert.equal(previous.p2.actionState,0);assert.equal(previous.p2.energy,70);
   assert.equal(h.p2.frame,1312);assert.equal(h.p2.actionState,21);assert.equal(h.p2.energy,70);
   assert(rows.some(r=>r.p2.frame===1319&&r.p2.y===570));assert.equal(rows.at(-1).p2.frame,1);
   assert(!rows.some(r=>r.xzAirDash?.events?.some(e=>e.type==="dash-idle")));

 }
 if(fighter==="sasuke_xz"&&process.env.BVN_XZ_ROOF_DROP==="1"){
   await wait(w=>w.f.p1.hp===1000&&w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Roof drop ready");
   const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
   const bottom=(await read()).f.tick;await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad2");await p.clock.runFor(160);await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowDown");
   assert(!(await trace()).filter(r=>r.tick>=bottom).some(r=>r.p2.pose==="jump"||r.p2.y!==570));
   await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<565&&w.f.p2.y>540,"Roof route K");await p.keyboard.up("Numpad2");
   await p.keyboard.down("Numpad3");await wait(w=>w.f.p2.frame===23,"Cross toward left roof");await p.keyboard.up("Numpad3");
   await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"Below left roof");
   await hold("Numpad2",100);await wait(w=>w.f.p2.pose==="idle"&&Math.abs(w.f.p2.y-493.2)<1e-6,"Original left roof");
   const start=(await read()).f.tick,oldAudio=await p.evaluate(()=>rooftopObserved.formats),rect1=await p.locator('#local-duel-controls [data-key="ArrowDown"]').boundingBox(),rect2=await p.locator('#local-duel-controls [data-key="Numpad2"]').boundingBox();assert(rect1&&rect2);
   if(process.env.BVN_XZ_GUARD_CANCEL==="1"){await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.frame===1297&&w.f.p2.guarding,"Actual rooftop guard");}
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:1,x:rect1.x+rect1.width/2,y:rect1.y+rect1.height/2},{id:2,x:rect2.x+rect2.width/2,y:rect2.y+rect2.height/2}]});
   await p.clock.runFor(80);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});if(process.env.BVN_XZ_GUARD_CANCEL==="1")await p.keyboard.up("ArrowDown");
   await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"Original rooftop down K landing");
   const rows=(await trace()).filter(r=>r.tick>=start),drop=rows.find(r=>r.narutoJump?.event==="drop"),land=rows.find(r=>r.narutoJump?.event==="land"),obs=await p.evaluate(()=>rooftopObserved);
   console.log("XZ DROP",JSON.stringify({drop,land,frames:rows.map(r=>[r.p2.frame,r.p2.y,r.p2.vecY,r.narutoJump?.event]),audio:obs.formats.slice(-6)}));
   if(process.env.BVN_XZ_GUARD_CANCEL==="1")assert(rows.some(r=>r.p2.frame===1297&&r.p2.guarding)&&!drop.p2.guarding);assert.equal(drop.p2.vecY,5);assert(drop.p2.y>493.2&&drop.p2.y<495);assert.equal(land.p2.y,570);
   assert(rows.some(r=>r.p2.frame===59));assert(rows.some(r=>r.narutoJump?.fx?.some(f=>f.key==="land")));assert(!rows.some(r=>r.contacts.length));assert.deepEqual(obs.formats.slice(oldAudio.length),[[22050,1,3990]]);
 }
 if(fighter==="sasuke_xz"&&process.env.BVN_XZ_GROUND_DASH==="1"){
   await wait(w=>w.f.p1.hp===1000&&w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Ground dash ready");
   const start=(await read()).f.tick,trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
   await p.keyboard.down("Numpad3");await wait(w=>w.f.p2.frame===23,"Original #602 ground dash");await p.keyboard.up("Numpad3");
   await wait(w=>w.f.p2.frame===28,"Ground brake");await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"Ground F30 idle");
   const rows=(await trace()).filter(r=>r.tick>=start),motion=rows.filter(r=>r.p2.active==="dash"),first=motion.find(r=>r.p2.frame===23);
   assert.equal(first.p2.vecX,-42);assert.equal(first.p2.energy,80);assert(motion.every(r=>r.p2.y===570&&r.p1.x===first.p1.x));assert.equal(first.p2.x-rows.at(-1).p2.x,241.5);
   assert(rows.some(r=>r.xzAirDash?.source===386&&r.xzAirDash.effects.length>0)&&!rows.some(r=>r.xzAirDash?.shadow.length||r.contacts.length));
   console.log("XZ GROUND DASH",JSON.stringify({from:first.p2.x,to:rows.at(-1).p2.x,energy:first.p2.energy,source:386}));
 }
 if(fighter==="sasuke_xz"&&process.env.BVN_XZ_J5_DASH==="1"){
   await wait(w=>w.f.p1.hp===1000&&w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","J5 dash ready");
   await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x>680,"J5 move away from left roof");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","J5 P2 anchor");
   await p.keyboard.down("KeyD");await wait(w=>w.f.p1.x>555,"J5 P1 source main floor anchor");await p.keyboard.up("KeyD");await wait(w=>w.f.p1.pose==="idle","J5 P1 anchor idle");
   await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<29,"J5 close");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","J5 idle");
   const start=(await read()).f.tick,trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
   await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===330,"Original J5 retreat");await p.keyboard.up("Numpad1");
   await wait(w=>w.f.p2.frame===332,"Original J5 dash grant");await p.keyboard.down("Numpad3");await wait(w=>w.f.p2.active==="dash","J5 native dash");await p.keyboard.up("Numpad3");
   await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","J5 dash recover");
   const rows=(await trace()).filter(r=>r.tick>=start),h=rows.flatMap(r=>r.contacts),first=rows.find(r=>r.p2.frame===23);
   console.log("XZ J5 DASH",JSON.stringify({hits:h,first:first?.p2,frames:rows.map(r=>[r.p2.frame,r.p2.x])}));
   assert(rows.some(r=>r.p2.frame===332)&&first?.p2.energy===80);assert.deepEqual(h.slice(0,4).map(c=>[c.id,c.hpAfter]),[["k1",980],["k2",960],["k3",920],["k4",860]]);assert(h.length===4||h.length===5&&h[4].id==="k5"&&h[4].detachedSymbol===166&&h[4].hpAfter===780);const birth=rows.find(r=>r.p2.frame===320&&r.xzJ5?.shots.length>0),retained=rows.find(r=>r.p2.active==="dash"&&r.xzJ5?.shots.length>0);assert(birth&&retained&&retained.xzJ5.shots[0].x===birth.xzJ5.shots[0].x&&!rows.at(-1).xzJ5?.shots.length);const obs=await p.evaluate(()=>rooftopObserved);assert(obs.xzDashPaint>0&&obs.obitoDustCels?.length>0&&obs.formats.some(f=>f.join()==="22050,1,17952"));
 }
 if(fighter==="sasuke_xz"&&process.env.BVN_XZ_UP_J_DERIVE){
   const route=process.env.BVN_XZ_UP_J_DERIVE,trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);await wait(w=>w.f.p1.hp===1000&&w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","W+J cancel ready");
   if(route==="j4"){
    await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<29,"J4 close");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","J4 anchor");
    await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===278,"True J4 contact");await p.keyboard.up("Numpad1");
    await wait(w=>w.f.p2.frame===283,"J4 original upper-J grant");
   }else{
    await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad4");await wait(w=>w.f.p2.active==="xz-up-u","True W+U");await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowUp");await wait(w=>w.f.p2.frame===719,"W+U original upper-J grant");
   }
   const start=(await read()).f.tick;await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="xz-up-j","Authenticated W+J");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowUp");
   await wait(w=>w.f.xzJ5?.upJShots?.length,"Original #233");await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.xzJ5?.upJShots?.length,"W+J cancel recovery");
   const rows=(await trace()).filter(r=>r.tick>=start),f=rows.find(r=>r.p2.active==="xz-up-j"),shots=rows.flatMap(r=>r.xzJ5?.upJShots??[]);assert(f&&[474,475].includes(f.p2.frame));assert(rows.some(r=>r.xzJ5?.upJ?.teleport)&&rows.some(r=>r.xzJ5?.upJSlow?.left>0));assert(shots.length&&shots.every(q=>q.x===shots[0].x&&q.y===shots[0].y));
   if(route==="wu")assert(rows.some(r=>r.xzJ5?.upShots?.length&&r.p2.active==="xz-up-j"));
   console.log("XZ UP J DERIVATION",JSON.stringify({route,frames:rows.filter((r,i)=>i===0||r.p2.frame!==rows[i-1].p2.frame).map(r=>r.p2.frame),hits:rows.flatMap(r=>r.contacts).map(h=>[h.id,h.sourceFrame,h.hpAfter])}));
 }
 if(xzUpJTest){
   await wait(w=>w.f.p1.hp===1000&&w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","W+J ready");
   const start=(await read()).f.tick,oldAudio=await p.evaluate(()=>rooftopObserved.formats.length),trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
   await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad1");
   if(xzUpJMissing){await p.clock.runFor(250);await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowUp");await p.clock.runFor(900);assert(blocked>0);assert(!(await trace()).filter(r=>r.tick>=start).some(r=>r.p2.active==="xz-up-j"||r.contacts.length));assert(!(await p.evaluate(()=>rooftopObserved)).xzUpJPaint);}
   else if(process.env.BVN_XZ_UP_J_ESCAPE==="1"){
    await wait(w=>w.f.p2.active==="xz-up-j","True W+J");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowUp");
    await wait(w=>w.f.p2.frame===479,"Original target snapshot");await p.keyboard.down("KeyK");await wait(w=>w.f.p1.y<570,"True jump avoids static #233");await p.keyboard.up("KeyK");
    await wait(w=>w.f.xzJ5?.upJShots?.length,"Detached #233 appears");await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.xzJ5?.upJShots?.length,"Escape recovery");
    const rows=(await trace()).filter(r=>r.tick>=start),shots=rows.flatMap(r=>r.xzJ5?.upJShots??[]),obs=await p.evaluate(()=>rooftopObserved);assert(rows.some(r=>r.p1.y<570)&&rows.every(r=>!r.contacts.length)&&rows.at(-1).p1.hp===1000&&shots.every(q=>q.x===shots[0].x&&q.y===shots[0].y));assert(obs.xzUpJPaint>0&&obs.xzUpJBlur>0);console.log("XZ UP J ESCAPE",JSON.stringify({shots:shots.length,pcm:obs.formats.slice(oldAudio),hp:rows.at(-1).p1.hp}));
   }
   else{
    await wait(w=>w.f.p2.active==="xz-up-j","True W+J");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowUp");
    await wait(w=>w.f.xzJ5?.upJShots?.length,"Independent #233 birth");await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.xzJ5?.upJShots?.length,"W+J physical recovery");
    const rows=(await trace()).filter(r=>r.tick>=start),hits=rows.flatMap(r=>r.contacts),obs=await p.evaluate(()=>rooftopObserved),shots=rows.flatMap(r=>r.xzJ5?.upJShots??[]);
    console.log("XZ UP J",JSON.stringify({hits,frames:rows.filter((r,i)=>i===0||r.p2.frame!==rows[i-1].p2.frame||r.p1.frame!==rows[i-1].p1.frame).map(r=>[r.p2.frame,r.p2.x,r.p2.y,r.p2.vecX,r.p2.vecY,r.p1.frame,r.p1.x,r.p1.y,r.xzJ5?.upJSlow?.left,r.xzJ5?.upJShots?.[0]?.frame]),audio:obs.formats.slice(oldAudio),paint:[obs.xzUpJPaint,obs.xzUpJBlur],shot:shots[0],last:shots.at(-1),slow:rows.filter(r=>r.xzJ5?.upJSlow?.left>0).length}));
    assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.detachedSymbol,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y]),[["kj21",2,233,970,3,0],["kj21",6,233,940,3,0],["kj21",10,233,910,3,0],["kj2",14,233,880,10,5]]);
    assert.equal(Math.max(...shots.map(q=>q.frame)),33);assert(shots.every(q=>q.x===shots[0].x&&q.y===shots[0].y&&!q.isApplyG));assert(rows.some(r=>r.p2.pose==="idle"&&r.xzJ5?.upJShots?.length));
    const slow=rows.filter(r=>r.xzJ5?.upJSlow?.left>0);assert.equal(slow.length,30);assert(slow.every(r=>r.xzJ5.upJSlow.animateGap===2&&r.xzJ5.upJSlow.speedPlus===1/3));assert(rows.some(r=>r.xzJ5?.upJSlow?.occurred&&r.xzJ5.upJSlow.left===0&&r.xzJ5.upJSlow.animateGap===1));
    const teleport=rows.find(r=>r.xzJ5?.upJ?.teleport);assert(teleport&&teleport.p2.x===teleport.p1.x-50&&teleport.p2.y===teleport.p1.y-30&&teleport.p2.facing===1);assert(rows.some(r=>r.p2.frame===482&&r.p2.vecX===-3&&r.p2.vecY===-3)&&rows.some(r=>r.p2.frame===485&&r.p2.vecX===-7&&r.p2.vecY===-7));assert(rows.some(r=>r.p2.frame===497&&r.xzJ5.upJ.isApplyG)&&Math.abs(rows.at(-1).p2.y-493.2)<1e-6);
    assert(rows[0].p2.qi===300&&rows[0].p1.qi===300&&rows.at(-1).p2.qi===300&&rows.at(-1).p1.qi===300);assert(rows.every(r=>r.p2.energy===100));
    assert(obs.xzUpJPaint>0&&obs.xzUpJBlur>0&&obs.j5Fire>0&&obs.j5Attached>0);for(const [f,n] of [[[11025,1,8722],1],[[22050,1,17952],1],[[11025,2,4130],1],[[22050,1,16128],3],[[22050,1,51350],1]])assert.equal(obs.formats.slice(oldAudio).filter(v=>v.join()===f.join()).length,n,"Original W+J PCM "+f);
    await wait(w=>w.f.p1.hp===1000&&w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Mirror recovery");
    await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===1,"Mirror facing");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","Mirror ready");
    const before=(await read()).f.tick,baseAudio=await p.evaluate(()=>rooftopObserved.formats.length),rd=await p.locator('#local-duel-controls [data-key="ArrowUp"]').boundingBox(),rj=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();assert(rd&&rj);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:1,x:rd.x+rd.width/2,y:rd.y+rd.height/2},{id:2,x:rj.x+rj.width/2,y:rj.y+rj.height/2}]});await wait(w=>w.f.p2.active==="xz-up-j","True remote mirror W+J");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await wait(w=>w.f.xzJ5?.upJShots?.length,"Remote #233 birth");await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.xzJ5?.upJShots?.length,"Remote recovery");
    const rev=(await trace()).filter(r=>r.tick>=before),rh=rev.flatMap(r=>r.contacts),rt=rev.find(r=>r.xzJ5?.upJ?.teleport),pcm=(await p.evaluate(()=>rooftopObserved.formats)).slice(baseAudio);assert(rt&&rt.p2.x===rt.p1.x+50&&rt.p2.facing===-1);assert.deepEqual(rh.map(h=>[h.id,h.hpAfter,h.hurtVelocity.x]),[["kj21",970,-3],["kj21",940,-3],["kj21",910,-3],["kj2",880,-10]]);console.log("XZ UP J MIRROR",JSON.stringify({start:rev[0].p1.x-rev[0].p2.x,teleport:[rt.p2.x,rt.p1.x],hits:rh.map(h=>[h.id,h.sourceFrame,h.hpAfter,h.hurtVelocity]),pcm}));
   }
 }
 if(xzDownJEndTest){
   await wait(w=>w.f.p1.hp===1000&&w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","砍技12 ready");
   await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x-w.f.p1.x>140,"Original approach anchor");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","Approach stand");
   await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===-1,"Original face");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","Reverse anchor");
   const start=(await read()).f.tick,oldAudio=await p.evaluate(()=>rooftopObserved.formats.length),trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
   await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="xz-down-j-start","True S+J");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowDown");
   await wait(w=>w.f.p2.frame===(xzDownJEndLate?402:xzDownJEndDown?401:394),"Source continuation gate");
   if(xzDownJEndDown)await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad1");
   if(xzDownJEndMissing||xzDownJEndLate){await p.clock.runFor(150);await p.keyboard.up("Numpad1");if(xzDownJEndDown)await p.keyboard.up("ArrowDown");await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Unavailable continuation retains first strike");const rows=(await trace()).filter(r=>r.tick>=start);assert(!rows.some(r=>r.p2.active==="xz-down-j-end"||r.xzJ5?.downJEndShots?.length));assert.deepEqual(rows.flatMap(r=>r.contacts).map(h=>[h.id,h.hpAfter]),[["kj11",960]]);if(xzDownJEndMissing)assert(blocked>0);assert(!(await p.evaluate(()=>rooftopObserved)).xzDownJEndPaint);}
   else{
    await wait(w=>w.f.p2.active==="xz-down-j-end","True 砍技12");await p.keyboard.up("Numpad1");if(xzDownJEndDown)await p.keyboard.up("ArrowDown");
    await wait(w=>w.f.xzJ5?.downJEndShots?.length,"Original #202 birth");await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.xzJ5?.downJEndShots?.length,"Independent 砍技12 lifetime");
    const rows=(await trace()).filter(r=>r.tick>=start),hits=rows.flatMap(r=>r.contacts),obs=await p.evaluate(()=>rooftopObserved),shots=rows.flatMap(r=>r.xzJ5?.downJEndShots??[]);
    console.log("XZ DOWN J END",JSON.stringify({hits,frames:rows.filter((r,i)=>i===0||r.p2.frame!==rows[i-1].p2.frame||r.p1.frame!==rows[i-1].p1.frame).map(r=>[r.p2.frame,r.p2.facing,r.p1.frame,r.p1.x,r.p1.y,r.p1.actionState,r.xzJ5?.downJEndShots?.[0]?.frame]),audio:obs.formats.slice(oldAudio),paint:obs.xzDownJEndPaint,shot:shots[0],last:shots.at(-1)}));
    assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.detachedSymbol??null,h.hpBefore,h.hpAfter,h.hurtVelocity.x||0,h.hurtVelocity.y]),[["kj11",390,null,1000,960,0,0],["kj12",8,202,960,880,5,-10]]);
    assert(rows.some(r=>r.p2.frame===417||r.p2.frame===418)&&rows.some(r=>r.p2.frame===422&&r.xzJ5?.downJEndShots?.[0]?.frame===2&&r.xzJ5.downJEndShots[0].x===r.p1.x&&r.xzJ5.downJEndShots[0].facing===1));assert(shots.every(q=>q.x===shots[0].x&&q.y===shots[0].y&&!q.isApplyG));assert.equal(Math.max(...shots.map(q=>q.frame)),27);assert(rows.some(r=>r.p2.pose==="idle"&&r.xzJ5?.downJEndShots?.length));assert(obs.xzDownJEndPaint>0&&obs.j5Fire>0&&obs.j5Attached>0&&obs.j5Fly>0&&obs.j5Down>0);assert(rows.some(r=>r.xzJ5?.effects?.some(e=>e.source===825))&&rows.some(r=>r.p1.frame===805)&&rows.at(-1).p1.frame===1);
    for(const f of [[44100,1,71289],[11025,1,8732],[22050,1,51350]])assert(obs.formats.slice(oldAudio).some(v=>v.join()===f.join()),"Original continuation PCM "+f);
   }
 }
 if(fighter==="sasuke_xz"&&process.env.BVN_XZ_DERIVED_U){
   const route=process.env.BVN_XZ_DERIVED_U,trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
   await wait(w=>w.f.p1.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle","Derived ordinary U ready");
   if(route==="j4"){
    await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<29,"J4 close");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","J4 anchor");
    await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===278,"Original J4 contact");await p.keyboard.up("Numpad1");
    await wait(w=>w.f.p2.frame===283,"Original J4 upper-U gate");
   }else{
    await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x-w.f.p1.x>140,"S+J anchor");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","S+J stand");
    await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===-1,"S+J face");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","S+J ready");
    await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="xz-down-j-start","S+J source");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowDown");
    await wait(w=>w.f.p2.frame===(route==="late"?402:394),"Original S+J cancel gate");
   }
   const t=(await read()).f.tick,up=route!=="u";
   if(up)await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad4");
   if(route==="late"){await p.clock.runFor(100);await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowUp");await wait(w=>w.f.p2.pose==="idle","Late ordinary U refusal");assert(!(await trace()).filter(r=>r.tick>=t).some(r=>r.p2.active==="xz-up-u"));console.log("XZ DERIVED U LATE REFUSED");}
   else{
    await wait(w=>w.f.p2.active===(up?"xz-up-u":"xz-ground-u"),"Original authenticated ordinary cancel");await p.keyboard.up("Numpad4");if(up)await p.keyboard.up("ArrowUp");
    await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Derived ordinary U recovery");
    const rows=(await trace()).filter(r=>r.tick>=t),f=rows.find(r=>r.p2.active===(up?"xz-up-u":"xz-ground-u")),hits=rows.flatMap(r=>r.contacts);
    assert(f&&((route==="j4"&&f.p2.frame>=701&&f.p2.facing===-1)||(route==="wu"&&f.p2.frame>=700&&f.p2.facing===1)||(route==="u"&&f.p2.frame>=539&&f.p2.facing===1)));assert(rows.some(r=>r.p2.frame===(up?707:544)));assert(rows.every(r=>r.p2.active!=="xz-down-j-end"));
    const expected=route==="u"?[["zh11",950],["zh11",940],["zh1",840]]:route==="wu"?[["zh31",930],["zh31",900],["zh3",840]]:[["zh31",830],["zh3",770]];
    assert.deepEqual(hits.map(h=>[h.id,h.hpAfter]),expected);assert(hits.every(h=>h.detachedSymbol===(up?289:253)));
    console.log("XZ DERIVED U",JSON.stringify({route,start:f.p2,frames:rows.filter((r,i)=>i===0||r.p2.frame!==rows[i-1].p2.frame).map(r=>[r.p2.frame,r.p2.x,r.p2.facing]),hits}));
   }
 }
 if(xzDownJStartTest){
   await wait(w=>w.f.p1.hp===1000&&w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","S+J ready");
   await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x-w.f.p1.x>140,"Original approach anchor");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","Approach stand");
   await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===-1,"Original face");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","Reverse anchor");
   const start=(await read()).f.tick,oldAudio=await p.evaluate(()=>rooftopObserved.formats.length),trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
   await p.keyboard.down("ArrowDown");if(process.env.BVN_XZ_GUARD_CANCEL==="1")await wait(w=>w.f.p2.frame===1297&&w.f.p2.guarding,"Actual guard before S+J");await p.keyboard.down("Numpad1");
   if(xzDownJStartMissing){await p.clock.runFor(250);await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowDown");await p.clock.runFor(900);assert(blocked>0);assert(!(await trace()).filter(r=>r.tick>=start).some(r=>r.p2.active==="xz-down-j-start"||r.contacts.length));assert(!(await p.evaluate(()=>rooftopObserved)).xzDownJPaint);}
   else{
    await wait(w=>w.f.p2.active==="xz-down-j-start","True S+J");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowDown");await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","S+J recover");
    const rows=(await trace()).filter(r=>r.tick>=start),h=rows.flatMap(r=>r.contacts),obs=await p.evaluate(()=>rooftopObserved);
    console.log("XZ DOWN J",JSON.stringify({hits:h,frames:rows.filter((r,i)=>i===0||r.p2.frame!==rows[i-1].p2.frame||r.p2.x!==rows[i-1].p2.x).map(r=>[r.p2.frame,r.p2.x,r.p2.vecX,r.p1.x,r.xzDownJStart?.source?.checkerHit,r.xzDownJStart?.source?.moveOnce,r.xzDownJStart?.shadow?.length]),audio:obs.formats.slice(oldAudio),paint:obs.xzDownJPaint}));
    if(process.env.BVN_XZ_GUARD_CANCEL==="1")assert(rows.some(r=>r.p2.frame===1297&&r.p2.guarding)&&rows.some(r=>r.p2.active==="xz-down-j-start"&&!r.p2.guarding));
    assert.deepEqual(h.map(q=>[q.id,q.sourceFrame,q.hpBefore,q.hpAfter,q.hurtVelocity.x||0,q.hurtVelocity.y]),[["kj11",390,1000,960,0,0]]);
    const event=rows.find(r=>r.xzDownJStart?.source?.checkerHit),prev=rows[rows.indexOf(event)-1];assert(event.xzDownJStart.source.moveOnce===-100&&event.p2.vecX===0&&Math.abs(event.p2.x-prev.p2.x+112)<1e-6);
    assert(rows.some(r=>(r.p2.frame===359||r.p2.frame===360)&&r.p2.vecX===-24)&&rows.some(r=>r.p2.frame===394&&r.xzDownJStart.source.grants.length===4)&&rows.some(r=>r.p2.frame===402&&!r.xzDownJStart.source.grants.length));
    assert(obs.xzDownJPaint>0&&obs.xzDownJShadowPaint===1&&obs.shockHit>0&&obs.shockAttached>0&&obs.shockTint>0);assert(rows.some(r=>r.xzDownJStart?.effects?.some(e=>e.source===386))&&rows.some(r=>r.xzAirJ?.effects?.some(e=>e.source===701)));assert(rows.every(r=>r.p1.actionState!==22));
    for(const f of [[22050,1,17952],[11025,1,8732],[11025,2,4130],[22050,1,17792]])assert(obs.formats.slice(oldAudio).some(v=>v.join()===f.join()),"Original S+J cue "+f);
    await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===-1&&w.f.p1.x-w.f.p2.x>120,"Reverse away");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","Miss anchor");
    const before=(await read()).f.tick,baseAudio=await p.evaluate(()=>rooftopObserved.formats.length),rd=await p.locator('#local-duel-controls [data-key="ArrowDown"]').boundingBox(),rj=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();assert(rd&&rj);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:1,x:rd.x+rd.width/2,y:rd.y+rd.height/2},{id:2,x:rj.x+rj.width/2,y:rj.y+rj.height/2}]});await wait(w=>w.f.p2.active==="xz-down-j-start","True touch S+J");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await wait(w=>w.f.p2.pose==="idle","Miss F382 returns");
    const miss=(await trace()).filter(r=>r.tick>=before),pcm=(await p.evaluate(()=>rooftopObserved.formats)).slice(baseAudio);assert(miss.some(r=>r.p2.frame===369&&r.xzDownJStart.source.dampingX===2.4)&&miss.some(r=>r.p2.frame===376&&!r.xzDownJStart.source.shadow)&&miss.some(r=>r.p2.frame===381));assert(!miss.some(r=>r.contacts.length||r.xzDownJStart?.source?.checkerHit));assert.deepEqual(pcm,[[22050,1,17952],[11025,1,8732]]);console.log("XZ DOWN J MISS",JSON.stringify({distance:miss[0].p1.x-miss[0].p2.x,last:miss.at(-1).p2.frame,pcm}));
   }
 }
 if(xzJ2DownJTest){
   await wait(w=>w.f.p1.hp===1000&&w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","J2 branch ready");
   if(xzJ2DownJWall){
    await p.keyboard.down("KeyA");await wait(w=>w.f.p1.x<25,"Original left wall anchor");await p.keyboard.up("KeyA");await wait(w=>w.f.p1.pose==="idle","P1 wall stand");
    await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<42,"P2 close at wall");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","P2 wall stand");
   }
   const start=(await read()).f.tick,oldAudio=await p.evaluate(()=>rooftopObserved.formats.length),trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
   await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===213,"Original J2 first grant");await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.active==="xz-down-j-start","True J2 to F363");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowDown");
   await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","J2 branch recovery");const rows=(await trace()).filter(r=>r.tick>=start),h=rows.flatMap(r=>r.contacts),obs=await p.evaluate(()=>rooftopObserved);
   console.log("XZ J2 DOWN J",JSON.stringify({hits:h,frames:rows.filter((r,i)=>i===0||r.p2.frame!==rows[i-1].p2.frame||r.p2.x!==rows[i-1].p2.x).map(r=>[r.p2.frame,r.p2.x,r.p2.vecX,r.p1.x,r.xzDownJStart?.source?.checkerHit,r.xzDownJStart?.source?.moveOnce,r.xzDownJStart?.shadow?.length]),audio:obs.formats.slice(oldAudio)}));
   assert(rows.some(r=>r.p2.frame===363||r.p2.frame===364));assert(!rows.some(r=>[359,360].includes(r.p2.frame)));assert(!rows.some(r=>r.xzDownJStart?.shadow?.length));assert(!obs.formats.slice(oldAudio).some(v=>["11025,1,8732","22050,1,17952"].includes(v.join())));if(xzJ2DownJWall){assert.deepEqual(h.map(q=>[q.id,q.hpAfter]),[["k1",980],["k2",960],["kj11",920]]);const e=rows.find(r=>r.xzDownJStart?.source?.checkerHit),prev=rows[rows.indexOf(e)-1];assert(e.xzDownJStart.source.moveOnce===-100&&Math.abs(e.p2.x-prev.p2.x+100)<1e-6&&e.p2.x<10&&rows.some(r=>r.tick>e.tick&&r.p2.x===10));assert(obs.formats.slice(oldAudio).some(v=>v.join()==="11025,2,4130")&&obs.formats.slice(oldAudio).some(v=>v.join()==="22050,1,17792"));}else{assert.deepEqual(h.map(q=>[q.id,q.hpAfter]),[["k1",980],["k2",960]]);assert(rows.some(r=>r.p2.frame===381));}
 }
 if(xzDownUTest){
   await wait(w=>w.f.p1.hp===1000&&w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","S+U ready");const start=(await read()).f.tick,oldAudio=await p.evaluate(()=>rooftopObserved.formats.length),trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
   await p.keyboard.down("ArrowDown");if(process.env.BVN_XZ_GUARD_CANCEL==="1")await wait(w=>w.f.p2.frame===1297&&w.f.p2.guarding,"Actual guard before S+U");await p.keyboard.down("Numpad4");
   if(xzDownUMissing){await p.clock.runFor(250);await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowDown");await p.clock.runFor(900);assert(blocked>0);assert(!(await trace()).filter(r=>r.tick>=start).some(r=>r.p2.active==="xz-down-u"||r.contacts.length));assert(!(await p.evaluate(()=>rooftopObserved)).xzDownUPaint);}
   else{
    await wait(w=>w.f.p2.active==="xz-down-u","True S+U");await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowDown");
    await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","S+U recovery");const rows=(await trace()).filter(r=>r.tick>=start),h=rows.flatMap(r=>r.contacts),obs=await p.evaluate(()=>rooftopObserved);
    console.log("XZ DOWN U",JSON.stringify({hits:h,frames:rows.filter((r,i)=>i===0||r.p2.frame!==rows[i-1].p2.frame||r.p1.frame!==rows[i-1].p1.frame).map(r=>[r.p2.frame,r.p1.frame,r.p1.x,r.p1.y,r.p1.actionState]),audio:obs.formats.slice(-12),paint:[obs.xzDownUPaint,obs.xzDownUType5]}));
    if(process.env.BVN_XZ_GUARD_CANCEL==="1")assert(rows.some(r=>r.p2.frame===1297&&r.p2.guarding)&&rows.some(r=>r.p2.active==="xz-down-u"&&!r.p2.guarding));
    assert.deepEqual(h.map(q=>[q.id,q.sourceFrame,q.hpBefore,q.hpAfter,q.hurtVelocity.x,q.hurtVelocity.y]),[["zh2",610,1000,950,-4,0],["zh21",631,950,900,-4,-13],["zh22",644,900,850,-7,9]]);
    assert(rows.some(r=>r.p2.frame===629)&&!rows.some(r=>r.p2.frame===620));assert(obs.xzDownUPaint>0&&obs.xzDownUType5>0&&obs.j5Fly>0&&obs.j5Down>0);
    assert(rows.some(r=>r.xzJ5?.downShine>0)&&rows.some(r=>r.xzJ5?.effects?.some(e=>e.source===679)));for(const id of [280,246])assert(rows.some(r=>r.xzJ5?.effects?.some(e=>e.source===id)));
    assert(rows.some(r=>r.p1.frame===814)&&!rows.some(r=>r.p1.frame===805)&&rows.at(-1).p1.frame===1);
    for(const [f,n] of [[[11025,1,9716],1],[[11025,1,4130],3],[[11025,1,9216],3],[[22050,1,33888],1]])assert.equal(obs.formats.slice(oldAudio).filter(v=>v.join()===f.join()).length,n,"Original S+U PCM "+f);
    await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===1,"Reverse away");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","Reverse stand");
    const before=(await read()).f.tick,baseAudio=await p.evaluate(()=>rooftopObserved.formats.length),rd=await p.locator('#local-duel-controls [data-key="ArrowDown"]').boundingBox(),ru=await p.locator('#local-duel-controls [data-key="Numpad4"]').boundingBox();assert(rd&&ru);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:1,x:rd.x+rd.width/2,y:rd.y+rd.height/2},{id:2,x:ru.x+ru.width/2,y:ru.y+ru.height/2}]});await wait(w=>w.f.p2.active==="xz-down-u","True reverse touch S+U");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await wait(w=>w.f.p2.pose==="idle","Unhit F627 returns");
    const miss=(await trace()).filter(r=>r.tick>=before),pcm=(await p.evaluate(()=>rooftopObserved.formats)).slice(baseAudio);assert(miss.some(r=>r.p2.frame===626)&&!miss.some(r=>r.p2.frame===629||r.contacts.length));assert.deepEqual(pcm,[[11025,1,9716],[11025,1,4130]]);console.log("XZ DOWN U MISS",JSON.stringify({distance:miss[0].p2.x-miss[0].p1.x,last:miss.at(-1).p2.frame,pcm}));
   }
 }
 if(xzUpUTest){
   await wait(w=>w.f.p1.hp===1000&&w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","W+U ready");const start=(await read()).f.tick,oldAudio=await p.evaluate(()=>rooftopObserved.formats.length),trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
   await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad4");
   if(xzUpUMissing){await p.clock.runFor(250);await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowUp");await p.clock.runFor(900);assert(blocked>0);assert(!(await trace()).filter(r=>r.tick>=start).some(r=>r.p2.active==="xz-up-u"||r.contacts.length));assert(!(await p.evaluate(()=>rooftopObserved)).xzUpUPaint);}
   else{
    await wait(w=>w.f.p2.active==="xz-up-u","True W+U");await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowUp");
    await wait(w=>w.f.xzJ5?.upShots?.length>0,"Independent original #289 birth");await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.xzJ5?.upShots?.length,"W+U recovery");
    const rows=(await trace()).filter(r=>r.tick>=start),h=rows.flatMap(r=>r.contacts),obs=await p.evaluate(()=>rooftopObserved),shots=rows.flatMap(r=>r.xzJ5?.upShots??[]);
    console.log("XZ UP U",JSON.stringify({hits:h,frames:rows.filter((r,i)=>i===0||r.p2.frame!==rows[i-1].p2.frame||r.p1.frame!==rows[i-1].p1.frame).map(r=>[r.p2.frame,r.p1.frame,r.p1.x,r.p1.y,r.p1.actionState]),audio:obs.formats.slice(oldAudio),paint:obs.xzUpUPaint,shots:shots.map(x=>[x.frame,x.x,x.y])}));
    assert.deepEqual(h.map(q=>[q.id,q.sourceFrame,q.detachedSymbol,q.hpBefore,q.hpAfter,q.hurtVelocity.x,q.hurtVelocity.y]),[["zh31",3,289,1000,970,-3,-9],["zh31",7,289,970,940,-3,-6],["zh3",11,289,940,880,-5,-11]]);
    assert(obs.xzUpUPaint>0&&obs.xzUpHeavyPaint>0&&obs.xzUpType2Paint>0&&rows.some(r=>r.xzJ5?.upShine>0));for(const id of [662,651])assert(rows.some(r=>r.xzJ5?.effects?.some(e=>e.source===id)));
    assert(Math.max(...shots.map(q=>q.frame))===23&&shots.every(q=>q.x===shots[0].x&&q.y===shots[0].y));
    assert(rows.some(r=>r.p2.frame===719&&r.xzJ5.upU.grants.join()==="砍技2,上必杀1")&&rows.some(r=>r.p2.frame===724&&r.xzJ5.upU.grants.length===0));assert(rows.every(r=>r.p1.actionState!==22)&&rows.at(-1).p1.frame===1&&Math.abs(rows.at(-1).p1.y-493.2)<1e-6);
    for(const [f,n] of [[[11025,1,14288],1],[[11025,1,16632],1],[[22050,1,16128],2],[[11025,1,8064],1]])assert.equal(obs.formats.slice(oldAudio).filter(v=>v.join()===f.join()).length,n,"Original W+U PCM "+f);
    await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===1,"Reverse away");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","Reverse stand");
    const before=(await read()).f.tick,baseAudio=await p.evaluate(()=>rooftopObserved.formats.length),rd=await p.locator('#local-duel-controls [data-key="ArrowUp"]').boundingBox(),ru=await p.locator('#local-duel-controls [data-key="Numpad4"]').boundingBox();assert(rd&&ru);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:1,x:rd.x+rd.width/2,y:rd.y+rd.height/2},{id:2,x:ru.x+ru.width/2,y:ru.y+ru.height/2}]});await wait(w=>w.f.p2.active==="xz-up-u","True reverse touch W+U");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await wait(w=>w.f.xzJ5?.upShots?.length,"Reverse #289 born");await wait(w=>w.f.p2.pose==="idle"&&!w.f.xzJ5?.upShots?.length,"Unhit F733 returns");
    const miss=(await trace()).filter(r=>r.tick>=before),pcm=(await p.evaluate(()=>rooftopObserved.formats)).slice(baseAudio),remoteShots=miss.flatMap(r=>r.xzJ5?.upShots??[]);assert(miss.some(r=>r.p2.frame===732)&&!miss.some(r=>r.contacts.length));assert(remoteShots.length&&remoteShots.every(q=>q.facing===1&&q.x===remoteShots[0].x));assert.deepEqual(pcm,[[11025,1,14288],[11025,1,16632]]);console.log("XZ UP U MISS",JSON.stringify({distance:miss[0].p2.x-miss[0].p1.x,last:miss.at(-1).p2.frame,pcm}));
   }
 }
 if(xzGroundUTest){
   await wait(w=>w.f.p1.hp===1000&&w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Ground U ready");
   const start=(await read()).f.tick,trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
   if(xzGroundUMissing){await hold("Numpad4",160);await p.clock.runFor(800);assert(blocked>0);assert(!(await trace()).filter(r=>r.tick>=start).some(r=>r.p2.active==="xz-ground-u"||r.xzJ5?.uShots?.length||r.contacts.length));assert(!(await p.evaluate(()=>rooftopObserved)).xzGroundUPaint);}
   else{
   await p.keyboard.down("Numpad4");await wait(w=>w.f.p2.active==="xz-ground-u","Original ground U");await p.keyboard.up("Numpad4");
   await wait(w=>w.f.p2.frame===544||w.f.xzJ5?.uShots?.length>0,"Original independent #253 birth");
   await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.xzJ5?.uShots?.length,"Ground U and attacker lifetime recovery");
   const rows=(await trace()).filter(r=>r.tick>=start),hits=rows.flatMap(r=>r.contacts),obs=await p.evaluate(()=>rooftopObserved);
   console.log("XZ GROUND U",JSON.stringify({hits,shots:rows.filter(r=>r.xzJ5?.uShots?.length).map(r=>[r.p2.frame,r.xzJ5.uShots[0].frame,r.xzJ5.uShots[0].x,r.xzJ5.uShots[0].phase]),audio:obs.formats.slice(-10),victim:[...new Set(rows.map(r=>r.p1.frame))]}));
   assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.detachedSymbol,h.hpBefore,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y]),[["zh11",39,253,1000,990,-1,0],["zh11",43,253,990,980,-1,0],["zh1",47,253,980,880,-7,0]]);
   for(const f of [[11025,1,6345],[11025,1,8732],[22050,1,16128],[22050,1,51350]])assert(obs.formats.some(a=>a.join()===f.join()),"Original detached U PCM "+f);
   assert(obs.xzGroundUPaint>0&&obs.j5Fire>0&&obs.j5Attached>0&&obs.j5Fly>0&&obs.j5Down>0);
   assert(rows.some(r=>r.p1.frame===790)&&rows.some(r=>r.p1.frame===823)&&rows.at(-1).p1.frame===1);
   assert(rows.some(r=>r.p2.frame===544&&r.xzJ5?.uShots?.length>0));assert(rows.some(r=>r.p2.pose==="idle"&&r.xzJ5?.uShots?.length>0));
   await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x-w.f.p1.x>320,"Beyond source fire travel");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","Remote ready");
   const remote=(await read()).f.tick,oldAudio=await p.evaluate(()=>rooftopObserved.formats.length),r=await p.locator('#local-duel-controls [data-key="Numpad4"]').boundingBox();assert(r);
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:5,x:r.x+r.width/2,y:r.y+r.height/2}]});await wait(w=>w.f.p2.active==="xz-ground-u","Remote touch U");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
   await wait(w=>w.f.xzJ5?.uShots?.length,"Remote #253 birth");await wait(w=>w.f.p2.pose==="idle"&&!w.f.xzJ5?.uShots?.length,"Remote #253 expires without hit");
   const miss=(await trace()).filter(r=>r.tick>=remote),travel=miss.flatMap(r=>r.xzJ5?.uShots??[]),pcm=(await p.evaluate(()=>rooftopObserved.formats)).slice(oldAudio);assert(travel.length&&travel.every(q=>q.phase==="travel"));assert.equal(Math.max(...travel.map(x=>x.frame)),36);assert(miss.every(r=>!r.contacts.length));assert.deepEqual(pcm,[[11025,1,6345],[11025,1,8732]]);console.log("XZ GROUND U MISS",JSON.stringify({distance:miss[0].p2.x-miss[0].p1.x,last:travel.at(-1),pcm}));
   }
 }
 if(fighter==="renji"&&process.env.BVN_RENJI_AIR==="1"){const {verifyRenjiAirTraining}=await import("./verify-renji-air-training.mjs");await verifyRenjiAirTraining({p,cdp,wait,read});}
 if(fighter==="renji"&&process.env.BVN_RENJI_DOWN_U==="1"){const {verifyRenjiDownUTraining}=await import("./verify-renji-down-u-training.mjs");await verifyRenjiDownUTraining({p,cdp,wait,read});}
 if(mayuriDownJ){const {verifyMayuriDownJ}=await import("./verify-mayuri-down-j.mjs");await verifyMayuriDownJ({p,wait,read,cdp});}
 if(mayuriJ3){const {verifyMayuriJ3}=await import("./verify-mayuri-j3.mjs");await verifyMayuriJ3({p,wait,read,cdp});}
 if(mayuriJ2){const {verifyMayuriJ2}=await import("./verify-mayuri-j2.mjs");await verifyMayuriJ2({p,wait,read,cdp});}
 if(mayuriLanding){
  const {verifyMayuriLandingJ}=await import("./verify-mayuri-landing-j.mjs");
  await verifyMayuriLandingJ({p,wait,read,cdp});
 }
 if(fighter==="gaara"&&process.env.BVN_GAARA_LANDING_J==="1"){const {verifyGaaraLandingJ}=await import("./verify-gaara-landing-j.mjs");await verifyGaaraLandingJ({p,wait,read,cdp});}
 if(fighter==="gaara"&&process.env.BVN_GAARA_SECOND_JUMP==="1"){const {verifyGaaraSecondJump}=await import("./verify-gaara-second-jump.mjs");await verifyGaaraSecondJump({p,hold,read,wait});}
 if(fighter==="gaara"&&process.env.BVN_GAARA_AIR_DASH==="1"){const {verifyGaaraAirDash}=await import("./verify-gaara-air-dash.mjs");await verifyGaaraAirDash({p,cdp,read,wait});}
 if(fighter==="gaara"&&process.env.BVN_GAARA_AIR_U==="1"){const {verifyGaaraAirU}=await import("./verify-gaara-air-u.mjs");await verifyGaaraAirU({p,read,wait,cdp});}
 if(fighter==="gaara"&&process.env.BVN_GAARA_AIR_J==="1"){const {verifyGaaraAirJ}=await import("./verify-gaara-air-j.mjs");await verifyGaaraAirJ({p,read,wait,cdp});}
 if(fighter==="gaara"&&process.env.BVN_GAARA_FINAL_ALLOW==="1"){const {verifyGaaraFinalAllow}=await import("./verify-gaara-final-allow.mjs");await verifyGaaraFinalAllow({p,read,wait,cdp});}
 if(fighter==="gaara"&&process.env.BVN_GAARA_AIR_HURT==="1"){const {verifyGaaraAirHurt}=await import("./verify-gaara-air-hurt.mjs");await verifyGaaraAirHurt({p,read,wait,cdp});}
 if(fighter==="gaara"&&process.env.BVN_GAARA_DASH_BRAKE==="1"){const {verifyGaaraDashBrake}=await import("./verify-gaara-dash-brake.mjs");await verifyGaaraDashBrake({p,read,wait});}
 if(fighter==="renji"&&process.env.BVN_RENJI_LANDING_J==="1"){const {verifyRenjiLandingJ}=await import("./verify-renji-landing-j.mjs");await verifyRenjiLandingJ({p,wait,read});}
 if(fighter==="renji"&&process.env.BVN_RENJI_AIR_COUNTER==="1"){const {verifyRenjiAirCounter}=await import("./verify-renji-air-counter.mjs");await verifyRenjiAirCounter({p,wait,read});}
 if(fighter==="renji"&&process.env.BVN_RENJI_SECOND_JUMP==="1"){const {verifyRenjiSecondJump}=await import("./verify-renji-second-jump.mjs");await verifyRenjiSecondJump({p,cdp,wait,read});}
 if(fighter==="renji"&&process.env.BVN_RENJI_GARRA_INPUT==="1"){const {verifyRenjiGarraInput}=await import("./verify-renji-garra-input.mjs");await verifyRenjiGarraInput({p,cdp,read,wait});}
 if(fighter==="renji"&&process.env.BVN_RENJI_GUARD_PRIORITY==="1"){const {verifyRenjiGuardInputPriority}=await import("./verify-renji-guard-input-priority.mjs");await verifyRenjiGuardInputPriority({p,cdp,read,wait});}
 if(fighter==="renji"&&process.env.BVN_RENJI_GUARD_RECOVERY_GRANTS==="1"){const {verifyRenjiGuardRecoveryGrants}=await import("./verify-renji-guard-recovery-grants.mjs");await verifyRenjiGuardRecoveryGrants({p,cdp,read,wait});}
 if(fighter==="renji"&&process.env.BVN_RENJI_GUARD_ACTIONS==="1"){const {verifyRenjiGuardActions}=await import("./verify-renji-guard-actions.mjs");await verifyRenjiGuardActions({p,cdp,read,wait});}
 if(fighter==="renji"&&process.env.BVN_RENJI_GUARD_DROP==="1"){const {verifyRenjiGuardDrop}=await import("./verify-renji-guard-drop.mjs");await verifyRenjiGuardDrop({p,cdp,read,wait,recovery:process.env.BVN_RENJI_DROP_RECOVERY==="early"?"early":process.env.BVN_RENJI_DROP_RECOVERY==="1"});}
 if(fighter==="renji"&&process.env.BVN_RENJI_BURST_LOW_QI==="1"){const {verifyRenjiBurstQi}=await import("./verify-renji-burst-qi.mjs");await verifyRenjiBurstQi({p,read,wait});}
 if(fighter==="renji"&&process.env.BVN_RENJI_HURT_BURST==="1"){const {verifyRenjiEnergyBurst}=await import("./verify-renji-energy-burst.mjs");await verifyRenjiEnergyBurst({p,cdp,read,wait,touch:process.env.BVN_RENJI_BURST_TOUCH==="1",dashes:Number(process.env.BVN_RENJI_BURST_DASHES??0),corner:process.env.BVN_RENJI_BURST_CORNER==="1"});}
 if(fighter==="renji"&&process.env.BVN_RENJI_FORM_LIMITS==="1"){const {verifyRenjiFormLimits}=await import("./verify-renji-form-limits.mjs");await verifyRenjiFormLimits({p,cdp,read,wait});}
 if(fighter==="renji"&&(process.env.BVN_RENJI_BISHA_GRANTS==="1"||process.env.BVN_RENJI_FRONT_BISHA_GRANTS==="1")){const {verifyRenjiBishaGrants}=await import("./verify-renji-bisha-grants.mjs");await verifyRenjiBishaGrants({p,cdp,read,wait,near:process.env.BVN_RENJI_FRONT_BISHA_GRANTS==="1"});}
 if(fighter==="renji"&&process.env.BVN_RENJI_FRESH_GUARD==="1"){const {verifyRenjiFreshGuard}=await import("./verify-renji-fresh-guard.mjs");await verifyRenjiFreshGuard({p,read,wait});}
 if(fighter==="renji"&&process.env.BVN_RENJI_DASH_GRANTS==="1"){const {verifyRenjiDashGrants}=await import("./verify-renji-dash-grants.mjs");await verifyRenjiDashGrants({p,cdp,wait,read});}
 if(fighter==="renji"&&process.env.BVN_RENJI_DASH_BISHA==="1"){const {verifyRenjiDashBisha}=await import("./verify-renji-dash-bisha.mjs");await verifyRenjiDashBisha({p,cdp,read,wait});}
 if(fighter==="renji"&&(process.env.BVN_RENJI_GUARD_BREAK==="1"||process.env.BVN_RENJI_BREAK_REHIT==="1")){const {verifyRenjiGuardBreak}=await import("./verify-renji-guard-break.mjs");await verifyRenjiGuardBreak({p,cdp,read,wait,followup:process.env.BVN_RENJI_BREAK_REHIT==="1"});}
 if(fighter==="renji"&&process.env.BVN_RENJI_GROUND_DASH==="1"){const {verifyRenjiGroundDash}=await import("./verify-renji-ground-dash.mjs");await verifyRenjiGroundDash({p,cdp,wait,read});}
 if(fighter==="renji"&&process.env.BVN_RENJI_AIR_DASH==="1"){const {verifyRenjiAirDash}=await import("./verify-renji-air-dash.mjs");await verifyRenjiAirDash({p,cdp,wait,read});}
 if(renjiUGroundTest){const {verifyRenjiGroundUTraining}=await import("./verify-renji-ground-u-training.mjs");await verifyRenjiGroundUTraining({p,cdp,wait,read});}
 if(renjiDirectionTest){const {verifyRenjiDirectionTraining}=await import("./verify-renji-direction-training.mjs");await verifyRenjiDirectionTraining({p,c,cdp,wait,read});}
 if(fighter==="ichigo_neixu"&&process.env.BVN_NEIXU_GROUND_PROJECTILE==="1"){const {verifyIchigoNeixuGroundProjectileTraining}=await import("./verify-ichigo-neixu-ground-projectile-training.mjs");await verifyIchigoNeixuGroundProjectileTraining({p,cdp,read,wait});}
 if(fighter==="ichigo_neixu"&&process.env.BVN_NEIXU_DOWN_U==="1"){const {verifyIchigoNeixuDownUTraining}=await import("./verify-ichigo-neixu-down-u-training.mjs");await verifyIchigoNeixuDownUTraining({p,cdp,read,wait});}
 if(fighter==="ichigo_neixu"&&process.env.BVN_NEIXU_DIRECTION==="1"){const {verifyIchigoNeixuDirectionTraining}=await import("./verify-ichigo-neixu-direction-training.mjs");await verifyIchigoNeixuDirectionTraining({p,cdp,read,wait});}
 if(fighter==="ichigo_neixu"&&process.env.BVN_NEIXU_CHAIN==="1"){const {verifyIchigoNeixuChainTraining}=await import("./verify-ichigo-neixu-chain-training.mjs");await verifyIchigoNeixuChainTraining({p,cdp,read,wait});}
 if(fighter==="ichigo_zero"&&process.env.BVN_ZERO_WANKAI_EARLY==="1"){const {verifyIchigoZeroWanKaiEarly}=await import("./verify-ichigo-zero-wankai-early.mjs");await verifyIchigoZeroWanKaiEarly({p,read,wait});}
 if(fighter==="ichigo_zero"&&process.env.BVN_ZERO_WANKAI==="1"){const {verifyIchigoZeroWanKaiTraining}=await import("./verify-ichigo-zero-wankai-training.mjs");await verifyIchigoZeroWanKaiTraining({p,cdp,read,wait});}
 if(["ichigo_zero","ichigo_neixu"].includes(fighter)&&process.env.BVN_NEIXU_WANKAI_NEXT==="1"){const {verifyNeixuWanKaiNext}=await import("./verify-neixu-wankai-next.mjs");await verifyNeixuWanKaiNext({p,read,wait,fighter});}
 if(["ichigo_zero","ichigo_neixu"].includes(fighter)&&process.env.BVN_NEIXU_GUARD_BREAK==="1"){const {verifyNeixuGuardBreak}=await import("./verify-neixu-guard-break.mjs");await verifyNeixuGuardBreak({p,read,wait,fighter});}
 if(["ichigo_zero","ichigo_neixu"].includes(fighter)&&process.env.BVN_NEIXU_GROUND_DASH==="1"){const {verifyNeixuGroundDash}=await import("./verify-neixu-ground-dash.mjs");await verifyNeixuGroundDash({p,read,wait:(fn,label)=>wait(fn,label,8),fighter});}
 if(["ichigo_zero","ichigo_neixu"].includes(fighter)&&process.env.BVN_NEIXU_GUARD==="1"){const {verifyNeixuGuard}=await import("./verify-neixu-guard.mjs");await verifyNeixuGuard({p,read,wait,fighter});}
 if(["ichigo_zero","ichigo_neixu"].includes(fighter)&&process.env.BVN_NEIXU_SUPER==="1"){const {verifyNeixuSuperBisha}=await import("./verify-neixu-super-bisha.mjs");await verifyNeixuSuperBisha({p,read,wait,fighter});}
 if(["ichigo_zero","ichigo_neixu"].includes(fighter)&&process.env.BVN_NEIXU_BISHA==="1"){const {verifyNeixuNormalBisha}=await import("./verify-neixu-normal-bisha.mjs");await verifyNeixuNormalBisha({p,read,wait,fighter});}
 if(["ichigo_zero","ichigo_neixu"].includes(fighter)&&process.env.BVN_NEIXU_DIVE==="1"){const {verifyNeixuDive}=await import("./verify-neixu-air-dive.mjs");await verifyNeixuDive({p,read,wait,fighter});}
 if(["ichigo_zero","ichigo_neixu"].includes(fighter)&&process.env.BVN_NEIXU_SWORD==="1"){const {verifyNeixuAirSword}=await import("./verify-neixu-air-sword.mjs");await verifyNeixuAirSword({p,read,wait,fighter});}
 if(["ichigo_zero","ichigo_neixu"].includes(fighter)&&process.env.BVN_NEIXU_THROWS==="1"){const {verifyNeixuThrows}=await import("./verify-neixu-throws.mjs");await verifyNeixuThrows({p,cdp,read,wait,fighter});}
 if(["ichigo_zero","ichigo_neixu"].includes(fighter)&&process.env.BVN_NEIXU_LAND==="1"){const {verifyNeixuLanding}=await import("./verify-neixu-landing.mjs");await verifyNeixuLanding({p,read,wait,fighter});}
 if(["ichigo_zero","ichigo_neixu"].includes(fighter)&&process.env.BVN_NEIXU_GRANTS==="1"){const {verifyNeixuGrants}=await import("./verify-neixu-ground-grants.mjs");await verifyNeixuGrants({p,read,wait,fighter});}
 if(fighter==="ichigo_zero"&&process.env.BVN_NEIXU_TRANSFORM_GROUND_PROJECTILE==="1"){const {verifyIchigoNeixuGroundProjectileTraining}=await import("./verify-ichigo-neixu-ground-projectile-training.mjs");await verifyIchigoNeixuGroundProjectileTraining({p,cdp,read,wait});}
 if(fighter==="ichigo_zero"&&process.env.BVN_NEIXU_TRANSFORM_DOWN_U==="1"){const {verifyIchigoNeixuDownUTraining}=await import("./verify-ichigo-neixu-down-u-training.mjs");await verifyIchigoNeixuDownUTraining({p,cdp,read,wait});}
 if(fighter==="ichigo_zero"&&process.env.BVN_NEIXU_TRANSFORM_DIRECTION==="1"){const {verifyIchigoNeixuDirectionTraining}=await import("./verify-ichigo-neixu-direction-training.mjs");await verifyIchigoNeixuDirectionTraining({p,cdp,read,wait});}
 if(fighter==="ichigo_zero"&&process.env.BVN_NEIXU_TRANSFORM_CHAIN==="1"){const {verifyIchigoNeixuChainTraining}=await import("./verify-ichigo-neixu-chain-training.mjs");await verifyIchigoNeixuChainTraining({p,cdp,read,wait});}
 if(fighter==="ichigo_zero"&&process.env.BVN_ZERO_GROUND_BISHA==="1"){const {verifyIchigoZeroGroundBishaTraining}=await import("./verify-ichigo-zero-ground-bisha-training.mjs");await verifyIchigoZeroGroundBishaTraining({p,cdp,read,wait});}
 if(fighter==="ichigo_zero"&&process.env.BVN_ZERO_UPPER_BISHA==="1"){const {verifyIchigoZeroUpperBishaTraining}=await import("./verify-ichigo-zero-upper-bisha-training.mjs");await verifyIchigoZeroUpperBishaTraining({p,cdp,read,wait});}
 if(fighter==="ichigo_zero"&&process.env.BVN_ZERO_THROWS==="1"){const {verifyIchigoZeroThrowsTraining}=await import("./verify-ichigo-zero-throws-training.mjs");await verifyIchigoZeroThrowsTraining({p,cdp,read,wait});}
 if(fighter==="ichigo_zero"&&process.env.BVN_ZERO_GROUND_DASH==="1"){const {verifyIchigoZeroGroundDash}=await import("./verify-ichigo-zero-ground-dash.mjs");await verifyIchigoZeroGroundDash({p,cdp,read,wait});}
 if(fighter==="ichigo_zero"&&process.env.BVN_ZERO_AIR_DASH==="1"){const {verifyIchigoZeroAirDash}=await import("./verify-ichigo-zero-air-dash.mjs");await verifyIchigoZeroAirDash({p,cdp,read,wait});}
 if(fighter==="ichigo_zero"&&process.env.BVN_ZERO_AIR_INTERACTIONS==="1"){const {verifyIchigoZeroAirInteractions}=await import("./verify-ichigo-zero-air-interactions.mjs");await verifyIchigoZeroAirInteractions({p,wait,read});}
 if(fighter==="ichigo_zero"&&process.env.BVN_ZERO_AIR==="1"){const {verifyIchigoZeroAirTraining}=await import("./verify-ichigo-zero-air-training.mjs");await verifyIchigoZeroAirTraining({p,cdp,wait,read});}
 if(fighter==="ichigo_zero"&&process.env.BVN_ZERO_CANCELS==="1"){const {verifyIchigoZeroGroundCancels}=await import("./verify-ichigo-zero-ground-cancels.mjs");await verifyIchigoZeroGroundCancels({p,wait,read});}
 if(fighter==="ichigo_zero"&&process.env.BVN_ZERO_DOWN_U==="1"){const {verifyIchigoZeroDownUTraining}=await import("./verify-ichigo-zero-down-u-training.mjs");await verifyIchigoZeroDownUTraining({p,cdp,wait,read});}
 if(fighter==="ichigo_zero"&&process.env.BVN_ZERO_PROJECTILES==="1"){const {verifyIchigoZeroProjectileTraining}=await import("./verify-ichigo-zero-projectile-training.mjs");await verifyIchigoZeroProjectileTraining({p,cdp,wait,read});}
 if(fighter==="ichigo_zero"&&process.env.BVN_ZERO_DIRECTION==="1"){const {verifyIchigoZeroDirectionTraining}=await import("./verify-ichigo-zero-direction-training.mjs");await verifyIchigoZeroDirectionTraining({p,cdp,wait,read});}
 if(fighter==="ichigo_zero"&&process.env.BVN_ZERO_CHAIN==="1"){const {verifyIchigoZeroJ23Training}=await import("./verify-ichigo-zero-j23-training.mjs");await verifyIchigoZeroJ23Training({p,cdp,wait,read});}
 if(fighter==="kenshin"&&process.env.BVN_KENSHIN_GROUND_GHOST){const {verifyKenshinGroundGhost}=await import("./helpers/kenshin-ground-ghost.mjs");await verifyKenshinGroundGhost({p,cdp,read,wait});}
 if(fighter==="kenshin"&&process.env.BVN_KENSHIN_WANKAI){const {verifyKenshinWankai}=await import("./helpers/kenshin-wankai.mjs");await verifyKenshinWankai({p,cdp,read,wait});}
 if(fighter==="kenshin"&&process.env.BVN_KENSHIN_SUPER_BISHA){const {verifyKenshinSuperBisha}=await import("./helpers/kenshin-super-bisha.mjs");await verifyKenshinSuperBisha({p,cdp,read,wait});}
 if(fighter==="kenshin"&&process.env.BVN_KENSHIN_UPPER_BISHA){const {verifyKenshinUpperBisha}=await import("./helpers/kenshin-upper-bisha.mjs");await verifyKenshinUpperBisha({p,cdp,read,wait});}
 if(fighter==="kenshin"&&process.env.BVN_KENSHIN_NEUTRAL_BISHA){const {verifyKenshinNeutralBisha}=await import("./helpers/kenshin-neutral-bisha.mjs");await verifyKenshinNeutralBisha({p,cdp,read,wait});}
 if(fighter==="kenshin"&&process.env.BVN_KENSHIN_THROW2){const {verifyKenshinThrow2}=await import("./helpers/kenshin-throw2.mjs");await verifyKenshinThrow2({p,cdp,read,wait});}
 if(fighter==="kenshin"&&process.env.BVN_KENSHIN_THROW1){const {verifyKenshinThrow1}=await import("./helpers/kenshin-throw1.mjs");await verifyKenshinThrow1({p,cdp,read,wait});}
 if(fighter==="kenshin"&&process.env.BVN_KENSHIN_FLOOR_DIRECTION){const {verifyKenshinFloorDirection}=await import("./helpers/kenshin-floor-direction.mjs");await verifyKenshinFloorDirection({p,cdp,read,wait});}
 if(fighter==="kenshin"&&process.env.BVN_KENSHIN_J3_JUMP){const {verifyKenshinJ3Jump}=await import("./helpers/kenshin-j3-jump.mjs");await verifyKenshinJ3Jump({p,cdp,read,wait});}
 if(fighter==="kenshin"&&process.env.BVN_KENSHIN_FLOOR_DASH){const {verifyKenshinFloorDash}=await import("./helpers/kenshin-floor-dash.mjs");await verifyKenshinFloorDash({p,cdp,read,wait});}
 if(fighter==="kenshin"&&process.env.BVN_KENSHIN_UP_U){const {verifyKenshinUpU}=await import("./helpers/kenshin-up-u.mjs");await verifyKenshinUpU({p,cdp,read,wait});}
 if(fighter==="kenshin"&&process.env.BVN_KENSHIN_DOWN_J_GRANTS){const {verifyKenshinDownJGrants}=await import("./helpers/kenshin-down-j-grants.mjs");await verifyKenshinDownJGrants({p,cdp,read,wait});}
 if(fighter==="kenshin"&&process.env.BVN_KENSHIN_DOWN_U){const {verifyKenshinDownU}=await import("./helpers/kenshin-down-u.mjs");await verifyKenshinDownU({p,cdp,read,wait});}
 if(fighter==="kenshin"&&process.env.BVN_KENSHIN_GROUND_U){const {verifyKenshinGroundU}=await import("./helpers/kenshin-ground-u.mjs");await verifyKenshinGroundU({p,cdp,read,wait});}
 if(fighter==="kenshin"&&process.env.BVN_KENSHIN_UP_J){const {verifyKenshinUpJ}=await import("./helpers/kenshin-up-j.mjs");await verifyKenshinUpJ({p,cdp,read,wait});}
 if(fighter==="kenshin"&&process.env.BVN_KENSHIN_DOWN_J){const {verifyKenshinDownJ}=await import("./helpers/kenshin-down-j.mjs");await verifyKenshinDownJ({p,cdp,read,wait});}
 if(fighter==="kenshin"&&process.env.BVN_KENSHIN_GROUND_CHAIN){const {verifyKenshinGroundChain}=await import("./helpers/kenshin-ground-chain.mjs");await verifyKenshinGroundChain({p,cdp,read,wait});}
 if(fighter==="kenshin"&&process.env.BVN_KENSHIN_GHOST_CANCEL){const {verifyKenshinGhostCancels}=await import("./helpers/kenshin-ghost-cancel.mjs");await verifyKenshinGhostCancels({p,cdp,read,wait});}
 if(fighter==="kenshin"&&process.env.BVN_KENSHIN_GHOST){const {verifyKenshinGhost}=await import("./helpers/kenshin-ghost.mjs");await verifyKenshinGhost({p,cdp,read,wait});}
 if(fighter==="kenshin"&&process.env.BVN_KENSHIN_AIR){const {verifyKenshinAir}=await import("./helpers/kenshin-air.mjs");await verifyKenshinAir({p,hold,read,wait});}
 if(renjiChainTest){const {verifyRenjiJ23Training}=await import("./verify-renji-j23-training.mjs");await verifyRenjiJ23Training({p,c,cdp,wait,read});}
 // G6a exits while the actual detached child is still live. The archived
 // evidence may retain the last frame, but the live fight and drawing stop.
 if(fighter==="konan"&&process.env.BVN_KONAN_DOWN_U){
  await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle","idle before active child exit");await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad4");await wait(w=>w.f.p2.konanDownUChildren?.some(q=>q.frame===2),"live detached child before title",4);await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowDown");
 }
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");
 await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
 w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));
 w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 const duExitPaint=fighter==="konan"&&process.env.BVN_KONAN_DOWN_U?await p.evaluate(()=>konanDU.child):null;
 await p.clock.runFor(3500);assert.equal((await read()).f.tick,exited.f.tick);
 if(duExitPaint!==null){assert.equal(await p.evaluate(()=>konanDU.child),duExitPaint);console.log(JSON.stringify({detachedExit:true,lastTick:exited.f.tick,paintStopped:true}));}
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({fighter,source:spec.symbol,frames:[...new Set(d.rows.map(r=>r.p2.frame))],contacts:d.rows.flatMap(r=>r.contacts),paint:d.obs.actor,clips:d.obs.clips,voices:d.obs.sounds,portrait:true,title:true}));
 }
 }
}finally{await b.close();}
