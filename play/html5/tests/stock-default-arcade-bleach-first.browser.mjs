import {representativeFixtureConfig,installArcadeRepresentativeObserver,selectRepresentativeProfile,assertRepresentativeTerminal} from "./helpers/arcade-representative-route-observer.mjs";
import {installArcadeFinalMusicProbe,runArcadeBleachFinalBack} from "./helpers/arcade-bleach-final-live.mjs";
import {installArcadeBleachSeventhProbe,runArcadeBleachSeventhOpening,runArcadeBleachEighthOpening} from "./helpers/arcade-bleach-seventh-live.mjs";
import {installArcadeBleachSixthProbe,runArcadeBleachSixthOpening} from "./helpers/arcade-bleach-sixth-live.mjs";
import {installArcadeBleachFifthProbe,runArcadeBleachFifthOpening} from "./helpers/arcade-bleach-fifth-live.mjs";
import {createArcadeResultObserver} from "./helpers/arcade-result-observer.mjs";
import {installArcadeBleachFourthProbe,runArcadeBleachFourthOpening} from "./helpers/arcade-bleach-fourth-live.mjs";
import {installRenjiSecondZhao3Live,runRenjiSecondZhao3Live} from "./helpers/arcade-renji-second-zhao3-live.mjs";
import {installArcadeBleachThirdProbe,assertArcadeBleachThirdOpening,trialArcadeBleachThirdOrdinary} from "./helpers/arcade-bleach-third-live.mjs";
import {installRenjiSecondContinueObserver,runRenjiSecondContinueFixture} from "./helpers/arcade-renji-second-continue-live.mjs";
import {installRenjiSecondResultControl,runRenjiSecondResultFixture} from "./helpers/arcade-renji-second-result-live.mjs";
import {traceOneTailArt} from "./helpers/trace-one-tail-art.mjs";
import {trialBleachNativeJump} from "./helpers/arcade-bleach-native-jump-live.mjs";
import {trialNarutoWankai} from "./helpers/arcade-naruto-wankai-live.mjs";
import {trialNarutoDownBisha} from "./helpers/arcade-naruto-down-bisha-live.mjs";
import {trialNarutoUpperBisha} from "./helpers/arcade-naruto-upper-bisha.mjs";
import {trialNarutoGroundBishaFinal} from "./helpers/arcade-naruto-ground-bisha-final.mjs";
import {trialNarutoGroundBisha} from "./helpers/arcade-naruto-ground-bisha.mjs";
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
assert(!url.search&&!url.hash);
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage(),errors=[];
 const trial=process.env.BVN_BLEACH_GROUND??"player",rival=process.env.BVN_BLEACH_RIVAL??"uryuu";p.on("pageerror",e=>errors.push(e.message));
 const heldAirJ=process.env.BVN_HELD_AIR_J_U==="1"&&trial==="air-j-u-hit-link";
 const r2Control=process.env.BVN_BLEACH_R2_CONTROL??"",winnerNext=!!process.env.BVN_BLEACH_WINNER_NEXT,r2Result=process.env.BVN_BLEACH_R2_RESULT??"";
 assert(!r2Result||["player-ko","cpu-ko","player-time","cpu-time","cpu-wall-ko"].includes(r2Result)&&!r2Control&&winnerNext&&Number(process.env.BVN_BLEACH_SECOND_DRAW)>=2/3);
 assert(["","jump-ordinary","guard","clock-only"].includes(r2Control));assert(!r2Control||winnerNext&&Number(process.env.BVN_BLEACH_SECOND_DRAW)>=2/3,"R2 controlled paths require original Renji draw");
 const r2Zhao3=process.env.BVN_BLEACH_R2_ZHAO3==="1";
 assert(!r2Zhao3||!r2Control&&!r2Result&&winnerNext&&Number(process.env.BVN_BLEACH_SECOND_DRAW)>=2/3);
 const r2Continue=process.env.BVN_BLEACH_R2_CONTINUE??"";
 assert(!r2Continue||r2Result==="cpu-ko"&&["yes","no"].includes(r2Continue)||r2Continue==="no"&&r2Result==="cpu-time");
 const thirdDraw=process.env.BVN_BLEACH_THIRD_DRAW===undefined?null:Number(process.env.BVN_BLEACH_THIRD_DRAW);
 assert(thirdDraw===null||r2Result==="player-ko"&&thirdDraw>=0&&thirdDraw<1);
 const thirdIntro=thirdDraw!==null&&Math.floor(thirdDraw*3)===0,thirdResult=process.env.BVN_BLEACH_R3_RESULT??"";
 assert(!thirdResult||thirdIntro&&["player-ko","cpu-ko","cpu-time"].includes(thirdResult));
 const thirdContinue=process.env.BVN_BLEACH_R3_CONTINUE??"";assert(!thirdContinue||thirdContinue==="no"&&thirdResult==="cpu-time"||thirdContinue==="yes"&&thirdResult==="cpu-ko");
 const fourthResult=process.env.BVN_BLEACH_R4_RESULT??"",fourthOpening=process.env.BVN_BLEACH_R4_OPEN==="1"||!!fourthResult;assert(!fourthOpening||thirdResult==="player-ko");
 assert(!fourthResult||fourthResult==="player-ko");
 const fifthResult=process.env.BVN_BLEACH_R5_RESULT??"",fifthOpening=process.env.BVN_BLEACH_R5_OPEN==="1"||!!fifthResult;assert(!fifthResult||fifthResult==="player-ko");assert(!fifthOpening||fourthResult==="player-ko");
 const sixthResult=process.env.BVN_BLEACH_R6_RESULT??"",sixthOpening=process.env.BVN_BLEACH_R6_OPEN==="1"||!!sixthResult;assert(!sixthResult||sixthResult==="player-ko");assert(!sixthOpening||fifthResult==="player-ko");
 const seventhResult=process.env.BVN_BLEACH_R7_RESULT??"",seventhOpening=process.env.BVN_BLEACH_R7_OPEN==="1"||!!seventhResult;
 assert(!seventhResult||seventhResult==="player-ko");assert(!seventhOpening||sixthResult==="player-ko");
 const eighthResult=process.env.BVN_BLEACH_R8_RESULT??"";assert(!eighthResult||eighthResult==="player-ko"&&seventhResult==="player-ko");
 const compactArtwork=sixthOpening&&process.env.BVN_ARCADE_COMPACT_ART==="1";
 const representative=process.env.BVN_ARCADE_PROFILE==="representative";
 if(representative){
  assert(trial==="ground-u-series"&&rival==="uryuu"&&winnerNext&&r2Result==="player-ko"&&thirdResult==="player-ko"&&fourthResult==="player-ko"&&fifthResult==="player-ko"&&sixthResult==="player-ko"&&seventhResult==="player-ko"&&eighthResult==="player-ko"&&!r2Continue&&!thirdContinue);
  await c.addInitScript(installArcadeRepresentativeObserver,representativeFixtureConfig(1));
 }
 if(sixthOpening){
  const line=(file,needle,standalone=false)=>{
   const rows=readFileSync(new URL("../core/"+file,import.meta.url),"utf8").split("\n");
   const matches=rows.flatMap((row,i)=>(standalone?row.trimStart().startsWith(needle):row.includes(needle))?[i+1]:[]);
   assert.equal(matches.length,1,"ambiguous or missing R6 probe in "+file);
   return matches[0];
  };
  // Only the standalone ground KO branch. playNarutoDeathVoice has the same inline expression.
  const attackLine=line("stock-arcade-candidate-ai.mjs",'sample("attack"'),bgmLine=line("stock-arcade-candidate-intro.mjs","chosen=Math.random()"),dieRateLine=line("local-duel-ko-runtime.mjs",'(random(),candidateEntry.id==="uryuu"',true);
  assert(attackLine>0&&bgmLine>0&&dieRateLine>0);
  if(seventhResult)await c.addInitScript(installArcadeBleachSeventhProbe,{attackLine:eighthResult?attackLine:null,bgmLine,dieRateLine,eighth:true,compact:compactArtwork});
  if(seventhOpening)await c.addInitScript(installArcadeBleachSeventhProbe,{attackLine:seventhResult?attackLine:null,bgmLine,dieRateLine,compact:compactArtwork});
  await c.addInitScript(installArcadeBleachSixthProbe,{attackLine:sixthResult?attackLine:null,bgmLine,dieRateLine,compact:compactArtwork});
 }
 if(fifthOpening){const attackLine=readFileSync(new URL("../core/stock-arcade-candidate-ai.mjs",import.meta.url),"utf8").split("\n").findIndex(l=>l.includes('sample("attack"'))+1;assert(attackLine>0);await c.addInitScript(installArcadeBleachFifthProbe,{attackLine:fifthResult?attackLine:null,compact:compactArtwork});}
 if(fourthOpening){
  const attackLine=readFileSync(new URL("../core/stock-arcade-candidate-ai.mjs",import.meta.url),"utf8").split("\n").findIndex(l=>l.includes('sample("attack"'))+1;
  assert(attackLine>0);await c.addInitScript(installArcadeBleachFourthProbe,{attackLine:fourthResult?attackLine:null,compact:compactArtwork});
 }
 if(thirdIntro){
  const attackLine=readFileSync(new URL("../core/stock-arcade-candidate-ai.mjs",import.meta.url),"utf8").split("\n").findIndex(l=>l.includes('sample("attack"'))+1;
  assert(attackLine>0);await c.addInitScript(installArcadeBleachThirdProbe,{attackLine,moveLine:readFileSync(new URL("../core/stock-arcade-candidate-ai.mjs",import.meta.url),"utf8").split("\n").findIndex(l=>l.includes('sample("move"'))+1,resultControl:thirdResult||false,compact:compactArtwork});
 }
 const guardLine=r2Control==="guard"?readFileSync(new URL("../core/stock-arcade-candidate-ai.mjs",import.meta.url),"utf8").split("\n").findIndex(l=>l.includes('sample("defense"'))+1:0;
 if(r2Control==="guard")assert(guardLine>0);
 if(trial==="ground-up-u-hit")await c.addInitScript(()=>{
   window.zhao3ScoreDraw=0;const draw=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
     if(this.canvas.id==="duel"&&window.bvnStockBleachFirstIntro?.ground?.p1.active==="naruto-zhao3"&&im?.width===57&&im.height===502&&args.length===8)
       window.zhao3ScoreDraw++;
     return draw.call(this,im,...args);
   };
 });
 if(process.env.BVN_BLEACH_WINNER_NEXT)await c.addInitScript(()=>{
   const draw=CanvasRenderingContext2D.prototype.drawImage;
   window.r2Visual={narutoJ:0,narutoHurt:0,renjiJ:0,renjiHurt:0,renjiGuard:0,renjiJump:0,jumpFx:0,landFx:0};
   window.r2SourceAudio=[];
   const start=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args){
    if(this.buffer&&window.bvnStockBleachSecondIntro?.ground)window.r2SourceAudio.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels,this.loop]);
    return Reflect.apply(start,this,args);
   };
   window.r2Physical=[];
   for(const type of ["keydown","keyup"])addEventListener(type,e=>{
    if(e.isTrusted&&window.bvnStockBleachSecondIntro?.playable&&["KeyA","KeyD","KeyJ"].includes(e.code))window.r2Physical.push([type,e.code]);
   });
   CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
    const r=Reflect.apply(draw,this,[image,...args]),ground=window.bvnStockBleachSecondIntro?.ground;
    if(!ground||this.canvas.id!=="duel"||args.length!==8)return r;
    const [w,h]=[image.width,image.height];
    if(w===54&&h===223&&ground.p1.active==="attack")window.r2Visual.narutoJ++;
    if(w===52&&h===160&&ground.p1.active==="hurt")window.r2Visual.narutoHurt++;
    if(w===127&&h===340&&ground.p2.candidateJ)window.r2Visual.renjiJ++;
    if(w===94&&h===1966&&ground.p2.active==="native-jump")window.r2Visual.renjiJump++;
    if(w===342&&h===22)window.r2Visual.jumpFx++;
    if(w===333&&h===17)window.r2Visual.landFx++;
    if(w===137&&h===3034){
     if(ground.p2.pose==="hurt")window.r2Visual.renjiHurt++;
     if(ground.p2.active==="guard")window.r2Visual.renjiGuard++;
    }
    return r;
   };
 });
 if(heldAirJ)await c.addInitScript(()=>{
  const m={draw:{j:0,u:0},voices:[],keys:[]},draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
   const r=Reflect.apply(draw,this,[image,...args]);
   if(this.canvas.id==="duel"&&args.length===8&&this.globalAlpha===1){
    if(image.width===72&&image.height===577)m.draw.j++;
    if(image.width===65&&image.height===312)m.draw.u++;
   }
   return r;
  };
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.buffer&&!this.loop)m.voices.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);
   return Reflect.apply(start,this,args);
  };
  for(const type of ["keydown","keyup"])addEventListener(type,e=>{if(e.isTrusted&&["KeyJ","KeyU"].includes(e.code))m.keys.push([type,e.code]);});
  Object.defineProperty(window,"__heldAirSourceEvidence",{get:()=>JSON.parse(JSON.stringify(m))});
 });
 if(trial.includes("-one-guard")||trial.includes("-one-dash-"))await c.addInitScript(traceOneTailArt,[{id:"guard",w:512,h:69,sha:"530b4752c71d9099a3a3e03c3c4da4f3962085aa83e237db15ee27e78724a4f1"},{id:"dash",w:108,h:191,sha:"20cf0224704538e19de2949280be397bddf29a3825cec22e20b45052806130d0"},{id:"shadow",w:108,h:191,sha:"d717b470c22c878fe50537558ce99a383dc3f071b25508ac5cda8c3ad0858f92"}]);
 if(trial.includes("-one-native-dash"))await c.addInitScript(traceOneTailArt,[{id:"dash",w:108,h:191,sha:"20cf0224704538e19de2949280be397bddf29a3825cec22e20b45052806130d0"},{id:"shadow",w:108,h:191,sha:"d717b470c22c878fe50537558ce99a383dc3f071b25508ac5cda8c3ad0858f92"},{id:"oneAirDash",w:69,h:1028,sha:"8eed216c5ca5ba0fd402cfbe08530c7b0ea955360d2a54dae48299f5a9b5ede7"},{id:"oneHurt",w:152,h:5155,sha:"be208f44b9bf88b9a9df10626bc0ceaa181972f3ace75074f20393fc39eacc7b"}]);
 if(trial.endsWith("-one-native-air-hurt")||trial.endsWith("-one-native-air-counter"))await c.addInitScript(traceOneTailArt,[{id:"oneHurt",w:152,h:5155,sha:"be208f44b9bf88b9a9df10626bc0ceaa181972f3ace75074f20393fc39eacc7b"}]);
 if(trial.endsWith("-one-native-air")||trial.endsWith("-one-native-air-pair")||trial.endsWith("-one-native-air-pair-u"))await c.addInitScript(traceOneTailArt,[{id:"oneAirJ",w:512,h:77,sha:"11062c8f3049fb78a519784557dbc6a5faafe21592fafb6382410b4a5d0a7f14"},{id:"oneAirU",w:512,h:80,sha:"e0bc131d0221d22e8bb5ab17a75d965898a0d0cab127d6366a523ae9c540813a"}]);
 if(trial.endsWith("-one-kon"))await c.addInitScript(traceOneTailArt,[{id:"kon",w:187,h:1989,sha:"c932e1f77f96fb40e3390cbecad88b353c21051777c984054eaccec2d53c1119"}]);
 if(trial.endsWith("-one-replacement"))await c.addInitScript(traceOneTailArt,[{id:"replacement",w:992,h:132,sha:"9359a2d462d1300ef0ef4692142255f309fbd0649269e67639e365dedc9298fa"}]);
 await c.addInitScript(({kind,pick,rival,nextPick,thirdDraw,fourthOpening,fifthOpening,sixthOpening,seventhOpening,compactArtwork,r2Control,guardLine,winnerNext,representative})=>{Error.stackTraceLimit=50;const rand=Math.random;let draws=0,replayIndex=0;window.r2ControlledDraws=0;window.r2ControlledKeys=[];
  // One source-decision row from the actual native tick20 RED, not a fabricated
  // actor or a replay of the whole match. Other controlled rows are legal
  // source draws for the bounded ordinary-hit fixture.
  const jumpRow=[.013625655960451621,.7115836506262456,.8634320294789857,.09802233641416525,.27939825121888706,.22979107040723834,.5455171433677451,.15984630739383954,.0005864731129652245,.04436979618743386,.7519791755635826,.3764459032448333];
  Math.random=()=>{const stack=Error().stack;if(representative){draws=window.missionDraws;if(stack.includes("initSingle"))window.__bvnRepresentativeRoute.nativeMissionRoll();}if(stack.includes("initSingle")){draws++;window.missionDraws=draws;if(draws===2)return nextPick;if(draws===3&&thirdDraw!==null){
    if(window.__bvnR3Fixture){const actual=window.__bvnR3Fixture.controlledRoll({stack,missionDraws:draws});if(actual!==thirdDraw)throw Error("Missing exact R2 winner source for third draw");return actual;}
    return thirdDraw;
  }if(draws===4&&fourthOpening){
    const a=window.bvnStockArcadeEvidence;
    if(!stack.includes("advanceStockArcadeStage")||a?.mission?.index!==2||a.mission.p2.fighter!=="ichigo_wanjie"||a.series?.winner!==1||a.series.p1Wins!==2||a.series.cause!=="ko"||a.seriesClock?.sourceIndex!==2)throw Error("Missing actual Bankai R3 exit for fourth draw");
    return 0;
  }if(draws===5&&fifthOpening){
    const a=window.bvnStockArcadeEvidence;
    if(!stack.includes("advanceStockArcadeStage")||a?.mission?.index!==3||a.mission.p2.fighter!=="kenpachi"||a.series?.winner!==1||a.series.p1Wins!==2||a.series.cause!=="ko"||a.seriesClock?.sourceIndex!==3)throw Error("Missing actual Kenpachi R4 exit for fifth draw");
    return 0;
  }if(draws===6&&sixthOpening){
    const a=window.bvnStockArcadeEvidence;
    if(!stack.includes("advanceStockArcadeStage")||a?.mission?.index!==4||a.mission.p2.fighter!=="ichigo_xuhua"||a.series?.winner!==1||a.series.p1Wins!==2||a.series.cause!=="ko"||a.seriesClock?.sourceIndex!==4)throw Error("Missing actual FullHollow R5 exit for sixth draw");
    return 0;
  }if(draws===7&&seventhOpening){
    const a=window.bvnStockArcadeEvidence;
    if(!stack.includes("advanceStockArcadeStage")||a?.mission?.index!==5||a.mission.p2.fighter!=="toushirou_wanjie"||a.series?.winner!==1||a.series.p1Wins!==2||a.series.cause!=="ko"||a.seriesClock?.sourceIndex!==5)throw Error("Missing actual R6 exit for seventh draw");
    return .5; // original two-choice pool, second member
  }if(draws===8&&seventhOpening){
    const a=window.bvnStockArcadeEvidence;
    if(!stack.includes("advanceStockArcadeStage")||a?.mission?.index!==6||a.mission.p2.fighter!=="yin"||a.series?.winner!==1||a.series.p1Wins!==2||a.series.cause!=="ko"||a.seriesClock?.sourceIndex!==6)throw Error("Missing actual R7 exit for eighth draw");
    return 0; // original sole Aizen member, no extra or replacement draw
  }return draws===1?pick:rand();}
  if(draws===3&&window.__bvnR3Fixture){
   const value=window.__bvnR3Fixture.controlledRoll({stack,missionDraws:draws});if(value!==null)return value;
  }
  if(draws===4&&window.__bvnR4Control){const value=window.__bvnR4Control({stack,missionDraws:draws});if(value!==null)return value;}
  if(draws===5&&window.__bvnR5Control){const value=window.__bvnR5Control({stack,missionDraws:draws});if(value!==null)return value;}
  if(draws===8&&window.__bvnR8Control){const value=window.__bvnR8Control({stack,missionDraws:draws});if(value!==null)return value;}
  if(draws===7&&window.__bvnR7Control){const value=window.__bvnR7Control({stack,missionDraws:draws});if(value!==null)return value;}
  if(draws===6&&window.__bvnR6Control){const value=window.__bvnR6Control({stack,missionDraws:draws});if(value!==null)return value;}
  if(draws>=2&&winnerNext){
   if(r2Control&&stack.includes("sampleArcadeBleachSecondNeutral")){
    const g=window.bvnStockBleachSecondIntro?.ground;
    if(g){window.r2ControlledDraws++;
     if(r2Control==="clock-only")return .95;
     if(r2Control==="guard"){
      const blocked=g.contacts.some(c=>c.attacker==="p1"&&c.kind==="block"),gap=Math.abs(g.p1.x-g.p2.x);
      const caller=Number(stack.match(/at sampleNeutral[^\n]*stock-arcade-candidate-ai\.mjs:(\d+):\d+/)?.[1]);
      if(!blocked&&caller===guardLine&&g.p1.active==="attack"&&g.p1.frame<=130&&["idle","walk"].includes(g.p2.pose)&&gap<=60){
       window.r2ControlledKeys.push({tick:g.tick,key:"defense",roll:.005846489331678195});return .005846489331678195;
      }
      return .95;
     }
     if(replayIndex<jumpRow.length&&(replayIndex>0||g.p2.pose==="walk"&&g.p2.frame===19))return jumpRow[replayIndex++];
     if(g.contacts.some(c=>c.attacker==="p1"&&c.kind==="hit"&&c.hitVO?.id==="k1")&&["idle","walk"].includes(g.p2.pose)&&Math.abs(g.p1.x-g.p2.x)<70)return .0499;
     return .95;
    }
   }
   return rand();
  }
  if(["ground-bisha-wankai-four-air-native-counter","ground-bisha-wankai-one-native-air-counter"].includes(kind)&&stack.includes("resolveContacts")&&window.bvnStockBleachFirstIntro?.ground?.p2.active==="native-air-j")return .4;
  if(stack.includes("sampleArcadeBleachFirstNeutral")){const g=window.bvnStockBleachFirstIntro?.ground;
   if(["ground-bisha-wankai-four-air-native-counter","ground-bisha-wankai-one-native-air-counter"].includes(kind)&&window.cpuNativeAir&&g?.p1.inAir){if(g.p2.y-g.p1.y>50)return .15;if(g.p2.active==="native-jump"&&g.p2.y<g.p1.y)return .0499;}
   if(kind==="cpu-native-jump"&&window.cpuNativeJump&&g?.p1.inAir&&g.p2.y-g.p1.y>55&&["idle","walk"].includes(g.p2.pose))return .15;
   if(["ground-down-j-steel-prewindow","ground-up-u-steel","ground-up-u-counter","ground-up-u-air-counter"].includes(kind)&&g?.p1.actionState===0&&g.p2.actionState===0&&Math.abs(g.p1.x-g.p2.x)<152&&!g.contacts.length)return .0499;
   if((kind.startsWith("ground-bisha-wankai-four-ko")||kind==="ground-bisha-wankai-four-si"||kind==="ground-bisha-wankai-four-throw1"||kind==="ground-bisha-wankai-four-throw2"||kind.startsWith("ground-bisha-wankai-four-dash-")||kind.startsWith("ground-bisha-wankai-four-air-")||kind.startsWith("ground-bisha-wankai-four-guard")||["ground-bisha-wankai-one-native-air","ground-bisha-wankai-one-native-air-hurt","ground-bisha-wankai-one-native-air-counter" ,"ground-bisha-wankai-one-native-air-pair"].includes(kind))&&window.fourPull&&[1302,1858].includes(g?.p1.actorSymbol)&&g.p1.pose==="idle"&&["idle","walk"].includes(g.p2.pose))return .2;
   if(kind==="ground-bisha-wankai-four-down-u-steel"&&window.fourSteelCpu&&g?.p1.actorSymbol===1858&&["idle","walk"].includes(g.p2.pose)&&Math.abs(g.p1.x-g.p2.x)<50)return .0499;
   if(kind==="ground-bisha-wankai-one-native-dash-hurt"&&window.oneDashHurtCpu&&g?.p1.actorSymbol===1302&&g.p1.inAir&&g.p1.active==="naruto-yw-dash"&&g.p1.formDashState?.airborne&&g.p1.frame>=46&&["idle","walk"].includes(g.p2.pose)&&Math.abs(g.p1.x-g.p2.x)<55)return .0499;
   if(kind==="ground-bisha-wankai-one-native-air-hurt"&&window.oneAirHurtCpu&&g?.p1.actorSymbol===1302&&g.p1.inAir&&g.p1.active==="naruto-yw-air-j"&&["idle","walk"].includes(g.p2.pose)&&Math.abs(g.p1.x-g.p2.x)<55)return .0499;
   if(kind==="ground-bisha-wankai-four-air-hurt"&&window.fourAirHurtCpu&&g?.p1.actorSymbol===1858&&g.p1.inAir&&g.p1.active==="naruto-sw-air-j"&&["idle","walk"].includes(g.p2.pose)&&Math.abs(g.p1.x-g.p2.x)<55)return .0499;
   if(kind.startsWith("ground-bisha-wankai-one-steel-")&&g?.p1.actorSymbol===1302&&g.p2.pose==="idle"){
    if(window.oneSteelCpu&&g.p1.active==="naruto-yw-"+(kind.endsWith("-air")?"air-i":kind.endsWith("-overload")?"i":kind.split("-").at(-1))&&g.p1.bishaState&&!g.p1.bishaState.casterOnly&&g.p1.frame>=({i:523,wi:609,si:706,air:609,overload:523}[kind.split("-").at(-1)]??10000)&&Math.abs(g.p2.x-g.p1.x)<56)return .0499;
   }
   if(kind==="ground-bisha-wankai-one-steel-guard"&&window.oneGuardPull&&g?.p1.actorSymbol===1302&&g.p1.defenseActive&&g.p2.pose==="idle")return Math.abs(g.p2.x-g.p1.x)<45?.0499:.2;
   if(kind.endsWith("-one-replacement")&&window.oneReplacementCpu&&g?.p1.actorSymbol===1302&&g.p2.pose==="idle"&&Math.abs(g.p2.x-g.p1.x)<50)return .0499;
   if(kind==="ground-bisha-wankai-one-guard"&&window.oneGuardCpu&&g?.p1.actorSymbol===1302&&g.p1.defenseActive&&["idle","walk"].includes(g.p2.pose)&&Math.abs(g.p1.x-g.p2.x)<55)return .0499;
   if(kind==="ground-bisha-wankai-four-guard"&&window.fourGuardCpu&&g?.p1.actorSymbol===1858&&g.p1.defenseActive&&["idle","walk"].includes(g.p2.pose)&&Math.abs(g.p1.x-g.p2.x)<55)return .0499;
   if(kind==="ground-bisha-wankai-four-hurt"&&window.fourCpu&&g?.p1.actorSymbol===1858&&!g.contacts.some(c=>c.sourceAction==="naruto-four-tail-hurt")&&["idle","walk"].includes(g.p2.pose)&&Math.abs(g.p1.x-g.p2.x)<45)return .0499;
   if(kind==="ground-bisha-wankai-hurt"&&window.wankaiCpu&&g?.p1.actorSymbol===1302&&!g.contacts.some(c=>c.sourceAction==="naruto-wankai-hurt")&&["idle","walk"].includes(g.p2.pose)&&Math.abs(g.p1.x-g.p2.x)<(rival==="uryuu"?120:45))return .0499;
   if((kind==="cpu"&&g?.contacts.length===0||kind==="cpu-series"||kind==="block"&&g?.contacts.length===0&&g.p1.defenseActive||kind==="break"&&!g?.contacts.some(c=>c.kind==="break")&&g?.p1.defenseActive)&&g&&["idle","walk"].includes(g.p2.pose)&&Math.abs(g.p1.x-g.p2.x)<(rival==="uryuu"?125:55))return .0499;return .95;}return rand();};
  window.nativeAirDraw=0;window.nativeJumpDraw=0;window.wankaiDraw={cast:0,form:0,second:0,four:0,sj:0,sjShadow:0,wi:0,wiFace:0,i:0,iFace:0,si:0,throw1:0,throw2:0,dash:0,dashShadow:0,jump:0,airJ:0,airU:0,airUShadow:0,guard:0,oneU:0,oneDownU:0,oneUpU:0,oneDownJ:0,oneUpJ:0,oneThrow1:0,oneThrow2:0,oneI:0,oneIFace:0,oneWI:0,oneWIFace:0,oneSI:0,oneSIFace:0,oneGuard:0,oneDash:0,oneDashShadow:0,oneHurt:0,oneAirDash:0,oneAirJ:0,oneAirU:0,oneAirUShadow:0};window.bleachBishaDraw={actor:0,face:0,upper:0};window.bleachCatchDraw=0;window.bleachMagicDraw=0;const draw=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(compactArtwork&&window.missionDraws>1)return draw.call(this,im,...args);if(window.traceOneTailBitmap?.(im)==="oneHurt"&&window.bvnStockBleachFirstIntro?.ground?.p1.active==="naruto-yw-hurt")window.wankaiDraw.oneHurt++;if(window.traceOneTailBitmap?.(im)==="oneAirDash")window.wankaiDraw.oneAirDash++;if(window.traceOneTailBitmap?.(im)==="oneAirJ")window.wankaiDraw.oneAirJ++;if(window.traceOneTailBitmap?.(im)==="oneAirU")window.wankaiDraw.oneAirU++;if(im instanceof OffscreenCanvas&&im.width===512&&im.height===80&&this.globalAlpha<1)window.wankaiDraw.oneAirUShadow++;if(window.traceOneTailBitmap?.(im)==="kon")window.oneKonDraw=(window.oneKonDraw??0)+1;if(window.traceOneTailBitmap?.(im)==="replacement")window.oneReplacementDraw=(window.oneReplacementDraw??0)+1;if(window.traceOneTailBitmap?.(im)==="shadow"&&this.globalAlpha<1)window.wankaiDraw.oneDashShadow++;if(window.traceOneTailBitmap?.(im)==="dash"&&window.bvnStockBleachFirstIntro?.ground?.p1.active==="naruto-yw-dash")window.wankaiDraw.oneDash++;if(window.traceOneTailBitmap?.(im)==="guard"&&window.bvnStockBleachFirstIntro?.ground?.p1.active==="naruto-yw-guard")window.wankaiDraw.oneGuard++;if(window.bvnStockBleachFirstIntro?.ground?.p1.active==="naruto-yw-si"){if(im.width===1024&&im.height===303)window.wankaiDraw.oneSI++;if(im.width===169&&im.height===120)window.wankaiDraw.oneSIFace++;}if(["naruto-yw-wi","naruto-yw-air-i"].includes(window.bvnStockBleachFirstIntro?.ground?.p1.active)){if(im.width===512&&im.height===1282)window.wankaiDraw.oneWI++;if(im.width===169&&im.height===120)window.wankaiDraw.oneWIFace++;}if(window.bvnStockBleachFirstIntro?.ground?.p1.active==="naruto-yw-i"){if(im.width===512&&im.height===845)window.wankaiDraw.oneI++;if(im.width===169&&im.height===120)window.wankaiDraw.oneIFace++;}if(im?.width===512&&im.height===65&&window.bvnStockBleachFirstIntro?.ground?.p1.active==="naruto-yw-throw2")window.wankaiDraw.oneThrow2++;if(im?.width===512&&im.height===65)window.wankaiDraw.oneThrow1++;if(im?.width===512&&im.height===193)window.wankaiDraw.oneUpJ++;if(im?.width===512&&im.height===125)window.wankaiDraw.oneDownJ++;if(im?.width===332&&im.height===3193&&window.bvnStockBleachFirstIntro?.ground?.p2.active==="native-air-j")window.nativeAirDraw++;if(kind==="cpu-native-jump"&&window.bvnStockBleachFirstIntro?.ground?.p2.active==="native-jump"&&[["chad",104,2463],["uryuu",512,108],["ichigo_zero",78,559]].some(([id,w,h])=>id===rival&&im?.width===w&&im?.height===h))window.nativeJumpDraw++;if(im?.width===512&&im.height===359)window.wankaiDraw.oneUpU++;if(im?.width===512&&im.height===937)window.wankaiDraw.oneDownU++;if(im?.width===512&&im.height===113)window.wankaiDraw.oneU++;if(im?.width===512&&im.height===71)window.wankaiDraw.guard++;if(im?.width===512&&im.height===92){window.wankaiDraw.airU++;if(this.globalAlpha<.8)window.wankaiDraw.airUShadow++;}if(im?.width===512&&im.height===93)window.wankaiDraw.airJ++;if(im?.width===512&&im.height===141)window.wankaiDraw.jump++;if(im?.width===512&&im.height===74){window.wankaiDraw.dash++;if(this.globalAlpha<.8)window.wankaiDraw.dashShadow++;}if(im?.width===512&&im.height===309)window.wankaiDraw.throw2++;if(im?.width===512&&im.height===72)window.wankaiDraw.throw1++;if(im?.width===1024&&im.height===2444)window.wankaiDraw.si++;if(im?.width===512&&im.height===545)window.wankaiDraw.i++;if(im?.width===169&&im.height===120&&args[2]===254&&args[3]===180)window.wankaiDraw.iFace++;if(im?.width===512&&im.height===1110)window.wankaiDraw.wi++;if(im?.width===170&&im.height===121&&args[2]===254&&args[3]===180)window.wankaiDraw.wiFace++;if(im?.width===512&&im.height===409){window.wankaiDraw.sj++;if(this.globalAlpha<.8)window.wankaiDraw.sjShadow++;}if(im?.width===1024&&im.height===1728)window.wankaiDraw.second++;if(im?.width===512&&im.height===195)window.wankaiDraw.four++;if(im?.width===512&&im.height===397)window.wankaiDraw.cast++;if(im?.width===306&&im.height===2457)window.wankaiDraw.form++;if(im?.width===512&&im?.height===112)window.bleachBishaDraw.upper++;if(im?.width===512&&im?.height===924)window.bleachBishaDraw.actor++;if(im?.width===169&&im?.height===120&&args[2]===254&&args[3]===180)window.bleachBishaDraw.face++;if(im?.width===134&&im?.height===630&&args[2]===132&&args[3]===124)window.bleachCatchDraw++;if(im?.width===59&&im?.height===185)window.bleachMagicDraw++;return draw.call(this,im,...args);};
  window.bleachSound=[];window.bleachWinnerAudio=[];const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer){window.bleachSound.push([this.buffer.length,this.loop,this.buffer.sampleRate]);if(this.buffer.sampleRate===16000&&[107712,459072].includes(this.buffer.length))window.bleachWinnerAudio.push([this.buffer.length,this.loop,performance.now()]);}return start.apply(this,a);};
 },{kind:trial,pick:{uryuu:.1,chad:.5,ichigo_zero:.9}[rival],nextPick:Number(process.env.BVN_BLEACH_SECOND_DRAW??{uryuu:.1,chad:.5,ichigo_zero:.9}[rival]),rival,thirdDraw,fourthOpening,fifthOpening,sixthOpening,seventhOpening,compactArtwork,r2Control,guardLine,winnerNext,representative});
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 const read=()=>p.evaluate(()=>{window.__bvnRepresentativeRoute?.observe();return {t:window.bvnStockTitleEvidence,a:window.bvnStockArcadeEvidence,s:window.bvnCharacterSelectEvidence,g:window.bvnStockBleachFirstIntro,r2:window.bvnStockBleachSecondIntro,r3:window.bvnStockBleachThirdIntro,r4:window.bvnStockBleachFourthIntro,r5:window.bvnStockBleachFifthIntro,r6:window.bvnStockBleachSixthIntro,r7:window.bvnStockBleachSeventhIntro,r8:window.bvnStockBleachEighthIntro,notice:document.querySelector("#asset-status").textContent};});
 async function wait(f,why,poll=read){for(let i=0;i<1100;i++){const r=await poll();if(errors.length)throw Error(errors.join(";"));if(f(r))return r;await p.clock.runFor(20);await sleep(4);}throw Error(why+" "+JSON.stringify(await read()));}
 // Keep the native callback cadence. During long transitions poll only the
 // arcade channel and recheck a full witness before accepting a transition.
 const waitArcade=compactArtwork?async(f,why)=>{
  await wait(f,why,()=>p.evaluate(()=>({a:window.bvnStockArcadeEvidence})));
  const full=await read();assert(f(full),why);return full;
 }:wait;
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 // Signed assets load on wall time, while the original logo uses the virtual clock.
 // Give each phase its own bounded wait; do not consume the logo budget loading assets.
 await wait(r=>r.t?.boot?.phase==="logo"||r.t?.boot?.button,"signed boot assets");
 let w=await wait(r=>r.t?.boot?.button&&Math.abs(r.t.boot.panelY-100)<.001,"update");await mid(w.t.boot.button);await p.clock.runFor(80);if((await read()).t.boot.phase==="notice")await p.keyboard.press("j");await wait(r=>r.t.titleInput&&r.t.boot.phase==="title","title");await tap(396,300);
 w=await wait(r=>r.t.menuInput,"menu");await mid(w.t.rows.find(r=>r.key==="single"));w=await wait(r=>r.t.section==="single"&&r.t.rows.some(t=>t.key==="arcade"),"single");
 async function arcade(){await p.clock.runFor(260);await mid((await read()).t.rows.find(r=>r.key==="arcade"));await p.clock.runFor(230);if((await read()).t.phase==="ready")await mid((await read()).t.rows.find(r=>r.key==="arcade"));}
 await arcade();w=await wait(r=>r.a?.phase==="tutorial"||r.t.phase==="ready"&&r.notice.includes("再选一次"),"tutorial");
 if(!w.a){await arcade();await wait(r=>r.a?.phase==="tutorial","retry");}
 await tap(741,28);await p.clock.runFor(1020);await tap(741,28);await wait(r=>r.s?.mode===20&&r.s.stage==="fighter"&&r.s.inputReady,"original fighter selection");
 if(representative)await selectRepresentativeProfile(p);
 await tap(750,125);await tap(750,125);w=await wait(r=>r.s?.stage==="assist"&&r.s.inputReady,"Naruto selection");assert.deepEqual(w.s.fighterChoices,["naruto"]);
 if(trial==="break"){await p.waitForLoadState("networkidle");await sleep(400);}
 await p.evaluate(([t,r])=>{localStorage.setItem("bvn33-native-fighter-life",(t==="ground-bisha-wankai-fatal"||t==="ground-bisha-wankai-one-maximum-ko"||t==="ground-bisha-wankai-one-upper-ko"||t==="ground-bisha-wankai-one-neutral-ko")?(r==="uryuu"?"1":"0.5"):t==="ground-bisha-down-final"?"1":t==="ground-bisha-down-early"?"1":["ground-bisha-early-series","ground-bisha-upper-early"].includes(t)?"0.5":["ground-bisha-final-series","ground-bisha-upper-final","ground-bisha-down-final"].includes(t)?"1":t.startsWith("ground-bisha")?"3":"0.5");localStorage.setItem("bvn33-native-fight-time",(t.startsWith("ground-bisha-wankai-four")||["ground-bisha-wankai-one-i","ground-bisha-wankai-one-wi","ground-bisha-wankai-one-super-grants","ground-bisha-wankai-one-air-super","ground-bisha-wankai-one-steel-i","ground-bisha-wankai-one-steel-wi","ground-bisha-wankai-one-steel-si","ground-bisha-wankai-one-steel-guard","ground-bisha-wankai-one-steel-air","ground-bisha-wankai-one-steel-overload","ground-bisha-wankai-one-replacement","ground-bisha-wankai-one-kon","ground-bisha-wankai-one-maximum-ko","ground-bisha-wankai-one-upper-ko","ground-bisha-wankai-one-neutral-ko","ground-bisha-wankai-one-wall","ground-bisha-wankai-one-right-wall","ground-bisha-wankai-one-super-priority","ground-bisha-wankai-one-native-air","ground-bisha-wankai-one-native-air-hurt","ground-bisha-wankai-one-native-air-counter","ground-bisha-wankai-one-native-landing-j","ground-bisha-wankai-one-native-air-pair","ground-bisha-wankai-one-native-air-pair-u","ground-bisha-wankai-one-native-dash","ground-bisha-wankai-one-native-dash-overload","ground-bisha-wankai-one-native-dash-hurt","ground-bisha-wankai-one-walking-super","ground-bisha-wankai-one-si","ground-bisha-wankai-one-guard","ground-bisha-wankai-one-dash-i","ground-bisha-wankai-one-dash-wi","ground-bisha-wankai-one-dash-si"].includes(t))?"-1":t.includes("ground-bisha-down-")||t==="ground-bisha-wankai-fatal"?"90":"60");},[trial,rival]);await tap(40,125);
 w=await wait(r=>r.a?.mission,"true opposite faction");assert.deepEqual([w.a.mission.p1.fighter,w.a.mission.p2.fighter,w.a.mission.p1.assister,w.a.mission.p2.assister,w.a.mission.map],["naruto",rival,"kon","orihime","jianchang"]);
 w=await wait(r=>["bleach-first-active","bleach-first-round-boundary","bleach-first-combat-boundary","bleach-first-loaded","loading-failed"].includes(r.a.phase),"actual source intro+round");
 assert.equal(w.a.phase,"bleach-first-active",JSON.stringify(w));assert.equal(w.a.loaded.jobs,6);assert.equal(w.a.loaded.floorCount,0);assert(w.g.hud&&w.g.opening&&w.g.finished&&w.g.playable);
 assert.deepEqual(w.g.events.filter(e=>e.type==="actor-intro").map(e=>[e.id,e.startFrame,e.idleFrame]),[["naruto",1118,1179],[rival,...({uryuu:[1069,1139],chad:[944,968],ichigo_zero:[687,730]})[rival]]]);
 const downTrial=trial==="ground-down-j"||trial==="ground-down-j-whiff",downWhiff=trial==="ground-down-j-whiff",j4Series=trial==="ground-j4-series",j4Chain=trial==="ground-j4-chain"||j4Series,jChain=trial==="ground-j-chain"||j4Chain,lockedMode=trial==="ground-u-locked-first"?1:trial==="ground-u-locked-second"?2:0,uSeries=trial==="ground-u-series"||!!lockedMode,isU=trial==="ground-u"||uSeries,shotSeen=new Set(),hpSequence=[],qiSequence=[];let fired=false;let chainStarted=false,chainReleased=false;const chainHits=[],heavyFrames=new Set(),airFrames=new Set();let minY=Infinity,launchY=null,landCue=false;const downFrames=new Set(),downVictimFrames=new Set(),downImpacts=new Set(),downShadows=new Set(),downDust=new Set(),downCues=new Set();let downStarted=false,downPressed=false,downTrigger=false,downSteel=false;const j4DeathPhases=new Set(),j4DeathFrames=new Set(),j4FloorCues=new Set(),j4DeathVoices=new Map(),j4RoundQi=[];let j4LastRound=0;let heldAttackKey=null;const fatalRows=[],roundStarts=[],koCleared=new Set(),lockedRows=new Map(),lockedObserved=new Map();let lastStartRound=0;
 const losing=trial==="cpu-series",series=trial==="series"||uSeries||j4Series||losing,seen=new Set(),rivalFrames=new Set(),winFrames=new Set(),magicFrames=new Set(),breakFrames=new Set(),rounds=new Set(),movingToTarget=isU?82:["block","break"].includes(trial)?(rival==="uryuu"?117:rival==="ichigo_zero"?34:25):(trial==="cpu"||losing)&&rival==="uryuu"?117:36;let blocking=false,moving=null,attack=false,photoRound=0,lastAssist=null,lossProof=null,maxFreeze=0;
 if(trial==="cpu-native-jump"){await trialBleachNativeJump(p,rival);}
 else if(["ground-bisha-wankai","ground-bisha-wankai-j","ground-bisha-wankai-hurt","ground-bisha-wankai-jump","ground-bisha-wankai-round","ground-bisha-wankai-fatal","ground-bisha-wankai-j2","ground-bisha-wankai-chain","ground-bisha-wankai-four","ground-bisha-wankai-four-j","ground-bisha-wankai-four-hurt","ground-bisha-wankai-four-chain","ground-bisha-wankai-four-j4","ground-bisha-wankai-four-ko","ground-bisha-wankai-four-ko-j3","ground-bisha-wankai-four-ko-j4","ground-bisha-wankai-four-down-u","ground-bisha-wankai-four-down-u-steel","ground-bisha-wankai-four-neutral-u","ground-bisha-wankai-four-wj","ground-bisha-wankai-four-wu","ground-bisha-wankai-four-sj","ground-bisha-wankai-four-wi","ground-bisha-wankai-four-i","ground-bisha-wankai-four-si","ground-bisha-wankai-four-throw1","ground-bisha-wankai-four-throw2","ground-bisha-wankai-four-dash-i","ground-bisha-wankai-four-dash-wi","ground-bisha-wankai-four-dash-si","ground-bisha-wankai-four-jump","ground-bisha-wankai-four-air-j","ground-bisha-wankai-four-air-u","ground-bisha-wankai-four-guard","ground-bisha-wankai-four-air-hurt","ground-bisha-wankai-four-air-contact","ground-bisha-wankai-four-guard-su","ground-bisha-wankai-four-guard-si","ground-bisha-wankai-one-u","ground-bisha-wankai-one-down-u","ground-bisha-wankai-one-up-u","ground-bisha-wankai-four-air-native-counter","ground-bisha-wankai-one-down-j","ground-bisha-wankai-one-up-j","ground-bisha-wankai-one-throw1","ground-bisha-wankai-one-throw2","ground-bisha-wankai-one-i","ground-bisha-wankai-one-wi","ground-bisha-wankai-one-super-grants","ground-bisha-wankai-one-air-super","ground-bisha-wankai-one-steel-i","ground-bisha-wankai-one-steel-wi","ground-bisha-wankai-one-steel-si","ground-bisha-wankai-one-steel-guard","ground-bisha-wankai-one-steel-air","ground-bisha-wankai-one-steel-overload","ground-bisha-wankai-one-replacement","ground-bisha-wankai-one-kon","ground-bisha-wankai-one-maximum-ko","ground-bisha-wankai-one-upper-ko","ground-bisha-wankai-one-neutral-ko","ground-bisha-wankai-one-wall","ground-bisha-wankai-one-right-wall","ground-bisha-wankai-one-super-priority","ground-bisha-wankai-one-native-air","ground-bisha-wankai-one-native-air-hurt","ground-bisha-wankai-one-native-air-counter","ground-bisha-wankai-one-native-landing-j","ground-bisha-wankai-one-native-air-pair","ground-bisha-wankai-one-native-air-pair-u","ground-bisha-wankai-one-native-dash","ground-bisha-wankai-one-native-dash-overload","ground-bisha-wankai-one-native-dash-hurt","ground-bisha-wankai-one-walking-super","ground-bisha-wankai-one-si","ground-bisha-wankai-one-guard","ground-bisha-wankai-one-dash-i","ground-bisha-wankai-one-dash-wi","ground-bisha-wankai-one-dash-si"].includes(trial)){await trialNarutoWankai(p,trial.endsWith("-j"),trial.endsWith("-hurt")?rival:null,trial==="ground-bisha-wankai-jump",trial.endsWith("-round"),trial.endsWith("-fatal"),trial.endsWith("-j2"),trial==="ground-bisha-wankai-chain",trial.endsWith("-four"),trial.endsWith("-four-j"),trial==="ground-bisha-wankai-four-hurt",trial.endsWith("-four-chain"),trial.endsWith("-four-j4"),trial.endsWith("-four-ko-j4")?4:trial.endsWith("-four-ko-j3")?3:trial.endsWith("-four-ko"),trial.endsWith("-four-down-u"),trial.endsWith("-four-down-u-steel"),trial.endsWith("-four-neutral-u"),trial.endsWith("-four-wj"),trial.endsWith("-four-wu"),trial.endsWith("-four-sj"),trial.endsWith("-four-wi"),trial.endsWith("-four-i"),trial.endsWith("-four-si"),trial.endsWith("-four-throw1"),trial.endsWith("-four-throw2"),trial.startsWith("ground-bisha-wankai-four-dash-")?trial.split("-").at(-1):false,trial.endsWith("-four-jump"),trial.endsWith("-four-air-j"),trial.endsWith("-four-air-u"),trial.startsWith("ground-bisha-wankai-four-guard")?trial.split("-").at(-1):false,trial.endsWith("-four-air-hurt"),trial.endsWith("-four-air-contact"),trial.endsWith("-one-u"),trial.endsWith("-one-down-u"),trial.endsWith("-one-up-u"),trial.endsWith("-air-native-counter"),trial.endsWith("-one-down-j"),trial.endsWith("-one-up-j"),trial.endsWith("-one-throw1"),trial.endsWith("-one-throw2"),trial.endsWith("-one-i"),trial.endsWith("-one-wi"),trial.endsWith("-one-super-grants")?"grants":trial.endsWith("-one-native-air")?"native-air":trial.endsWith("-one-native-air-hurt")?"native-air-hurt":trial.endsWith("-one-native-air-counter")?"native-air-counter":trial.endsWith("-one-native-landing-j")?"native-landing-j":trial.endsWith("-one-native-air-pair")?"native-air-pair":trial.endsWith("-one-native-air-pair-u")?"native-air-pair-u":trial.endsWith("-one-native-dash")?"native-dash":trial.endsWith("-one-native-dash-overload")?"native-dash-overload":trial.endsWith("-one-native-dash-hurt")?"native-dash-hurt":trial.endsWith("-one-super-priority")?"super-priority":trial.endsWith("-one-right-wall")?"right-wall":trial.endsWith("-one-wall")?"wall":trial.endsWith("-one-neutral-ko")?"neutral-ko":trial.endsWith("-one-upper-ko")?"upper-ko":trial.endsWith("-one-maximum-ko")?"maximum-ko":trial.endsWith("-one-kon")?"kon":trial.endsWith("-one-replacement")?"replacement":trial.includes("-one-steel-")?"steel-"+trial.split("-").at(-1):trial.endsWith("-one-air-super")?"air":trial.endsWith("-one-walking-super")?"walking":trial.endsWith("-one-si"),trial.endsWith("-one-guard"),trial.includes("-one-dash-")?trial.split("-").at(-1):false);}
 else if(trial==="ground-bisha-down"){await trialNarutoDownBisha(p);}
 else if(trial==="ground-bisha-upper"){await trialNarutoUpperBisha(p);}
 else if(["ground-bisha-final-series","ground-bisha-early-series","ground-bisha-upper-final","ground-bisha-upper-early","ground-bisha-down-final","ground-bisha-down-early"].includes(trial)){await trialNarutoGroundBishaFinal(p,read,rival,trial.endsWith("early-series")||trial.endsWith("upper-early")||trial.endsWith("down-early"),trial.includes("upper"),trial.includes("down-"));}
 else if(trial==="ground-bisha"||trial==="ground-bisha-whiff"){await trialNarutoGroundBisha(p,trial==="ground-bisha-whiff");}
 else if(trial==="throw2"){
  const targetGap=Number(process.env.BVN_THROW2_GAP??(rival==="chad"?30:26));let started=false,held=true,freeze=0;const frames=new Set(),heldFrames=new Set(),magic=new Set(),catchCues=new Set(),phases=new Set(),floor=new Set();
  await p.keyboard.down("d");for(let i=0;i<400;i++){w=await read();const g=w.g.ground;if(g.p2.x-g.p1.x<=targetGap)break;await p.clock.runFor(17);}
  await p.keyboard.down("u");
  for(let i=0;i<1000;i++){
   w=await read();const g=w.g.ground,a=g.p1,d=g.p2;if(errors.length||g.reason)throw Error(JSON.stringify({errors,g}));
   if(a.active==="naruto-throw2"){started=true;if(held){held=false;await p.keyboard.up("u");await p.keyboard.up("d");}frames.add(a.frame);}
   if(a.active==="naruto-u"&&held)throw Error("source catch2 fell through neutral U "+JSON.stringify({a,d}));
   if(d.catchHeld)heldFrames.add(d.frame);if(d.active==="throw2-fly")phases.add(d.flyPhase);for(const x of g.throw2Fx.cues)magic.add(x);for(const x of g.catchFx.cues)catchCues.add(x);for(const x of g.downImpact.cues)floor.add(x);
   freeze=Math.max(freeze,g.freeze);if(started&&a.pose==="idle"&&d.pose==="idle")break;await p.clock.runFor(freeze<24?8:17);
  }
  if(held){await p.keyboard.up("u");await p.keyboard.up("d");}const g=w.g.ground,sound=await p.evaluate(()=>window.bleachSound),catchDraw=await p.evaluate(()=>window.bleachCatchDraw),magicDraw=await p.evaluate(()=>window.bleachMagicDraw);
  console.log(JSON.stringify({started,catchDraw,magicDraw,frames:[...frames],heldFrames:[...heldFrames],magic:[...magic],catchCues:[...catchCues],phases:[...phases],floor:[...floor],freeze,hp:[g.p1.hp,g.p2.hp],qi:[g.p1.qi,g.p2.qi],contacts:g.contacts,sound}));
  assert(started&&frames.has(603)&&catchDraw>0&&magicDraw>0&&freeze===24&&catchCues.has(25)&&magic.has(3)&&floor.has(16)&&floor.has(22));
  assert.deepEqual([g.p1.hp,g.p2.hp],[500,380]);assert.deepEqual(g.contacts.map(c=>[c.frame,c.hitType,c.hpAfter]),[[551,11,500],[566,4,480],[570,4,460],[574,4,440],[578,4,420],[582,4,400],[586,4,380]]);
  assert(Math.abs(g.p1.qi-40.4)<1e-8&&Math.abs(g.p2.qi-9.6)<1e-8&&heldFrames.size===1&&[...phases].join(",")==="beaten,fly,land,bounce,down,get-up");
  assert([5344,24192,9792,16128].every(n=>sound.some(v=>!v[1]&&v[0]===n)));
 }else if(trial==="throw1"||trial==="throw1-far"){
  const far=trial==="throw1-far",targetGap=Number(process.env.BVN_THROW1_GAP??(rival==="chad"?30:26));let moved=false,started=false,held=false,freeze=0,heldFrames=new Set(),frames=new Set(),catchCues=new Set(),heavyCues=new Set(),heldX=null;
  if(!far){await p.keyboard.down("d");for(let i=0;i<400;i++){w=await read();const g=w.g.ground;if(g.p2.x-g.p1.x<=targetGap)break;await p.clock.runFor(17);}moved=true;}else{await p.keyboard.down("d");await p.clock.runFor(100);}
  await p.keyboard.down("j");held=true;
  for(let i=0;i<500;i++){
   w=await read();const g=w.g.ground,a=g.p1,d=g.p2;if(errors.length||g.reason)throw Error(JSON.stringify({errors,g}));
   if([a.active==="naruto-throw1",a.active==="attack"].some(Boolean)){started=true;heldX??=[a.x,d.x];if(held){held=false;await p.keyboard.up("j");await p.keyboard.up("d");}}
   if(a.active==="naruto-throw1")frames.add(a.frame);if(d.catchHeld)heldFrames.add(d.frame);for(const x of g.catchFx.cues)catchCues.add(x);for(const x of g.heavyFx.cues)heavyCues.add(x);
   freeze=Math.max(freeze,g.freeze);if(started&&a.pose==="idle"&&d.pose==="idle")break;await p.clock.runFor(17);
  }
  if(held){await p.keyboard.up("j");await p.keyboard.up("d");}const g=w.g.ground,sound=await p.evaluate(()=>window.bleachSound),catchDraw=await p.evaluate(()=>window.bleachCatchDraw);
  console.log(JSON.stringify({catchDraw,far,moved,started,heldX,frames:[...frames],heldFrames:[...heldFrames],catchCues:[...catchCues],heavyCues:[...heavyCues],freeze,hp:[g.p1.hp,g.p2.hp],qi:[g.p1.qi,g.p2.qi],contacts:g.contacts,sound}));
  assert(started);if(far){assert(!frames.size&&!g.contacts.length&&g.p1.qi===0&&g.p2.hp===500);}else{
   assert.deepEqual([g.p1.hp,g.p2.hp],[500,450]);assert(g.contacts.length===2&&g.contacts[0].frame===521&&g.contacts[0].hitType===11&&g.contacts[0].hpAfter===500&&g.contacts[1].frame>=526&&g.contacts[1].frame<=527&&g.contacts[1].hitType===3&&g.contacts[1].hpAfter===450);assert.deepEqual([...heldFrames],[{uryuu:985,chad:859,ichigo_zero:604}[rival]]);assert(Math.abs(g.p1.qi-18.5)<1e-8&&g.p2.qi===4&&freeze===24&&frames.has(539)&&catchCues.has(25)&&heavyCues.has(9)&&catchDraw>0);assert([5344,8064,8261].every(n=>sound.some(v=>!v[1]&&v[0]===n&&v[2]===22050)));
  }
 }else if(trial==="air-u-series"||trial==="air-j-u-series"||trial==="air-j-series"||trial==="throw1-series"||trial==="throw2-series"||trial==="throw2-early-series"){
  const link=trial==="air-j-u-series",onlyJ=trial==="air-j-series",onlyThrow=trial==="throw1-series",onlyEarly=trial==="throw2-early-series",earlyHP=Number(process.env.BVN_THROW2_EARLY_HP??20),onlyThrow2=trial==="throw2-series"||onlyEarly,catchLimit=onlyEarly?earlyHP:120,deathSource=onlyEarly?"naruto-throw2-early-fatal":onlyThrow2?"naruto-throw2-fatal":onlyThrow?"naruto-throw1-fatal":onlyJ?"naruto-air-j-fatal":"naruto-air-u-fatal";let pendingLink=false,held=null,moving=false,retreating=false,lastRound=0,launch=null,slow=false;const phases=new Set(),frames=new Set(),floorCues=new Set(),deathVoices=new Map(),fatalRows=[],roundQi=[],roundHit=new Map(),lockedContacts=new Map();
  for(let i=0;i<12000;i++){
   w=await read();const g=w.g.ground,a=g.p1,d=g.p2;if(errors.length||g.reason)throw Error(JSON.stringify({errors,g}));
   const ko=g.settle?.ko,active=g.phase==="battle"&&g.settle?.nextRound?.actionEnabled!==false;
   if(active&&g.round!==lastRound){lastRound=g.round;roundQi.push([g.round,a.qi,d.qi]);}
   if(ko?.source===deathSource){phases.add(ko.phase);frames.add(ko.actorFrame);for(const c of ko.floorFx.cues)floorCues.add(c);deathVoices.set(g.round,ko.deathVoiceCues);slow||=ko.slowMotion;if(!launch)launch=[d.actionState,d.vecX,d.vecY,g.freeze];}
   for(const h of g.contacts.filter(h=>h.kind==="ko"))if(!fatalRows.some(x=>x.round===h.round))fatalRows.push(h);
   for(const h of g.contacts.filter(h=>h.kind==="locked-hit"))lockedContacts.set(h.round+":"+h.frame,h);
   if(!roundHit.has(g.round))roundHit.set(g.round,new Map());for(const h of g.contacts.filter(h=>h.round===g.round))roundHit.get(g.round).set(h.tick,h);
   if(["winner-loading","winner"].includes(w.a.phase))break;
   if(i%300===0&&process.env.BVN_DEBUG_PROGRESS)console.error(JSON.stringify({i,phase:w.a.phase,round:g.round,hp:[a.hp,d.hp],gap:d.x-a.x,poses:[a.pose,d.pose],held,ko:ko?.phase}));
   if(held==="down"&&a.active==="naruto-down-u"){await p.keyboard.up("s");await p.keyboard.up("u");held=null;}
   if(held==="plainU"&&a.active==="naruto-u"){await p.keyboard.up("u");held=null;}
   if(held==="j"&&a.active==="attack"){await p.keyboard.up("j");held=null;}
   if(held==="throw"&&a.active==="naruto-throw1"){await p.keyboard.up("j");await p.keyboard.up("d");moving=false;held=null;}
   if(held==="throw2"&&a.active==="naruto-throw2"){await p.keyboard.up("u");await p.keyboard.up("d");moving=false;held=null;}
   if(held==="throw2"&&a.active==="naruto-u")throw Error("Actual source throw2 fell through U "+JSON.stringify({a,d}));
   if(held==="throw"&&a.active==="attack")throw Error("Actual source throw fell through J1 "+JSON.stringify({a,d}));
   if(held==="k"&&a.inAir&&a.y<(link?500:530)){await p.keyboard.up("k");await p.keyboard.down(link||onlyJ?"j":"u");held=link||onlyJ?"airJ":"u";pendingLink=link;}
   if(held==="airJ"&&a.active==="naruto-air-j"){await p.keyboard.up("j");held=null;}
   if(pendingLink&&a.active==="naruto-air-j"&&a.frame>=92&&!held){await p.keyboard.down("u");held="u";pendingLink=false;}
   if(held==="u"&&a.active==="naruto-air-u"){await p.keyboard.up("u");held=null;}
   if(onlyThrow2&&active&&d.hp<=catchLimit&&d.isTouchSide&&!held){if(moving){await p.keyboard.up("d");moving=false;}if(!retreating){await p.keyboard.down("a");retreating=true;}await p.clock.runFor(17);continue;}
   if(retreating){await p.keyboard.up("a");retreating=false;}
   const gap=d.x-a.x,catchGap={chad:23.3,uryuu:27.1,ichigo_zero:25.4}[rival],catchNow=(onlyThrow&&d.hp<=40||onlyThrow2&&d.hp<=catchLimit)&&active&&!held&&["idle","walk"].includes(a.pose)&&a.facing===1&&!a.isTouchSide&&!d.isTouchSide&&a.cachedBodyFrame===a.frame&&d.pose==="idle"&&!g.shots.length&&gap>0&&gap-a.vecX*.5<catchGap;
   if(catchNow){await p.keyboard.down("d");await p.keyboard.down(onlyThrow2?"u":"j");held=onlyThrow2?"throw2":"throw";moving=true;await p.clock.runFor(17);continue;}
   const ready=active&&a.pose==="idle"&&d.pose==="idle"&&!g.shots.length,want=active&&["idle","walk"].includes(a.pose)&&d.pose==="idle"&&!g.shots.length&&!held&&gap>((onlyThrow&&d.hp<=40||onlyThrow2&&d.hp<=catchLimit)?catchGap-.1:36);
   if(want!==moving){await p.keyboard[want?"down":"up"]("d");moving=want;}
   if(ready&&!want&&!held&&gap>0){if(d.hp>(onlyThrow2&&!onlyEarly?200:100)){await p.keyboard.down("s");await p.keyboard.down("u");held="down";}else if(onlyThrow2&&!onlyEarly&&rival==="ichigo_zero"&&d.hp===200){await p.keyboard.down("u");held="plainU";}else if(onlyThrow2?d.hp>catchLimit:onlyThrow?d.hp>40:onlyJ?d.hp>20:!link&&d.hp>80){await p.keyboard.down("j");held="j";}else if(!onlyThrow&&!onlyThrow2){await p.keyboard.down("k");held="k";}}
   await p.clock.runFor(17);
  }
  if(held==="down"){await p.keyboard.up("s");await p.keyboard.up("u");}else if(held)await p.keyboard.up(held==="airJ"||held==="throw"?"j":held);if(moving)await p.keyboard.up("d");if(retreating)await p.keyboard.up("a");
  const g=w.g.ground,sound=await p.evaluate(()=>window.bleachSound);console.log(JSON.stringify({phase:w.a.phase,series:w.a.series,score:g.score,qi:[g.p1.qi,g.p2.qi],roundQi,fatalRows,locked:[...lockedContacts.values()],deathPhases:[...phases],deathFrames:[...frames],floorCues:[...floorCues],deathVoices:[...deathVoices],launch,slow,floorPcm:sound.filter(x=>!x[1]&&x[0]===(onlyJ||onlyThrow||onlyThrow2?15296:33888)&&x[2]===22050).length,roundHits:[...roundHit].map(([r,h])=>[r,[...h.values()].map(x=>[x.frame,x.hpAfter])])}));
  assert(["winner-loading","winner"].includes(w.a.phase));assert.deepEqual([w.a.series.winner,w.a.series.p1Wins,w.a.series.p2Wins],[1,2,0]);assert(Math.abs(g.score-(onlyEarly?(20620-earlyHP)*1.6:link||onlyJ||onlyThrow?32816:32800))<1e-8);assert(Math.abs(g.p1.qi-(onlyEarly?(120.4+(100-earlyHP)/20*3.4)*2:onlyThrow2?(rival==="ichigo_zero"?229.6:228):onlyThrow?217.4:onlyJ?197.4:link?207.4:204))<1e-8&&Math.abs(g.p2.qi-(onlyEarly?(620-earlyHP)*.16:link||onlyJ||onlyThrow?81.6:80))<1e-8);assert(roundQi.length===2&&Math.abs(roundQi[1][1]-(onlyEarly?120.4+(100-earlyHP)/20*3.4:onlyThrow2?(rival==="ichigo_zero"?114.8:114):onlyThrow?108.7:onlyJ?98.7:link?103.7:102))<1e-8&&Math.abs(roundQi[1][2]-(onlyEarly?(620-earlyHP)*.08:link||onlyJ||onlyThrow?40.8:40))<1e-8);
  assert.deepEqual([...phases],onlyThrow2?["beaten","fly","land","bounce","down","dead"]:onlyJ||onlyThrow?["beaten","bounce","down","dead"]:["beaten","land","heavy-down","dead"]);assert.deepEqual([...floorCues],onlyThrow2?[16,22]:onlyJ||onlyThrow?[22]:[19]);assert.deepEqual([...deathVoices.values()],[1,1]);assert.deepEqual(launch,onlyEarly?[21,0,0,3]:onlyThrow2?[22,-10,0,3]:onlyThrow?[21,5,0,24]:onlyJ?[21,3,8,3]:[22,10,10,24]);assert(slow!==!!(onlyJ||onlyThrow)&&fatalRows.length===2&&fatalRows.every(h=>onlyEarly?h.frame===566+(earlyHP/20-1)*4&&h.hitType===4:onlyThrow2?h.frame>=586&&h.frame<=588&&h.hitType===4:onlyThrow?h.frame>=526&&h.frame<=527&&h.hitType===3:onlyJ?h.frame>=89&&h.frame<=92&&h.hitType===2:(link?h.frame>=111&&h.frame<=121&&h.victimYBefore>554:h.frame===111)&&h.hitType===3&&!!h.airJFollow===link));assert(sound.filter(x=>!x[1]&&x[0]===(onlyJ||onlyThrow||onlyThrow2?15296:33888)&&x[2]===22050).length===2);
  if(onlyEarly){
   const per=(120-earlyHP)/20,first=566+(earlyHP/20-1)*4;
   assert.equal(lockedContacts.size,per*2);
   for(const round of [1,2])assert.deepEqual([...lockedContacts.values()].filter(h=>h.round===round).map(h=>[h.frame,h.hpBefore,h.hpAfter,h.hitType,h.freeze]),Array.from({length:per},(_,i)=>[first+4*(i+1),0,0,4,3]));
  }
  if(onlyThrow2)assert.equal(sound.filter(x=>!x[1]&&x[0]===26262&&x[2]===22050).length,2);
  assert((onlyThrow2?{uryuu:[985,998,1003,1013,1022],chad:[859,872,877,887,896],ichigo_zero:[604,617,622,632,641]}:onlyJ||onlyThrow?{uryuu:[985,1013,1022],chad:[859,887,896],ichigo_zero:[604,632,641]}:{uryuu:[985,1003,1022],chad:[859,877,896],ichigo_zero:[604,622,641]})[rival].every(f=>frames.has(f)));
 }else if(trial==="air-j-u-hit-link"){
  const mediaBefore=heldAirJ?await p.evaluate(()=>window.__heldAirSourceEvidence):null;
  await p.keyboard.down("d");for(let i=0;i<180;i++){const g=(await read()).g.ground;if(g.p2.x-g.p1.x<=Number(process.env.BVN_AIR_J_GAP??36))break;await p.clock.runFor(17);}await p.keyboard.up("d");
  await p.keyboard.down("k");await wait(r=>r.g?.ground?.p1.inAir&&r.g.ground.p1.y<Number(process.env.BVN_AIR_J_HEIGHT??500),"source higher jump before Air J link");await p.keyboard.up("k");await p.keyboard.down("j");
  let jHeld=true,uHeld=false,linked=false,started=false,landed=false,maxFreeze=0,lastJFrame=null,requestedAt=null,entryFrame=null;const jFrames=new Set(),uFrames=new Set(),phases=new Set(),floor=new Set();
  for(let i=0;i<900;i++){
   w=await read();const g=w.g.ground,a=g.p1,d=g.p2;if(errors.length||g.reason)throw Error(JSON.stringify({errors,g}));
   if(a.active==="naruto-air-j"){
    jFrames.add(a.frame);lastJFrame=a.frame;
    if(jHeld&&!heldAirJ){await p.keyboard.up("j");jHeld=false;}
    if(!linked&&a.frame>=(heldAirJ?90:92)){linked=true;requestedAt=a.frame;await p.keyboard.down("u");uHeld=true;}
   }
   if(a.active==="naruto-air-u"){
    if(!started){entryFrame=a.frame;if(heldAirJ)assert(jHeld&&uHeld&&lastJFrame>=92&&lastJFrame<=95);}
    started=true;uFrames.add(a.frame);
    if(jHeld){await p.keyboard.up("j");jHeld=false;}
    if(uHeld){await p.keyboard.up("u");uHeld=false;}
   }
   if(d.active==="air-u-heavy-down")phases.add(d.flyPhase);for(const e of g.heavyFloorFx.effects)floor.add(e.source);
   maxFreeze=Math.max(maxFreeze,g.freeze);landed||=g.jumpFx.some(e=>e.seat===1&&e.key==="land");
   if(started&&a.pose==="idle"&&d.pose==="idle"&&d.y===554)break;await p.clock.runFor(17);
  }
  if(jHeld)await p.keyboard.up("j");if(uHeld)await p.keyboard.up("u");const g=w.g.ground,sound=await p.evaluate(()=>window.bleachSound);
  if(heldAirJ){
   assert(requestedAt<92&&jFrames.has(91)&&jFrames.has(92));assert([108,109].includes(entryFrame));
   const after=await p.evaluate(()=>window.__heldAirSourceEvidence),media={draw:{j:after.draw.j-mediaBefore.draw.j,u:after.draw.u-mediaBefore.draw.u},voices:after.voices.slice(mediaBefore.voices.length),keys:after.keys.slice(mediaBefore.keys.length)};
   assert(media.draw.j>0&&media.draw.u>0);
   assert.equal(media.voices.filter(x=>x.join()==="5286,44100,1").length,1);
   assert.equal(media.voices.filter(x=>x.join()==="8064,22050,2").length,1);
   assert.deepEqual(media.keys,[["keydown","KeyJ"],["keydown","KeyU"],["keyup","KeyJ"],["keyup","KeyU"]]);
   console.log(JSON.stringify({heldJ:true,requestedAt,lastJFrame,entryFrame,earlyRejected:true,media}));
  }
  console.log(JSON.stringify({linked,started,jFrames:[...jFrames],uFrames:[...uFrames],phases:[...phases],floor:[...floor],landed,maxFreeze,hp:[g.p1.hp,g.p2.hp],qi:[g.p1.qi,g.p2.qi],contacts:g.contacts,sound}));
  assert(linked&&started&&jFrames.has(92)&&landed&&maxFreeze===24&&floor.has(280)&&floor.has(246));assert.deepEqual([g.p1.hp,g.p2.hp],[500,390]);assert(Math.abs(g.p1.qi-23.7)<1e-8&&Math.abs(g.p2.qi-8.8)<1e-8);
  assert.equal(g.contacts.length,2);const [j,u]=g.contacts;assert(j.frame>=89&&j.frame<=92&&j.hitType===2&&j.hpAfter===470&&u.frame>=111&&u.frame<=121&&u.hitType===3&&u.hpAfter===390&&u.airJFollow&&Math.abs(u.victimYBefore-556.25)<1e-8);
 }else if(trial==="air-u-hit"){
  const targetFloorY=(await read()).g.ground.p2.y;await p.keyboard.down("d");for(let i=0;i<180;i++){const g=(await read()).g.ground;if(g.p2.x-g.p1.x<=Number(process.env.BVN_AIR_U_GAP??36))break;await p.clock.runFor(17);}await p.keyboard.up("d");
  await p.keyboard.down("k");await wait(r=>r.g?.ground?.p1.inAir&&r.g.ground.p1.y<Number(process.env.BVN_AIR_U_HEIGHT??530),"source low jump before dive");await p.keyboard.up("k");await p.keyboard.down("u");
  let held=true,started=false,entry=null,impact=null,maxVictimY=-Infinity,minY=Infinity,landed=false,maxFreeze=0;const frames=new Set(),hurt=new Set(),phases=new Set(),heavy=new Set(),floor=new Set(),downLeft=new Set();
  for(let i=0;i<900;i++){
   w=await read();const g=w.g.ground,a=g.p1,d=g.p2;if(errors.length||g.reason)throw Error(JSON.stringify({errors,g}));
   if(a.active==="naruto-air-u"){started=true;frames.add(a.frame);if(!entry)entry=[a.frame,a.x,a.y,d.x-a.x,a.facing];if(held){await p.keyboard.up("u");held=false;}}
   if(d.active==="air-u-heavy-down"){hurt.add(d.frame);phases.add(d.flyPhase);if(!impact)impact=[d.frame,d.vecX,d.vecY,d.dampingX,d.dampingY,d.actionState,d.hp,d.grounded];if(d.flyPhase==="heavy-down")downLeft.add(d.downLeft);}
   for(const e of g.heavyFx.effects)heavy.add(e.source);for(const e of g.heavyFloorFx.effects)floor.add(e.source);
   minY=Math.min(minY,a.y);maxVictimY=Math.max(maxVictimY,d.y);maxFreeze=Math.max(maxFreeze,g.freeze);landed||=g.jumpFx.some(e=>e.seat===1&&e.key==="land");
   if(started&&a.pose==="idle"&&d.pose==="idle"&&d.y===targetFloorY)break;await p.clock.runFor(17);
  }
  const g=w.g.ground,sound=await p.evaluate(()=>window.bleachSound);console.log(JSON.stringify({frames:[...frames],hurt:[...hurt],entry,impact,maxVictimY,minY,landed,maxFreeze,phases:[...phases],downLeft:[...downLeft],heavy:[...heavy],floor:[...floor],floorCues:g.heavyFloorFx.cues,hp:[g.p1.hp,g.p2.hp],qi:[g.p1.qi,g.p2.qi],contacts:g.contacts,sound}));
  assert(started&&landed&&maxFreeze===24&&impact);assert.deepEqual(impact.slice(1),[10,10,0,.5,22,420,true]);assert.equal(g.contacts.length,1);assert(g.contacts[0].frame>=111&&g.contacts[0].frame<=121&&g.contacts[0].hitType===3);assert.deepEqual([g.p1.hp,g.p2.hp],[500,420]);assert(Math.abs(g.p1.qi-18.6)<1e-8&&Math.abs(g.p2.qi-6.4)<1e-8);assert(Math.abs(maxVictimY-559)<1e-8&&g.p2.y===targetFloorY);assert.deepEqual([...phases],["beaten","land","heavy-down","get-up"]);assert(downLeft.has(30)&&downLeft.has(1)&&heavy.has(651)&&floor.has(280)&&floor.has(246));assert.deepEqual(g.heavyFloorFx.cues,[19]);assert.equal(sound.filter(x=>!x[1]&&x[0]===33888&&x[2]===22050).length,1);
 }else if(trial==="air-u-whiff"||trial==="air-j-u-link"){
  const link=trial==="air-j-u-link";await p.keyboard.down("a");await p.clock.runFor(68);await p.keyboard.up("a");
  await p.keyboard.down("k");await wait(r=>r.g?.ground?.p1.inAir&&r.g.ground.p1.y<390,"original double jump before dive");await p.keyboard.up("k");
  await p.keyboard.down(link?"j":"u");let held=link?"j":"u",linked=false,started=false,landed=false,minY=Infinity,loops=0,recoil=null,dive=null,shadowFrames=new Set(),frames=new Set(),phases=new Set(),jFrames=new Set();
  for(let i=0;i<600;i++){
   w=await read();const g=w.g.ground,a=g.p1,d=g.p2;if(errors.length||g.reason)throw Error(JSON.stringify({errors,g}));
   if(a.active==="naruto-air-j"){jFrames.add(a.frame);if(held==="j"){await p.keyboard.up("j");held=null;}
    if(link&&!linked&&a.frame>=92){linked=true;await p.keyboard.down("u");held="u";}}
   if(a.active==="naruto-air-u"){started=true;frames.add(a.frame);phases.add(a.airUState.phase);if(a.airUState.looped)loops++;
    if(a.frame===109&&!recoil)recoil=[a.vecX,a.vecY,a.facing];if(a.frame===111&&!dive)dive=[a.vecX,a.vecY,a.facing];
    if(held==="u"){await p.keyboard.up("u");held=null;}}
   for(const e of g.airUShadow?.shadows??[])shadowFrames.add(e.frame);
   minY=Math.min(minY,a.y);landed||=g.jumpFx.some(e=>e.key==="land"&&e.seat===1);
   if(started&&a.pose==="idle"&&d.pose==="idle"&&!g.airUShadow.shadows.length)break;await p.clock.runFor(17);
  }
  if(held)await p.keyboard.up(held);const g=w.g.ground,sound=await p.evaluate(()=>window.bleachSound);
  console.log(JSON.stringify({link,linked,jFrames:[...jFrames],frames:[...frames],phases:[...phases],minY,loops,recoil,dive,landed,shadowFrames:[...shadowFrames],hp:[g.p1.hp,g.p2.hp],qi:[g.p1.qi,g.p2.qi],sound,contacts:g.contacts}));
  assert(started&&(!link||linked&&jFrames.has(92))&&landed&&frames.has(109)&&frames.has(111)&&frames.has(113)&&frames.has(125)&&loops>0&&phases.has("air-u-land")&&shadowFrames.size>0);
  assert.deepEqual(recoil,[4,-4,-1]);assert.deepEqual(dive,[-16,12,-1]);assert(minY<390);assert.deepEqual([g.p1.hp,g.p2.hp,g.p1.qi,g.p2.qi],[500,500,5,0]);assert.equal(g.contacts.length,0);
  assert.equal(sound.filter(x=>!x[1]&&x[0]===8064&&x[2]===22050).length,1);assert.equal(sound.filter(x=>!x[1]&&x[0]===5286&&x[2]===44100).length,link?1:0);
 }else if(trial==="air-j-hit"){
  await p.keyboard.down("d");for(let i=0;i<180;i++){const g=(await read()).g.ground;if(g.p2.x-g.p1.x<=Number(process.env.BVN_AIR_J_GAP??36))break;await p.clock.runFor(17);}await p.keyboard.up("d");
  await p.keyboard.down("k");await wait(r=>r.g?.ground?.p1.inAir&&r.g.ground.p1.y<Number(process.env.BVN_AIR_J_HEIGHT??530),"source low jump before air J");await p.keyboard.up("k");await p.keyboard.down("j");
  let held=true,started=false,entry=null,impact=null,maxVictimY=-Infinity,minY=Infinity,landed=false,maxFreeze=0;const frames=new Set(),hurt=new Set();
  for(let i=0;i<600;i++){
   w=await read();const g=w.g.ground,a=g.p1,d=g.p2;if(errors.length||g.reason)throw Error(JSON.stringify({errors,g}));
   if(a.active==="naruto-air-j"){started=true;frames.add(a.frame);if(!entry)entry=[a.frame,a.x,a.y,d.x-a.x,a.facing];if(held){await p.keyboard.up("j");held=false;}}
   if(d.active==="hurt"&&d.frame!==1){hurt.add(d.frame);if(!impact)impact=[d.frame,d.vecX,d.vecY,d.dampingX,d.dampingY,d.hurtHold,d.actionState,d.hp,d.grounded];}
   minY=Math.min(minY,a.y);maxVictimY=Math.max(maxVictimY,d.y);maxFreeze=Math.max(maxFreeze,g.freeze);landed||=g.jumpFx.some(e=>e.seat===1&&e.key==="land");
   if(started&&a.pose==="idle"&&d.pose==="idle")break;await p.clock.runFor(17);
  }
  const g=w.g.ground,sound=await p.evaluate(()=>window.bleachSound);console.log(JSON.stringify({frames:[...frames],hurt:[...hurt],entry,impact,maxVictimY,minY,landed,maxFreeze,hp:[g.p1.hp,g.p2.hp],qi:[g.p1.qi,g.p2.qi],contacts:g.contacts,sound}));
  assert(started&&landed&&maxFreeze===3&&hurt.size===8&&impact);assert.deepEqual(impact.slice(1),[3,8,.1,.5,15,21,470,true]);assert.equal(g.contacts.length,1);assert(g.contacts[0].frame>=89&&g.contacts[0].frame<=92&&g.contacts[0].hitType===2);
  const height=Number(process.env.BVN_AIR_J_HEIGHT??530);if(height===530||height===500&&rival==="chad")assert.equal(g.contacts[0].frame,height===530?89:91);
  assert.deepEqual([g.p1.hp,g.p2.hp,g.p1.qi,g.p2.qi],[500,470,5.1000000000000005,2.4]);assert(Math.abs(maxVictimY-558)<1e-8);assert.equal(sound.filter(x=>!x[1]&&x[0]===5286&&x[2]===44100).length,1);assert.equal(sound.filter(x=>!x[1]&&x[0]===16128&&x[2]===22050).length,1);
 }else if(trial==="air-j-whiff"){
  await p.keyboard.down("a");await p.clock.runFor(68);await p.keyboard.up("a");
  await p.keyboard.down("k");await wait(r=>r.g?.ground?.p1.inAir&&r.g.ground.p1.y<490,"source jump high enough before air J");await p.keyboard.up("k");
  await p.keyboard.down("j");let held=true,started=false,minY=Infinity,entry=null,land=false,spent=false;const frames=new Set(),phases=new Set();
  for(let i=0;i<600;i++){
   w=await read();const g=w.g.ground,a=g.p1,d=g.p2;if(errors.length||g.reason)throw Error(JSON.stringify({errors,g}));
   if(a.active==="naruto-air-j"){started=true;frames.add(a.frame);phases.add(a.airJState.phase);spent||=a.airJState.airHitTimes===0&&a.airJState.jumpTimes===0;
    if(!entry)entry=[a.frame,a.x,a.y,a.vecX,a.vecY,a.facing,a.airJState.airHitTimes,a.airJState.jumpTimes];
    if(held){await p.keyboard.up("j");held=false;}
   }
   minY=Math.min(minY,a.y);land||=g.jumpFx.some(e=>e.key==="land"&&e.seat===1);
   if(started&&a.pose==="idle"&&d.pose==="idle")break;await p.clock.runFor(17);
  }
  const g=w.g.ground,sound=await p.evaluate(()=>window.bleachSound);console.log(JSON.stringify({frames:[...frames],phases:[...phases],minY,entry,spent,land,hp:[g.p1.hp,g.p2.hp],qi:[g.p1.qi,g.p2.qi],sound,contacts:g.contacts}));
  assert(started&&spent&&land&&frames.has(87)&&frames.has(89)&&frames.has(92)&&frames.has(95)&&phases.has("fall")&&phases.has("landing"));assert.deepEqual(entry.slice(3),[0,0,-1,0,0]);assert(minY<490);assert.deepEqual([g.p1.hp,g.p2.hp,g.p1.qi,g.p2.qi],[500,500,0,0]);assert.equal(g.contacts.length,0);assert.equal(sound.filter(x=>!x[1]&&x[0]===5286&&x[2]===44100).length,1);assert.equal(g.p1.airJSpent,false);
 }else if(trial==="ground-up-u-second-series"||trial==="ground-up-u-first-series"){
  const first=trial==="ground-up-u-first-series",source=first?"naruto-up-u-first-fatal":"naruto-up-u-second-fatal";
  const phases=new Set(),frames=new Set(),floorCues=new Set(),deathVoices=new Map(),roundQi=[],fatalRows=[],roundHits=new Map();let held=null,moving=false,lastRound=0,launch=null,slow=false;
  for(let i=0;i<12000;i++){
   w=await read();const g=w.g.ground,a=g.p1,d=g.p2;if(errors.length||g.reason)throw Error(JSON.stringify({errors,g}));
   const ko=g.settle?.ko,active=g.phase==="battle"&&g.settle?.nextRound?.actionEnabled!==false;
   if(active&&g.round!==lastRound){lastRound=g.round;roundQi.push([g.round,a.qi,d.qi]);}
   if(ko?.source===source){
    phases.add(ko.phase);frames.add(ko.actorFrame);for(const c of ko.floorFx.cues)floorCues.add(c);deathVoices.set(g.round,ko.deathVoiceCues);slow||=ko.slowMotion;
    if(!launch)launch=[d.actionState,d.vecX,d.vecY,g.freeze];
   }
   if(!roundHits.has(g.round))roundHits.set(g.round,new Map());
   for(const h of g.contacts){if(h.round===g.round)roundHits.get(h.round).set(h.tick,h);if(h.kind==="ko"&&!fatalRows.some(v=>v.round===h.round))fatalRows.push(h);}
   if(["winner-loading","winner"].includes(w.a.phase))break;
   if(i%300===0&&process.env.BVN_DEBUG_PROGRESS)console.error(JSON.stringify({i,phase:w.a.phase,round:g.round,hp:[a.hp,d.hp],poses:[a.pose,d.pose],gap:d.x-a.x,held,moving,ko:ko?.phase}));
   if(held==="down"&&a.active==="naruto-down-u"||held==="up"&&a.active==="naruto-zhao3"){await p.keyboard.up("u");await p.keyboard.up(held==="down"?"s":"w");held=null;}else if(held==="j"&&a.active==="attack"){await p.keyboard.up("j");held=null;}
   const ready=active&&a.pose==="idle"&&d.pose==="idle"&&!g.shots.length,gap=d.x-a.x,want=active&&["idle","walk"].includes(a.pose)&&d.pose==="idle"&&!g.shots.length&&gap>36;
   if(want!==moving){await p.keyboard[want?"down":"up"]("d");moving=want;}
   if(ready&&!want&&!held&&gap>0){if(d.hp>100){await p.keyboard.down("s");await p.keyboard.down("u");held="down";}else if(d.hp>(first?20:60)){await p.keyboard.down("j");held="j";}else {await p.keyboard.down("w");await p.keyboard.down("u");held="up";}}
   await p.clock.runFor(17);
  }
  if(held==="down"||held==="up"){await p.keyboard.up("u");await p.keyboard.up(held==="down"?"s":"w");}else if(held)await p.keyboard.up("j");if(moving)await p.keyboard.up("d");
  const g=w.g.ground;console.log(JSON.stringify({phase:w.a.phase,series:w.a.series,score:g.score,qi:[g.p1.qi,g.p2.qi],roundQi,fatalRows,deathPhases:[...phases],deathFrames:[...frames],floorCues:[...floorCues],deathVoices:[...deathVoices],launch,slow,roundHits:[...roundHits].map(([round,h])=>[round,[...h.values()].map(v=>[v.frame,v.hpAfter,v.hitType])])}));
  assert(["winner-loading","winner"].includes(w.a.phase));assert.deepEqual([w.a.series.winner,w.a.series.p1Wins,w.a.series.p2Wins],[1,2,0]);assert.equal(g.score,first?32912:32848);
  assert(Math.abs(g.p1.qi-(first?227.8:214.2))<1e-8&&Math.abs(g.p2.qi-(first?91.2:84.8))<1e-8);
  assert.deepEqual([...phases],["beaten","fly","land","bounce","down","dead"]);assert.deepEqual([...floorCues],[16,22]);assert.deepEqual(launch,first?[21,10,-13,3]:[22,8,-3,24]);
  assert(fatalRows.length===2&&fatalRows.every(v=>v.frame===(first?496:504)&&v.hitType===(first?1:3)&&v.hpAfter===0));assert([...deathVoices.values()].every(v=>v===1)&&slow);
  assert(roundQi.length===2&&Math.abs(roundQi[1][1]-(first?113.9:107.1))<1e-8&&Math.abs(roundQi[1][2]-(first?45.6:42.4))<1e-8);assert(({uryuu:[985,998,1003,1013,1022],chad:[859,872,877,887,896],ichigo_zero:[604,617,622,632,641]})[rival].every(f=>frames.has(f)));
  for(const round of [1,2]){const rows=[...roundHits.get(round).values()];assert.equal(rows.length,first?26:24);assert.deepEqual(rows.slice(-2).map(v=>[v.frame,v.hpAfter]),first?[[496,0],[504,0]]:[[496,30],[504,0]]);
   if(first){const lock=rows.at(-1);assert(lock.kind==="locked-hit"&&lock.hpBefore===0&&lock.freeze===24&&Math.abs(lock.qiAfter-lock.qiBefore-10.2)<1e-8&&Math.abs(lock.victimQiAfter-lock.victimQiBefore-4.8)<1e-8);}
  }
 }else if(trial==="ground-up-u-hit"){
  let moving=false,held=false,started=false;const frames=new Set(),phases=new Set(),rows=new Map(),heavy=new Set(),floor=new Set();let minA=Infinity,minD=Infinity,launch1=null,launch2=null;const scoreTrace=[];let shot=false;
  for(let i=0;i<1200;i++){
   w=await read();const g=w.g.ground,a=g.p1,d=g.p2;if(errors.length||g.reason)throw Error(JSON.stringify({errors,g}));
   const want=!started&&["idle","walk"].includes(a.pose)&&d.pose==="idle"&&d.x-a.x>Number(process.env.BVN_UP_U_GAP??36);
   if(want!==moving){await p.keyboard[want?"down":"up"]("d");moving=want;}
   if(!started&&!held&&!want&&a.pose==="idle"&&d.pose==="idle"){await p.keyboard.down("w");await p.keyboard.down("u");held=true;}
   if(a.active==="naruto-zhao3"){started=true;frames.add(a.frame);if(held){await p.keyboard.up("w");await p.keyboard.up("u");held=false;}}
   minA=Math.min(minA,a.y);minD=Math.min(minD,d.y);
   if(d.flyPhase)phases.add(d.flyPhase);
   for(const h of g.contacts)rows.set(h.outerTick??h.tick,h);
   if(d.hp===470&&!launch1){launch1=[d.frame,d.vecX,d.vecY,d.actionState,d.y];scoreTrace.push([496,g.score,d.actionState]);}
   if(d.hp===410&&!launch2){launch2=[d.frame,d.vecX,d.vecY,d.actionState,d.y];scoreTrace.push([504,g.score,d.actionState]);}
   for(const e of g.heavyFx.effects??[])heavy.add(e.source);
   for(const e of g.downImpact.effects??[])floor.add(e.source);
   if(process.env.BVN_BLEACH_BATTLE_SHOT&&!shot&&launch2){shot=true;await p.screenshot({path:process.env.BVN_BLEACH_BATTLE_SHOT});}
   if(started&&a.pose==="idle"&&d.pose==="idle")break;await p.clock.runFor(17);
  }
  const g=w.g.ground,{sound,draw}=await p.evaluate(()=>({sound:window.bleachSound,draw:window.zhao3ScoreDraw}));console.log(JSON.stringify({frames:[...frames],phases:[...phases],rows:[...rows.values()],minA,minD,launch1,launch2,score:g.score,scoreTrace,draw,hp:[g.p1.hp,g.p2.hp],qi:[g.p1.qi,g.p2.qi],heavy:[...heavy],floor:[...floor],sound}));
  assert(started);assert.deepEqual([g.p1.hp,g.p2.hp],[500,410]);assert(Math.abs(g.p1.qi-20.3)<1e-9&&Math.abs(g.p2.qi-7.2)<1e-9);assert.deepEqual([...rows.values()].map(h=>[h.frame,h.hitType,h.hpAfter]),[[496,1,470],[504,3,410]]);assert(phases.has("fly")&&phases.has("land")&&phases.has("bounce")&&phases.has("down")&&phases.has("get-up"));assert(minA<500&&minD<500);assert.equal(heavy.has(651),true);assert(floor.has(543)&&floor.has(261));assert.deepEqual(launch1.slice(1,4),[10,-13,21]);assert.deepEqual(launch2.slice(1,4),[8,-3,22]);
  assert.equal(g.score,232,"original zh3 + zh32 HIT_TARGET score including hurtType1 bonus");
  assert.deepEqual(scoreTrace,[[496,24,21],[504,232,22]]);
  assert.deepEqual([...rows.values()].map(h=>h.scoreProof),[
    {sourceId:"zh3",power:30,hurtType:0,isBreakDef:false,targetActionState:21,before:0,after:24},
    {sourceId:"zh32",power:60,hurtType:1,isBreakDef:false,targetActionState:22,before:24,after:232}
  ]);
  assert(draw>0,"actual source #737 zhao3 atlas draw");
  for(const [samples,rate,count] of [[8064,22050,2],[8064,44100,1],[7423,22050,1],[8064,11025,1],[8261,22050,1]])
    assert.equal(sound.filter(v=>!v[1]&&v[0]===samples&&v[2]===rate).length,count,"original zhao3/contact PCM");
  assert.deepEqual(errors,[]);
 }else if(trial==="ground-up-u-whiff"){
  await p.keyboard.down("a");await p.clock.runFor(68);await p.keyboard.up("a");
  await p.keyboard.down("w");await p.keyboard.down("u");
  let held=true,started=false,minY=Infinity,launch=null,steel=false,landing=false;const frames=new Set(),phase=new Set(),cues=new Set();
  for(let i=0;i<600;i++){
   w=await read();const g=w.g.ground,a=g.p1,d=g.p2;if(errors.length||g.reason)throw Error(JSON.stringify({errors,g}));
   if(a.active==="naruto-zhao3"){started=true;frames.add(a.frame);phase.add(a.zhao3State.phase);steel||=a.steel;if(a.zhao3Sound)cues.add(a.zhao3Sound);if(a.frame===496&&!launch)launch=[a.vecX,a.vecY,a.dampingX,a.dampingY];if(held){await p.keyboard.up("w");await p.keyboard.up("u");held=false;}}
   minY=Math.min(minY,a.y);landing||=g.jumpFx.some(e=>e.seat===1&&e.key==="land");
   if(started&&a.pose==="idle"&&d.pose==="idle")break;await p.clock.runFor(17);
  }
  const g=w.g.ground,sound=await p.evaluate(()=>window.bleachSound);console.log(JSON.stringify({frames:[...frames],phase:[...phase],cues:[...cues],minY,launch,steel,landing,hp:[g.p1.hp,g.p2.hp],qi:[g.p1.qi,g.p2.qi],sound,contacts:g.contacts}));
  assert(started&&steel&&landing&&frames.has(491)&&frames.has(496)&&frames.has(504)&&frames.has(510)&&phase.has("fall")&&phase.has("landing"));assert(launch&&[[-16,-19.2],[-15.6,-18.4]].some(v=>Math.abs(launch[0]-v[0])<1e-8&&Math.abs(launch[1]-v[1])<1e-8));assert.deepEqual(launch.slice(2),[.4,.8]);assert(minY<480);assert.deepEqual([g.p1.hp,g.p2.hp,g.p1.qi,g.p2.qi],[500,500,5,0]);assert.equal(g.contacts.length,0);assert.equal(sound.filter(s=>!s[1]&&s[0]===8064&&s[2]===22050).length,2);assert.equal(sound.filter(s=>!s[1]&&s[0]===8064&&s[2]===44100).length,1);assert.equal(sound.filter(s=>!s[1]&&s[0]===8261&&s[2]===22050).length,1);
 }else if(trial.startsWith("ground-down-u-series")){
  const locked=trial==="ground-down-u-series-locked-first"?4:trial==="ground-down-u-series-locked-fourth"?1:0;
  const fatalRows=[],roundQi=[],deathFrames=new Set(),fade=new Map(),lockedRows=new Map();let held=null,moving=false,lastRound=0;
  for(let i=0;i<12000;i++){
   w=await read();const g=w.g.ground,a=g.p1,d=g.p2;if(errors.length||g.reason)throw Error(JSON.stringify({errors,g}));
   const active=g.phase==="battle"&&g.settle?.nextRound?.actionEnabled!==false;
   if(active&&g.round!==lastRound){lastRound=g.round;roundQi.push([g.round,a.qi,d.qi,g.shots.length]);}
   if(g.phase==="ko-result"&&g.round<=2){deathFrames.add(d.frame);const row=fade.get(g.round)??{frames:new Set(),active:new Set(),cleared:false};for(const s of g.shots){if(s.phase==="hit"){assert.equal(s.left,0);row.frames.add(s.frame);}else{assert(locked&&s.left>0&&s.left<=locked);row.active.add(s.left);}}if(!g.shots.length)row.cleared=true;fade.set(g.round,row);}
   for(const h of g.contacts.filter(h=>h.kind==="locked-hit"))lockedRows.set(h.outerTick,h);
   for(const h of g.contacts.filter(h=>h.kind==="ko"))if(!fatalRows.some(v=>v.round===h.round))fatalRows.push({...h,qi:[a.qi,d.qi]});
   if(["winner-loading","winner"].includes(w.a.phase))break;
   if(held==="u"&&a.active==="naruto-down-u"){await p.keyboard.up("u");await p.keyboard.up("s");held=null;}else if(held==="j"&&a.active==="attack"){await p.keyboard.up("j");held=null;}
   const ready=active&&a.pose==="idle"&&d.pose==="idle"&&!g.shots.length,gap=d.x-a.x,want=active&&["idle","walk"].includes(a.pose)&&d.pose==="idle"&&!g.shots.length&&gap>36;
   if(want!==moving){await p.keyboard[want?"down":"up"]("d");moving=want;}
   if(ready&&!want&&!held&&gap>0){const prep=g.contacts.filter(h=>h.round===g.round&&h.kind==="hit"&&h.frame===132).length;if(prep<locked){await p.keyboard.down("j");held="j";}else{await p.keyboard.down("s");await p.keyboard.down("u");held="u";}}
   await p.clock.runFor(17);
  }
  if(held==="u"){await p.keyboard.up("s");await p.keyboard.up("u");}else if(held==="j")await p.keyboard.up("j");if(moving)await p.keyboard.up("d");
  const g=w.g.ground;console.log(JSON.stringify({phase:w.a.phase,series:w.a.series,score:g.score,qi:[g.p1.qi,g.p2.qi],roundQi,fatalRows,lockedRows:[...lockedRows.values()],deathFrames:[...deathFrames],fade:[...fade].map(([round,v])=>[round,{frames:[...v.frames],active:[...v.active],cleared:v.cleared}])}));
  assert(["winner-loading","winner"].includes(w.a.phase));assert.deepEqual([w.a.series.winner,w.a.series.p1Wins,w.a.series.p2Wins],[1,2,0]);assert.equal(g.score,32800+32*locked);assert(Math.abs(g.p1.qi-2*(100+3.4*locked))<1e-8&&Math.abs(g.p2.qi-2*(40+1.6*locked))<1e-8);
  assert.equal(fatalRows.length,2);assert(fatalRows.every(h=>h.frame===445&&h.hitType===1&&h.hpAfter===0));assert(roundQi.length===2&&Math.abs(roundQi[1][1]-(100+3.4*locked))<1e-8&&Math.abs(roundQi[1][2]-(40+1.6*locked))<1e-8&&roundQi[1][3]===0);
  assert.equal(fade.size,2);for(const v of fade.values()){assert(v.cleared&&v.frames.has(10)&&v.frames.has(18)&&!v.frames.has(19));if(locked)assert(v.active.has(locked));}
  assert.equal(lockedRows.size,2*locked);for(const h of lockedRows.values()){assert(h.frame===445&&h.hpBefore===0&&h.hpAfter===0&&h.freeze===3&&Math.abs(h.qiAfter-h.qiBefore-2)<1e-8&&Math.abs(h.victimQiAfter-h.victimQiBefore-1.6)<1e-8);}
  for(const round of [1,2]){
   const rows=[...lockedRows.values()].filter(h=>h.round===round);
   assert.deepEqual(rows.map(h=>h.shotLeft),Array.from({length:locked},(_,i)=>locked-1-i));
   assert(rows.every(h=>h.oldFrame===({uryuu:989,chad:863,ichigo_zero:608})[rival]));
   assert(rows.slice(1).every((h,i)=>h.outerTick-rows[i].outerTick===10));
  }
  assert(({uryuu:[985,1013,1022],chad:[859,887,896],ichigo_zero:[604,632,641]})[rival].every(f=>deathFrames.has(f)));
 }else if(trial==="ground-u-down-u-chain"){
  await p.keyboard.down("d");for(let i=0;i<180;i++){const q=(await read()).g.ground;if(q.p2.x-q.p1.x<=82)break;await p.clock.runFor(17);}await p.keyboard.up("d");await p.clock.runFor(34);
  await p.keyboard.down("u");let held=true,linked=false,started=false;const frames=new Set(),shots=new Set();
  for(let i=0;i<600;i++){
   w=await read();const g=w.g.ground,a=g.p1,d=g.p2;if(errors.length||g.reason)throw Error(JSON.stringify({errors,g}));
   if(a.active==="naruto-u"){
    frames.add(a.frame);
    if(held){await p.keyboard.up("u");held=false;}
    if(!linked&&a.frame>=411&&a.frame<420){linked=true;await p.keyboard.down("s");await p.keyboard.down("u");held=true;}
   }
   if(a.active==="naruto-down-u"){started=true;frames.add(a.frame);if(held){await p.keyboard.up("s");await p.keyboard.up("u");held=false;}}
   for(const v of g.shots)shots.add(v.hpMax===200?362:318);
   if(started&&a.pose==="idle"&&d.pose==="idle"&&!g.shots.length)break;await p.clock.runFor(17);
  }
  if(held){await p.keyboard.up("s");await p.keyboard.up("u");}
  const g=w.g.ground;console.log(JSON.stringify({linked,started,frames:[...frames],shots:[...shots],contacts:g.contacts,hp:[g.p1.hp,g.p2.hp],qi:[g.p1.qi,g.p2.qi]}));
  assert(linked&&started&&frames.has(411)&&frames.has(445));assert.deepEqual([...shots],[318,362]);
  assert.deepEqual(g.contacts.map(h=>[h.frame,h.hpAfter]),[[408,480],[408,460],[408,440],[445,420],[445,400],[445,380],[445,360],[445,340]]);
  assert(Math.abs(g.p1.qi-31)<1e-8&&Math.abs(g.p2.qi-12.8)<1e-8&&g.p1.hp===500&&g.p2.hp===340);
 }else if(trial==="ground-down-u"||trial==="ground-down-u-timeout"){
  const whiff=trial==="ground-down-u-timeout";
  if(whiff){await p.keyboard.down("a");await p.clock.runFor(68);await p.keyboard.up("a");}
  else{await p.keyboard.down("d");for(let i=0;i<180;i++){const q=(await read()).g.ground;if(q.p2.x-q.p1.x<=Number(process.env.BVN_DOWN_U_GAP??36))break;await p.clock.runFor(17);}await p.keyboard.up("d");await p.clock.runFor(34);}
  await p.keyboard.down("s");await p.keyboard.down("u");
  let started=false,held=true,minHp=500,photo=false;const frames=new Set(),shotFrames=new Set(),trace=[];
  for(let i=0;i<600;i++){
   w=await read();const g=w.g.ground,a=g.p1,d=g.p2;if(errors.length||g.reason)throw Error(JSON.stringify({errors,g}));
   if(a.active==="naruto-down-u"){started=true;frames.add(a.frame);if(held){await p.keyboard.up("u");await p.keyboard.up("s");held=false;}}
   for(const sh of g.shots){shotFrames.add(sh.phase+":"+sh.frame);const before=trace.at(-1);if(!before||sh.hold!==before[0]||sh.frame!==before[1]||sh.left!==before[2])trace.push([sh.hold,sh.frame,sh.left,sh.phase,sh.x,sh.vecX,sh.hp]);}
   minHp=Math.min(minHp,d.hp);
   if(process.env.BVN_BLEACH_BATTLE_SHOT&&!photo&&g.shots.length){photo=true;await p.screenshot({path:process.env.BVN_BLEACH_BATTLE_SHOT});}
   if(started&&a.pose==="idle"&&d.pose==="idle"&&!g.shots.length)break;
   await p.clock.runFor(17);
  }
  const g=w.g.ground,sound=await p.evaluate(()=>window.bleachSound);console.log(JSON.stringify({trial,frames:[...frames],shotFrames:[...shotFrames],trace,hp:[g.p1.hp,g.p2.hp],qi:[g.p1.qi,g.p2.qi],contacts:g.contacts,sound}));
  assert(started&&frames.has(431)&&frames.has(445)&&frames.has(455)&&frames.has(460));assert.equal(g.shots.length,0);assert.equal(g.p1.hp,500);assert(sound.some(s=>!s[1]&&s[0]===8064&&s[2]===22050));assert(sound.some(s=>!s[1]&&s[0]===11291&&s[2]===22050));
  if(whiff){assert.equal(g.contacts.length,0);assert.equal(minHp,500);assert.equal(g.p1.qi,10);assert(shotFrames.has("timeout:10")&&shotFrames.has("timeout:18")&&!shotFrames.has("timeout:19"));assert(trace.filter(s=>s[3]==="timeout").every(s=>s[0]===0&&s[2]===5&&s[5]===-10&&s[6]===200));}
  else{assert.deepEqual(g.contacts.map(h=>[h.frame,h.hpAfter,h.hitType]),[[445,480,1],[445,460,1],[445,440,1],[445,420,1],[445,400,1]]);assert.deepEqual([g.p2.hp,g.p1.qi,g.p2.qi],[400,20,8]);assert(shotFrames.has("hit:10")&&shotFrames.has("hit:18"));}
 }else if(trial==="ground-up-u-counter"||trial==="ground-up-u-air-counter"){
  const air=trial==="ground-up-u-air-counter";assert.equal(rival,"uryuu");await p.keyboard.down("a");await p.clock.runFor(68);await p.keyboard.up("a");
  await wait(r=>r.g?.ground?.p2.candidateJ?.frame>=(air?147:148),"CPU advances original arrow windup before earlier W+U");
  await p.keyboard.down("w");await p.keyboard.down("u");let held=true,started=false,interrupted=false,maxFreeze=0,maxHurtAge=0,damage=null,minY=Infinity;const zhao=new Set(),hurt=new Set(),recovery=new Set();
  for(let i=0;i<600;i++){
   w=await read();const g=w.g.ground,a=g.p1,d=g.p2;if(errors.length||g.reason)throw Error(JSON.stringify({errors,g}));
   maxFreeze=Math.max(maxFreeze,g.freeze);
   if(a.active==="naruto-zhao3"){started=true;zhao.add(a.frame);if(held){await p.keyboard.up("w");await p.keyboard.up("u");held=false;}}
   minY=Math.min(minY,a.y);if(a.active==="hurt"||a.active==="zhao3-interrupted"){interrupted=true;hurt.add(a.frame);maxHurtAge=Math.max(maxHurtAge,a.hurtAge);if(!damage)damage=[a.frame,a.vecX,a.vecY,a.dampingX,a.dampingY,a.hp,a.hitGap,a.hurtHold,a.actionState,a.zhao3State];}
   if(interrupted)recovery.add(a.pose+":"+a.frame);if(interrupted&&a.pose==="idle"&&d.pose==="idle")break;await p.clock.runFor(17);
  }
  if(held){await p.keyboard.up("w");await p.keyboard.up("u");}
  const g=w.g.ground,sound=await p.evaluate(()=>window.bleachSound);console.log(JSON.stringify({zhao:[...zhao],hurt:[...hurt],recovery:[...recovery],minY,maxFreeze,maxHurtAge,damage,hp:[g.p1.hp,g.p2.hp],qi:[g.p1.qi,g.p2.qi],contacts:g.contacts,steelFx:g.steelFx,sound}));
  assert(started&&interrupted&&Math.max(...zhao)<(air?499:497)&&hurt.has(1033)&&hurt.has(1040)&&maxHurtAge===18&&maxFreeze===3);
  assert.deepEqual(damage,[1033,-4,air?-3:0,.1,.5,480,4,18,21,null]);assert.deepEqual([g.p1.hp,g.p2.hp,g.p1.qi,g.p2.qi],[480,500,6.6,2]);
  assert.equal(g.contacts.length,1);const hit=g.contacts[0];assert(hit.kind==="hit"&&hit.sourceAction===(air?"naruto-zhao3-air-counter":"naruto-zhao3-ground-counter")&&hit.interruptedFrame===(air?497:496)&&hit.detachedArrow);if(air){assert(Math.abs(hit.priorVelocity[0]-15.2)<1e-8&&Math.abs(hit.priorVelocity[1]+17.6)<1e-8&&Math.abs(minY-529.95)<1e-8);}else assert.deepEqual(hit.priorVelocity,[16,-19.2]);assert.deepEqual(g.steelFx.cues,[]);assert(!sound.some(s=>!s[1]&&s[0]===30848&&s[2]===22050||!s[1]&&s[0]===8261&&s[2]===22050));
 }else if(trial==="ground-up-u-steel"){
  if(rival==="uryuu"){await p.keyboard.down("a");await p.clock.runFor(68);await p.keyboard.up("a");}
  else {await p.keyboard.down("d");await wait(r=>r.g?.ground?.p2.candidateJ,"CPU starts original melee windup");await p.keyboard.up("d");}
  await wait(r=>r.g?.ground?.p2.candidateJ?.frame>=Number(process.env.BVN_UP_U_STEEL_TRIGGER??({uryuu:150,chad:163,ichigo_zero:99})[rival]),"CPU advances original windup before W+U");
  await p.keyboard.down("w");await p.keyboard.down("u");
  let held=true,started=false,maxFreeze=0,tint=false;const frames=new Set(),fxFrames=new Set(),seenArrow=new Set();
  for(let i=0;i<600;i++){
   w=await read();const g=w.g.ground,a=g.p1,d=g.p2;if(errors.length||g.reason)throw Error(JSON.stringify({errors,g}));
   for(const x of d.uryuuArrows??[])seenArrow.add(x.frame);maxFreeze=Math.max(maxFreeze,g.freeze);tint||=a.steelContactFlash===true;
   for(const e of g.steelFx.effects)fxFrames.add(e.frame);
   if(a.active==="naruto-zhao3"){started=true;frames.add(a.frame);if(held){await p.keyboard.up("w");await p.keyboard.up("u");held=false;}}
   if(started&&a.pose==="idle"&&d.pose==="idle")break;await p.clock.runFor(17);
  }
  if(held){await p.keyboard.up("w");await p.keyboard.up("u");}
  const g=w.g.ground,sound=await p.evaluate(()=>window.bleachSound);console.log(JSON.stringify({frames:[...frames],arrow:[...seenArrow],hp:[g.p1.hp,g.p2.hp],qi:[g.p1.qi,g.p2.qi],energy:g.p1.energy,contacts:g.contacts,steelFx:g.steelFx,fxFrames:[...fxFrames],maxFreeze,tint,sound}));
  assert(started&&frames.has(510)&&tint&&maxFreeze===24);const h=g.contacts[0],power=rival==="ichigo_zero"?40:20;
  assert(h.kind==="steel"&&!!h.detachedArrow===(rival==="uryuu")&&h.actionFrame>=491&&h.actionFrame<=495&&h.hpAfter===500-power*.65&&h.energyAfter===100-power*.4);assert.equal(g.p1.hp,500-power*.65);
  if(rival==="uryuu"){assert.equal(g.contacts.length,1);assert.deepEqual([g.p2.hp,g.p1.qi,g.p2.qi],[500,6.6,2]);}
  else {assert.deepEqual(g.contacts.slice(1).map(x=>[x.frame,x.hpAfter]),[[496,470],[504,410]]);assert.equal(g.p2.hp,410);assert(Math.abs(g.p1.qi-(rival==="chad"?21.9:23.5))<1e-8&&Math.abs(g.p2.qi-(rival==="chad"?10.6:14))<1e-8);}
  assert.deepEqual(g.steelFx.cues,[31]);assert(fxFrames.has(1)&&fxFrames.has(rival==="ichigo_zero"?8:10));assert.equal(sound.filter(s=>!s[1]&&s[0]===30848&&s[2]===22050).length,1);
 }else if(trial==="ground-down-j-steel-prewindow"){
  // Source Level1 cannot initiate J against state11. Start an earlier
  // original arrow at its authored range: it arrives before F234 steel.
  assert.equal(rival,"uryuu");await p.keyboard.down("a");await p.clock.runFor(68);await p.keyboard.up("a");
  await wait(r=>r.g?.ground?.p2.pose==="j1","CPU starts original arrow before S+J");
  await p.keyboard.down("s");await p.keyboard.down("j");
  let held=true,started=false;const frames=new Set();
  for(let i=0;i<600;i++){
   w=await read();const g=w.g.ground,a=g.p1,d=g.p2;if(errors.length||g.reason)throw Error(JSON.stringify({errors,g}));
   if(a.active==="naruto-down-j"){started=true;frames.add(a.frame);if(held){await p.keyboard.up("j");await p.keyboard.up("s");held=false;}}
   if(started&&a.pose==="idle"&&d.pose==="idle")break;await p.clock.runFor(17);
  }
  if(held){await p.keyboard.up("j");await p.keyboard.up("s");}
  const g=w.g.ground,sound=await p.evaluate(()=>window.bleachSound);console.log(JSON.stringify({frames:[...frames],hp:[g.p1.hp,g.p2.hp],qi:[g.p1.qi,g.p2.qi],energy:g.p1.energy,contacts:g.contacts,steelFx:g.steelFx}));
  assert(started&&Math.max(...frames)<234);assert.equal(g.contacts.length,1);assert.equal(g.contacts[0].kind,"hit");assert(g.contacts[0].detachedArrow);assert.deepEqual([g.p1.hp,g.p2.hp,g.p1.energy,g.p1.qi,g.p2.qi],[480,500,100,11.6,2]);assert.equal(g.steelFx.cues.length,0);assert(!sound.some(s=>!s[1]&&s[0]===30848&&s[2]===22050));
 }else if(trial==="ground-down-j-series"||trial==="ground-up-j-series"){
  const cloneMode=trial==="ground-up-j-series",attackKey=cloneMode?"w":"s",activeAction=cloneMode?"naruto-up-j":"naruto-down-j",deathSource=cloneMode?"naruto-up-j-last-clone-fatal":"naruto-down-j-fatal",clonePost=new Map();
  const deathPhases=new Set(),deathFrames=new Set(),floorCues=new Set(),deathVoices=new Map(),roundQi=[],fatalRows=[];let held=false,moving=false,lastRound=0,launch=null,slow=false;
  for(let i=0;i<12000;i++){
   w=await read();const g=w.g.ground,a=g.p1,d=g.p2;if(errors.length||g.reason)throw Error(JSON.stringify({errors,g}));
   const ko=g.settle?.ko,active=g.phase==="battle"&&g.settle?.nextRound?.actionEnabled!==false;
   if(active&&g.round!==lastRound){lastRound=g.round;roundQi.push([g.round,a.qi,d.qi]);}
   if(ko?.source===deathSource){
    deathPhases.add(ko.phase);deathFrames.add(ko.actorFrame);for(const c of ko.floorFx.cues)floorCues.add(c);
    if(g.round<=2)deathVoices.set(g.round,ko.deathVoiceCues);slow||=ko.slowMotion;
    if(launch===null){launch=[d.actionState,d.vecX,d.vecY,g.freeze];}
    if(cloneMode&&g.round<=2){const v=clonePost.get(g.round)??{frames:new Set(),removals:[],seenAtKo:false};for(const c of g.clones)v.frames.add(c.symbol+":"+c.frame);if(g.phase==="ko-result"&&g.clones.length===2)v.seenAtKo=true;v.removals=g.cloneEvents.filter(c=>c.kind==="remove").map(c=>[c.symbol,c.frame]);clonePost.set(g.round,v);}
   }
   for(const hit of g.contacts.filter(h=>h.kind==="ko"))if(!fatalRows.some(h=>h.round===hit.round))fatalRows.push(hit);
   if(["winner-loading","winner"].includes(w.a.phase))break;
   if(i%300===0&&process.env.BVN_DEBUG_PROGRESS)console.error(JSON.stringify({i,phase:w.a.phase,round:g.round,hp:[a.hp,d.hp],poses:[a.pose,d.pose],gap:d.x-a.x,held,moving,ko:ko?.phase}));
   const ready=active&&a.pose==="idle"&&d.pose==="idle"&&(!cloneMode||!g.clones.length);
   if(!ready&&a.active===activeAction){if(held){await p.keyboard.up("j");await p.keyboard.up(attackKey);held=false;}}
   const gap=d.x-a.x,want=active&&["idle","walk"].includes(a.pose)&&d.pose==="idle"&&gap>(cloneMode?36:75);
   if(want!==moving){await p.keyboard[want?"down":"up"]("d");moving=want;}
   if(ready&&!want&&!held&&gap>0){await p.keyboard.down(attackKey);await p.keyboard.down("j");held=true;}
   await p.clock.runFor(17);
  }
  if(held){await p.keyboard.up("j");await p.keyboard.up(attackKey);}if(moving)await p.keyboard.up("d");
  const g=w.g.ground,sound=await p.evaluate(()=>window.bleachSound);const clonePcm=cloneMode?[sound.filter(s=>!s[1]&&s[0]===7264&&s[2]===22050).length,sound.filter(s=>!s[1]&&s[0]===8064&&s[2]===44100).length,sound.filter(s=>!s[1]&&s[0]===8261&&s[2]===22050).length,sound.filter(s=>!s[1]&&s[0]===9792&&s[2]===11025).length]:null;console.log(JSON.stringify({phase:w.a.phase,series:w.a.series,score:g.score,qi:[g.p1.qi,g.p2.qi],roundQi,fatalRows,clonePcm,deathPhases:[...deathPhases],deathFrames:[...deathFrames],floorCues:[...floorCues],deathVoices:[...deathVoices],launch,slow,clonePost:[...clonePost].map(([round,v])=>[round,{...v,frames:[...v.frames]}])}));
  assert(["winner-loading","winner"].includes(w.a.phase));assert.deepEqual([w.a.series.winner,w.a.series.p1Wins,w.a.series.p2Wins],[1,2,0]);
  assert.deepEqual([...deathPhases],["beaten","fly","land","bounce","down","dead"]);assert.deepEqual([...floorCues],cloneMode?[16,22]:[6,16,22]);assert(({uryuu:[985,998,1003,1013,1022],chad:[859,872,877,887,896],ichigo_zero:[604,617,622,632,641]})[rival].every(f=>deathFrames.has(f)));assert.equal(fatalRows.length,2);assert(fatalRows.every(h=>cloneMode?h.hitType===3&&h.cloneSymbol===249&&[15,16,17].includes(h.frame):h.hitType===5&&[252,253,254,255].includes(h.frame)));assert.deepEqual([...deathVoices.values()],[1,1]);assert(slow);
  if(cloneMode){
   assert.equal(g.score,32832);assert(Math.abs(g.p1.qi-144.8)<1e-6&&Math.abs(g.p2.qi-83.2)<1e-6);assert(roundQi.length===2&&Math.abs(roundQi[1][1]-72.4)<1e-6&&Math.abs(roundQi[1][2]-41.6)<1e-6);assert.deepEqual(launch,[21,4,-13,24]);
   assert.deepEqual(clonePcm.slice(0,3),[24,24,16]);assert(clonePcm[3]>=34);assert.equal(clonePost.size,2);for(const v of clonePost.values()){assert(v.seenAtKo&&v.frames.has("236:34")&&v.frames.has("249:40"));assert.deepEqual(v.removals.slice(-2),[[236,35],[249,41]]);}
  }else{assert.deepEqual([g.score,g.p1.qi,g.p2.qi],[32800,270,80]);assert.deepEqual(roundQi,[[1,0,0],[2,135,40]]);assert.deepEqual(launch,[22,8,-7,24]);}
 }else if(trial.startsWith("ground-up-j")){
  const whiff=trial==="ground-up-j-whiff";
  if(whiff){await p.keyboard.down("a");await p.clock.runFor(68);await p.keyboard.up("a");}
  else{await p.keyboard.down("d");for(let i=0;i<180;i++){const q=(await read()).g.ground;if(q.p2.x-q.p1.x<=Number(process.env.BVN_NARUTO_UP_J_GAP??36))break;await p.clock.runFor(17);}await p.keyboard.up("d");await p.clock.runFor(34);}
  await p.keyboard.down("w");await p.keyboard.down("j");
  const frames=new Set(),cloneFrames={236:new Set(),249:new Set()},cloneTravel={},victimFrames=new Set();let started=false,released=false,photo=false;
  for(let i=0;i<600;i++){
   w=await read();const g=w.g.ground,a=g.p1,d=g.p2;if(errors.length||g.reason)throw Error(JSON.stringify({errors,g}));
   if(a.active==="naruto-up-j"){started=true;frames.add(a.frame);if(!released){await p.keyboard.up("j");await p.keyboard.up("w");released=true;}}
   for(const c of g.clones??[]){cloneFrames[c.symbol].add(c.frame);cloneTravel[c.symbol]??=[];const last=cloneTravel[c.symbol].at(-1);if(last?.[0]!==c.frame)cloneTravel[c.symbol].push([c.frame,c.x,c.y,c.vecX,c.dampingX]);}
   victimFrames.add(d.frame);
   if(process.env.BVN_BLEACH_BATTLE_SHOT&&!photo&&g.clones.length===2&&g.clones.every(c=>c.frame<20)){photo=true;await p.screenshot({path:process.env.BVN_BLEACH_BATTLE_SHOT});}
   if(started&&a.pose==="idle"&&d.pose==="idle"&&g.clones.length===0)break;
   await p.clock.runFor(17);
  }
  const g=(await read()).g.ground,sound=await p.evaluate(()=>window.bleachSound);
  console.log(JSON.stringify({trial,frames:[...frames],cloneFrames:{236:[...cloneFrames[236]],249:[...cloneFrames[249]]},cloneTravel,cloneEvents:g.cloneEvents,contacts:g.contacts,hp:[g.p1.hp,g.p2.hp],qi:[g.p1.qi,g.p2.qi],sound,victimFrames:[...victimFrames]}));
  assert(started&&released&&frames.has(308)&&frames.has(313)&&frames.has(327));
  assert(cloneFrames[236].has(2)&&cloneFrames[236].has(34)&&cloneFrames[249].has(2)&&cloneFrames[249].has(40));assert.equal(g.clones.length,0);
  assert.deepEqual(g.cloneEvents.map(c=>[c.kind,c.symbol,c.frame]),[["spawn",236,1],["spawn",249,1],["remove",236,35],["remove",249,41]]);
  const d=whiff?-1:1;assert(g.cloneEvents.slice(0,2).every(c=>c.d===d));
  for(const symbol of [236,249]){
   const move=cloneTravel[symbol].find(c=>c[0]===2),damping=cloneTravel[symbol].find(c=>c[0]===(symbol===236?7:15));
   assert.equal(move[3],d*15);assert.equal(damping[4],symbol===236?2:4);
  }
  assert.equal(sound.filter(s=>!s[1]&&s[0]===7264&&s[2]===22050).length,3);
  assert.equal(sound.filter(s=>!s[1]&&s[0]===8064&&s[2]===44100).length,3);
  assert.equal(sound.filter(s=>!s[1]&&s[0]===8261&&s[2]===22050).length,2);
  // Six includes two earlier original opening smoke sounds plus four W+J puffs.
  assert.equal(sound.filter(s=>!s[1]&&s[0]===9792&&s[2]===11025).length,6);
  assert.equal(g.p1.hp,500);
  if(whiff){assert.equal(g.contacts.length,0);assert.deepEqual([g.p2.hp,g.p1.qi,g.p2.qi],[500,0,0]);}
  else{assert.deepEqual(g.contacts.map(c=>[c.cloneSymbol??737,c.frame,c.hpAfter,c.hitType]),[[737,297,490,2],[737,303,470,2],[236,7,450,2],[236,14,410,3],[249,15,370,3]]);assert.deepEqual([g.p2.hp,g.p1.qi,g.p2.qi],[370,18.1,10.4]);}
 }else if(downTrial){
  if(downWhiff){await p.keyboard.down("a");await p.clock.runFor(68);await p.keyboard.up("a");}
  else{await p.keyboard.down("d");for(let i=0;i<180;i++){const q=(await read()).g.ground;if(q.p2.x-q.p1.x<=75)break;await p.clock.runFor(17);}await p.keyboard.up("d");await p.clock.runFor(34);}
  await p.keyboard.down("s");await p.keyboard.down("j");downPressed=true;
  for(let i=0;i<600;i++){
   w=await read();const g=w.g.ground,a=g.p1,d=g.p2;if(errors.length||g.reason)throw Error(JSON.stringify({errors,g}));
   if(a.active==="naruto-down-j"){downStarted=true;downFrames.add(a.frame);downTrigger||=a.downJTrigger;downSteel||=a.downJSteel;if(downPressed){await p.keyboard.up("j");await p.keyboard.up("s");downPressed=false;}}
   downVictimFrames.add(d.frame);for(const e of g.downFx.shadow)downShadows.add(e.frame);for(const e of g.downFx.dust)downDust.add(e.frame);for(const e of g.downImpact.effects)downImpacts.add(e.source);for(const c of g.downImpact.cues)downCues.add(c);
   maxFreeze=Math.max(maxFreeze,g.freeze);
   if(downStarted&&a.pose==="idle"&&d.pose==="idle"&&g.downFx.shadow.length===0&&g.downFx.dust.length===0)break;
   await p.clock.runFor(17);
  }
  if(downPressed){await p.keyboard.up("j");await p.keyboard.up("s");}const g=(await read()).g.ground;
  assert(downStarted&&downSteel&&downFrames.has(234)&&downFrames.has(260)&&downFrames.has(273));assert(downDust.size>5);assert.equal(g.p1.hp,500);
  if(downWhiff){assert(!downTrigger);assert.equal(g.contacts.length,0);assert.equal(g.p2.hp,500);assert.equal(g.p1.qi,10);assert(downShadows.size>=3);}
  else{assert(downTrigger);assert.equal(g.contacts.length,1);assert.equal(g.contacts[0].hitType,5);assert.equal(g.contacts[0].hpAfter,400);assert([252,253,254,255].includes(g.contacts[0].frame));assert.equal(g.p2.hp,400);assert.equal(g.p1.qi,27);assert.equal(g.p2.qi,8);assert.equal(maxFreeze,24);assert.deepEqual([...downImpacts],[679,543,261]);assert.deepEqual([...downCues],[6,16,22]);}
  const sound=await p.evaluate(()=>window.bleachSound);assert(sound.some(s=>s[0]===17952&&s[2]===22050));
  if(downWhiff)assert(sound.some(s=>s[0]===9792&&s[2]===11025));
  console.log(JSON.stringify({trial,downTrigger,downFrames:[...downFrames],downVictimFrames:[...downVictimFrames],downShadows:[...downShadows],downDust:[...downDust],downImpacts:[...downImpacts],downCues:[...downCues],maxFreeze,contacts:g.contacts,qi:[g.p1.qi,g.p2.qi],sound}));
 }else{
 for(let i=0;i<(series?10000:2000);i++){
  w=await read();if(errors.length||w.g?.ground.reason)throw Error(JSON.stringify({errors,notice:w.notice,g:w.g?.ground}));const g=w.g.ground,a=g.p1,d=g.p2;seen.add(a.frame);if(j4Series){if(g.round!==j4LastRound&&g.phase==="battle"&&g.settle?.nextRound?.actionEnabled!==false){j4LastRound=g.round;j4RoundQi.push([g.round,a.qi,d.qi]);}const ko=g.settle?.ko;if(ko?.source==="naruto-j4-fatal"){if(g.round<=2)j4DeathVoices.set(g.round,ko.deathVoiceCues);j4DeathPhases.add(ko.phase);j4DeathFrames.add(ko.actorFrame);for(const c of ko.floorFx.cues)j4FloorCues.add(c);}if(chainReleased&&a.pose==="idle"&&d.pose==="idle"&&g.phase==="battle"){chainReleased=false;chainStarted=false;}}if(jChain){for(const c of g.contacts)if(!chainHits.some(h=>h.tick===c.tick))chainHits.push(c);if(a.active==="naruto-j-chain"&&a.actionLabel===(j4Chain?"砍4":"砍3"))chainReleased=true;if(j4Chain){minY=Math.min(minY,d.y);for(const e of g.heavyFx?.effects??[])heavyFrames.add(e.frame);if(d.inAir)airFrames.add(d.frame);if(g.contacts.some(h=>h.hitType===3)&&launchY===null)launchY=d.vecY;if(g.jumpFx.some(e=>e.seat===2&&e.key==="land"))landCue=true;}}for(const c of g.contacts.filter(c=>c.kind==="locked-hit")){if(!lockedRows.has(c.outerTick)&&g.round===c.round)lockedObserved.set(c.outerTick,[g.p2.frame,g.p2.hitGap,g.freeze,g.p2.hp,g.p2.canBeHit,g.p2.isAllowBeHit]);lockedRows.set(c.outerTick,c);}if(uSeries&&g.phase==="ko-result"&&g.shots.length===0&&g.round<=2)koCleared.add(g.round);if(uSeries&&g.phase==="battle"&&g.round!==lastStartRound&&g.settle?.nextRound?.actionEnabled!==false){lastStartRound=g.round;roundStarts.push([g.round,a.hp,d.hp,a.qi,d.qi,g.shots.length]);}if(uSeries&&g.contacts.some(c=>c.kind==="ko"&&c.round===g.round)&&!fatalRows.some(c=>c.round===g.round))fatalRows.push({round:g.round,hp:d.hp,p1qi:a.qi,p2qi:d.qi,shots:g.shots.map(x=>[x.left,x.phase,x.frame]),kind:g.contacts.find(c=>c.kind==="ko"&&c.round===g.round).hitType});for(const s of g.shots??[])shotSeen.add(s.frame);if(hpSequence.at(-1)!==d.hp)hpSequence.push(d.hp);if(qiSequence.at(-1)!==a.qi)qiSequence.push(a.qi);rivalFrames.add(d.frame);rounds.add(g.round);maxFreeze=Math.max(maxFreeze,g.freeze);for(const e of g.magicGuard?.effects??[]){if(e.source===678)magicFrames.add(e.frame);if(e.source===679)breakFrames.add(e.frame);}for(const e of g.breakW??[])if(e)breakFrames.add(e.frame);if(g.orihime?.decision)lastAssist=g.orihime.decision;if(g.settle?.pose)winFrames.add(g.settle.pose.frame);
  if(series&&(losing?["continue","continue-unavailable"].includes(w.a.phase):["winner-loading","winner"].includes(w.a.phase)))break;
  if(!series&&(jChain?chainStarted&&chainReleased:trial==="break"?g.contacts.some(c=>c.kind==="break"):g.contacts.length)&&a.pose==="idle"&&d.pose==="idle")break;
  const active=g.phase==="battle"&&g.settle?.nextRound?.actionEnabled!==false;
  const gap=d.x-a.x,meleeFirst=uSeries&&(lockedMode===1?false:lockedMode===2?d.hp>460:d.hp===500),want=active&&(!j4Series||d.pose==="idle"||d.pose==="walk")&&(series||!g.contacts.length)&&!(trial==="break"&&blocking)&&["idle","walk"].includes(a.pose)?(gap>(meleeFirst?36:movingToTarget)?"d":losing&&gap<(rival==="uryuu"?75:22)?"a":null):null;
  if(want!==moving){if(moving)await p.keyboard.up(moving);if(want)await p.keyboard.down(want);moving=want;}
  const guard=(trial==="block"||trial==="break")&&active&&!want&&(trial==="break"?!g.contacts.some(c=>c.kind==="break")&&(blocking||gap<=movingToTarget):!g.contacts.length&&gap<=movingToTarget);
  if(guard!==blocking){await p.keyboard[guard?"down":"up"]("s");blocking=guard;}
  const hit=jChain?(active&&!chainReleased&&(chainStarted||!want&&a.pose==="idle"&&d.pose==="idle"&&gap<=36)):isU?((!fired||uSeries)&&active&&!want&&a.pose==="idle"&&!attack&&gap<=(meleeFirst?36:82)&&(uSeries?g.shots.length===0:!fired)):trial!=="cpu"&&trial!=="block"&&trial!=="break"&&!losing&&active&&!want&&(series||!g.contacts.length)&&a.pose==="idle"&&d.pose==="idle"&&d.x-a.x<=36&&(r2Control!=="clock-only"||g.round!==2||d.hp>20||
    w.g.clockSnapshot.renderTimeFrame>=5&&w.g.clockSnapshot.renderTimeFrame<=18);
  if(jChain&&hit)chainStarted=true;if(hit!==attack){if(hit){heldAttackKey=isU&&!meleeFirst?"u":"j";await p.keyboard.down(heldAttackKey);}else{await p.keyboard.up(heldAttackKey);heldAttackKey=null;}attack=hit;if(isU&&hit)fired=true;}
  if(process.env.BVN_BLEACH_BATTLE_SHOT&&g.contacts.length&&(!series||g.phase==="ko-result")&&photoRound!==g.round){photoRound=g.round;await p.screenshot({path:process.env.BVN_BLEACH_BATTLE_SHOT});}
  await p.clock.runFor(j4Chain&&!j4Series?17:34);
 }
 if(moving)await p.keyboard.up(moving);if(blocking)await p.keyboard.up("s");if(attack)await p.keyboard.up(heldAttackKey);w=await read();const g=w.g.ground;
 if(losing){
  lossProof={winner:w.a.series?.winner,p1Wins:w.a.series?.p1Wins,p2Wins:w.a.series?.p2Wins,cause:w.a.series?.cause,score:g.score};assert.equal(w.a.phase,"continue",JSON.stringify(w));assert.deepEqual([w.a.series.winner,w.a.series.p1Wins,w.a.series.p2Wins],[2,0,2]);assert.equal(w.a.series.cause,"ko");assert.equal(g.score,0);assert(seen.has(1061)&&seen.has(1070)&&winFrames.has(({uryuu:1149,chad:1021,ichigo_zero:767})[rival]),JSON.stringify({seen:[...seen],winFrames:[...winFrames]}));
  w=await wait(v=>v.a.continue?.frame===50,"original Naruto Continue F50");lossProof.continueStart=w.a.continue.frame;if(process.env.BVN_BLEACH_CONTINUE_SHOT)await p.screenshot({path:process.env.BVN_BLEACH_CONTINUE_SHOT});await p.keyboard.press("j");w=await wait(v=>v.a.continue?.frame>=92&&v.a.continue?.frame<124,"source Naruto idle on Continue Yes");
  assert(w.a.continue.idle);lossProof.continueIdle=w.a.continue.frame;w=await wait(v=>v.a.phase==="reselect"&&v.s?.stage==="fighter"&&v.s.inputReady,"source F124 same-stage");assert.equal(w.a.mission.index,0);assert.equal(w.a.mission.score,0);lossProof.reselectIndex=w.a.mission.index;
  await tap(750,125);await tap(750,125);await wait(v=>v.s?.stage==="assist"&&v.s.inputReady,"same-stage Naruto");await tap(40,125);w=await wait(v=>v.a.phase==="bleach-first-active","same-stage original six reentry");assert.equal(w.a.loaded.jobs,6);assert.equal(w.a.mission.index,0);assert.equal(await p.evaluate(()=>window.missionDraws),2);lossProof.reloaded=w.a.loaded.jobs;
 }else if(series){assert(["winner-loading","winner"].includes(w.a.phase),JSON.stringify(w));assert.deepEqual([w.a.series.winner,w.a.series.p1Wins,w.a.series.p2Wins],[1,2,0]);assert.equal(w.a.series.cause,"ko");assert.equal(w.a.mission.score,g.score);assert.equal(g.score,j4Series?32832:32800+(lockedMode===1?64:lockedMode===2?32:0));if(j4Series){assert.deepEqual([...j4DeathPhases],["beaten","fly","land","bounce","down","dead"]);assert([({uryuu:998,chad:872,ichigo_zero:617})[rival],({uryuu:1003,chad:877,ichigo_zero:622})[rival],({uryuu:1013,chad:887,ichigo_zero:632})[rival],({uryuu:1022,chad:896,ichigo_zero:641})[rival]].every(f=>j4DeathFrames.has(f)));assert.deepEqual([...j4FloorCues],[16,22]);assert.deepEqual([...j4DeathVoices.values()],[1,1]);assert.equal(j4RoundQi.length,2);assert(Math.abs(j4RoundQi[1][1]-88.4)<1e-6);assert(Math.abs(j4RoundQi[1][2]-41.6)<1e-6);assert(Math.abs(g.p1.qi-176.8)<1e-6);assert(Math.abs(g.p2.qi-83.2)<1e-6);console.log(JSON.stringify({j4DeathPhases:[...j4DeathPhases],j4DeathFrames:[...j4DeathFrames],j4FloorCues:[...j4FloorCues],j4DeathVoices:[...j4DeathVoices.values()],j4RoundQi,finalQi:[g.p1.qi,g.p2.qi]}));}if(uSeries){assert.equal(fatalRows.length,2);assert(fatalRows.every(r=>r.kind===1&&r.hp===0&&r.shots.some(s=>s[0]===(lockedMode?3-lockedMode:0)&&s[1]===(lockedMode?"flight":"hit"))));assert.equal(roundStarts.length,2);const rest=lockedMode?3-lockedMode:0,after1=lockedMode===1?99:lockedMode===2?94.8:91.4,afterVictim=40+rest*1.6;assert(Math.abs(roundStarts[1][3]-after1)<1e-6);assert(Math.abs(roundStarts[1][4]-afterVictim)<1e-6);assert.equal(roundStarts[1][5],0);assert.deepEqual([...koCleared],[1,2]);assert(fatalRows.every((r,i)=>Math.abs(r.p1qi-(after1*(i+1)-2*rest))<1e-6));assert(fatalRows.every((r,i)=>Math.abs(r.p2qi-(afterVictim*(i+1)-1.6*rest))<1e-6));assert.equal(lockedRows.size,rest*2);for(const c of lockedRows.values()){assert.equal(c.hpAfter,0);assert.equal(c.hpBefore,0);assert.equal(c.freeze,3);assert(Math.abs(c.qiAfter-c.qiBefore-2)<1e-6);assert(Math.abs(c.victimQiAfter-c.victimQiBefore-1.6)<1e-6);}assert.equal(g.contacts.filter(c=>c.kind==="locked-hit").length,rest*2);if(rest){const first={uryuu:985,chad:859,ichigo_zero:604}[rival];assert.equal(lockedObserved.size,rest*2);for(const [frame,gap,freeze,hp,canHit,allowHit] of lockedObserved.values()){assert.equal(frame,first);assert.equal(gap,4);assert(freeze>=2&&freeze<=3);assert.equal(hp,0);assert.equal(canHit,false);assert.equal(allowHit,false);}for(const round of [1,2]){const rows=[...lockedRows.values()].filter(c=>c.round===round);assert.deepEqual(rows.map(c=>c.shotLeft),rest===2?[1,0]:[0]);assert(rows.every(c=>c.oldFrame===first+4));if(rest===2)assert.equal(rows[1].outerTick-rows[0].outerTick,10);}}assert(Math.abs(g.p1.qi-2*after1)<1e-6);assert(Math.abs(g.p2.qi-2*afterVictim)<1e-6);console.log(JSON.stringify({fatalRows,roundStarts,koCleared:[...koCleared],lockedRows:[...lockedRows.values()],lockedObserved:[...lockedObserved.values()]}));}assert(({uryuu:[1013,1022],chad:[887,896],ichigo_zero:[632,641]})[rival].every(f=>rivalFrames.has(f))&&winFrames.has(1198),JSON.stringify({rivalFrames:[...rivalFrames],winFrames:[...winFrames]}));assert.equal(g.contacts.filter(h=>h.kind==="ko").length,2);}
 else if(jChain){assert.deepEqual(chainHits.map(c=>[c.frame,c.hpAfter,c.hitType]),[[132,480,2],[151,460,2],[171,420,2],...(j4Chain?[[202,370,3]]:[])]);assert([...seen].filter(f=>f>=145&&f<=162).length>=7&&[...seen].filter(f=>f>=165&&f<=191).length>=(j4Chain?9:20),JSON.stringify([...seen]));assert.equal(g.p1.hp,500);assert(Math.abs(g.p1.qi-(j4Chain?22.1:13.6))<1e-6);assert(Math.abs(g.p2.qi-(j4Chain?10.4:6.4))<1e-6);if(j4Chain){assert.equal(launchY,-13);assert(minY<490);assert(maxFreeze>=22);assert(heavyFrames.has(1)&&heavyFrames.has(15));assert(airFrames.has({uryuu:63,chad:67,ichigo_zero:63}[rival]));assert(landCue);}}
 else if(isU){assert.deepEqual(hpSequence,[500,480,460,440]);assert.deepEqual(qiSequence,[0,5,7,9,11]);assert(g.contacts.every(c=>c.hitType===1&&c.frame===408));assert(shotSeen.has(10)&&seen.has(408)&&seen.has(420));}
 else if(trial==="break"){const h=g.contacts.find(c=>c.kind==="break");assert(h,JSON.stringify(g));assert(h.energyBefore<Math.trunc(h.hitVO.power/5));assert.equal(h.energyAfter,0);assert.equal(h.hpAfter,h.hpBefore-h.hitVO.power*.15);assert.equal(h.holdAnimation,42);assert.equal(h.breakFx.symbolId,679);assert(maxFreeze>=28);assert(seen.has(1033)&&seen.has(1040)&&seen.has(1));assert(breakFrames.has(1),JSON.stringify([...breakFrames]));}
 else if(trial==="block"){assert.equal(g.contacts.length,1,JSON.stringify(g));const h=g.contacts[0];assert.equal(h.kind,"block");assert.equal(h.attacker,"p2");assert.equal(h.hpAfter,rival==="ichigo_zero"?498:499);assert.equal(h.energyAfter,rival==="ichigo_zero"?92:96);assert(seen.has(1018)&&seen.has(1021),JSON.stringify([...seen]));assert.equal(g.p1.hp,h.hpAfter);if(rival==="uryuu"){assert(h.detachedArrow);assert(magicFrames.has(1)&&magicFrames.has(9),JSON.stringify([...magicFrames]));assert(g.magicGuard.cues.includes(14));}}
 else{assert.equal(g.contacts.length,1,JSON.stringify(g));assert.equal(g.contacts[0].attacker,trial==="cpu"?"p2":"p1");assert.deepEqual([g.p1.hp,g.p2.hp],trial==="cpu"?[rival==="ichigo_zero"?460:480,500]:[500,480]);}
 const sound=await p.evaluate(()=>window.bleachSound);if(jChain){assert.equal(sound.filter(x=>x[0]===8064&&!x[1]&&x[2]===44100).length,j4Series?16:2);assert.equal(sound.filter(x=>x[0]===6814&&!x[1]).length,j4Series?16:j4Chain?2:1);assert.equal(sound.filter(x=>x[0]===8261&&!x[1]).length,j4Series?16:j4Chain?2:1);if(j4Chain){assert.equal(sound.filter(x=>x[0]===3990&&!x[1]).length,j4Series?6:1);assert.equal(sound.filter(x=>x[0]===8064&&!x[1]&&x[2]===11025).length,j4Series?8:1);}}if(isU)assert.equal(sound.filter(x=>x[0]===11291&&!x[1]).length,uSeries?lockedMode===1?18:16:1);if(trial==="break")assert.equal(sound.filter(x=>!x[1]&&x[0]===9216).length,1);if(trial==="block"){assert.equal(sound.filter(x=>!x[1]&&x[0]===13824).length,1);if(rival==="uryuu")assert.equal(sound.filter(x=>!x[1]&&x[0]===16128).length,0);}if(losing)assert.equal(sound.filter(x=>!x[1]&&x[0]===({uryuu:60328,chad:112896,ichigo_zero:20736})[rival]).length,2);if(series&&!losing){const count=sound.filter(x=>!x[1]&&x[0]===({uryuu:30694,chad:13824,ichigo_zero:70905})[rival]).length;if(j4Series)assert(count>=2);else assert.equal(count,2);}assert(sound.some(x=>x[1]&&[770688,rival==="ichigo_zero"?691200:658368,479808].includes(x[0])),JSON.stringify(sound));assert.equal(lastAssist?.assist,false);
 console.log(JSON.stringify({trial,...(jChain?{chainHits,qi:[g.p1.qi,g.p2.qi],...(j4Chain?{minY,launchY,heavyFrames:[...heavyFrames],airFrames:[...airFrames],landCue}: {})}:{}),...(isU?{shotFrames:[...shotSeen],hpSequence,qiSequence}:{}),mission:w.a.mission,opening:w.g.events,hit:g.contacts[0],p1:g.p1.hp,p2:g.p2.hp,frames:[...seen],rivalFrames:[...rivalFrames],winFrames:[...winFrames],rounds:[...rounds],magicFrames:[...magicFrames],breakFrames:[...breakFrames],maxFreeze,breakContact:g.contacts.find(c=>c.kind==="break"),lossProof,sound,assist:lastAssist,series:w.a.series,phase:w.a.phase,score:g.score,draws:await p.evaluate(()=>window.missionDraws)}));
}
 // A focused complete result-route trial uses the preceding real series.
 // Random mission draw and CPU sample are the fixture above; no actor/HP/result injection.
 if(process.env.BVN_BLEACH_WINNER_NEXT&&series&&!losing){
  const settled=(await read()).a;
  assert.notEqual(settled.phase,"naruto-winner-asset-boundary","actual ordinary Naruto result must open WinnerState, not the missing-art boundary");
  const won=await wait(r=>r.a.phase==="winner","ordinary Naruto WinnerState after two actual source KOs");
  assert.deepEqual([won.a.series.winner,won.a.series.p1Wins,won.a.series.p2Wins],[1,2,0]);
  assert.equal(won.a.mission.index,0);assert.equal(won.a.winner.score,settled.mission.score);
  const oldScore=won.a.mission.score;
  assert.equal(await p.evaluate(()=>window.missionDraws),1);
  assert(won.a.winner.frame<92);
  await tap(398,550);await p.keyboard.press("j");await p.clock.runFor(500);
  assert.equal((await read()).a.winner.phase,"intro");
  await wait(r=>r.a.winner?.phase==="choices","source F92 winner choices");
  assert.equal(await p.evaluate(()=>window.missionDraws),1);
  const firstVoice=await p.evaluate(()=>window.bleachWinnerAudio.slice());assert.equal(firstVoice.length,1);
  assert.deepEqual(firstVoice[0].slice(0,2),[107712,false]);
  await tap(119,552);assert.equal((await read()).a.winner.more,1);
  assert.equal(await p.evaluate(()=>window.missionDraws),1);
  if(process.env.BVN_BLEACH_WINNER_SHOT)await p.screenshot({path:process.env.BVN_BLEACH_WINNER_SHOT});
  await tap(682,552);await wait(r=>r.a.winner?.modal&&r.a.winner.prompt,"real title-confirm prompt");
  await p.clock.runFor(240);const prompt=(await read()).a.winner.prompt;
  assert.equal(prompt.focus,"no");await mid(prompt.painted.rows[1]);
  await wait(v=>v.a.winner?.modal===false,"trusted TITLE NO dismissal");
  assert.equal((await read()).a.winner.phase,"choices");
  const now=await p.evaluate(()=>performance.now()),before=firstVoice[0][2]+6490-now;
  if(before>0)await p.clock.runFor(before);
  assert.equal((await read()).a.winner.musicLoop,false);
  await p.clock.runFor(40);assert.equal((await read()).a.winner.musicLoop,true);
  const voices=await p.evaluate(()=>window.bleachWinnerAudio.slice());
  assert.deepEqual(voices.map(v=>v.slice(0,2)),[[107712,false],[459072,true]]);
  assert.equal(voices[1][2]-voices[0][2],6500);
  if(r2Continue||thirdContinue)await installRenjiSecondContinueObserver(p);
  if(r2Result)await installRenjiSecondResultControl(p,r2Result,{compact:compactArtwork});
  if(r2Zhao3)await installRenjiSecondZhao3Live(p);
  await tap(400,552);let r=await read();assert.equal(r.a.winner.phase,"transition");
  assert.equal(await p.evaluate(()=>window.missionDraws),1);
  let oppositeClock=null;
  if(r2Control==="clock-only"){
   const {createArcadeStageClockProbe}=await import("./helpers/arcade-stage-clock.mjs");
   const source=won.a.seriesClock;assert(source&&source.clock.renderTimeFrame>0,"actual Naruto final KO nonzero residue");
   let probe=null;
   for(let i=0;i<5000;i++){
     r=await read();const v=r.r2;
     if(errors.length)throw Error(errors.join(";"));
     if(["bleach-second-combat-boundary","bleach-second-round-boundary","next-stage-boundary"].includes(r.a?.phase))
       throw Error("opposite clock boundary "+JSON.stringify({phase:r.a.phase,notice:r.notice,reason:v?.ground?.reason}));
     if(v?.id==="renji"&&v.clockOrigin==="winner"&&v.clockHandoff){
       if(!probe){probe=createArcadeStageClockProbe({sourceIndex:source.sourceIndex,destinationIndex:v.index,receipt:source.receipt,exitClock:source.clock,handoff:v.clockHandoff,fightTime:60});
         console.log(JSON.stringify({oppositeClockBuild:source,handoff:v.clockHandoff,loading:r.a.loaded}));}
       const done=probe.observe(v.clockSnapshot,{active:v.playable&&!!v.ground,worldTick:v.clockWorld?.tick,animation:v.clockWorld?.animation});
       if(done){oppositeClock=probe.result();break;}
     }
     await p.clock.runFor(8);if(i%8===0)await sleep(3);
   }
   assert(oppositeClock,"actual opposite-side first countdown");
  }else r=await wait(v=>v.a.phase==="next-stage-boundary"||v.a.phase==="bleach-second-active","actual opposite-faction R2 signed loading");
  assert.equal(await p.evaluate(()=>window.missionDraws),2);
  assert.deepEqual([r.a.mission.index,r.a.mission.p1.fighter,r.a.mission.p1.assister,r.a.mission.p2.fighter,r.a.mission.p2.assister,r.a.mission.map,r.a.mission.score],
    [1,"naruto","kon",["ichigo","rukia","renji"][Math.floor(Number(process.env.BVN_BLEACH_SECOND_DRAW??{uryuu:.1,chad:.5,ichigo_zero:.9}[rival])*3)],"kon","xianshi",oldScore+4000]);
  assert.equal(r.a.winner.loading.completed,6);
  assert.equal(r.a.winner.loading.total,6);
  if(r.a.mission.p2.fighter==="renji"){
    assert.equal(r.a.phase,"bleach-second-active");
    assert.equal(r.a.loaded.jobs,6);
    assert.equal(r.r2.sameIdKonIndependent,true);
    assert.deepEqual(r.r2.events.filter(e=>e.type==="actor-intro").map(e=>[e.id,e.startFrame,e.idleFrame]),[["naruto",1118,1179],["renji",1125,1186]]);
    assert.equal(r.r2.finished,true);
    console.log(JSON.stringify({secondIntro:{...r.r2,ground:null},loaded:r.a.loaded,nativeRandomRestored:!r2Control&&!r2Result&&!r2Zhao3,controlledLegalSource:r2Zhao3?"zhao3":r2Result||r2Control||null}));
    const soundStart=await p.evaluate(()=>window.bleachSound.length);
    if(r2Zhao3){await runRenjiSecondZhao3Live(p,{read,errors,shot:process.env.BVN_BLEACH_NEXT_SHOT});}
    else if(r2Result){
      const proof=await runRenjiSecondResultFixture(p,{read:fifthOpening?createArcadeResultObserver(p,2):read,kind:r2Result,errors,shot:process.env.BVN_BLEACH_NEXT_SHOT,fast:!!thirdResult});
      if(r2Continue)await runRenjiSecondContinueFixture(p,{read,wait,tap,proof,choice:r2Continue,errors,shot:process.env.BVN_BLEACH_R2_CONTINUE_SHOT});
      if(thirdDraw!==null){
       const won=await wait(v=>v.a.phase==="winner","actual Renji R2 Winner");
       const source=won.a.seriesClock;assert(source&&source.sourceIndex===1);assert.deepEqual(source.receipt,proof.receipt);
       assert.equal(won.a.mission.index,1);assert.equal(won.a.winner.score,proof.score);assert(won.a.winner.frame<92);
       assert.equal(await p.evaluate(()=>window.missionDraws),2);
       await tap(400,552);await p.keyboard.press("j");await p.clock.runFor(500);
       assert.equal((await read()).a.winner.phase,"intro");
       await wait(v=>v.a.winner?.phase==="choices","actual R2 F92 winner choices");
       await tap(119,552);assert.equal((await read()).a.winner.more,1);
       await tap(682,552);await wait(v=>v.a.winner?.modal&&v.a.winner.prompt,"actual R2 TITLE prompt");
       await p.clock.runFor(240);await mid((await read()).a.winner.prompt.painted.rows[1]);
       await wait(v=>v.a.winner?.modal===false,"actual R2 TITLE NO");
       assert.equal(await p.evaluate(()=>window.missionDraws),2);
       if(process.env.BVN_BLEACH_R2_WINNER_SHOT)await p.screenshot({path:process.env.BVN_BLEACH_R2_WINNER_SHOT});
       await tap(400,552);assert.equal((await read()).a.winner.phase,"transition");assert.equal(await p.evaluate(()=>window.missionDraws),2);
       const next=await waitArcade(v=>["bleach-third-active","bleach-third-round-boundary","next-stage-boundary"].includes(v.a.phase),"actual R3 signed destination");
       assert.deepEqual([next.a.mission.index,next.a.mission.p1.fighter,next.a.mission.p1.assister,next.a.mission.p2.fighter,next.a.mission.p2.assister,next.a.mission.map,next.a.mission.score],
         [2,"naruto","kon",["ichigo_wanjie","rukia_shijie","byakuya"][Math.floor(thirdDraw*3)],"uryuu","liuhunjie",proof.score+4000]);
       assert.equal(next.a.winner.loading.completed,6);assert.equal(next.a.winner.loading.total,6);
       assert.equal(await p.evaluate(()=>window.missionDraws),3);
       if(thirdIntro){
        const observed=await p.evaluate(()=>window.__bvnR3Fixture.observe());
        console.log(JSON.stringify({thirdActualIntro:{arcade:next.a,source,actual:next.r3,observed,draws:3}}));
        assert(next.r3.hud&&next.r3.opening);
        if(thirdResult){
          assertArcadeBleachThirdOpening(won.a,next.a,next.r3,observed,3,{representative});
          const r3proof=await runRenjiSecondResultFixture(p,{read:fifthOpening?createArcadeResultObserver(p,3):read,kind:thirdResult,third:true,fast:true,errors,shot:process.env.BVN_BLEACH_R3_SHOT});
          assert.equal(r3proof.score,thirdResult.startsWith("cpu")?73600:106400);
          if(thirdContinue)await runRenjiSecondContinueFixture(p,{read,wait,tap,proof:r3proof,choice:thirdContinue,third:true,errors,shot:process.env.BVN_BLEACH_R3_CONTINUE_SHOT});
          if(fourthOpening){
            await runArcadeBleachFourthOpening(p,{read,wait:waitArcade,tap,mid,proof:r3proof,errors,shot:process.env.BVN_BLEACH_R4_INTRO_SHOT,winnerShot:process.env.BVN_BLEACH_R3_WINNER_SHOT});
            if(fourthResult){
              const r4proof=await runRenjiSecondResultFixture(p,{read:fifthOpening?createArcadeResultObserver(p,4):read,kind:fourthResult,fourth:true,fast:true,errors,shot:process.env.BVN_BLEACH_R4_SHOT});
              if(fifthOpening){
                await runArcadeBleachFifthOpening(p,{read,wait:waitArcade,tap,mid,proof:r4proof,errors,shot:process.env.BVN_BLEACH_R5_SHOT,winnerShot:process.env.BVN_BLEACH_R4_WINNER_SHOT});
                if(fifthResult){const r5proof=await runRenjiSecondResultFixture(p,{read:createArcadeResultObserver(p,5),kind:fifthResult,fifth:true,fast:true,errors,shot:process.env.BVN_BLEACH_R5_RESULT_SHOT});assert.equal(r5proof.score,152800);assert.equal(r5proof.phase,"winner");
                  if(sixthOpening){
                    await runArcadeBleachSixthOpening(p,{read,wait:waitArcade,tap,mid,proof:r5proof,errors,shot:process.env.BVN_BLEACH_R6_SHOT,winnerShot:process.env.BVN_BLEACH_R5_WINNER_SHOT});
                    if(sixthResult){
                      const r6proof=await runRenjiSecondResultFixture(p,{read:createArcadeResultObserver(p,6),kind:sixthResult,sixth:true,fast:true,errors,shot:process.env.BVN_BLEACH_R6_RESULT_SHOT});
                      assert.equal(r6proof.score,176000);assert.equal(r6proof.phase,"winner");
                      if(seventhOpening){
                        await runArcadeBleachSeventhOpening(p,{read,wait:waitArcade,tap,proof:r6proof,errors,shot:process.env.BVN_BLEACH_R7_SHOT,winnerShot:process.env.BVN_BLEACH_R6_WINNER_SHOT});
                        if(seventhResult){
                          const r7proof=await runRenjiSecondResultFixture(p,{read:createArcadeResultObserver(p,7),kind:seventhResult,seventh:true,fast:true,errors,shot:process.env.BVN_BLEACH_R7_RESULT_SHOT});
                          assert.equal(r7proof.score,199200);assert.equal(r7proof.phase,"winner");
                          if(eighthResult)await installArcadeFinalMusicProbe(p);
                          await runArcadeBleachEighthOpening(p,{read,wait:waitArcade,tap,proof:r7proof,errors,shot:process.env.BVN_BLEACH_R8_SHOT,winnerShot:process.env.BVN_BLEACH_R7_WINNER_SHOT});
                          if(eighthResult){
                            const r8proof=await runRenjiSecondResultFixture(p,{read:createArcadeResultObserver(p,8),kind:eighthResult,eighth:true,fast:true,errors,shot:process.env.BVN_BLEACH_R8_RESULT_SHOT});
                            assert.equal(r8proof.score,r8proof.initialScore+19200);assert(["congratulations","congratulations-loading"].includes(r8proof.phase));
                            await runArcadeBleachFinalBack(p,{read,wait,tap,proof:r8proof,errors,shot:process.env.BVN_BLEACH_R8_FINAL_SHOT,music:true});
                          }
                        }
                      }else{
                        await wait(v=>v.a.winner?.phase==="choices","actual R6 original Winner choices");
                        await tap(682,552);await wait(v=>v.a.winner?.modal&&v.a.winner.prompt,"actual R6 TITLE confirm");
                        const generation=(await read()).t.generation;await p.clock.runFor(240);await mid((await read()).a.winner.prompt.painted.rows[0]);
                        const title=await wait(v=>v.t?.generation>generation&&v.t.phase==="title","actual R6 Winner TITLE YES");
                        assert.equal(await p.evaluate(()=>window.missionDraws),6);assert.deepEqual(errors,[]);
                        console.log(JSON.stringify({sixthActualBack:{titleGeneration:title.t.generation,draws:6,score:r6proof.score,sourceIndex:r6proof.seriesClock.sourceIndex}}));
                      }
                    }
                  }
                }
              }
            }
          }
        }else await trialArcadeBleachThirdOrdinary({page:p,previous:won.a,
          read:async()=>{const r=await read();return {arcade:r.a,intro:r.r3,missionDraws:await p.evaluate(()=>window.missionDraws)};},
          step:ms=>p.clock.runFor(ms),errors});
        const lastShot=eighthResult?process.env.BVN_BLEACH_R8_TITLE_SHOT:seventhResult?null:process.env.BVN_BLEACH_R3_SHOT;
        if(eighthResult)await p.clock.runFor(1200);
        if(lastShot)await p.screenshot({path:lastShot});
       }else{
        assert.match(next.notice,/未接入/);
        await p.clock.runFor(1000);assert.equal(await p.evaluate(()=>window.missionDraws),3);
        assert.equal((await read()).a.mission.score,proof.score+4000);
        if(process.env.BVN_BLEACH_R3_SHOT)await p.screenshot({path:process.env.BVN_BLEACH_R3_SHOT});
        const generation=next.t.generation;await p.getByRole("button",{name:"返回标题"}).tap();
        await wait(v=>v.t?.generation>generation&&v.t.phase==="title","actual R3 unavailable exit to original title");
        assert.equal(await p.evaluate(()=>window.missionDraws),3);assert.deepEqual(errors,[]);
        console.log(JSON.stringify({renjiSecondWinnerNext:{source,winner:won.a.winner,mission:next.a.mission,loading:next.a.winner.loading,draws:3,titleNo:true,more:1,titleReturn:generation+1}}));
       }
      }
    }
    else if(r2Control==="clock-only"){
      const g=r.r2.ground;
      assert.equal(r.r2.clockSnapshot.displayTime,59);assert.deepEqual(g.clock,r.r2.clockSnapshot);
      assert.equal(g.reason,null);assert.deepEqual([g.p1.hp,g.p2.hp],[500,500]);
      assert.equal(g.score,oldScore+4000);assert.equal(await p.evaluate(()=>window.missionDraws),2);
      assert(await p.evaluate(()=>window.r2ControlledDraws)>0);assert.deepEqual(errors,[]);
      console.log(JSON.stringify({oppositeClockFirstCountdown:oppositeClock,clock:r.r2.clockSnapshot,
        actualWorld:r.r2.clockWorld,physical:[g.p1.x,g.p2.x],hp:[g.p1.hp,g.p2.hp],score:g.score,draws:await p.evaluate(()=>window.missionDraws)}));
      if(process.env.BVN_BLEACH_NEXT_SHOT)await p.screenshot({path:process.env.BVN_BLEACH_NEXT_SHOT});
    }else if(r2Control==="guard"){
      const guardFrames=new Set();let guardReceipt=null,held=null,press=false,completed=false;
      for(let i=0;i<800;i++){
        r=await read();const g=r.r2.ground;
        if(errors.length)throw Error(errors.join(";"));
        if(g.reason||r.a.phase!=="bleach-second-active")throw Error("R2 guard boundary "+JSON.stringify({reason:g.reason,p1:g.p1,p2:g.p2,contacts:g.contacts,decisions:g.decisions.slice(-5)}));
        if(g.p2.active==="guard")guardFrames.add(g.p2.frame);
        guardReceipt??=g.decisions.find(d=>d.action==="defense"&&d.draws.some(x=>x.key==="defense"&&x.pass));
        const blocked=g.contacts.some(c=>c.attacker==="p1"&&c.kind==="block");
        if(blocked&&guardFrames.has(1023)&&g.p2.active==="move"&&g.p2.actionState===0){completed=true;break;}
        if(press){await p.keyboard.up("j");press=false;}
        const gap=Math.abs(g.p1.x-g.p2.x),toward=g.p1.x<g.p2.x?"d":"a";
        const free=["idle","walk"].includes(g.p1.pose)&&g.p1.actionState===0;
        const moving=free&&!blocked&&gap>40?toward:null;
        if(held!==moving){if(held)await p.keyboard.up(held);if(moving)await p.keyboard.down(moving);held=moving;}
        if(!blocked&&!held&&free&&gap<=40&&["idle","walk","guard","guard-recovery","hurt"].includes(g.p2.pose)){await p.keyboard.down("j");press=true;}
        await p.clock.runFor(17);
      }
      if(held)await p.keyboard.up(held);if(press)await p.keyboard.up("j");
      r=await read();const g=r.r2.ground,block=g.contacts.find(c=>c.kind==="block"&&c.attacker==="p1");
      const observed=await p.evaluate(()=>({draw:window.r2Visual,physical:window.r2Physical,sourceAudio:window.r2SourceAudio,keys:window.r2ControlledKeys,controlledDraws:window.r2ControlledDraws,missionDraws:window.missionDraws}));
      console.log(JSON.stringify({secondGuard:{completed,p1:g.p1,p2:g.p2,score:g.score,missionScore:r.a.mission.score,contacts:g.contacts,guardFrames:[...guardFrames],guardReceipt,...observed}}));
      assert(block&&completed,"actual original guard contact and release");
      assert.equal(guardReceipt?.draws.find(d=>d.key==="defense")?.roll,.005846489331678195);
      assert.deepEqual([block.hitType,block.hpBefore-block.hpAfter,block.energyBefore-block.energyAfter,block.holdAnimation],[2,1,4,5]);
      assert(guardFrames.has(1020)&&guardFrames.has(1023)&&observed.draw.renjiGuard>0);
      assert(observed.sourceAudio.some(x=>x[0]===13824&&x[1]===22050&&x[2]===1));
      assert.equal(g.score,oldScore+4000+g.contacts.filter(c=>c.attacker==="p1"&&["hit","break"].includes(c.kind)).length*16);
      assert.equal(r.a.mission.score,oldScore+4000);assert.equal(observed.missionDraws,2);assert.deepEqual(errors,[]);
      if(process.env.BVN_BLEACH_NEXT_SHOT)await p.screenshot({path:process.env.BVN_BLEACH_NEXT_SHOT});
    }else{
    const seenFrames=[new Set(),new Set()],jumpEvents=new Set();let jumpReceipt=null,held=null,press=false;
    for(let i=0;i<1100;i++){
      r=await read();const g=r.r2.ground;
      if(errors.length)throw Error(errors.join(";"));
      seenFrames[0].add(g.p1.frame);seenFrames[1].add(g.p2.frame);
      for(const e of g.jumpFx??[])if(e.seat===2)jumpEvents.add(e.key);
      jumpReceipt??=g.decisions.find(d=>d.action==="jump"&&d.draws.some(x=>x.key==="jump"&&x.pass));
      if(g.reason||r.a.phase!=="bleach-second-active")throw Error("R2 active boundary "+JSON.stringify({reason:g.reason,p1:g.p1,p2:g.p2,contacts:g.contacts,decisions:g.decisions.slice(-5)}));
      if(new Set(g.contacts.filter(c=>c.kind==="hit"&&c.hitVO?.id==="k1").map(c=>c.attacker)).size===2)break;
      if(press){await p.keyboard.up("j");press=false;}
      const playerHit=g.contacts.some(c=>c.attacker==="p1"&&c.kind==="hit"&&c.hitVO?.id==="k1");
      const gap=Math.abs(g.p1.x-g.p2.x),direction=g.p1.x<g.p2.x?"d":"a";
      const free=["idle","walk"].includes(g.p1.pose)&&g.p1.actionState===0;
      const moving=free&&gap>(playerHit?50:120)?direction:null;
      if(held!==moving){if(held)await p.keyboard.up(held);if(moving)await p.keyboard.down(moving);held=moving;}
      if(!playerHit&&!held&&free&&gap<=120&&(g.p2.pose==="idle"||g.p2.pose==="walk"||g.p2.pose==="hurt"&&g.p2.canBeHit)){
        await p.keyboard.down("j");press=true;
      }
      await p.clock.runFor(17);
    }
    if(held)await p.keyboard.up(held);if(press)await p.keyboard.up("j");
    r=await read();const g=r.r2.ground,player=g.contacts.find(c=>c.attacker==="p1"&&c.kind==="hit"&&c.hitVO?.id==="k1"),cpu=g.contacts.find(c=>c.attacker==="p2"&&c.kind==="hit"&&c.hitVO?.id==="k1");
    const observed=await p.evaluate(()=>({draw:window.r2Visual,physical:window.r2Physical}));
    console.log(JSON.stringify({secondBattle:{p1:g.p1,p2:g.p2,contacts:g.contacts,frames:seenFrames.map(s=>[...s]),decisions:g.decisions.slice(-10),score:g.score,missionScore:r.a.mission.score,missionDraws:await p.evaluate(()=>window.missionDraws),sound:(await p.evaluate(()=>window.bleachSound)).slice(soundStart),jumpEvents:[...jumpEvents],jumpReceipt,controlled:r2Control||null,controlledDraws:await p.evaluate(()=>window.r2ControlledDraws),...observed}}));
    assert(player&&cpu,"actual physical P1 and original CPU source hits");
    if(r2Control==="jump-ordinary"){
      assert.equal(jumpReceipt?.draws.find(x=>x.key==="jump")?.roll,.0005864731129652245);
      assert(seenFrames[1].has(50)&&seenFrames[1].has(55)&&[71,72,73,74].every(f=>seenFrames[1].has(f)),"real original Renji takeoff/landing frames");
      assert(jumpEvents.has("launch")&&jumpEvents.has("land"),"real shared source jump FX");
      assert(await p.evaluate(()=>window.r2ControlledDraws)>0);
    }else assert.equal(await p.evaluate(()=>window.r2ControlledDraws),0);
    assert(observed.draw.narutoJ>0&&observed.draw.narutoHurt>0&&observed.draw.renjiJ>0&&observed.draw.renjiHurt>0);
    assert(observed.physical.some(([kind,key])=>kind==="keydown"&&key==="KeyJ"));
    for(const key of ["KeyA","KeyD","KeyJ"])assert.equal(observed.physical.filter(([kind,k])=>kind==="keydown"&&k===key).length,observed.physical.filter(([kind,k])=>kind==="keyup"&&k===key).length);
    assert([132,133].includes(player.frame));assert.deepEqual([player.hitType,player.hpBefore-player.hpAfter],[2,20]);
    assert([135,136].includes(cpu.frame));assert.deepEqual([cpu.hitType,cpu.hpBefore-cpu.hpAfter],[1,20]);
    const sourceSound=(await p.evaluate(()=>window.bleachSound)).slice(soundStart);assert(sourceSound.some(x=>x[0]===8064&&!x[1]&&x[2]===44100));
    for(const block of g.contacts.filter(c=>c.kind==="block"))assert.deepEqual([block.hpBefore-block.hpAfter,block.energyBefore-block.energyAfter,block.holdAnimation],[1,4,5]);
    assert.equal(g.score,oldScore+4000+g.contacts.filter(c=>c.attacker==="p1"&&["hit","break"].includes(c.kind)).length*16);
    assert.equal(r.a.mission.score,oldScore+4000);assert.equal(await p.evaluate(()=>window.missionDraws),2);
    assert.deepEqual(errors,[]);
    if(process.env.BVN_BLEACH_NEXT_SHOT)await p.screenshot({path:process.env.BVN_BLEACH_NEXT_SHOT});
    }
  }else{
  await p.clock.runFor(1000);assert.equal(await p.evaluate(()=>window.missionDraws),2);
  assert.equal((await read()).a.mission.score,oldScore+4000);
  assert.match(r.notice,/未替换角色|未重抽/);
  if(process.env.BVN_BLEACH_NEXT_SHOT)await p.screenshot({path:process.env.BVN_BLEACH_NEXT_SHOT});
  const generation=r.t.generation;await p.getByRole("button",{name:"返回标题"}).tap();
  await wait(v=>v.t?.generation>generation&&v.t.phase==="title","real exit from unavailable R2 to original title");
  assert.equal(await p.getByRole("button",{name:"返回标题"}).count(),0);
  assert.deepEqual(errors,[]);assert.equal(await p.evaluate(()=>window.missionDraws),2);
  console.log(JSON.stringify({winner:won.a.winner,receipt:won.a.series,score:oldScore,next:r.a.mission,loading:r.a.winner.loading,draws:2,voices:voices.map(v=>v.slice(0,2)),loopDelay:voices[1][2]-voices[0][2],titleNo:true,more:1,titleReturn:generation+1}));
  }
 }
 if(representative)await assertRepresentativeTerminal(p);
}finally{await b.close();}
