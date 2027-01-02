import {createLocalNarutoBishaPresentation} from "./core/local-naruto-ground-bisha.mjs";
import {createStockFighterOpticalAreas} from "./core/stock-fighter-optical-areas.mjs";
import { createBattleCamera, stepBattleCamera } from "./core/game-camera.mjs";
import { XIANSHI_STAGE } from "./core/xianshi-stage.mjs";
import {loadStockFightTime} from "./core/stock-fight-time-pref.mjs";
import {loadStockFighterLife} from "./core/stock-fighter-life.mjs";
import {readStockMissionCpuLevel} from "./core/stock-arcade-mission.mjs";

// Pin an audited manifest here after checking the concrete original exports.
// Never accept a manifest hash from the URL or from the downloaded manifest.
const VERIFIED_MANIFEST_SHA256 = "7c175d921ff468a5b1c7d403319c85b2ad30dec6bd878ac70f27afda5ea4ca79";

const WALK_MANIFEST_SHA256 = "cb318d6a5e6a3cdeb35fbcd7155a797bd81e795afcddb9413f0610cd19c984ed";

const JUMP_MANIFEST_SHA256 = "7de3d20780d96d6ebd6f611d51e89839aec2c7f3df93fabeeee71dcc41b92519";

const FIRST_J_MANIFEST_SHA256 = "88dd8dfaae1643743c106de2c3d9eb718f64b1e983711eb78bb38901f4fdbe0e";

const FIRST_J_FX_MANIFEST_SHA256 = "15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b";

const SECOND_J_MANIFEST_SHA256 = "1396b199719a19af7ae3df578f2acd0c124e8386f09397666ca7fabb225d2e4e";

const GUARD_MANIFEST_SHA256 = "1339f2237180880c63c33eb9f08d9dcbfe22fbf65832be76a16745ce9727d43b";

const LOCAL_HUD_SHA256 = "a3778de776b32709684d7bcaa5175fd7d7e4d0741920a696f5f4e633f8119961";

const LOCAL_RECIPROCAL_SHA256 = "3a4a526a6eade85cbfb061a0b91ef979445b7f9d7213f9b008504820536b57ff";
const NARUTO_J_FX_SHA256 = "feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946";

const ROUND_OPENING_SHA256 = "076f44bed4df3b8859f79622d75ad022ff824fda010d744007d0d0021542bbec";
const ROUND_AUDIO_SHA256 = "2c5352740fe7385fcefab82ca314f606b7cd8a76db6bbf8ff800e240913a8997";

const ROUND_RESULT_SHA256 = "4e3277583d9edba8f36e55c2e001e5fba05b0055da4479bd8909039f34317569";
const ROUND_RESULT_AUDIO_SHA256 = "998511c8faf481a1e44814c8fcc91ec0cd61b82271cd792b79e413c4c1eb0ad5";

const WINNER_ACTORS_SHA256 = "b8d090ef212a66ea42926d458ee5f507c7a1e8bbe6e834b196807ec2ccc29cab";
const WINNER_AUDIO_SHA256 = "569372acf735cd2a298f3a2097d1b2d160929d1682fc932c95018ae8c8f6b992";

const TRANSFER_SHA256 = "bb0e7aa30e41c63f28725859674348b421cb107fd5b86812cf21f56c7517c389";

const canvas = document.querySelector("#duel");
const status = document.querySelector("#asset-status");
const CPU_PREVIEW_NOTICE="当前可用：移动、跳跃、普攻、O 召唤魂。防御、普通技能和爆气暂未接入。";
const CPU_PREPARING_NOTICE="正在准备对战素材，完成后会自动进入选人。返回或选择其他菜单项可取消。";
const CPU_UNAVAILABLE_NOTICE="暂时无法进入对战电脑。可以返回菜单进入练习，或刷新后重试。";
const LOCAL_PREPARING_NOTICE="正在准备双人对战素材，完成后进入选人。选择其他菜单项可取消。";
const LOCAL_UNAVAILABLE_NOTICE="双人对战素材未就绪。可以重新选择双人对战，或进入练习。";
const LOCAL_SELECTION_NOTICE="双人对战：P1 一护、P2 鸣人，援助为魂和我爱罗，地图为现世。";
const PRACTICE_PREPARING_NOTICE="正在准备练习素材，请稍后再次选择「练习」。";
const PRACTICE_READY_NOTICE="练习素材已准备好，请再次选择「练习」。";
const PRACTICE_UNAVAILABLE_NOTICE="暂时无法进入练习，可以返回菜单或刷新后重试。";
const HOME_PREVIEW_LINEUP={fighter:["ichigo","naruto"],assist:["kon","garra"],map:["xianshi"]};
const HOME_PREVIEW_LABELS={fighter:["一护","鸣人"],assist:["魂","我爱罗"],map:["现世"]};

function boundedHomeSelection(modeLabel,mapConfirmLabel,{rukia=false,training=false,sasukeCpu=false}={}){
  return {
    enableStockRandom:true,mapConfirmLabel,
    canConfirmSelection({stage,seat,id,fighters,assists}){
      if(sasukeCpu&&stage==="fighter"&&seat===1&&id==="sasuke")return true;
      if(training&&stage==="fighter"&&seat===2&&fighters?.[0]==="ichigo"&&["sasuke","lee","neji","kakashi","sakura","temari","killerbee","gaara","karin","sasuke_xz","sasuke_zy","juggo","itachi","naruto_xianren","orochimaru","jiraiya","pain","konan","madara","uryuu","chad","ichigo_zero","aizen","didala","grimmjow","ikkaku","toushirou","toushirou_wanjie","yin","orihime","naruto_yw","obito","renji","byakuya","mayuri","ulquiorra","soifon","kakashi_sw","byakuya_wanjie","ichigo_wanjie","ichigo_xuhua_half","ichigo_neixu","kenshin","kenpachi"].includes(id))return true;
      if(training&&stage==="assist"&&seat===1&&fighters?.[0]==="ichigo"&&!["sasuke","lee","neji","kakashi","sakura","temari","killerbee","gaara","karin","sasuke_xz","sasuke_zy","juggo","itachi","naruto_xianren","orochimaru","jiraiya","pain","konan","madara","uryuu","chad","ichigo_zero","aizen","didala","grimmjow","ikkaku","toushirou","toushirou_wanjie","yin","orihime","naruto_yw","obito","renji","byakuya","mayuri","ulquiorra","soifon","kakashi_sw","byakuya_wanjie","ichigo_wanjie","ichigo_xuhua_half","ichigo_neixu","kenshin","kenpachi"].includes(fighters?.[1])&&["sai","tenten","shikamaru","suigetsu","itachi","tsunate","obito","orihime","uryuu","yachiru","kenpachi","byakuya","ichigo_white2","minato","shishio","madara","nemu","tsuchikage","kimimaro","jiraiya","soifon","rangiku","yamamoto","ichigo_padipata","temari","yoruichi","halibel","hinata","ino","stake","yin","grimmjow"].includes(id))return true;
      if(training&&stage==="map"&&!["sai","tenten","shikamaru","suigetsu","itachi","tsunate","obito","orihime","uryuu","yachiru","kenpachi","byakuya","ichigo_white2","minato","shishio","madara","nemu","tsuchikage","kimimaro","jiraiya","soifon","rangiku","yamamoto","ichigo_padipata","temari","yoruichi","halibel","hinata","ino","stake","yin","grimmjow"].includes(assists?.[0])&&["liuhunjie","muyecun","jianchang","senlin","louding","pubu","yuzhibocun","wenquan","wuyingcun","zoulang","shihunjietongdao","shuangji","jingyantin"].includes(id)&&fighters?.[0]==="ichigo"&&!["sasuke","lee","neji","kakashi","sakura","temari","killerbee","gaara","karin","sasuke_xz","sasuke_zy","juggo","itachi","naruto_xianren","orochimaru","jiraiya","pain","konan","madara","uryuu","chad","ichigo_zero","aizen","didala","grimmjow","ikkaku","toushirou","toushirou_wanjie","yin","orihime","naruto_yw","obito","renji","byakuya","mayuri","ulquiorra","soifon","kakashi_sw","byakuya_wanjie","ichigo_wanjie","ichigo_xuhua_half","ichigo_neixu","kenshin","kenpachi"].includes(fighters?.[1]))return true;
      return typeof id==="string"&&id===HOME_PREVIEW_LINEUP[stage]?.[seat-1]||
        rukia&&stage==="fighter"&&seat===1&&["rukia","rukia_shijie"].includes(id);
    },
    onUnsupportedSelection({stage,seat,randomTile,poolHasSupported,previewId,name}){
      if(training){
        if(stage==="map"&&previewId==="random")showCpuNotice(`随机抽到「${name}」，此地图在当前对局尚不能入场。可再抽一次，或按箭头查看可选地图。`);
        else if(randomTile&&poolHasSupported===false)showCpuNotice("这个随机分类没有可入场的选项，请更换分类。");
        else showCpuNotice(randomTile?"本次抽到的选项未支持，可再抽一次或另选。":"此位置仅可浏览，请移动到标为可选的项目。");
        return;
      }
      const required=sasukeCpu&&stage==="fighter"&&seat===1?"一护或佐助":HOME_PREVIEW_LABELS[stage]?.[seat-1];
      if(stage==="map"&&previewId==="random"){showCpuNotice(`随机抽到「${name}」，此地图在当前对局尚不能入场。可再抽一次，或用箭头选${required}。`);return;}
      if(randomTile&&poolHasSupported===false){showCpuNotice(`这个随机分类没有可入场的${stage==="fighter"?"角色":"援助"}。仍可浏览，${modeLabel}请选择${required}。`);return;}
      showCpuNotice(`该选项暂不可用。${modeLabel}预览请选择${required}，其他选项仍可浏览。`);
    },
  };
}

function showCpuNotice(message) {
  status.dataset.cpuNotice="";
  status.textContent=message;
  status.hidden=false;
}

function notReady() {
  canvas.hidden = true;
  canvas.dataset.assetState = "not-ready";
  delete status.dataset.cpuNotice;
  status.hidden = false;
  status.textContent = "原版现世画面尚未通过校验，暂不显示预览。";
}

async function preview({carriedFinalMusic=null,carriedTitleAudio=null, returningToTitle=false,returningToLogo=false}={}) {
  if (!VERIFIED_MANIFEST_SHA256) return notReady();
  const params = new URLSearchParams(location.search);
  const defaultEntry = !params.has("mode");
  const homeGuard=defaultEntry&&!location.search;
  // One in-memory owner for the title and the asynchronously prepared match:
  // APPLY may occur after the CPU's selector/audio objects were constructed.
  const homeVolume=homeGuard?await import("./core/stock-volume-prefs.mjs"):null;
  const homeStorage=()=>globalThis.localStorage;
  let homeValues=homeVolume?.loadStockVolumePrefs(homeStorage);
  const homePrefs=homeVolume?{read:()=>homeValues,apply(values){
    homeValues=homeVolume.validateStockVolumePrefs(values);homeVolume.saveStockVolumePrefs(homeStorage,homeValues);
  }}:null;
  const cpuSelectionNotice=homeGuard?"进入对战后会显示已就绪的操作。":CPU_PREVIEW_NOTICE;
  const mode = defaultEntry ? "training-fight" : params.get("mode");
  if (defaultEntry && !params.has("touch-menu")) params.set("touch-menu", "original");

  let pack,layers,paintStagePlanes;
  async function loadStandingScene(signal){
    const [assets,painter]=await Promise.all([import("./core/original-pack.mjs"),import("./core/stage-paint.mjs")]);
    pack=await assets.loadOriginalAssetPack({expectedManifestSha256:VERIFIED_MANIFEST_SHA256,signal});
    if(pack.state!=="verified")return false;
    paintStagePlanes=painter.paintStagePlanes;
    layers=pack.layout.stage.map(layer=>({...layer,image:pack.images[layer.assetId]}));
    return true;
  }
  if(!defaultEntry&&!(await loadStandingScene())){carriedTitleAudio?.destroy();return notReady();}
  const stage = XIANSHI_STAGE;
  const fighters = [
    { id: "ichigo", anchor: stage.p1pos, facing: 1 },
    { id: "naruto", anchor: stage.p2pos, facing: -1 },
  ];
  const seededCamera = createBattleCamera({
    stageWidth: stage.stageWidth, stageHeight: stage.stageHeight,
    mapBottom: stage.bottom, playerBottom: stage.playerBottom,
  });
  // Source camera converges over render ticks; this is a standing scene
  // comparison, not the first frame of the intro or a running battle.
  let camera = seededCamera;
  for (let tick = 0; tick < 120; tick++) {
    camera = stepBattleCamera(camera, fighters[0].anchor, fighters[1].anchor);
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return notReady();
  const opticalAreas=createStockFighterOpticalAreas();
  function drawScene(camera, roster, atlas = null, findCell = null, jumpArt = null, firstJArt = null, drawEffect = null, shiftY = 0,mapVisible=true,introArt=null,sceneLayers=layers,drawBack=null) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    try {
      if(!mapVisible){ctx.fillStyle="#000";ctx.fillRect(0,0,canvas.width,canvas.height);drawBack?.(ctx);}
      if (shiftY) ctx.translate(0,shiftY);
      paintStagePlanes(ctx, {
      camera,layers:sceneLayers,mapBottom:stage.bottom,mapVisible,actorAreas:opticalAreas(roster),
      drawActors(world) {
        firstJArt?.drawBeforeActors?.(world);
        for (const fighter of roster) {
          if(firstJArt?.drawActor?.(world,fighter))continue;
          const { id, facing } = fighter;
          const anchor = fighter.anchor ?? fighter;
          const staticCell = pack.layout.fighters[id];
          const inJump = fighter.timeline === "jump";
          const inIntro=fighter.timeline==="intro";
          const inFirstJ = ["attack", "hurt", "chain", "guard", "victory", "ko-actor"].includes(fighter.timeline);
          const cell = inIntro?introArt?.find(introArt.pack,id,fighter.visualFrame):inJump ? jumpArt?.find(jumpArt.pack, id, fighter.visualFrame, fighter.childFrame ?? 0) :
            inFirstJ ? firstJArt?.find(id, fighter.timeline, fighter.visualFrame, fighter.childFrame ?? 0) :
            atlas ? findCell(atlas, id, fighter.timeline, fighter.visualFrame) : staticCell;
          if (!cell) throw new Error("Missing verified native actor frame");
          world.save();
          try {
            world.translate(anchor.x, anchor.y);
            world.scale(facing, 1);
            if (atlas) {
              const image = inIntro?introArt.pack.images[id]:inJump ? jumpArt.pack.images[id] : inFirstJ ? firstJArt.image(id, fighter.timeline) :
                (atlas.imagesByActor?.[id]??atlas.images?.[id]);
              world.drawImage(image, cell.sx, cell.sy, cell.sw, cell.sh,
                cell.x, cell.y, cell.width, cell.height);
            } else {
              world.drawImage(pack.images[cell.assetId], cell.x, cell.y, cell.width, cell.height);
            }
          } finally {
            world.restore();
          }
        }
        drawEffect?.(world);
      },
      });
    } finally {
      ctx.restore();
    }
  }
  if(mode==="rukia-j1-ground-u"){
    const [actor,artModule,audioModule,jAudio,host]=await Promise.all([
      import("./core/original-stock-rukia-walk.mjs"),import("./core/original-stock-rukia-ground-u.mjs"),
      import("./core/original-stock-rukia-ground-u-audio.mjs"),import("./core/original-stock-rukia-j1-audio.mjs"),
      import("./core/stock-rukia-j1-ground-u-preview.mjs"),
    ]);
    const [stand,j1,j2,u,swing,audioPack]=await Promise.all([actor.loadOriginalStockRukiaWalk(),actor.loadOriginalStockRukiaJ1(),
      actor.loadOriginalStockRukiaJ2(),artModule.loadOriginalStockRukiaGroundU(),jAudio.loadOriginalStockRukiaJ1Audio(),
      audioModule.loadOriginalStockRukiaGroundUAudio()]);
    const controls=document.querySelector("#rukia-ground-controls");
    if(!stand||!j1||!j2||!u||!swing||!audioPack||!controls){
      for(const p of [stand,j1,j2,u])p?.dispose();
      return notReady();
    }
    const naruto=pack.layout.fighters.naruto;
    canvas.dataset.assetState="ready";canvas.dataset.renderer="native-html5";canvas.dataset.originalMap="xianshi";
    canvas.dataset.originalAssets="verified";canvas.dataset.renderReady="true";canvas.dataset.source="bvn-3.3";
    status.hidden=true;canvas.hidden=false;
    host.startRukiaJ1GroundUPreview({camera,controls,canvas,stand,j1,j2,u,swing,audioPack,draw(cam,a,c,image,target,shine){
      ctx.clearRect(0,0,800,600);
      paintStagePlanes(ctx,{camera:cam,layers,mapBottom:stage.bottom,drawActors(world){
        world.save();
        try{
          world.translate(a.x,a.y);world.scale(a.facing,1);
          world.drawImage(image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);
        }finally{world.restore();}
        world.save();
        try{
          world.translate(target.x,target.y);world.scale(target.facing,1);
          world.drawImage(pack.images[naruto.assetId],naruto.x,naruto.y,naruto.width,naruto.height);
        }finally{world.restore();}
      }});
      if(shine>0){
        ctx.save();try{
          ctx.globalCompositeOperation="darken";ctx.globalAlpha=shine;ctx.fillStyle="#2ab3fb";ctx.fillRect(0,0,800,600);
        }finally{ctx.restore();}
      }
    }});
    return;
  }
  if(mode==="rukia-ground-u"||mode==="rukia-ground-u-spawn"||mode==="rukia-j1-ground-u-spawn"||mode==="rukia-j3-ground-u-spawn"){
    const third=mode==="rukia-j3-ground-u-spawn",chainEnabled=third||mode==="rukia-j1-ground-u-spawn";
    const [actor,artModule,audioModule,host]=await Promise.all([
      import("./core/original-stock-rukia-walk.mjs"),import("./core/original-stock-rukia-ground-u.mjs"),
      import("./core/original-stock-rukia-ground-u-audio.mjs"),import("./core/stock-rukia-ground-u-preview.mjs"),
    ]);
    const [stand,art,audioPack]=await Promise.all([actor.loadOriginalStockRukiaWalk(),
      artModule.loadOriginalStockRukiaGroundU(),audioModule.loadOriginalStockRukiaGroundUAudio()]);
    let spawn=null;
    if(mode==="rukia-ground-u-spawn"||chainEnabled){
      const [contact,victim,commonArt,extraArt,hit,hitAudio,lo,normal,floorAudio]=await Promise.all([
        import("./core/stock-rukia-ground-u-contact.mjs"),import("./core/stock-naruto-ground-u-fly.mjs"),
        import("./core/original-stock-naruto-air-u-hurt.mjs"),import("./core/original-stock-naruto-ground-u-extra.mjs"),
        import("./core/original-garra-effects.mjs"),import("./core/original-garra-hit-audio.mjs"),
        import("./core/original-ground-ko-fx.mjs"),import("./core/original-stock-ground-u-normal-floor.mjs"),
        import("./core/original-stock-normal-floor-audio.mjs"),
      ]);
      const [common,extra,hitPack,hitSound,low,normalPack,sound]=await Promise.all([
        commonArt.loadOriginalStockNarutoAirUHurt(),extraArt.loadOriginalStockNarutoGroundUExtra(),
        hit.loadOriginalGarraEffects(),hitAudio.loadOriginalGarraHitAudio(),lo.loadOriginalGroundKoFx(),
        normal.loadOriginalStockGroundUNormalFloor(),floorAudio.loadOriginalStockNormalFloorAudio(),
      ]);
      const dispose=()=>{
        for(const asset of [common,extra,hitPack,hitSound,normalPack])asset?.dispose?.();
        if(lo.isVerifiedOriginalGroundKoFx(low))for(const image of Object.values(low.images))image.close();
      };
      if(!commonArt.isVerifiedOriginalStockNarutoAirUHurt(common)||!extraArt.isVerifiedOriginalStockNarutoGroundUExtra(extra)||
         !hit.isVerifiedOriginalGarraEffects(hitPack)||!hitAudio.isVerifiedOriginalGarraHitAudio(hitSound)||
         !lo.isVerifiedOriginalGroundKoFx(low)||!normal.isVerifiedOriginalStockGroundUNormalFloor(normalPack)||!sound){
        stand?.dispose();art?.dispose();dispose();return notReady();
      }
      let chain=null,swing=null,finishSound=null;
      if(chainEnabled){
        const jAudio=await import("./core/original-stock-rukia-j1-audio.mjs");
        const [j1,j2,cue]=await Promise.all([actor.loadOriginalStockRukiaJ1(),actor.loadOriginalStockRukiaJ2(),jAudio.loadOriginalStockRukiaJ1Audio()]);
        if(!j1||!j2||!cue){j1?.dispose();j2?.dispose();stand?.dispose();art?.dispose();dispose();return notReady();}
        chain={j1,j2};swing=cue;
        if(third){
          const j3Audio=await import("./core/original-stock-rukia-j3-audio.mjs");
          const [j3,pair]=await Promise.all([actor.loadOriginalStockRukiaJ3(),j3Audio.loadOriginalStockRukiaJ3Audio()]);
          if(!j3||!pair){j1.dispose();j2.dispose();j3?.dispose();stand?.dispose();art?.dispose();dispose();return notReady();}
          chain.j3=j3;finishSound=pair;
        }
      }
      spawn={common,extra,chain,dispose(){dispose();chain?.j1.dispose();chain?.j2.dispose();chain?.j3?.dispose();},audio:{...sound.audio,1:low.audio[1],6:hitAudio.getOriginalGarraHitAudioBuffer(hitSound),...(swing?{72:swing}:{}),...finishSound},
        readContact:contact.readStockRukiaGroundUContact,isContact:contact.isStockRukiaGroundUContact,
        beginVictim:victim.beginStockNarutoGroundUFly,stepVictim:victim.stepStockNarutoGroundUFly,
        readImpact:age=>hit.readOriginalGarraEffectFrame(hitPack,"hit-type5",age),
        readFloor(key,age){
          if(key==="normal-floor")return normal.readOriginalStockGroundUNormalFloorFrame(normalPack,age);
          if(key!=="low-floor"||age>=13)return null;
          const f=Math.max(1,age),d=low.layouts["ko-floor-low"];
          return {frame:f,cell:d.cells[d.frameCells[f-1]],image:low.images["ko-floor-low"],blendMode:"normal"};
        }};
    }
    const controls=document.querySelector("#rukia-ground-controls");
    if(!stand||!art||!audioPack||!controls){
      stand?.dispose();art?.dispose();spawn?.dispose();return notReady();
    }
    const naruto=pack.layout.fighters.naruto;
    canvas.dataset.assetState="ready";canvas.dataset.renderer="native-html5";canvas.dataset.originalMap="xianshi";
    canvas.dataset.originalAssets="verified";canvas.dataset.renderReady="true";canvas.dataset.source="bvn-3.3";
    status.hidden=true;canvas.hidden=false;
    host.startRukiaGroundUPreview({camera,controls,canvas,stand,art,audioPack,spawn,draw(cam,a,c,image,target,shine,{white,shakeY,fx}){
      ctx.clearRect(0,0,800,600);
      ctx.save();try{
      ctx.translate(0,shakeY);
      paintStagePlanes(ctx,{camera:cam,layers,mapBottom:stage.bottom,drawActors(world){
        world.save();
        try{
          world.translate(a.x,a.y);world.scale(a.facing,1);
          world.drawImage(image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);
        }finally{world.restore();}
        world.save();
        try{
          world.translate(target.x,target.y);world.scale(target.facing,1);
          if(spawn&&target.frame!==1){
            const p=target.frame===1046||target.frame===1061?spawn.extra:spawn.common;
            const v=p.find(target.frame,target.childFrame??0);
            if(!v)throw new Error("Missing signed original Naruto ordinary fly frame "+target.frame);
            world.drawImage(p.image,v.sx,v.sy,v.sw,v.sh,v.x,v.y,v.width,v.height);
          }else world.drawImage(pack.images[naruto.assetId],naruto.x,naruto.y,naruto.width,naruto.height);
        }finally{world.restore();}
        fx(world);
      }});
      if(shine>0){
        ctx.globalCompositeOperation="darken";ctx.globalAlpha=shine;ctx.fillStyle="#2ab3fb";ctx.fillRect(0,0,800,600);
      }
      if(white>0){
        ctx.globalCompositeOperation="lighter";ctx.globalAlpha=white;ctx.fillStyle="#fff";ctx.fillRect(0,0,800,600);
      }
      }finally{ctx.restore();}
    }});
    return;
  }
  if(mode==="rukia-air-u"||mode==="rukia-air-u-near"){
    const [actor,airArt,sfx,fx,host]=await Promise.all([
      import("./core/original-stock-rukia-walk.mjs"),import("./core/original-stock-rukia-air-u.mjs"),
      import("./core/original-stock-rukia-air-u-audio.mjs"),import("./core/original-stock-ground-jump-fx.mjs"),
      import("./core/stock-rukia-air-u-preview.mjs"),
    ]);
    const [stand,jump,air,audioPack,ground]=await Promise.all([actor.loadOriginalStockRukiaWalk(),actor.loadOriginalStockRukiaJump(),
      airArt.loadOriginalStockRukiaAirU(),sfx.loadOriginalStockRukiaAirUAudio(),fx.loadOriginalStockGroundJumpFx()]);
    let near=null;
    if(mode==="rukia-air-u-near"){
      const [contact,heavy,hurt,hit,floor,contactAudio]=await Promise.all([
        import("./core/stock-rukia-air-u-contact.mjs"),import("./core/stock-naruto-air-u-heavy-down.mjs"),
        import("./core/original-stock-naruto-air-u-hurt.mjs"),import("./core/original-garra-effects.mjs"),
        import("./core/original-stock-rukia-air-u-floor-effects.mjs"),import("./core/original-stock-rukia-air-u-contact-audio.mjs"),
      ]);
      const [hurtPack,hitPack,floorPack,sound]=await Promise.all([
        hurt.loadOriginalStockNarutoAirUHurt(),hit.loadOriginalGarraEffects(),floor.loadOriginalRukiaAirUFloorEffects(),
        contactAudio.loadOriginalStockRukiaAirUContactAudio(),
      ]);
      const dispose=()=>{for(const p of [hurtPack,hitPack,floorPack])p?.dispose?.();};
      if(!hurt.isVerifiedOriginalStockNarutoAirUHurt(hurtPack)||!hit.isVerifiedOriginalGarraEffects(hitPack)||
         !floor.isVerifiedOriginalRukiaAirUFloorEffects(floorPack)||!sound){
        for(const p of [stand,jump,air])p?.dispose();
        if(ground)for(const b of Object.values(ground.images))b.close();
        dispose();return notReady();
      }
      near={hurtPack,dispose,audio:sound.audio,readContact:contact.readStockRukiaAirUContact,isContact:contact.isStockRukiaAirUContact,
        stepVictim:heavy.stepStockNarutoAirUHeavyDown,beginVictim:heavy.beginStockNarutoAirUHeavyDown,
        readImpact:age=>hit.readOriginalGarraEffectFrame(hitPack,"hit-type5",age),
        readFloor:(key,age)=>floor.readOriginalRukiaAirUFloorEffectFrame(floorPack,key,age)};
    }
    const controls=document.querySelector("#rukia-air-controls");
    if(!stand||!jump||!air||!audioPack||!fx.isVerifiedOriginalStockGroundJumpFx(ground)||!controls){
      for(const p of [stand,jump,air])p?.dispose();
      if(ground)for(const b of Object.values(ground.images))b.close();
      near?.dispose();return notReady();
    }
    const naruto=pack.layout.fighters.naruto;
    canvas.dataset.assetState="ready";canvas.dataset.renderer="native-html5";canvas.dataset.originalMap="xianshi";
    canvas.dataset.originalAssets="verified";canvas.dataset.renderReady="true";canvas.dataset.source="bvn-3.3";
    status.hidden=true;canvas.hidden=false;
    host.startRukiaAirUPreview({camera,controls,canvas,stand,jump,air,audioPack,ground,near,draw(cam,a,c,image,target,drawFx,shine,{white,shakeY}){
      ctx.clearRect(0,0,800,600);
      ctx.save();try{
      ctx.translate(0,shakeY);
      paintStagePlanes(ctx,{camera:cam,layers,mapBottom:stage.bottom,drawActors(world){
        world.save();
        try{
          world.translate(a.x,a.y);world.scale(a.facing,1);
          world.drawImage(image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);
        }finally{world.restore();}
        world.save();
        try{
          world.translate(target.x,target.y);world.scale(target.facing,1);
          if(near&&target.frame!==1){
            const v=near.hurtPack.find(target.frame);
            if(!v)throw new Error("Missing signed original Naruto heavy frame "+target.frame);
            world.drawImage(near.hurtPack.image,v.sx,v.sy,v.sw,v.sh,v.x,v.y,v.width,v.height);
          }else world.drawImage(pack.images[naruto.assetId],naruto.x,naruto.y,naruto.width,naruto.height);
        }finally{world.restore();}
        drawFx(world);
      }});
      if(shine>0){
        ctx.globalCompositeOperation="darken";ctx.globalAlpha=shine;ctx.fillStyle="#28e0f8";ctx.fillRect(0,0,800,600);
      }
      if(white>0){
        ctx.globalCompositeOperation="lighter";ctx.globalAlpha=white;ctx.fillStyle="#fff";ctx.fillRect(0,0,800,600);
      }
      }finally{ctx.restore();}
    }});
    return;
  }
  if(mode==="rukia-air-j"||mode==="rukia-air-j-near"){
    const nearEnabled=mode==="rukia-air-j-near";
    const [actor,airArt,sfx,fx,host]=await Promise.all([
      import("./core/original-stock-rukia-walk.mjs"),import("./core/original-stock-rukia-air-j.mjs"),
      import("./core/original-stock-rukia-air-j-audio.mjs"),import("./core/original-stock-ground-jump-fx.mjs"),
      import("./core/stock-rukia-air-j-preview.mjs"),
    ]);
    const [stand,jump,air,audioPack,ground]=await Promise.all([actor.loadOriginalStockRukiaWalk(),actor.loadOriginalStockRukiaJump(),
      airArt.loadOriginalStockRukiaAirJ(),sfx.loadOriginalStockRukiaAirJAudio(),fx.loadOriginalStockGroundJumpFx()]);
    const shadowEnabled=new URLSearchParams(location.search).get("shadow")==="original";
    const shadow=shadowEnabled?await import("./core/original-stock-rukia-air-j-shadow.mjs")
      .then(api=>api.loadOriginalStockRukiaAirJShadow(air)):null;
    let near=null, hurtApi=null;
    if(nearEnabled){
      const [effectApi,soundApi,hurt]=await Promise.all([import("./core/original-stock-light-magic-hit.mjs"),
        import("./core/original-naruto-j1-fx.mjs"),import("./core/original-first-j-pack.mjs")]);
      hurtApi=hurt;
      const [effect,soundPack,hurtPack]=await Promise.all([effectApi.loadOriginalStockLightMagicHit(),
        soundApi.loadOriginalNarutoJ1Fx({expectedManifestSha256:NARUTO_J_FX_SHA256}),
        hurt.loadOriginalFirstJPack({expectedManifestSha256:FIRST_J_MANIFEST_SHA256})]);
      const dispose=()=>{for(const a of [effect,soundPack,hurtPack])a?.dispose?.();};
      if(!effect||!soundApi.isVerifiedOriginalNarutoJ1Fx(soundPack)||!hurt.isVerifiedOriginalFirstJPack(hurtPack)){
        for(const p of [stand,jump,air])p?.dispose();if(ground)for(const b of Object.values(ground.images))b.close();dispose();shadow?.dispose();return notReady();
      }
      near={effect,sound:soundPack.audio.hit,hurtPack,dispose};
    }
    const controls=document.querySelector("#rukia-air-controls");
    if(!stand||!jump||!air||!audioPack||(shadowEnabled&&!shadow)||!fx.isVerifiedOriginalStockGroundJumpFx(ground)||!controls){
      for(const p of [stand,jump,air])p?.dispose();
      if(ground)for(const b of Object.values(ground.images))b.close();
      near?.dispose();shadow?.dispose();return notReady();
    }
    const naruto=pack.layout.fighters.naruto;
    canvas.dataset.assetState="ready";canvas.dataset.renderer="native-html5";canvas.dataset.originalMap="xianshi";
    canvas.dataset.originalAssets="verified";canvas.dataset.renderReady="true";canvas.dataset.source="bvn-3.3";
    status.hidden=true;canvas.hidden=false;
    host.startRukiaAirJPreview({camera,controls,canvas,stand,jump,air,audioPack,ground,near,shadow,draw(cam,a,c,image,target,drawFx,drawShadow){
      ctx.clearRect(0,0,800,600);
      paintStagePlanes(ctx,{camera:cam,layers,mapBottom:stage.bottom,drawActors(world){
        drawShadow?.(world);
        world.save();
        try{
          world.translate(a.x,a.y);world.scale(a.facing,1);
          world.drawImage(image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);
        }finally{world.restore();}
        world.save();
        try{
          world.translate(target.x,target.y);world.scale(target.facing,1);
          if(near&&target.pose==="hurt"){
            const c=hurtApi.findOriginalFirstJCell(near.hurtPack,"naruto","hurt",target.frame);
            if(!c)throw new Error("Missing signed near Air J victim frame");
            world.drawImage(near.hurtPack.images.naruto,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);
          }else world.drawImage(pack.images[naruto.assetId],naruto.x,naruto.y,naruto.width,naruto.height);
        }finally{world.restore();}
        drawFx(world);
      }});
    }});
    return;
  }
  if(mode==="rukia-jump"){
    const [art,fx,host]=await Promise.all([import("./core/original-stock-rukia-walk.mjs"),
      import("./core/original-stock-ground-jump-fx.mjs"),import("./core/stock-rukia-jump-preview.mjs")]);
    const [stand,jump,signedFx]=await Promise.all([art.loadOriginalStockRukiaWalk(),art.loadOriginalStockRukiaJump(),
      fx.loadOriginalStockGroundJumpFx()]);
    const controls=document.querySelector("#walk-controls");
    if(!stand||!jump||!fx.isVerifiedOriginalStockGroundJumpFx(signedFx)||!controls){
      stand?.dispose();jump?.dispose();if(signedFx)for(const b of Object.values(signedFx.images))b.close();return notReady();
    }
    const naruto=pack.layout.fighters.naruto;
    canvas.dataset.assetState="ready";canvas.dataset.renderer="native-html5";canvas.dataset.originalMap="xianshi";
    canvas.dataset.originalAssets="verified";canvas.dataset.renderReady="true";canvas.dataset.source="bvn-3.3";
    status.hidden=true;canvas.hidden=false;
    host.startRukiaJumpPreview({camera,controls,canvas,stand,jump,signedFx,draw(cam,a,c,image,target,drawFx){
      ctx.clearRect(0,0,800,600);
      paintStagePlanes(ctx,{camera:cam,layers,mapBottom:stage.bottom,drawActors(world){
        world.save();
        try{
          world.translate(a.x,a.y);world.scale(a.facing,1);
          world.drawImage(image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);
        }finally{world.restore();}
        world.save();
        try{
          world.translate(target.x,target.y);world.scale(target.facing,1);
          world.drawImage(pack.images[naruto.assetId],naruto.x,naruto.y,naruto.width,naruto.height);
        }finally{world.restore();}
        drawFx(world);
      }});
    }});
    return;
  }
  if(mode==="rukia-hurt"||mode==="rukia-guard"){
    const guarded=mode==="rukia-guard";
    const [art,fx,narutoArt,host]=await Promise.all([import("./core/original-stock-rukia-walk.mjs"),
      import("./core/original-naruto-j1-fx.mjs"),import("./core/original-local-2p-pack.mjs"),
      import("./core/stock-rukia-hurt-preview.mjs")]);
    const [stand,hurt,effect,narutoJ]=await Promise.all([art.loadOriginalStockRukiaWalk(),art.loadOriginalStockRukiaHurt(),
      fx.loadOriginalNarutoJ1Fx({expectedManifestSha256:NARUTO_J_FX_SHA256}),
      narutoArt.loadOriginalLocal2pPack({expectedManifestSha256:LOCAL_RECIPROCAL_SHA256}),
    ]);
    const [guardLoader,guardRuntime]=guarded?await Promise.all([import("./core/original-naruto-guard-pack.mjs"),
      import("./core/stock-rukia-guard.mjs")]):[null,null];
    const [guard,guardMedia]=guarded?await Promise.all([art.loadOriginalStockRukiaGuard(),
      guardLoader.loadOriginalNarutoGuardPack({expectedManifestSha256:GUARD_MANIFEST_SHA256})]):[null,null];
    const dispose=()=>{for(const p of [stand,hurt,effect,narutoJ,guard,guardMedia])p?.dispose?.();};
    const controls=document.querySelector("#rukia-hurt-controls"),hpOutput=document.querySelector("#rukia-hurt-hp");
    const staminaOutput=document.querySelector("#rukia-guard-stamina");
    const range=params.get("range");
    if(guarded&&(!guard||!guardLoader.isVerifiedOriginalNarutoGuardPack(guardMedia)||!staminaOutput)){dispose();return notReady();}
    if(!stand||!hurt||!fx.isVerifiedOriginalNarutoJ1Fx(effect)||!narutoArt.isVerifiedOriginalLocal2pPack(narutoJ)||
       !["near","far"].includes(range)||!controls||!hpOutput){dispose();return notReady();}
    const naruto=pack.layout.fighters.naruto;
    canvas.dataset.assetState="ready";canvas.dataset.renderer="native-html5";canvas.dataset.originalMap="xianshi";
    canvas.dataset.originalAssets="verified";canvas.dataset.renderReady="true";canvas.dataset.source="bvn-3.3";
    status.hidden=true;canvas.hidden=false;
    host.startRukiaHurtPreview({range,camera,controls,canvas,stand,hurt,effect,hpOutput,dispose,guard,guardMedia,guardRuntime,staminaOutput:guarded?staminaOutput:null,draw(cam,a,t,cell,image,drawFx){
      ctx.clearRect(0,0,800,600);
      paintStagePlanes(ctx,{camera:cam,layers,mapBottom:stage.bottom,drawActors(world){
        world.save();
        try{
          world.translate(t.x,t.y);world.scale(t.facing,1);
          world.drawImage(image,cell.sx,cell.sy,cell.sw,cell.sh,cell.x,cell.y,cell.width,cell.height);
        }finally{world.restore();}
        world.save();
        try{
          world.translate(a.x,a.y);world.scale(a.facing,1);
          if(a.pose==="attack"){
            const c=narutoArt.findOriginalLocal2pCell(narutoJ,"naruto","attack",a.frame);
            if(!c)throw new Error("Missing signed Naruto ground J");
            world.drawImage(narutoJ.images.naruto,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);
          }else world.drawImage(pack.images[naruto.assetId],naruto.x,naruto.y,naruto.width,naruto.height);
        }finally{world.restore();}
        drawFx(world);
      }});
    }});
    return;
  }
  if(mode==="rukia-practice"||mode==="rukia-practice-air-j-u"||mode==="rukia-practice-air-j-contact"||mode==="rukia-practice-air-links"||mode==="rukia-practice-ground-u-links"||mode==="rukia-practice-ground-u-hud"||mode==="rukia-practice-pause"||mode==="rukia-practice-title-return"||mode==="rukia-practice-air-u"||mode==="rukia-practice-air-u-contact"||mode==="rukia-practice-chain"||mode==="rukia-duet"||mode==="rukia-duet-guard"){
    const titleReturn=mode==="rukia-practice-title-return",pauseRoute=titleReturn||mode==="rukia-practice-pause",hudRoute=mode==="rukia-practice-ground-u-hud"||pauseRoute;
    const liveChain=mode==="rukia-practice-chain",groundLinks=mode==="rukia-practice-ground-u-links"||hudRoute,
      airLinks=mode==="rukia-practice-air-links"||groundLinks;
    const allowGuard=mode==="rukia-duet-guard",duet=mode==="rukia-duet"||allowGuard;
    const [art,audio,fx,hurt,air,host]=await Promise.all([
      import("./core/original-stock-rukia-walk.mjs"),import("./core/original-stock-rukia-j1-audio.mjs"),
      import("./core/original-naruto-j1-fx.mjs"),import("./core/original-first-j-pack.mjs"),
      import("./core/original-stock-ground-jump-fx.mjs"),duet?import("./core/stock-rukia-naruto-practice-preview.mjs"):import("./core/stock-rukia-practice-preview.mjs"),
    ]);
    const [stand,attack,jump,cue,effect,hurtPack,jumpFx]=await Promise.all([
      art.loadOriginalStockRukiaWalk(),art.loadOriginalStockRukiaJ1(),art.loadOriginalStockRukiaJump(),
      audio.loadOriginalStockRukiaJ1Audio(),fx.loadOriginalNarutoJ1Fx({expectedManifestSha256:NARUTO_J_FX_SHA256}),
      hurt.loadOriginalFirstJPack({expectedManifestSha256:FIRST_J_MANIFEST_SHA256}),air.loadOriginalStockGroundJumpFx(),
    ]);
    const reciprocal=duet?await import("./core/original-local-2p-pack.mjs"):null;
    const [rukiaHurt,narutoJ]=duet?await Promise.all([art.loadOriginalStockRukiaHurt(),
      reciprocal.loadOriginalLocal2pPack({expectedManifestSha256:LOCAL_RECIPROCAL_SHA256})]):[null,null];
    const guardLoader=allowGuard?await import("./core/original-naruto-guard-pack.mjs"):null;
    const [guard,guardMedia]=allowGuard?await Promise.all([art.loadOriginalStockRukiaGuard(),
      guardLoader.loadOriginalNarutoGuardPack({expectedManifestSha256:GUARD_MANIFEST_SHA256})]):[null,null];
    let airU=null,airJ=null;
    if(mode==="rukia-practice-air-j-u"||mode==="rukia-practice-air-j-contact"||airLinks){
      const [artApi,audioApi,shadowApi]=await Promise.all([
        import("./core/original-stock-rukia-air-j.mjs"),import("./core/original-stock-rukia-air-j-audio.mjs"),
        import("./core/original-stock-rukia-air-j-shadow.mjs"),
      ]);
      const [art,airAudio]=await Promise.all([artApi.loadOriginalStockRukiaAirJ(),audioApi.loadOriginalStockRukiaAirJAudio()]);
      const shadow=await shadowApi.loadOriginalStockRukiaAirJShadow(art);
      if(!art||!airAudio||!shadow){
        for(const owner of [stand,attack,jump,effect,hurtPack,art,shadow])owner?.dispose?.();
        if(jumpFx)for(const b of Object.values(jumpFx.images))b.close();
        return notReady();
      }
      airJ={art,audioPack:airAudio,shadow};
      if(mode==="rukia-practice-air-j-contact"||airLinks){
        const [fx,contact]=await Promise.all([import("./core/original-stock-light-magic-hit.mjs"),import("./core/stock-rukia-air-j.mjs")]);
        const impact=await fx.loadOriginalStockLightMagicHit();
        if(!impact){
          for(const owner of [stand,attack,jump,effect,hurtPack,art,shadow])owner?.dispose?.();
          if(jumpFx)for(const b of Object.values(jumpFx.images))b.close();
          return notReady();
        }
        airJ.near={effect:impact,isContact:contact.isStockRukiaAirJContact};
      }
    }
    if(mode==="rukia-practice-air-u"||mode==="rukia-practice-air-u-contact"||airJ){
      const [artApi,audioApi]=await Promise.all([
        import("./core/original-stock-rukia-air-u.mjs"),import("./core/original-stock-rukia-air-u-audio.mjs"),
      ]);
      const [airArt,airAudio]=await Promise.all([artApi.loadOriginalStockRukiaAirU(),audioApi.loadOriginalStockRukiaAirUAudio()]);
      if(!artApi.isVerifiedOriginalStockRukiaAirU(airArt)||!airAudio){
        for(const owner of [stand,attack,jump,effect,hurtPack,airArt,airJ?.art,airJ?.shadow,airJ?.near?.effect])owner?.dispose?.();
        if(jumpFx)for(const b of Object.values(jumpFx.images))b.close();
        return notReady();
      }
      airU={art:airArt,audioPack:airAudio};
      if(mode==="rukia-practice-air-u-contact"||airLinks){
        const [contact,heavyOwner,hurtArt,hitArt,floorArt,sound]=await Promise.all([
          import("./core/stock-rukia-air-u-contact.mjs"),import("./core/stock-naruto-air-u-heavy-down.mjs"),
          import("./core/original-stock-naruto-air-u-hurt.mjs"),import("./core/original-garra-effects.mjs"),
          import("./core/original-stock-rukia-air-u-floor-effects.mjs"),import("./core/original-stock-rukia-air-u-contact-audio.mjs"),
        ]);
        const [heavy,hitPack,floorPack,contactAudio]=await Promise.all([
          hurtArt.loadOriginalStockNarutoAirUHurt(),hitArt.loadOriginalGarraEffects(),
          floorArt.loadOriginalRukiaAirUFloorEffects(),sound.loadOriginalStockRukiaAirUContactAudio(),
        ]);
        const dispose=()=>{for(const p of [heavy,hitPack,floorPack])p?.dispose?.();};
        if(!hurtArt.isVerifiedOriginalStockNarutoAirUHurt(heavy)||!hitArt.isVerifiedOriginalGarraEffects(hitPack)||
           !floorArt.isVerifiedOriginalRukiaAirUFloorEffects(floorPack)||!contactAudio){
          for(const owner of [stand,attack,jump,effect,hurtPack,airArt,airJ?.art,airJ?.shadow,airJ?.near?.effect])owner?.dispose?.();
          if(jumpFx)for(const b of Object.values(jumpFx.images))b.close();
          dispose();return notReady();
        }
        airU.near={art:heavy,dispose,audio:contactAudio.audio,isContact:contact.isStockRukiaAirUContact,
          isHeavy:heavyOwner.isStockNarutoAirUHeavyDownState,
          readImpact:age=>hitArt.readOriginalGarraEffectFrame(hitPack,"hit-type5",age),
          readFloor:(key,age)=>floorArt.readOriginalRukiaAirUFloorEffectFrame(floorPack,key,age)};
      }
    }
    let chain=null;
    if(liveChain){
      const [slashApi,sfx,heavyArt,heavyCore]=await Promise.all([
        import("./core/original-stock-rukia-j3-slash.mjs"),import("./core/original-stock-rukia-j3-audio.mjs"),
        import("./core/original-stock-heavy-hit.mjs"),import("./core/stock-rukia-heavy-hit-fx.mjs"),
      ]);
      const [second,finish,slash,cues,heavy]=await Promise.all([
        art.loadOriginalStockRukiaJ2(),art.loadOriginalStockRukiaJ3(),slashApi.loadOriginalStockRukiaJ3Slash(),
        sfx.loadOriginalStockRukiaJ3Audio(),heavyArt.loadOriginalStockHeavyHit(),
      ]);
      if(!second||!finish||!slash||!cues||!heavyArt.isVerifiedOriginalStockHeavyHit(heavy)){
        for(const owner of [stand,attack,jump,effect,hurtPack,second,finish,slash,heavy])owner?.dispose?.();
        if(jumpFx)for(const b of Object.values(jumpFx.images))b.close();
        return notReady();
      }
      chain={second,finish,slash,cues,heavy,createHeavy:heavyCore.createStockRukiaHeavyHitFx};
    }
    let groundU=null;
    if(groundLinks){
      const [artApi,audioApi,floorApi,lowApi,floorAudioApi,extraApi,victim,contact]=await Promise.all([
        import("./core/original-stock-rukia-ground-u.mjs"),import("./core/original-stock-rukia-ground-u-audio.mjs"),
        import("./core/original-stock-ground-u-normal-floor.mjs"),import("./core/original-ground-ko-fx.mjs"),
        import("./core/original-stock-normal-floor-audio.mjs"),import("./core/original-stock-naruto-ground-u-extra.mjs"),
        import("./core/stock-naruto-ground-u-fly.mjs"),import("./core/stock-rukia-ground-u-contact.mjs"),
      ]);
      const [groundArt,groundAudio,normal,low,floorAudio,extra]=await Promise.all([
        artApi.loadOriginalStockRukiaGroundU(),audioApi.loadOriginalStockRukiaGroundUAudio(),
        floorApi.loadOriginalStockGroundUNormalFloor(),lowApi.loadOriginalGroundKoFx(),
        floorAudioApi.loadOriginalStockNormalFloorAudio(),extraApi.loadOriginalStockNarutoGroundUExtra(),
      ]);
      const dispose=()=>{
        for(const p of [groundArt,normal,extra])p?.dispose?.();
        if(lowApi.isVerifiedOriginalGroundKoFx(low))for(const image of Object.values(low.images))image.close();
      };
      if(!artApi.isVerifiedOriginalStockRukiaGroundU(groundArt)||!groundAudio||!floorAudio||
         !floorApi.isVerifiedOriginalStockGroundUNormalFloor(normal)||!lowApi.isVerifiedOriginalGroundKoFx(low)||
         !extraApi.isVerifiedOriginalStockNarutoGroundUExtra(extra)){
        for(const p of [stand,attack,jump,effect,hurtPack,airU?.art,airJ?.art,airJ?.shadow,airJ?.near?.effect])p?.dispose?.();
        airU?.near?.dispose();if(jumpFx)for(const b of Object.values(jumpFx.images))b.close();
        dispose();return notReady();
      }
      groundU={art:groundArt,audioPack:groundAudio,floorAudio,extra,dispose,
        isContact:contact.isStockRukiaGroundUContact,isFly:victim.isStockNarutoGroundUFlyState,
        readFloor(key,age){
          if(key==="normal-floor")return floorApi.readOriginalStockGroundUNormalFloorFrame(normal,age);
          if(key!=="low-floor"||age>=13)return null;
          const f=Math.max(1,age),d=low.layouts["ko-floor-low"];
          return {frame:f,cell:d.cells[d.frameCells[f-1]],image:low.images["ko-floor-low"],blendMode:"normal"};
        }};
    }
    let practiceHud=null;
    if(hudRoute){
      const [packApi,portraitApi,stateApi,painterApi]=await Promise.all([
        import("./core/original-battle-hud.mjs"),import("./core/original-stock-rukia-hud-portrait.mjs"),
        import("./core/stock-practice-hud-state.mjs"),import("./core/stock-practice-hud-paint.mjs"),
      ]);
      const [hudPack,portrait]=await Promise.all([packApi.loadOriginalBattleHud({expectedManifestSha256:LOCAL_HUD_SHA256}),
        portraitApi.loadOriginalStockRukiaHudPortrait()]);
      const paint=painterApi.createStockPracticeHudPainter(hudPack,portrait);
      const dispose=()=>{hudPack?.dispose?.();portrait?.dispose?.();};
      if(!paint){
        for(const owner of [stand,attack,jump,effect,hurtPack,airU?.art,airJ?.art,airJ?.shadow,airJ?.near?.effect])owner?.dispose?.();
        if(jumpFx)for(const b of Object.values(jumpFx.images))b.close();
        airU?.near?.dispose();groundU?.dispose();dispose();return notReady();
      }
      practiceHud={paint,create:stateApi.createStockPracticeHudState,step:stateApi.stepStockPracticeHudState,dispose};
    }
    let practicePause=null;
    if(pauseRoute){
      const [packApi,audioApi,painterApi,moveListApi]=await Promise.all([
        import("./core/original-stock-practice-pause.mjs"),import("./core/original-stock-practice-pause-audio.mjs"),
        import("./core/stock-practice-pause-paint.mjs"),import("./core/original-stock-practice-move-list.mjs"),
      ]);
      const [pausePack,pauseAudio,moveList]=await Promise.all([packApi.loadOriginalStockPracticePause(),
        audioApi.loadOriginalStockPracticePauseAudio(),moveListApi.loadOriginalStockPracticeMoveList()]);
      if(!packApi.isVerifiedOriginalStockPracticePause(pausePack)||!pauseAudio||
         !moveListApi.isVerifiedOriginalStockPracticeMoveList(moveList)){
        for(const owner of [stand,attack,jump,effect,hurtPack,airU?.art,airJ?.art,airJ?.shadow,airJ?.near?.effect])owner?.dispose?.();
        airU?.near?.dispose();groundU?.dispose();practiceHud?.dispose();pausePack?.dispose();moveList?.dispose();
        if(jumpFx)for(const b of Object.values(jumpFx.images))b.close();
        return notReady();
      }
      let confirm=null;
      if(titleReturn){
        const [confirmApi,confirmPaint]=await Promise.all([
          import("./core/original-stock-practice-title-confirm.mjs"),import("./core/stock-practice-title-confirm-paint.mjs"),
        ]);
        const confirmPack=await confirmApi.loadOriginalStockPracticeTitleConfirm();
        if(!confirmApi.isVerifiedOriginalStockPracticeTitleConfirm(confirmPack)){
          for(const owner of [stand,attack,jump,effect,hurtPack,airU?.art,airJ?.art,airJ?.shadow,airJ?.near?.effect])owner?.dispose?.();
          airU?.near?.dispose();groundU?.dispose();practiceHud?.dispose();pausePack.dispose();moveList.dispose();
          if(jumpFx)for(const b of Object.values(jumpFx.images))b.close();
          return notReady();
        }
        confirm={pack:confirmPack,paint:confirmPaint.paintStockPracticeTitleConfirm,returnToTitle(touch){
          const next=new URL(location.href);
          next.search="";next.hash="";next.searchParams.set("mode","cpu-title");
          if(touch)next.searchParams.set("touch-menu","original");
          history.replaceState(null,"",next);
          ctx.clearRect(0,0,800,600);ctx.fillStyle="#000";ctx.fillRect(0,0,800,600);
          void preview().catch(notReady);
        }};
      }
      practicePause={pack:pausePack,moveList,confirm,audioPack:pauseAudio,paint:painterApi.paintStockPracticePause,dispose(){
        pausePack.dispose();moveList.dispose();confirm?.pack.dispose();
      }};
    }
    const dispose=()=>{
      for(const owner of [stand,attack,jump,effect,hurtPack,rukiaHurt,narutoJ,guard,guardMedia,chain?.second,chain?.finish,chain?.slash,chain?.heavy,airU?.art,airJ?.art,airJ?.shadow,airJ?.near?.effect])owner?.dispose?.();
      if(jumpFx)for(const b of Object.values(jumpFx.images))b.close();
      airU?.near?.dispose();groundU?.dispose();practiceHud?.dispose();practicePause?.dispose();
    };
    const controls=document.querySelector("#rukia-practice-controls"),hpOutput=document.querySelector("#rukia-practice-hp");
    const playerHp=document.querySelector("#rukia-practice-player-hp");
    if(duet&&(!playerHp||!rukiaHurt||!reciprocal.isVerifiedOriginalLocal2pPack(narutoJ))){dispose();return notReady();}
    const staminaOutput=document.querySelector("#rukia-practice-stamina");
    if(allowGuard&&(!guard||!guardLoader.isVerifiedOriginalNarutoGuardPack(guardMedia)||!staminaOutput)){dispose();return notReady();}
    if(!stand||!attack||!jump||!cue||!fx.isVerifiedOriginalNarutoJ1Fx(effect)||!hurt.isVerifiedOriginalFirstJPack(hurtPack)||
       !air.isVerifiedOriginalStockGroundJumpFx(jumpFx)||!controls||!hpOutput){dispose();return notReady();}
    const naruto=pack.layout.fighters.naruto;
    canvas.dataset.assetState="ready";canvas.dataset.renderer="native-html5";canvas.dataset.originalMap="xianshi";
    canvas.dataset.originalAssets="verified";canvas.dataset.renderReady="true";canvas.dataset.source="bvn-3.3";
    status.hidden=true;canvas.hidden=false;
    const start=duet?host.startRukiaNarutoPracticePreview:host.startRukiaPracticePreview;
    start({canvas,controls,hpOutput,playerHp,camera,stand,attack,jump,rukiaHurt,cue,effect,jumpFx,dispose,guard,guardMedia,staminaOutput,chain,airU,airJ,airLinks,groundU,practiceHud,practicePause,draw(cam,a,b,cell,image,drawFx,heavyFx,airShine=0,drawShadow,groundShine=0,drawHud,drawPause,drawConfirm){
      ctx.clearRect(0,0,800,600);
      ctx.save();
      try{
      if(heavyFx?.shakeY)ctx.translate(0,heavyFx.shakeY);
      paintStagePlanes(ctx,{camera:cam,layers,mapBottom:stage.bottom,drawActors(world){
        drawShadow?.(world);
        world.save();
        try{
          world.translate(a.x,a.y);world.scale(a.facing,1);
          world.drawImage(image,cell.sx,cell.sy,cell.sw,cell.sh,cell.x,cell.y,cell.width,cell.height);
        }finally{world.restore();}
        world.save();
        try{
          world.translate(b.x,b.y);world.scale(b.facing,1);
          if(airU?.near?.isHeavy(b)&&b.phase!=="idle"){
            const c=airU.near.art.find(b.frame);
            if(!c)throw new Error("Missing signed Naruto heavy Air U frame");
            world.drawImage(airU.near.art.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);
          }else if(groundU?.isFly(b)&&b.phase!=="idle"){
            const owner=b.frame===1046||b.frame===1061?groundU.extra:airU.near.art;
            const c=owner.find(b.frame,b.childFrame??0);
            if(!c)throw new Error("Missing signed original Naruto ground U frame");
            world.drawImage(owner.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);
          }else if(b.pose==="hurt"){
            const c=hurt.findOriginalFirstJCell(hurtPack,"naruto","hurt",b.frame);
            if(!c)throw new Error("Missing signed Naruto hurt frame");
            world.drawImage(hurtPack.images.naruto,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);
          }else if(duet&&b.pose==="attack"){
            const c=reciprocal.findOriginalLocal2pCell(narutoJ,"naruto","attack",b.frame);
            if(!c)throw new Error("Missing signed Naruto ground J");
            world.drawImage(narutoJ.images.naruto,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);
          }else world.drawImage(pack.images[naruto.assetId],naruto.x,naruto.y,naruto.width,naruto.height);
        }finally{world.restore();}
        drawFx(world);
      }});
      drawHud?.(ctx);
      drawPause?.(ctx);
      if(airShine>0){
        ctx.globalCompositeOperation="darken";ctx.globalAlpha=airShine;ctx.fillStyle="#28e0f8";ctx.fillRect(0,0,800,600);
      }
      if(groundShine>0){
        ctx.globalCompositeOperation="darken";ctx.globalAlpha=groundShine;ctx.fillStyle="#2ab3fb";ctx.fillRect(0,0,800,600);
      }
      if(heavyFx?.shine){
        ctx.globalCompositeOperation="lighter";ctx.globalAlpha=heavyFx.shine;
        ctx.fillStyle="#fff";ctx.fillRect(0,0,800,600);
      }
      }finally{ctx.restore();}
      drawConfirm?.(ctx);
    }});
    return;
  }
  if(mode==="rukia-j"||mode==="rukia-j-chain"||mode==="rukia-j-third"){
    const finishOnly=mode==="rukia-j-third";
    const range=params.get("range");
    const originalHeavy=finishOnly&&range==="near"&&params.get("impact")==="original";
    if(finishOnly&&range!=="far"&&!originalHeavy)return notReady();
    const [art,audio,fx,hurt,host]=await Promise.all([
      import("./core/original-stock-rukia-walk.mjs"),import("./core/original-stock-rukia-j1-audio.mjs"),
      import("./core/original-naruto-j1-fx.mjs"),import("./core/original-first-j-pack.mjs"),
      import("./core/stock-rukia-j1-preview.mjs"),
    ]);
    const [stand,attack,cue,effect,hurtPack]=await Promise.all([
      art.loadOriginalStockRukiaWalk(),art.loadOriginalStockRukiaJ1(),audio.loadOriginalStockRukiaJ1Audio(),
      fx.loadOriginalNarutoJ1Fx({expectedManifestSha256:NARUTO_J_FX_SHA256}),
      hurt.loadOriginalFirstJPack({expectedManifestSha256:FIRST_J_MANIFEST_SHA256}),
    ]);
    let chain=null;
    if(mode==="rukia-j-chain"||finishOnly){
      const [chainArt,core]=await Promise.all([art.loadOriginalStockRukiaJ2(),import("./core/stock-rukia-j2.mjs")]);
      if(!chainArt){stand?.dispose();attack?.dispose();effect?.dispose?.();hurtPack?.dispose?.();chain?.art.dispose();chain?.third?.art.dispose();chain?.third?.slash.dispose();chain?.third?.heavy?.pack.dispose();return notReady();}
      chain={art:chainArt,core};
    }
    if(finishOnly){
      const [core,slashApi,sfx]=await Promise.all([import("./core/stock-rukia-j3.mjs"),
        import("./core/original-stock-rukia-j3-slash.mjs"),import("./core/original-stock-rukia-j3-audio.mjs")]);
      const [finishArt,slash,cues]=await Promise.all([art.loadOriginalStockRukiaJ3(),slashApi.loadOriginalStockRukiaJ3Slash(),sfx.loadOriginalStockRukiaJ3Audio()]);
      if(!finishArt||!slash||!cues){
        for(const p of [stand,attack,effect,hurtPack,chain?.art,finishArt,slash])p?.dispose?.();
        return notReady();
      }
      chain.third={core,art:finishArt,slash,cues};
      if(originalHeavy){
        const [{loadOriginalStockHeavyHit,isVerifiedOriginalStockHeavyHit},{createStockRukiaHeavyHitFx}]=await Promise.all([
          import("./core/original-stock-heavy-hit.mjs"),import("./core/stock-rukia-heavy-hit-fx.mjs"),
        ]);
        const heavy=await loadOriginalStockHeavyHit();
        if(!isVerifiedOriginalStockHeavyHit(heavy)){
          for(const p of [stand,attack,effect,hurtPack,chain.art,finishArt,slash])p?.dispose?.();
          return notReady();
        }
        chain.third.heavy={pack:heavy,createFx:createStockRukiaHeavyHitFx};
      }
    }
    const controls=document.querySelector("#attack-controls"),hpOutput=document.querySelector("#attack-target-hp");
    if(!stand||!attack||!cue||!fx.isVerifiedOriginalNarutoJ1Fx(effect)||!hurt.isVerifiedOriginalFirstJPack(hurtPack)||
       !["near","far"].includes(range)||!controls||!hpOutput){stand?.dispose();attack?.dispose();effect?.dispose?.();hurtPack?.dispose?.();chain?.art.dispose();chain?.third?.art.dispose();chain?.third?.slash.dispose();chain?.third?.heavy?.pack.dispose();return notReady();}
    const naruto=pack.layout.fighters.naruto;
    canvas.dataset.assetState="ready";canvas.dataset.renderer="native-html5";canvas.dataset.originalMap="xianshi";
    canvas.dataset.originalAssets="verified";canvas.dataset.renderReady="true";canvas.dataset.source="bvn-3.3";
    status.hidden=true;canvas.hidden=false;
    host.startRukiaJ1Preview({range,camera,controls,canvas,stand,attack,cue,effect,hpOutput,chain,cleanup(){effect.dispose();hurtPack.dispose();chain?.art.dispose();chain?.third?.art.dispose();chain?.third?.slash.dispose();chain?.third?.heavy?.pack.dispose();},draw(cam,a,b,cell,image,drawFx,heavyFx){
      ctx.clearRect(0,0,800,600);
      ctx.save();
      try{
      if(heavyFx?.shakeY)ctx.translate(0,heavyFx.shakeY);
      paintStagePlanes(ctx,{camera:cam,layers,mapBottom:stage.bottom,drawActors(world){
        world.save();
        try{
          world.translate(a.x,a.y);world.scale(a.facing,1);
          world.drawImage(image,cell.sx,cell.sy,cell.sw,cell.sh,cell.x,cell.y,cell.width,cell.height);
        }finally{world.restore();}
        world.save();
        try{
          world.translate(b.x,b.y);world.scale(b.facing,1);
          if(b.pose==="hurt"){
            const c=hurt.findOriginalFirstJCell(hurtPack,"naruto","hurt",b.frame);
            if(!c)throw new Error("Missing signed Naruto hurt frame");
            world.drawImage(hurtPack.images.naruto,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);
          }else world.drawImage(pack.images[naruto.assetId],naruto.x,naruto.y,naruto.width,naruto.height);
        }finally{world.restore();}
        drawFx(world);
      }});
      if(heavyFx?.shine){
        ctx.globalCompositeOperation="lighter";ctx.globalAlpha=heavyFx.shine;
        ctx.fillStyle="#fff";ctx.fillRect(0,0,800,600);
      }
      }finally{ctx.restore();}
    }});
    return;
  }
  if(mode==="rukia-walk"){
    const [{loadOriginalStockRukiaWalk},{startRukiaWalkPreview}]=await Promise.all([
      import("./core/original-stock-rukia-walk.mjs"),import("./core/stock-rukia-walk-preview.mjs"),
    ]);
    const art=await loadOriginalStockRukiaWalk();
    if(!art)return notReady();
    const controls=document.querySelector("#walk-controls");
    if(!controls){art.dispose();return notReady();}
    const staticNaruto=pack.layout.fighters.naruto;
    canvas.dataset.assetState="ready";canvas.dataset.renderer="native-html5";canvas.dataset.originalMap="xianshi";
    canvas.dataset.originalAssets="verified";canvas.dataset.renderReady="true";
    canvas.dataset.source="bvn-3.3";status.hidden=true;canvas.hidden=false;
    startRukiaWalkPreview({camera,controls,canvas,art,draw(cam,row,cell,image,target){
      ctx.clearRect(0,0,800,600);
      paintStagePlanes(ctx,{camera:cam,layers,mapBottom:stage.bottom,drawActors(world){
        world.save();
        try{
          world.translate(row.x,row.y);world.scale(row.facing,1);
          world.drawImage(image,cell.sx,cell.sy,cell.sw,cell.sh,cell.x,cell.y,cell.width,cell.height);
        }finally{world.restore();}
        world.save();
        try{
          world.translate(target.x,target.y);world.scale(target.facing,1);
          world.drawImage(pack.images[staticNaruto.assetId],staticNaruto.x,staticNaruto.y,staticNaruto.width,staticNaruto.height);
        }finally{world.restore();}
      }});
    }});
    return;
  }
  if(!defaultEntry){
    drawScene(camera, fighters);

    canvas.dataset.source = "bvn-3.3";
    canvas.dataset.assetState = "ready";
    canvas.dataset.renderer = "native-html5";
    canvas.dataset.originalMap = "xianshi";
    canvas.dataset.originalAssets = "verified";
    canvas.dataset.renderReady = "true";
    if(!Object.hasOwn(window,"bvnPreviewEvidence"))Object.defineProperty(window, "bvnPreviewEvidence", {
      value: Object.freeze({ renderer: "canvas2d", scene: "xianshi", reference: "BVN 3.3",
        fighters: Object.freeze(fighters.map(f => f.id)), scope: "standing-scene" }),
      writable: false, configurable: false,
    });
    status.hidden = true;
    canvas.hidden = false;
  }
  if(mode==="training-title"||mode==="training-load"||mode==="training-fight"){
    const [titleMedia,titleHost,audioFactory,selectContents,boot]=await Promise.all([
      import("./core/original-stock-title-menu.mjs"),import("./core/stock-title-menu-preview.mjs"),
      import("./core/stock-character-select-audio.mjs"),import("./core/original-selection-contents.mjs"),
      defaultEntry&&!returningToTitle?import("./core/original-stock-first-launch.mjs"):null,
    ]);
    const [titlePack,cues,cold,settingsMedia]=await Promise.all([
      titleMedia.loadOriginalStockTitleMenu(),selectContents.loadOriginalSelectionCues(),
      boot?.loadOriginalStockFirstLaunch()??null,
      homeGuard?import("./core/original-stock-settings.mjs").then(m=>m.loadOptionalHomeSettings()):null,
    ]);
    // A returning title owns a continuous OP voice. If its original audio
    // handoff lacks the signed BACK track, keep that voice and only hide OPTION.
    const settingsPack=!carriedTitleAudio||carriedTitleAudio.switchMusic?settingsMedia:null;
    if(!settingsPack)settingsMedia?.dispose();
    const coldMissing=boot&&!boot.isVerifiedStockFirstLaunch(cold);
    if(!titleMedia.isVerifiedOriginalStockTitleMenu(titlePack)||!cues||coldMissing){
      titlePack?.dispose();cold?.dispose();settingsPack?.dispose();carriedTitleAudio?.destroy();carriedFinalMusic?.dispose();notReady();
      if(coldMissing)
        status.textContent="原版开场素材未能加载或通过校验，暂时无法进入游戏。";
      return;
    }
    let sharedMatchReady;
    let selector,chrome,contents,mapSkins,maps,assistants,assist,map,selectionAudio,teamCatalog,teamSelection,teamLoader,teamBoundary,teamLoadingAudio,teamOrderApi,teamFirstPair,teamBattleHost,teamBattlePending=null,teamBattleFailed=false,teamRouteActive=false,completedTeamSeriesExit=null;
    let loading,training,preparedReturnAudio,preparedCpu,board,confirmedCpu=false,pendingCpu=null,pendingArcade=null,cpuAudioContext=null;
    function cancelCpuEntry(){
      pendingCpu=null;confirmedCpu=false;
      if(cpuAudioContext){void cpuAudioContext.close().catch(()=>{});cpuAudioContext=null;}
      if(status.textContent===CPU_PREPARING_NOTICE){delete status.dataset.cpuNotice;status.hidden=true;}
    }
    const ARCADE_PREPARING_NOTICE="正在准备闯关原版素材；完成后自动进入。";
    const ARCADE_UNAVAILABLE_NOTICE="闯关原版教程、选人或登场素材未通过校验，未进入游戏。";
    function enterArcade(onBuiltBeforeAudio){
      if(!preparedCpu?.arcadeIntro||board||sceneLifecycle.signal.aborted)return false;
      board=arcade?.open({titleAudio,selectionAudio,selector,chrome,contents,assist,maps,onBuiltBeforeAudio});
      if(board){delete status.dataset.cpuNotice;status.hidden=true;}return !!board;
    }
    function resumeArcadeEntry(){
      if(!pendingArcade||preparingCpu||arcade?.loading||board||sceneLifecycle.signal.aborted)return;
      const open=pendingArcade;pendingArcade=null;
      try{if(enterArcade(open))return;}catch(error){console.error("Arcade selector did not open",error);}
      showCpuNotice(ARCADE_UNAVAILABLE_NOTICE);
    }
    function cancelArcadeEntry(){
      pendingArcade=null;
      if(status.textContent===ARCADE_PREPARING_NOTICE){delete status.dataset.cpuNotice;status.hidden=true;}
    }
    function enterCpu(onBuiltBeforeAudio){
      if(!preparedCpu||board||sceneLifecycle.signal.aborted)return false;
      const context=cpuAudioContext;
      board=preparedCpu.open({requestedMode:22,onBuiltBeforeAudio,preparedContext:context});
      if(!board)return false;
      cpuAudioContext=null; // Selector owns any context unlocked during the original gesture.
      showCpuNotice(cpuSelectionNotice);
      return true;
    }
    let preparingCpu=defaultEntry,preparingPractice=defaultEntry,practiceReady=false,practiceConfirmed=false;
    const sceneLifecycle=new AbortController();
    const ordinaryTitleReturn=homeGuard?{
      createAudio:()=>audioFactory.createStockCharacterSelectAudio({music:titlePack.voices.music,back:settingsPack?.back,2214:titlePack.voices.opener,...cues},{acceptedCueIds:[2214,223,224]}),
      go(audio){board?.dispose();dispose();ctx.clearRect(0,0,800,600);ctx.fillStyle="#000";ctx.fillRect(0,0,800,600);
        void preview({carriedTitleAudio:audio,returningToTitle:true}).catch(()=>{audio?.destroy();notReady();});},
    }:null;
    const localLane=homeGuard?(await import("./core/stock-home-local-route.mjs")).createHomeLocalRoute({
      alive:()=>!sceneLifecycle.signal.aborted&&!board,
      prepare:async()=>await sharedMatchReady&&!sceneLifecycle.signal.aborted?loadCombatPreview("cpu-cold",new URLSearchParams("local-ko-reopen=original"),{
        prepareLocal:true,ordinaryTitleReturn,sharedSelection:{chrome,contents,assistants,mapSkins,maps}}):null,
      reserve(){const Audio=globalThis.AudioContext??globalThis.webkitAudioContext;
        try{if(Audio){const ctx=new Audio();void ctx.resume().catch(()=>{});return ctx;}}catch{}return null;},
      onNotice:id=>showCpuNotice(id==="preparing"?LOCAL_PREPARING_NOTICE:LOCAL_UNAVAILABLE_NOTICE),
      open(route,onBuiltBeforeAudio,preparedContext){
        board=route.open({requestedMode:21,onBuiltBeforeAudio,preparedContext});
        if(board)showCpuNotice(LOCAL_SELECTION_NOTICE);
        return !!board;
      },
    }):null;
    const arcade=homeGuard&&settingsPack?(await import("./core/stock-home-arcade-route.mjs")).createStockHomeArcadeRoute({
      canvas,ctx,notice:showCpuNotice,returnTitle:()=>ordinaryTitleReturn.go(null),getBattle:()=>preparedCpu?.arcadeIntro,
      getMusicGain:()=>homePrefs.read().bgmVolume,getSfxGain:()=>homePrefs.read().soundVolume,
      returnLogo(carriedFinalMusic=null){board?.dispose();dispose();void preview({returningToLogo:true,carriedFinalMusic}).catch(()=>{carriedFinalMusic?.dispose();notReady();});},
    }):null;
    const disposePractice=()=>{training?.dispose();training=null;preparedReturnAudio?.destroy();preparedReturnAudio=null;};
    const dispose=()=>{sceneLifecycle.abort();arcade?.dispose();localLane?.dispose();cancelCpuEntry();cancelArcadeEntry();disposePractice();preparedCpu?.dispose();selectionAudio?.destroy();
      loading?.dispose();teamBattleHost?.dispose();teamLoadingAudio?.destroy();teamBoundary?.dispose();for(const p of [pack,chrome,contents,mapSkins,maps,assistants,cold])p?.dispose?.();};
    async function prepareSelection(){
      const [selectChrome,selectorApi,assistMedia,assistState,selectPaint,mapChrome,mapMedia,mapState,mapPaint]=await Promise.all([
        import("./core/original-character-select.mjs"),import("./core/local-character-select-preview.mjs"),
        import("./core/original-assist-selection-contents.mjs"),import("./core/stock-assist-select-state.mjs"),
        import("./core/stock-character-select-paint.mjs"),import("./core/original-map-select-chrome.mjs"),
        import("./core/original-map-selection-contents.mjs"),import("./core/stock-map-select-state.mjs"),
        import("./core/stock-map-selection-paint.mjs"),
      ]);
      selector=selectorApi;
      [chrome,contents,mapSkins,maps]=await Promise.all([
        selectChrome.loadOriginalCharacterSelect(),selectContents.loadOriginalSelectionContents(),
        mapChrome.loadOriginalMapSelectChrome(),mapMedia.loadOriginalMapSelectionContents(),
      ]);
      if(!selectChrome.isVerifiedOriginalCharacterSelect(chrome)||!selectContents.isVerifiedOriginalSelectionContents(contents)||
        !mapChrome.isVerifiedOriginalMapSelectChrome(mapSkins)||!mapMedia.isVerifiedOriginalMapSelectionContents(maps))return false;
      assistants=await assistMedia.loadOriginalAssistSelectionContents(contents);
      if(!assistMedia.isVerifiedOriginalAssistSelectionContents(assistants))return false;
      assist={contents:assistants,create:assistState.createStockAssistSelect,update:assistState.updateStockAssistSelect,
        draw:selectPaint.drawStockCharacterSelect};
      map={chrome:mapSkins,contents:maps,create:mapState.createStockMapSelect,update:mapState.updateStockMapSelect,
        draw:mapPaint.drawStockMapSelection,hitTest:mapPaint.hitTestStockMapSelection};
      selectionAudio=audioFactory.createStockCharacterSelectAudio(contents.audio);
      if(homeGuard)void prepareTeam().catch(()=>{});
      return true;
    }
    async function prepareTeam(){
      const [catalog,loader,teamApi,orderApi]=await Promise.all([import("./core/original-loading-catalog.mjs"),
        import("./core/original-training-loading-boundary.mjs"),import("./core/stock-team-loading.mjs"),import("./core/stock-team-order.mjs")]);
      const [model,boundary]=await Promise.all([catalog.loadOriginalLoadingCatalog(),loader.loadOriginalTrainingLoadingBoundary(ctx,{admitVillage:true})]);
      if(sceneLifecycle.signal.aborted){boundary?.dispose();return;}
      teamSelection=await import("./core/stock-team-selection.mjs");
      teamFirstPair=(await import("./core/stock-team-battle-world.mjs")).mayStockTeamFirstFight;
      if(sceneLifecycle.signal.aborted){boundary?.dispose();return;}
      teamLoader=teamApi;teamCatalog=model;teamBoundary=boundary;teamLoadingAudio=boundary?.audio;teamOrderApi=orderApi;
    }
    function ensureTeamBattle(){
      if(!teamBattleHost&&!teamBattlePending)teamBattlePending=prepareTeamBattle().catch(error=>{teamBattleFailed=true;console.warn("Mode12 battle preparation failed",error);}).finally(()=>teamBattlePending=null);
    }
    async function prepareTeamBattle(){
      const api=await import("./core/stock-team-battle-preview.mjs"),assets=await api.loadStockTeamBattlePreviewAssets();
      if(sceneLifecycle.signal.aborted){assets?.dispose();return;}
      if(!assets){teamBattleFailed=true;return;}
      teamBattleHost=api.createStockTeamBattlePreview({assets,controls:document.querySelector("#local-duel-controls"),canvas,ctx,
        getMusicGain:()=>homePrefs.read().bgmVolume,getSfxGain:()=>homePrefs.read().soundVolume,
        paintTransition:overlay=>teamBoundary.paintTransition(overlay),onNotice:showCpuNotice,returnToSelect:teamReturnToSelect,ordinaryTitleReturn,
        returnToTitle(){board?.dispose();dispose();void preview({returningToTitle:true}).catch(notReady);}});
    }
    async function preparePractice(){
      if(mode!=="training-title"){
        const loader=await import("./core/original-training-loading-boundary.mjs");
        loading=await loader.loadOriginalTrainingLoadingBoundary(ctx,{allowSai:homeGuard,allowRukia:homeGuard,admitVillage:homeGuard,allowIchigoGroundU:homeGuard});
        if(!loading){return false;}
      }
      if(mode==="training-fight"){
        const [host,hud,first,naruto,volume]=await Promise.all([
          import("./core/stock-training-fight-preview.mjs"),import("./core/original-battle-hud.mjs"),
          import("./core/original-first-j-fx.mjs"),import("./core/original-naruto-j1-fx.mjs"),
          import("./core/stock-volume-prefs.mjs"),
        ]);
        const [hudPack,ichigoFx,narutoFx]=await Promise.all([
          hud.loadOriginalBattleHud({expectedManifestSha256:LOCAL_HUD_SHA256}),
          first.loadOriginalFirstJFx({expectedManifestSha256:FIRST_J_FX_MANIFEST_SHA256}),
          naruto.loadOriginalNarutoJ1Fx({expectedManifestSha256:NARUTO_J_FX_SHA256}),
        ]);
        const volumePrefs=()=>homePrefs?.read()??volume.loadStockVolumePrefs(()=>globalThis.localStorage);
        const getMusicGain=()=>volumePrefs().bgmVolume,getSfxGain=()=>volumePrefs().soundVolume;
        let pause=null;
        if(homeGuard||params.get("training-pause")==="original"){
          const [loader,audio,moveList,painter,controller]=await Promise.all([
            import("./core/original-stock-practice-pause.mjs"),import("./core/original-stock-practice-pause-audio.mjs"),
            import("./core/original-stock-practice-move-list.mjs"),import("./core/stock-practice-pause-paint.mjs"),
            import("./core/stock-training-pause-controller.mjs"),
          ]);
          const [pack,voices,moveListPack]=await Promise.all([loader.loadOriginalStockPracticePause(),
            audio.loadOriginalStockPracticePauseAudio(),moveList.loadOriginalStockPracticeMoveList()]);
          if(!loader.isVerifiedOriginalStockPracticePause(pack)||!voices||!moveList.isVerifiedOriginalStockPracticeMoveList(moveListPack)){
            for(const p of [hudPack,ichigoFx,narutoFx,pack,moveListPack])p?.dispose?.();return false;
          }
          let confirm=null;
          if(homeGuard||params.get("training-return")==="original"){
            const [asset,view]=await Promise.all([
              import("./core/original-stock-practice-title-confirm.mjs"),import("./core/stock-practice-title-confirm-paint.mjs"),
            ]);
            const titleConfirmPack=await asset.loadOriginalStockPracticeTitleConfirm();
            if(!asset.isVerifiedOriginalStockPracticeTitleConfirm(titleConfirmPack)){
              for(const p of [hudPack,ichigoFx,narutoFx,pack,moveListPack,titleConfirmPack])p?.dispose?.();
              return false;
            }
            confirm={pack:titleConfirmPack,paint:view.paintStockPracticeTitleConfirm,
              unlockTitleMusic(e){if(e?.isTrusted)void preparedReturnAudio?.unlock();},
              playCue(id,event){
                preparedReturnAudio?.setSfxGain(getSfxGain());
                if(event?.type==="return-title")preparedReturnAudio?.play(id);
                else preparedReturnAudio?.playDetachedCue(id);
              },
              startTitleMusic(){
                preparedReturnAudio?.setMusicGain(getMusicGain());preparedReturnAudio?.setSfxGain(getSfxGain());
                preparedReturnAudio?.start();
              },
              returnToTitle(){
                const carriedTitleAudio=preparedReturnAudio;preparedReturnAudio=null;
                board?.dispose();dispose();
                ctx.clearRect(0,0,800,600);ctx.fillStyle="#000";ctx.fillRect(0,0,800,600);
                void preview({carriedTitleAudio,returningToTitle:true}).catch(()=>{carriedTitleAudio?.destroy();carriedFinalMusic?.dispose();notReady();});
              }};
          }
          pause={pack,voices:voices.audio,moveListPack,confirm,touch:params.get("touch-menu")==="original",
            paint:painter.paintStockPracticePause,create:controller.createStockTrainingPauseController,
            dispose(){pack.dispose();moveListPack.dispose();confirm?.pack.dispose();}};
        }
        if(pause?.confirm){
          preparedReturnAudio=audioFactory.createStockCharacterSelectAudio({
            music:titlePack.voices.music,back:settingsPack?.back,2214:titlePack.voices.opener,223:contents.audio[223],224:contents.audio[224],
          },{acceptedCueIds:[2214,223,224]});
          pause.confirm.audio=preparedReturnAudio;
        }
        let kon=null,garra=null,assistHud=null;
        const sequentialAssists=params.get("training-assists")==="sequential";
        const wantsKon=homeGuard||params.get("training-kon")==="original",wantsGarra=params.get("training-garra")==="original";
        if((wantsKon&&wantsGarra)||(sequentialAssists&&(wantsKon||wantsGarra))){
          for(const p of [hudPack,ichigoFx,narutoFx,pause])p?.dispose?.();return false;
        }
        if(wantsKon||sequentialAssists){
          const [painter,sound]=await Promise.all([
            import("./core/stock-training-kon-paint.mjs"),import("./core/stock-training-kon-voices.mjs"),
          ]);
          kon={paint:painter.createStockTrainingKonPainter,voices:sound.createStockTrainingKonVoices};
        }
        if(wantsGarra||sequentialAssists){
          const [painter,sound]=await Promise.all([
            import("./core/stock-training-garra-paint.mjs"),import("./core/stock-training-garra-voices.mjs"),
          ]);
          garra={paint:painter.createStockTrainingGarraPainter,voices:sound.createStockTrainingGarraVoices};
        }
        const narutoGuard=homeGuard||params.get("training-guard")==="original",showAssists=homeGuard||params.get("training-fz")==="original";
        const dashMode=params.get("training-ground-dash");
        const dashSeat=homeGuard?2:dashMode==="original-p1"?1:dashMode==="original-p2"?2:null;
        const hitstopPause=params.get("training-hitstop-pause")==="original";
        const dashShadow=homeGuard||params.get("training-dash-shadow")==="original";
        const dashCross=params.get("training-dash-cross")==="original";
        if((dashMode!==null&&(!dashSeat||kon||garra||narutoGuard||hitstopPause))||(dashShadow&&!dashSeat)||(dashCross&&dashSeat!==2)){
          for(const p of [hudPack,ichigoFx,narutoFx,pause])p?.dispose?.();return false;
        }
        const showEnergy=narutoGuard||dashSeat!==null;
        if(showEnergy||showAssists){
          const [asset,painter,energy]=await Promise.all([
            import("./core/original-battle-gauge-companion.mjs"),import("./core/stock-training-assist-hud.mjs"),
            import("./core/stock-battle-gauges.mjs"),
          ]);
          const companion=await asset.loadOriginalBattleGaugeCompanion();
          const art=showAssists?painter.createStockTrainingAssistHud(hudPack,companion):null;
          const stamina=showEnergy?energy.createStockBattleGauges(hudPack,companion,{assists:["kon","garra"],comicTypes:[0,1]}):null;
          if((showAssists&&!art)||(showEnergy&&!stamina)){
            for(const p of [hudPack,ichigoFx,narutoFx,pause,companion])p?.dispose?.();return false;
          }
          assistHud={saiPainter:speed=>painter.createStockTrainingAssistHud(hudPack,companion,speed),tentenPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,media),shikamaruPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,media),suigetsuPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,media),itachiPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,media),tsunatePainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,media),obitoPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,media),orihimePainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,null,media),uryuuPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,null,null,media),yachiruPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,null,null,null,media),kenpachiPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,null,null,null,null,media),shishioPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,media),minatoPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,media),white2Painter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,media),byakuyaPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,media),madaraPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,media),nemuPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,media),tsuchikagePainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,media),kimimaroPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,media),jiraiyaPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,media),soifonPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,media),rangikuPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,media),yamamotoPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,media),padipataPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,media),temariPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,media),yoruichiPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,media),halibelPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,media),hinataPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,media),inoPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,null,null,null,null,null,null,null,null,media),stakePainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,null,null,null,null,null,null,null,media),yinPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,null,null,null,null,null,null,media),grimmjowPainter:media=>painter.createStockTrainingAssistHud(hudPack,companion,null,null,null,null,null,null,null,null,null,null,null,media),painter:art,stamina,dispose:()=>companion.dispose()};
        }
        if(hitstopPause&&(!pause||kon||garra)||narutoGuard&&garra){
          for(const p of [hudPack,ichigoFx,narutoFx,pause,assistHud])p?.dispose?.();return false;
        }
        let groundDash=null;
        if(dashSeat){
          const [actor,fx,input]=await Promise.all([
            import("./core/stock-ground-dash-art.mjs"),import("./core/stock-ground-dash-fx.mjs"),
            import("./core/stock-training-dash-controls.mjs"),
          ]);
          const ghostMedia=homeGuard?await import("./core/stock-ghost-step-fx.mjs"):null;
          const [art,effects,ghostStepFx]=await Promise.all([actor.loadOriginalStockGroundDashArt(),fx.loadOriginalStockGroundDashFx(),ghostMedia?.loadOriginalStockGhostStepFx()]);
          if(!actor.isVerifiedOriginalStockGroundDashArt(art)||!fx.isVerifiedStockGroundDashFx(effects)){
            for(const p of [hudPack,ichigoFx,narutoFx,pause,assistHud,art,effects,ghostStepFx])p?.dispose?.();return false;
          }
          const [shadowClock,shadowPaint]=dashShadow?await Promise.all([
            import("./core/stock-ground-dash-shadow.mjs"),import("./core/stock-ground-dash-shadow-paint.mjs"),
          ]):[null,null];
          groundDash={seat:dashSeat,cross:dashCross,airOnly:homeGuard,art,effects,ghostStepFx,find:actor.findOriginalStockGroundDashCell,
            createShadow:shadowClock?.createStockGroundDashShadow,
            createShadowPainter:shadowPaint?.createStockGroundDashShadowPainter,
            createFx:fx.createStockGroundDashFx,install:input.installStockTrainingDashControls,
            dispose(){art.dispose?.();effects.dispose?.();ghostStepFx?.dispose();}};
        }
        const jumpMedia=homeGuard?await import("./core/original-stock-ground-jump-fx.mjs"):null;
        const narutoJumpPack=jumpMedia?await jumpMedia.loadOriginalStockGroundJumpFx({air:true}):null;
        if(homeGuard&&!jumpMedia.isVerifiedOriginalStockAirJumpFx(narutoJumpPack)){
          for(const p of [hudPack,ichigoFx,narutoFx,pause,assistHud,groundDash,narutoJumpPack])p?.dispose?.();return false;
        }
        const [ichigoJ3,ichigoDownJ,ichigoUpJ,ichigoDownU,ichigoUpU,ichigoAirJ,ichigoAirU,ichigoBisha]=homeGuard?await Promise.all([(await import("./core/original-stock-ichigo-third-j.mjs")).loadOriginalIchigoThirdJ(),(await import("./core/stock-ichigo-down-j-media.mjs")).loadOriginalIchigoDownJCombat(),(await import("./core/stock-ichigo-up-j-media.mjs")).loadOriginalIchigoUpJCombat(),(await import("./core/stock-ichigo-down-u-media.mjs")).loadOriginalIchigoDownUCombat(),(await import("./core/stock-ichigo-up-u-media.mjs")).loadOriginalIchigoUpUCombat(),(await import("./core/original-stock-ichigo-air-j.mjs")).loadOriginalIchigoAirJ(),(await import("./core/stock-ichigo-air-u-media.mjs")).loadOriginalIchigoAirUCombat(),(await import("./core/stock-ichigo-ground-bisha-media.mjs")).loadIchigoGroundBishaCombat()]):[null,null,null,null,null,null,null,null];
        training=host.createStockTrainingFightPreview({controls:document.querySelector("#local-duel-controls"),
          hudPack,ichigoFx,narutoFx,getMusicGain,getSfxGain,pause,kon,garra,assistHud,sequentialAssists,hitstopPause,narutoGuard,groundDash,narutoJumpPack,ichigoJ3,ichigoDownJ,ichigoUpJ,ichigoDownU,ichigoUpU,ichigoAirJ,ichigoAirU,ichigoBisha});
        if(!training){for(const p of [hudPack,ichigoFx,narutoFx,pause,assistHud,groundDash,narutoJumpPack,ichigoJ3,ichigoDownJ,ichigoUpJ,ichigoDownU,ichigoUpU,ichigoAirJ,ichigoAirU,ichigoBisha])p?.dispose?.();return false;}
        if(homeGuard){
          const {createRukiaTrainingRoute}=await import("./core/stock-rukia-training-preview.mjs");
          const base=training,rukia=createRukiaTrainingRoute({controls:document.querySelector("#local-duel-controls"),
            hudPack,narutoFx,kanFx:ichigoFx,pause,getMusicGain,getSfxGain,assistHud});
          training={script:base.script,open:args=>["rukia","rukia_shijie"].includes(args.buildRequest?.fighters?.[0])?rukia.open(args):base.open(args),
            unlock(){void rukia.unlock();return base.unlock();},dispose(){rukia.dispose();base.dispose();}};
        }
      }
      return true;
    }
    async function prepareDefaultModes(){
      const selectionPending=prepareSelection().catch(()=>false);
      sharedMatchReady=selectionPending.then(ok=>ok&&!sceneLifecycle.signal.aborted?loadStandingScene(sceneLifecycle.signal):false).catch(()=>false);
      const selection=await selectionPending;
      if(sceneLifecycle.signal.aborted){dispose();return;}
      const finishCpuPreparation=route=>{
        preparingCpu=false;
        if(sceneLifecycle.signal.aborted){route?.dispose();dispose();return;}
        if(teamRouteActive){route?.dispose();return;}
        preparedCpu=route;resumeArcadeEntry();
        if(!pendingCpu)return;
        const open=pendingCpu;pendingCpu=null;
        try{if(route&&enterCpu(open))return;}catch(error){console.error("CPU selector did not open",error);}
        cancelCpuEntry();showCpuNotice(CPU_UNAVAILABLE_NOTICE);
      };
      // Neither preparation may draw on, or take input from, the title.
      if(selection)void sharedMatchReady.then(ok=>ok&&!sceneLifecycle.signal.aborted?loadCombatPreview("cpu-flow",new URLSearchParams(),{
        prepareCpu:true,ordinaryTitleReturn,sharedSelection:{chrome,contents,assistants,mapSkins,maps},
      }):null).then(finishCpuPreparation,()=>finishCpuPreparation(null));
      else finishCpuPreparation(null);
      practiceReady=selection&&!teamRouteActive&&await preparePractice().catch(()=>false);
      preparingPractice=false;
      if(teamRouteActive){disposePractice();loading?.dispose();loading=null;return;}
      if(sceneLifecycle.signal.aborted){dispose();return;}
      if(!status.hidden&&status.textContent===PRACTICE_PREPARING_NOTICE)
        showCpuNotice(practiceReady?PRACTICE_READY_NOTICE:PRACTICE_UNAVAILABLE_NOTICE);
    }
    if(!defaultEntry&&!(await prepareSelection()&&await preparePractice())){
      titlePack.dispose();carriedTitleAudio?.destroy();carriedFinalMusic?.dispose();dispose();return notReady();
    }
    function openTeamSelector(onBuiltBeforeAudio){
          if(!teamCatalog||!teamBoundary||!selectionAudio||!assist||!map)return false;
          ensureTeamBattle();
          const prefs=homePrefs?.read();
          if(prefs){selectionAudio.setMusicGain(prefs.bgmVolume);selectionAudio.setSfxGain(prefs.soundVolume);teamLoadingAudio.setMusicGain(prefs.bgmVolume);}
          board=selector.startStockCharacterSelect({canvas,ctx,chrome,contents,assist,map,audio:selectionAudio,mode:12,
            enableStockRandom:true,mapConfirmLabel:"确认队伍",onBuiltBeforeAudio,onTrustedSelect:()=>{void selectionAudio.unlock();void teamLoadingAudio.unlock();teamBattleHost?.unlock();},
            team:{mayFirstFight:teamFirstPair,plan:cue=>teamSelection.createStockTeamSelectionPlan(cue,teamCatalog,assistants,contents),
              onPlan(){showCpuNotice("双方三名成员、各一名援助及地图已确认。正在验证小队资源。");},
              startLoading(plan,{now,audio}){
                teamLoadingAudio.handoffFrom(audio);
                // Original SelectIndexUI still accepts and sounds ordering input during loading.
                return teamLoader.createStockTeamLoading(plan,{now,loadMap:teamBoundary.resources.loadMap});
              },
              createOrder:teamOrderApi.createStockTeamOrder,updateOrder:teamOrderApi.updateStockTeamOrder,
              draw(state,sourceFrame,order){return teamBoundary.draw(ctx,{selectionChrome:chrome,contents,assistContents:assistants,
                chrome:teamBoundary.chrome,panels:teamBoundary.panels,motion:teamBoundary.motion,state,sourceFrame,showStatus:true,elapsed:performance.now()-state.entered,
                teamOrder:order?{...order,itemY:teamOrderApi.stockTeamOrderItemY}:null,now:performance.now()});},
              onLoading(state,order){
                if(state.phase==="failed")showCpuNotice("小队资源加载失败："+state.error.job.label+"。未进入对战。");
                else if(state.phase==="awaiting-team-order")this.onOrder(order,state);
              },
              onOrder(order,state){
                if(state.phase==="failed")return;
                if(order?.readyAt!==null&&order?.readyAt!==undefined){
                  showCpuNotice("队伍资源与先发顺序已确认。真实小队换人与战斗尚未接入。");
                }else if(order?.activeSeat!==null&&order?.activeSeat!==undefined){
                  const group=order.groups[order.activeSeat-1],count=group.items.filter(item=>item.index!==null).length;
                  const focus=group.items[group.focus]?.id,slot=contents.grid.slots.find(s=>s.id===focus);
                  showCpuNotice((state.resourcesReady?"资源已验证。":"正在加载。")+"P"+order.activeSeat+" 选择第"+(count+1)+"位："+slot?.name+"（原箭头与编号素材缺失，换人战斗尚未接入）。");
                }else showCpuNotice("先发顺序已选，等待原加载/回调门槛。小队战斗尚未接入。");
              },
              onMediaReady(){showCpuNotice("队伍顺序与六套独立角色资源已确认。正在核验首发战斗素材。");},
              startBattle(resources,{onBuilt,drawLoading}){
                if(resources.mode===12&&readStockMissionCpuLevel()!==6){showCpuNotice("当前闯关继承的电脑难度尚未接入小队对战；未使用难度6替代。可取消选队返回标题。");return false;}
                if(teamBattlePending&&!teamBattleHost)return null;
                if(!teamBattleHost&&teamBattleFailed){showCpuNotice("小队首发声音或画面素材未通过校验；本场未入场。");return false;}
                const opened=teamBattleHost?.open({resources,drawLoading,onBuilt(){completedTeamSeriesExit=null;onBuilt?.();},onBattleBuilt(){teamLoadingAudio.destroy();},completedSeriesExit:completedTeamSeriesExit,
                  fightTime:loadStockFightTime(()=>globalThis.localStorage),life:loadStockFighterLife(()=>globalThis.localStorage)})??false;
                if(!opened)showCpuNotice("队伍资源与顺序已确认，此组合的小队首发、换人战斗尚未接入。");
                return opened;
              },
              onMediaRejected(){showCpuNotice("小队缓存交接未通过验签，未进入对战。");},
              onRejected(){showCpuNotice("小队配置未通过原始名单校验，请重新确认。");},
              returnToTitle(){board?.dispose();dispose();void preview({returningToTitle:true}).catch(notReady);}}});
          teamRouteActive=true;
          // Other entry preparations cannot become live under this title selection.
          // Release their independent media without disposing shared selector art.
          preparedCpu?.dispose();preparedCpu=null;
          if(!preparingPractice){disposePractice();loading?.dispose();loading=null;}
          localLane?.dispose();arcade?.dispose();
          delete status.dataset.cpuNotice;status.hidden=true;
          return true;
    }
    function teamReturnToSelect(receipt,resources){
      if(!teamBattleHost?.ownsExit(receipt,resources))return false;
      // The battle host only calls here after its exact owned full-team exit
      // and original terminal transition. Do not reroute through the title.
      board?.dispose();board=null;
      teamBattleHost?.dispose();teamBattleHost=null;teamBattleFailed=false;completedTeamSeriesExit=receipt;
      teamLoadingAudio=teamBoundary.freshAudio();
      selectionAudio=audioFactory.createStockCharacterSelectAudio(contents.audio);
      void selectionAudio.unlock();
      const ok=openTeamSelector(()=>{canvas.dataset.offlinePanelScene="game";});
      if(ok)showCpuNotice("小队对战结束，已返回原版小队选人。");
      return ok;
    }
    const titleAudio=carriedTitleAudio??audioFactory.createStockCharacterSelectAudio({music:titlePack.voices.music,back:settingsPack?.back,2214:titlePack.voices.opener,
      ...cues},{acceptedCueIds:[2214,223,224]});
    delete canvas.dataset.originalMap;
    const initialImage=await titlePack.request("enter",0);
    if(!initialImage){settingsPack?.dispose();titlePack.dispose();titleAudio.destroy();carriedFinalMusic?.dispose();dispose();return notReady();}
    canvas.dataset.source="bvn-3.3";
    canvas.dataset.assetState="ready";
    canvas.dataset.renderer="native-html5";
    canvas.dataset.originalAssets="verified";
    canvas.dataset.renderReady="true";
    status.hidden = true;
    canvas.hidden = false;
    titleHost.startStockTitleMenuPreview({canvas,ctx,pack:titlePack,audio:titleAudio,cold,firstRun:!returningToLogo,settingsPack,volumePrefs:homePrefs,touch:params.get("touch-menu")==="original",
      allowArcade:!!arcade,allowTraining:true,allowTeam:homeGuard,allowCpu:defaultEntry,allowLocal2P:!!localLane,reentrant:true,initialImage,initialMusicStarted:!!carriedTitleAudio,carriedFinalMusic,
      unlockNext(){
        if(!defaultEntry){void selectionAudio.unlock();void loading?.audio.unlock();void training?.unlock();}
      },
      onMenuNavigation(){cancelCpuEntry();cancelArcadeEntry();localLane?.cancel();
        if(status.textContent===LOCAL_PREPARING_NOTICE||status.textContent===LOCAL_UNAVAILABLE_NOTICE){delete status.dataset.cpuNotice;status.hidden=true;}
      },
      unlockMode(requestedMode){
        if(!defaultEntry)return;
        if(requestedMode===12){ensureTeamBattle();void selectionAudio?.unlock();void teamLoadingAudio?.unlock();teamBattleHost?.unlock();return;}
        if(requestedMode===20){void arcade?.prepare().then(resumeArcadeEntry);void selectionAudio?.unlock();return;}
        if(requestedMode===21){localLane?.confirm();return;}
        if(requestedMode===22){
          confirmedCpu=true;
          if(preparedCpu)preparedCpu.unlock();
          else if(preparingCpu){
            // The route can finish after browser user activation has expired.
            // Reserve only its selector voice here; later real selections unlock battle audio.
            const Audio=globalThis.AudioContext??globalThis.webkitAudioContext;
            try{if(Audio){cpuAudioContext=new Audio();void cpuAudioContext.resume().catch(()=>{});}}catch{}
          }
        }
        else if(requestedMode===40){
          const prefs=homePrefs?.read();
          if(prefs){selectionAudio?.setMusicGain(prefs.bgmVolume);selectionAudio?.setSfxGain(prefs.soundVolume);loading?.audio.setMusicGain?.(prefs.bgmVolume);}
          practiceConfirmed=practiceReady;
          if(practiceConfirmed){void selectionAudio.unlock();void loading?.audio.unlock();void training?.unlock();}
        }
      },
      onOpenFailure({requestedMode,error}){
        if(requestedMode===12){showCpuNotice("小队选队素材尚未准备，请稍后重试。");return;}
        if(requestedMode===20){showCpuNotice(pendingArcade?ARCADE_PREPARING_NOTICE:ARCADE_UNAVAILABLE_NOTICE);return;}
        if(requestedMode===22){
          if(!pendingCpu)cancelCpuEntry();
          showCpuNotice(pendingCpu?CPU_PREPARING_NOTICE:CPU_UNAVAILABLE_NOTICE);
        }
        else if(requestedMode===40&&defaultEntry)
          showCpuNotice(preparingPractice?PRACTICE_PREPARING_NOTICE:practiceReady&&!error?PRACTICE_READY_NOTICE:PRACTICE_UNAVAILABLE_NOTICE);
      },
      openCpu({requestedMode,onBuiltBeforeAudio}){
        if(board)return false;
        if(requestedMode===12)return openTeamSelector(onBuiltBeforeAudio);
        if(requestedMode===20){
          if(preparingCpu||arcade?.loading){pendingArcade=onBuiltBeforeAudio;return false;}
          return enterArcade(onBuiltBeforeAudio);
        }
        if(requestedMode===21)return localLane?.open(onBuiltBeforeAudio)??false;
        if(requestedMode===22){
          if(!confirmedCpu)return false;
          confirmedCpu=false;
          if(preparingCpu){pendingCpu=onBuiltBeforeAudio;return false;}
          return enterCpu(onBuiltBeforeAudio);
        }
        if(requestedMode!==40||(defaultEntry&&!practiceConfirmed))return false;
        board=selector.startStockCharacterSelect({canvas,ctx,chrome,contents,assist,map,loading,audio:selectionAudio,
          ...(defaultEntry?boundedHomeSelection("练习模式","进入练习",{rukia:homeGuard,training:homeGuard}):{}),
          onCancelPractice:homeGuard?()=>ordinaryTitleReturn.go(null):null,
          mode:40,training,onBuiltBeforeAudio,onTrustedSelect:loading?()=>{
            void loading.audio.unlock();void training?.unlock();
            if(defaultEntry){delete status.dataset.cpuNotice;status.hidden=true;}
          }:null});
        delete status.dataset.cpuNotice;status.hidden=true;
        return true;
      }});
    window.addEventListener("pagehide",e=>{
      if(e.persisted)return;
      board?.dispose();
      dispose();
    },{signal:sceneLifecycle.signal});
    if(defaultEntry)void prepareDefaultModes();
    return;
  }
  return loadCombatPreview(mode,params);

  async function loadCombatPreview(mode,params,{prepareCpu=false,prepareLocal=false,sharedSelection=null,ordinaryTitleReturn=null}={}){
  const preparing=prepareCpu||prepareLocal;
  if(prepareCpu)for(const key of ["cpu-continuous","cpu-time-result","cpu-ground-j-ko","cpu-series-reselect"])params.set(key,"original");
  const publicCpuSelection=prepareCpu?{
    ...boundedHomeSelection("对战电脑","开始对战",{sasukeCpu:homeGuard}),
    onTrustedSelect(){
      if(status.textContent!==cpuSelectionNotice)showCpuNotice(cpuSelectionNotice);
    },
  }:null;
  const publicLocalSelection=prepareLocal?boundedHomeSelection("双人对战","开始双人对战"):null;
  const cpuCold=mode==="cpu-cold";
  const volumeApi=cpuCold?await import("./core/stock-volume-prefs.mjs"):null;
  const storage=()=>globalThis.localStorage;
  let currentVolumes=volumeApi?.loadStockVolumePrefs(storage)??{soundVolume:.7,bgmVolume:.7};
  const activeVolumes=()=>preparing&&homePrefs?homePrefs.read():currentVolumes;
  const getSfxGain=()=>activeVolumes().soundVolume,getMusicGain=()=>activeVolumes().bgmVolume;
  const volumePrefs=preparing&&homePrefs?homePrefs:volumeApi?{
    read:()=>currentVolumes,
    apply:values=>{
      currentVolumes=volumeApi.validateStockVolumePrefs(values);
      volumeApi.saveStockVolumePrefs(storage,currentVolumes);
    },
  }:null;
  const cpuTitle=mode==="cpu-title"||cpuCold;
  const cpuFlow=mode==="cpu-flow"||cpuTitle;
  const cpuContinuous=cpuFlow&&params.get("cpu-continuous")==="original";
  const cpuPlayerKon=cpuFlow&&prepareCpu;
  const cpuGroundedJump=mode==="cpu-flow"&&cpuContinuous&&(prepareCpu||params.get("cpu-jump")==="original");
  const cpuTimeResult=cpuContinuous&&params.get("cpu-time-result")==="original";
  if(cpuTimeResult)params.set("rematch-results","original");
  const cpuGroundJKo=cpuTimeResult&&params.get("cpu-ground-j-ko")==="original";
  if(cpuGroundJKo)params.set("rematch-ko","original");
  const cpuSeriesReselect=cpuTimeResult&&params.get("cpu-series-reselect")==="original";
  const localKoReopen=cpuCold&&params.get("local-ko-reopen")==="original";
  const localSeriesReopen=cpuCold&&(localKoReopen||params.get("local-series-reopen")==="original");
  const freshLocalSeries=cpuCold&&(localSeriesReopen||params.get("local-series")==="original");
  const freshLocalResults=cpuCold&&(freshLocalSeries||params.get("local-results")==="original");
  if(freshLocalSeries)params.set("rematch-return","original");
  if(freshLocalResults)for(const key of ["rematch-ko","rematch-results","rematch-win-marks"])params.set(key,"original");
  if(cpuFlow)for(const key of ["opening","result","select","assist","map","loading","loading-resources","loading-kon",
    "loading-garra","loading-xianshi","loading-bgm","rematch-intro","rematch-play"])params.set(key,"original");
  if(cpuPlayerKon)params.set("rematch-gauges","original");
  if(mode==="cpu-select"){
    const [chromeApi,contentsApi,selector,audioApi]=await Promise.all([
      import("./core/original-character-select.mjs"),import("./core/original-selection-contents.mjs"),
      import("./core/local-character-select-preview.mjs"),import("./core/stock-character-select-audio.mjs"),
    ]);
    const [chrome,contents]=await Promise.all([chromeApi.loadOriginalCharacterSelect(),contentsApi.loadOriginalSelectionContents()]);
    if(!chromeApi.isVerifiedOriginalCharacterSelect(chrome)||!contentsApi.isVerifiedOriginalSelectionContents(contents))return notReady();
    const start=document.querySelector("[data-round-start]");
    if(!start)return notReady();
    const audio=audioApi.createStockCharacterSelectAudio(contents.audio);
    let boarded=null;
    start.hidden=false;
    start.addEventListener("click",e=>{
      if(!e.isTrusted||boarded)return;
      void audio.unlock();
      boarded=selector.startStockCharacterSelect({canvas,ctx,chrome,contents,audio,mode:22});
      start.hidden=true;
    });
    window.addEventListener("pagehide",e=>{if(!e.persisted){boarded?.dispose();audio.destroy();}});
    return;
  }
  if (!WALK_MANIFEST_SHA256 || !["first-j", "j-chain", "walk", "jump", "local-duel", "cpu-flow", "cpu-title", "cpu-cold"].includes(mode)) return;
  if (mode === "jump" && !JUMP_MANIFEST_SHA256) return;
  try {
    const [walkModule, inputModule, walkCore] = await Promise.all([
      import("./core/original-walk-pack.mjs"), import("./core/walk-preview.mjs"), import("./core/stock-walk.mjs"),
    ]);
    const atlas = await walkModule.loadOriginalWalkPack({ expectedManifestSha256: WALK_MANIFEST_SHA256 });
    if (!walkModule.isVerifiedOriginalWalkPack(atlas)) return;
    if (mode === "local-duel"||cpuFlow) {
      const [jumpModule, firstJModule, j2Module, guardModule, fxModule, player, hudModule, painter, host] =
        await Promise.all([
          import("./core/original-jump-pack.mjs"), import("./core/original-first-j-pack.mjs"),
          import("./core/original-second-j-pack.mjs"), import("./core/original-naruto-guard-pack.mjs"),
          import("./core/original-first-j-fx.mjs"), import("./core/first-j-fx-playback.mjs"),
          import("./core/original-battle-hud.mjs"), import("./core/local-duel-hud.mjs"),
          import("./core/local-duel-preview.mjs"),
        ]);
      const [jump, basic, j2, guard, effect, hud] = await Promise.all([
        jumpModule.loadOriginalJumpPack({ expectedManifestSha256: JUMP_MANIFEST_SHA256 }),
        firstJModule.loadOriginalFirstJPack({ expectedManifestSha256: FIRST_J_MANIFEST_SHA256 }),
        j2Module.loadOriginalSecondJPack({ expectedManifestSha256: SECOND_J_MANIFEST_SHA256 }),
        guardModule.loadOriginalNarutoGuardPack({ expectedManifestSha256: GUARD_MANIFEST_SHA256 }),
        fxModule.loadOriginalFirstJFx({ expectedManifestSha256: FIRST_J_FX_MANIFEST_SHA256 }),
        hudModule.loadOriginalBattleHud({ expectedManifestSha256: LOCAL_HUD_SHA256 }),
      ]);
      if (!(jumpModule.isVerifiedOriginalJumpPack(jump) && firstJModule.isVerifiedOriginalFirstJPack(basic) &&
          j2Module.isVerifiedOriginalSecondJPack(j2) && guardModule.isVerifiedOriginalNarutoGuardPack(guard) &&
          fxModule.isVerifiedOriginalFirstJFx(effect) && hudModule.isVerifiedOriginalBattleHud(hud))) return;
      const controls = document.querySelector("#local-duel-controls");
      const sounds = !preparing&&player.createFirstJAudio({ ...effect.audio, ...guard.audio },
        [[window, "keydown"], [controls, "pointerdown"]],
        params.get("kon-guard")==="original"?["KeyJ","KeyO"]:["KeyJ"]);
      const fightAudio=[sounds];
      const fx = sounds&&player.createFirstJFx({ atlas: effect.atlas, frames: effect.frames,
        guardFrames: guard.layout.contact, guardAtlas: guard.images.contact, play: sounds.play });
      const [reciprocalModule, narutoFxModule, narutoJ] = await Promise.all([
        import("./core/original-local-2p-pack.mjs"), import("./core/original-naruto-j1-fx.mjs"),
        import("./core/stock-naruto-j.mjs"),
      ]);
      const [reciprocalArt, narutoEffect] = await Promise.all([
        reciprocalModule.loadOriginalLocal2pPack({ expectedManifestSha256: LOCAL_RECIPROCAL_SHA256 }),
        narutoFxModule.loadOriginalNarutoJ1Fx({ expectedManifestSha256: NARUTO_J_FX_SHA256 }),
      ]);
      let narutoFx;
      if (!preparing&&reciprocalModule.isVerifiedOriginalLocal2pPack(reciprocalArt) &&
          narutoFxModule.isVerifiedOriginalNarutoJ1Fx(narutoEffect)) {
        const audio = player.createFirstJAudio(narutoEffect.audio,
          [[window, "keydown"], [controls, "pointerdown"]],
          params.get("kon")==="original"?["Numpad1","KeyO"]:["Numpad1"]);
        fightAudio.push(audio);
        narutoFx = player.createFirstJFx({ atlas: narutoEffect.atlas, frames: narutoEffect.frames,
          play: audio.play, hitType: 2 });
      }
      const reciprocalRole = (id,label) => (id === "naruto" && label === "attack") ||
        (id === "ichigo" && label === "hurt");
      let opening=null,ending=null,victory=null,winnerArt=null,transition=null,roundBuffers=null,resultBuffers=null,winnerBuffers=null;
      if (params.get("opening") === "original") {
        if (!ROUND_OPENING_SHA256 || !ROUND_AUDIO_SHA256) return;
        const [visuals, cues, core, m, audioApi] = await Promise.all([
          import("./core/original-round-opening.mjs"), import("./core/original-round-audio.mjs"),
          import("./core/stock-round-flow.mjs"), import("./core/local-duel-opening-paint.mjs"),
          import("./core/local-round-audio.mjs"),
        ]);
        const [visual, audio] = await Promise.all([
          visuals.loadOriginalRoundOpening({ expectedManifestSha256: ROUND_OPENING_SHA256 }),
          cues.loadOriginalRoundAudio({ expectedManifestSha256: ROUND_AUDIO_SHA256 }),
        ]);
        if (!visuals.isVerifiedOriginalRoundOpening(visual) || !cues.isVerifiedOriginalRoundAudio(audio)) return;
        roundBuffers=audio.audio;
        opening = { core, paint: m.createRoundOpeningPaint(ctx, visual, visuals.findOriginalRoundOpeningRow),
          ...audioApi.createLocalRoundAudio(audio.audio) };
        fightAudio.push(opening);
      }
      if (params.get("result") === "original") {
        if (!opening) return;
        const [visuals, cues, core, m, audioApi] = await Promise.all([
          import("./core/original-round-result.mjs"), import("./core/original-round-result-audio.mjs"),
          import("./core/local-duel-result-flow.mjs"), import("./core/local-duel-result-paint.mjs"),
          import("./core/local-round-audio.mjs"),
        ]);
        const [visual, audio] = await Promise.all([
          visuals.loadOriginalRoundResult({ expectedManifestSha256: ROUND_RESULT_SHA256 }),
          cues.loadOriginalRoundResultAudio({ expectedManifestSha256: ROUND_RESULT_AUDIO_SHA256 }),
        ]);
        if (!visuals.isVerifiedOriginalRoundResult(visual) || !cues.isVerifiedOriginalRoundResultAudio(audio)) return;
        resultBuffers=audio.audio;
        ending = { core, paint: m.createRoundResultPaint(ctx, visual, visuals.findOriginalRoundResultRow),
          ...audioApi.createLocalRoundAudio(audio.audio, [190,193]) };
        fightAudio.push(ending);
        const [winVisual, winAudio, pose, camera] = await Promise.all([
          import("./core/original-winner-actors.mjs"), import("./core/original-winner-audio.mjs"),
          import("./core/stock-winner-pose.mjs"), import("./core/stock-settlement-stage.mjs"),
        ]);
        const [winArt, winVoice] = await Promise.all([
          winVisual.loadOriginalWinnerActors({ expectedManifestSha256: WINNER_ACTORS_SHA256 }),
          winAudio.loadOriginalWinnerAudio({ expectedManifestSha256: WINNER_AUDIO_SHA256 }),
        ]);
        if (winVisual.isVerifiedOriginalWinnerActors(winArt) && winAudio.isVerifiedOriginalWinnerAudio(winVoice)) {
          winnerBuffers=winVoice.audio;
          winnerArt = { pack: winArt, find: winVisual.findOriginalWinnerActorRow };
          victory = { pose, camera, ...audioApi.createLocalRoundAudio(winVoice.audio,[535,679]) };
          fightAudio.push(victory);
          const transferArt = await import("./core/original-settlement-transition.mjs");
          const transferPack = await transferArt.loadStockSettlementTransition(TRANSFER_SHA256);
          if (transferArt.isVerifiedStockSettlementTransition(transferPack)) {
            transition = { core: camera, paint(transfer) {
              if (!transfer.attached) return null;
              const sequence = transfer.direction === "in" ? "incoming" : "outgoing";
              const row = transferArt.findStockSettlementTransition(transferPack,sequence,transfer.frame);
              if (!row) throw new Error("Missing exact stock transition frame");
              if (!row.blank) ctx.drawImage(transferPack.images[sequence],
                row.sx,row.sy,row.sw,row.sh,row.x,row.y,row.width,row.height);
              return Object.freeze({ direction: transfer.direction, frame: row.frame, blank: !!row.blank });
            } };
          }
        }
      }
      let stockJumpFx=null;
      if(params.get("timeout-jump-fx")==="original"){
        if(params.get("timeout-world")!=="original"||!ending)return;
        const [media,fx,audio]=await Promise.all([import("./core/original-stock-ground-jump-fx.mjs"),
          import("./core/stock-ground-jump-fx.mjs"),import("./core/local-round-audio.mjs")]);
        const pack=await media.loadOriginalStockGroundJumpFx();
        if(!media.isVerifiedOriginalStockGroundJumpFx(pack))return;
        const voices=audio.createLocalRoundAudio(pack.audio,[7,17]);
        fightAudio.push(voices);
        stockJumpFx=fx.createStockGroundJumpFx(pack,voices);
      }
      let koRuntime = null, koArt = null;
      if (params.get("ko") === "original") {
        if (!ending || !victory || !transition) return;
        const [art, sound, runtime, audioApi] = await Promise.all([
          import("./core/original-ground-ko-art.mjs"), import("./core/original-ground-ko-fx.mjs"),
          import("./core/local-duel-ko-runtime.mjs"), import("./core/local-round-audio.mjs"),
        ]);
        const [cardArt, effectMedia] = await Promise.all([art.loadOriginalGroundKoArt(),sound.loadOriginalGroundKoFx()]);
        if (!art.isVerifiedOriginalGroundKoArt(cardArt) || !sound.isVerifiedOriginalGroundKoFx(effectMedia)) return;
        koArt = cardArt;
        const audio = audioApi.createLocalRoundAudio(effectMedia.audio,[2218,2216,22,4,1]);
        fightAudio.push(audio);
        const control = runtime.createLocalKoRuntime({fx:effectMedia,cardArt,audio});
        koRuntime = {...control,drawShine:()=>control.drawShine(ctx),drawCard:()=>control.drawCard(ctx)};
      }
      let konRuntime=null;
      if(params.get("kon-effects")==="original"&&params.get("kon")!=="original")return;
      if(params.get("kon-guard")==="original"&&params.get("kon")!=="original")return;
      if(params.get("kon-power")==="original"&&params.get("kon")!=="original")return;
      if(params.get("kon-power-effects")==="original"&&params.get("kon-power")!=="original")return;
      if(params.get("kon")==="original"){
        if(!opening||!narutoFx)return;
        const [actor,sound,runtime]=await Promise.all([
          import("./core/original-kon-actor.mjs"),import("./core/original-kon-audio.mjs"),
          import("./core/local-stock-kon-runtime.mjs"),
        ]);
        const [originalKon,originalSounds]=await Promise.all([actor.loadOriginalKonActor(),sound.loadOriginalKonAudio()]);
        if(!actor.isVerifiedOriginalKonActor(originalKon)||!sound.isVerifiedOriginalKonAudio(originalSounds))return;
        let effects=null;
        if(params.get("kon-effects")==="original"){
          const api=await import("./core/original-kon-effects.mjs");
          effects=await api.loadOriginalKonEffects();
          if(!api.isVerifiedOriginalKonEffects(effects))return;
        }
        let buffPack=null;
        if(params.get("kon-power-effects")==="original"){
          const api=await import("./core/original-kon-owner-buff-effects.mjs");
          buffPack=await api.loadOriginalKonOwnerBuffEffects();
          if(!api.isVerifiedOriginalKonOwnerBuffEffects(buffPack))return;
        }
        konRuntime=runtime.createLocalStockKonRuntime(originalKon,originalSounds,effects,{guard:params.get("kon-guard")==="original",
          power:params.get("kon-power")==="original",buffPack});
      }
      let garraRuntime=null;
      if(params.get("garra")==="original"){
        if(!opening||konRuntime||koRuntime)return;
        const [arts,music,hitSound,hitAudio,fx,common,runtime]=await Promise.all([
          import("./core/original-garra-assist.mjs"),import("./core/original-garra-audio.mjs"),
          import("./core/original-garra-hit-audio.mjs"),import("./core/stock-garra-hit-audio.mjs"),
          import("./core/original-garra-effects.mjs"),import("./core/original-kon-effects.mjs"),
          import("./core/local-stock-garra-runtime.mjs"),
        ]);
        const [actor,audio,hit,visual,blue]=await Promise.all([
          arts.loadOriginalGarraAssist(),music.loadOriginalGarraAudio(),hitSound.loadOriginalGarraHitAudio(),
          fx.loadOriginalGarraEffects(),common.loadOriginalKonEffects(),
        ]);
        if(!arts.isVerifiedOriginalGarraAssist(actor)||!music.isVerifiedOriginalGarraAudio(audio)||
          !hitSound.isVerifiedOriginalGarraHitAudio(hit)||!fx.isVerifiedOriginalGarraEffects(visual)||!common.isVerifiedOriginalKonEffects(blue))return;
        const native=runtime.createLocalStockGarraRuntime({art:actor,audioPack:audio,hitAudio:hitAudio.createStockGarraHitAudio(hit),
          visual:{read(kind,age){
            if(kind==="flash")return common.readOriginalKonEffectFrame(blue,"flash",age);
            return fx.readOriginalGarraEffectFrame(visual,kind==="portal"?"naruto-portal":"hit-type5",age);
          },dispose(){visual.dispose?.();blue.dispose?.();}},
        });
        garraRuntime={...native,drawShine:()=>native.drawShines(ctx)};
      }
      let selection=null;
      if(params.get("assist")==="original"&&params.get("select")!=="original")return;
      if(params.get("map")==="original"&&params.get("assist")!=="original")return;
      if(params.get("loading")==="original"&&params.get("map")!=="original")return;
      if(params.get("loading-motion")==="original"&&params.get("loading")!=="original")return;
      if(params.get("loading-resources")==="original"&&params.get("loading")!=="original")return;
      if(params.get("loading-kon")==="original"&&params.get("loading-resources")!=="original")return;
      if(params.get("loading-garra")==="original"&&params.get("loading-kon")!=="original")return;
      if(params.get("loading-xianshi")==="original"&&params.get("loading-garra")!=="original")return;
      if(params.get("loading-bgm")==="original"&&params.get("loading-xianshi")!=="original")return;
      if(params.get("rematch-intro")==="original"&&params.get("loading-bgm")!=="original")return;
      if(params.get("rematch-play")==="original"&&params.get("rematch-intro")!=="original")return;
      if(params.get("rematch-assists")==="original"&&params.get("rematch-play")!=="original")return;
      if(params.get("rematch-gauges")==="original"&&params.get("rematch-assists")!=="original"&&!cpuPlayerKon)return;
      if(params.get("rematch-third-results")==="original"&&
        (params.get("rematch-third")!=="original"||params.get("rematch-ko")!=="original"))return;
      if(params.get("rematch-third")==="original"&&params.get("rematch-return")!=="original")return;
      if(params.get("rematch-return")==="original"&&params.get("rematch-win-marks")!=="original")return;
      if(["rematch-win-marks","rematch-ko"].some(key=>params.get(key)==="original")&&params.get("rematch-results")!=="original")return;
      if(params.get("rematch-results")==="original"&&(params.get("rematch-play")!=="original"||
        params.get("rematch-assists")==="original"))return;
      if(params.get("select")==="original"){
        if(!opening||!ending||!victory||!transition)return;
        const [chromeApi,contentsApi,selector,audioApi]=await Promise.all([
          import("./core/original-character-select.mjs"),import("./core/original-selection-contents.mjs"),
          import("./core/local-character-select-preview.mjs"),import("./core/stock-character-select-audio.mjs"),
        ]);
        const [chrome,contents]=sharedSelection?[sharedSelection.chrome,sharedSelection.contents]:
          await Promise.all([chromeApi.loadOriginalCharacterSelect(),contentsApi.loadOriginalSelectionContents()]);
        if(!chromeApi.isVerifiedOriginalCharacterSelect(chrome)||!contentsApi.isVerifiedOriginalSelectionContents(contents))return;
        let assist=null,map=null,loading=null;
        if(params.get("assist")==="original"){
          const [packApi,stateApi,paintApi]=await Promise.all([
            import("./core/original-assist-selection-contents.mjs"),import("./core/stock-assist-select-state.mjs"),
            import("./core/stock-character-select-paint.mjs"),
          ]);
          const pack=sharedSelection?.assistants??await packApi.loadOriginalAssistSelectionContents(contents);
          if(!packApi.isVerifiedOriginalAssistSelectionContents(pack))return;
          assist={contents:pack,create:stateApi.createStockAssistSelect,update:stateApi.updateStockAssistSelect,
            draw:paintApi.drawStockCharacterSelect};
        }
        if(params.get("map")==="original"){
          const [chromeApi,mapApi,stateApi,paintApi]=await Promise.all([
            import("./core/original-map-select-chrome.mjs"),import("./core/original-map-selection-contents.mjs"),
            import("./core/stock-map-select-state.mjs"),import("./core/stock-map-selection-paint.mjs"),
          ]);
          const [chrome,pack]=sharedSelection?[sharedSelection.mapSkins,sharedSelection.maps]:
            await Promise.all([chromeApi.loadOriginalMapSelectChrome(),mapApi.loadOriginalMapSelectionContents()]);
          if(!chromeApi.isVerifiedOriginalMapSelectChrome(chrome)||!mapApi.isVerifiedOriginalMapSelectionContents(pack))return;
          map={chrome,contents:pack,create:stateApi.createStockMapSelect,update:stateApi.updateStockMapSelect,
            draw:paintApi.drawStockMapSelection,hitTest:paintApi.hitTestStockMapSelection};
        }
        if(params.get("loading")==="original"){
          const [assets,panels,catalog,audioSource,audioCore,state,flow,painter]=await Promise.all([
            import("./core/original-loading-chrome.mjs"),import("./core/original-loading-selection-panels.mjs"),
            import("./core/original-loading-catalog.mjs"),import("./core/original-loading-audio.mjs"),
            import("./core/stock-loading-audio.mjs"),import("./core/stock-initial-loading-state.mjs"),
            import("./core/stock-selection-loading-transfer.mjs"),import("./core/stock-loading-entrance-paint.mjs"),
          ]);
          const [chrome,labels,model,sound]=await Promise.all([
            assets.loadOriginalLoadingChrome(),panels.loadOriginalLoadingSelectionPanels(),
            catalog.loadOriginalLoadingCatalog(),audioSource.loadOriginalLoadingAudio(),
          ]);
          if(!assets.isVerifiedOriginalLoadingChrome(chrome)||!panels.isVerifiedOriginalLoadingSelectionPanels(labels)||
            !catalog.isVerifiedOriginalLoadingCatalog(model)||!audioSource.isVerifiedOriginalLoadingAudio(sound))return;
          loading={chrome,panels:labels,catalog:model,state,transfer:flow,paintTransition:transition.paint,
            draw:painter.drawStockLoadingEntrance,audio:audioCore.createStockLoadingAudio(sound),newAudio:()=>audioCore.createStockLoadingAudio(sound)};
          if(params.get("loading-motion")==="original"){
            const motionApi=await import("./core/original-loading-motion.mjs");
            const pack=await motionApi.loadOriginalLoadingMotion(chrome);
            if(!motionApi.isVerifiedOriginalLoadingMotion(pack))return;
            loading.motion=pack;
          }
          if(params.get("loading-resources")==="original"){
            const [executor,actor]=await Promise.all([import("./core/stock-loading-fighter-executor.mjs"),
              import("./core/original-mode21-fighter-resources.mjs")]);
            loading.resources={create:executor.createStockLoadingFighterExecutor,load:args=>actor.loadOriginalMode21FighterPacks({...args,ichigoGuard:prepareCpu&&homeGuard,
              ichigoGroundU:prepareCpu&&homeGuard,ichigoGroundUContact:prepareCpu&&homeGuard,narutoZhao3:prepareCpu&&homeGuard})};
            if(params.get("loading-kon")==="original"){
              const kon=await import("./core/original-mode21-kon-resources.mjs");
              loading.resources.loadKon=kon.loadOriginalMode21KonPacks;
            }
            if(params.get("loading-garra")==="original"){
              const garra=await import("./core/original-mode21-garra-resources.mjs");
              loading.resources.loadGarra=garra.loadOriginalMode21GarraPacks;
            }
            if(params.get("loading-xianshi")==="original"){
              const xianshi=await import("./core/original-mode21-xianshi-resources.mjs");
              loading.resources.loadMap=xianshi.loadOriginalMode21XianshiPack;
            }
            if(params.get("loading-bgm")==="original"){
              const music=await import("./core/original-stock-fight-bgm.mjs");
              loading.resources.loadBgm=music.loadOriginalFightBgmTrack;
            }
          }
        }
        const audio=audioApi.createStockCharacterSelectAudio(contents.audio);
        const cpuReturnAudio=cpuSeriesReselect?audioApi.createStockCharacterSelectAudio(contents.audio):null;
        let cpuReturnedBoard=null,disposePendingCpuBout=null;
        if(cpuReturnAudio)window.addEventListener("pagehide",e=>{
          if(e.persisted)return;
          cpuReturnedBoard?.dispose();disposePendingCpuBout?.();cpuReturnAudio.destroy();
        });
        const returnAudio=params.get("rematch-return")==="original"?
          audioApi.createStockCharacterSelectAudio(contents.audio):null;
        if(returnAudio)window.addEventListener("pagehide",e=>{if(!e.persisted)returnAudio.destroy();});
        let rematch=null;
        if(params.get("rematch-intro")==="original"){
          const [visuals,voices,presenter,runtime,script,audioFactory]=await Promise.all([
            import("./core/original-intro-actors.mjs"),import("./core/original-intro-actor-audio.mjs"),
            import("./core/stock-live-intro-actors.mjs"),import("./core/stock-rematch-intro-preview.mjs"),
            import("./core/stock-first-round-intro.mjs"),import("./core/local-round-audio.mjs"),
          ]);
          const [poses,takes]=await Promise.all([visuals.loadOriginalIntroActors(),voices.loadOriginalIntroActorAudio()]);
          if(!visuals.isVerifiedOriginalIntroActors(poses)||!voices.isVerifiedOriginalIntroActorAudio(takes))return;
          const ordinaryPause=ordinaryTitleReturn?await import("./core/stock-ordinary-pause.mjs").then(m=>m.loadStockOrdinaryPauseAssets()).catch(()=>null):null;
          const introActors=presenter.createStockLiveIntroActors(poses,takes,volumePrefs?{getSfxGain}:undefined);
          const music=runtime.createStockRematchMusic(volumePrefs?{getMusicGain}:undefined),roundSound=audioFactory.createLocalRoundAudio(roundBuffers,undefined,volumePrefs?{getSfxGain}:undefined);
          const third=params.get("rematch-third")==="original"?{
            loading:{...loading,audio:loading.newAudio()},music:runtime.createStockRematchMusic(volumePrefs?{getMusicGain}:undefined),
            introActors:presenter.createStockLiveIntroActors(poses,takes,volumePrefs?{getSfxGain}:undefined),roundSound:audioFactory.createLocalRoundAudio(roundBuffers,undefined,volumePrefs?{getSfxGain}:undefined),
          }:null;
          const postLocal=localSeriesReopen?{
            loading:{...loading,audio:loading.newAudio()},music:runtime.createStockRematchMusic({getMusicGain}),
            introActors:presenter.createStockLiveIntroActors(poses,takes,{getSfxGain}),roundSound:audioFactory.createLocalRoundAudio(roundBuffers,undefined,{getSfxGain}),
          }:null;
          if(postLocal)window.addEventListener("pagehide",e=>{
            if(e.persisted)return;
            postLocal.loading.audio.destroy();postLocal.introActors.dispose();postLocal.music.dispose();
            postLocal.roundSound.destroy();postLocal.ko?.audio.destroy();postLocal.result?.dispose();
          });
          const cpuFlowApi=cpuFlow&&!cpuContinuous?await import("./core/stock-cpu-opening-trial.mjs"):null;
          const mode22SasukeApi=prepareCpu&&homeGuard?await import("./core/stock-mode22-sasuke-player.mjs"):null;
          const candidateIntro=prepareCpu?await import("./core/stock-arcade-candidate-intro.mjs"):null;
          const arcadeLevel1=prepareCpu?await import("./core/stock-arcade-level1-neutral.mjs"):null;
          const cpuContinuousApi=cpuContinuous?await import("./core/stock-cpu-live-neutral.mjs"):null;
          const cpuFlowAudio=cpuFlow?audioFactory.createLocalRoundAudio({58:narutoEffect.audio.swing,3:narutoEffect.audio.hit},[58,3],volumePrefs?{getSfxGain}:undefined):null;
          const createArcadeJAudio=()=>audioFactory.createStockArcadeOrdinaryJAudio({ichigo:effect.audio,naruto:narutoEffect.audio,
            guard:guard.audio.contact,getSfxGain});
          const arcadeJAudio=prepareCpu&&cpuFlow?createArcadeJAudio():null;
          const thirdResults=params.get("rematch-third-results")==="original";
          let stagedResult=null,stagedKo=null,assembleResult=null;
          if(params.get("rematch-ko")==="original"){
            const [art,sound,koApi]=await Promise.all([import("./core/original-ground-ko-art.mjs"),
              import("./core/original-ground-ko-fx.mjs"),import("./core/local-duel-ko-runtime.mjs")]);
            const [cardArt,fx]=await Promise.all([art.loadOriginalGroundKoArt(),sound.loadOriginalGroundKoFx()]);
            if(!art.isVerifiedOriginalGroundKoArt(cardArt)||!sound.isVerifiedOriginalGroundKoFx(fx))return;
            const audio=audioFactory.createLocalRoundAudio(fx.audio,[2218,2216,22,4,1],volumePrefs?{getSfxGain}:undefined);
            stagedKo={api:koApi,cardArt,fx,audio};
            if(postLocal)postLocal.ko={api:koApi,cardArt,fx,audio:audioFactory.createLocalRoundAudio(fx.audio,[2218,2216,22,4,1],{getSfxGain})};
            if(thirdResults)third.ko={api:koApi,cardArt,fx,audio:audioFactory.createLocalRoundAudio(fx.audio,[2218,2216,22,4,1],volumePrefs?{getSfxGain}:undefined)};
          }
          if(params.get("rematch-results")==="original"){
            if(!resultBuffers||!winnerBuffers||!winnerArt)return;
            const api=await import("./core/stock-rematch-time-result-runtime.mjs");
            assembleResult=(roundOwner,paintWinMarks=null,winMarkPack=null)=>{
              const r=audioFactory.createLocalRoundAudio(resultBuffers,[190,193],volumePrefs?{getSfxGain}:undefined),w=audioFactory.createLocalRoundAudio(winnerBuffers,[535,679],volumePrefs?{getSfxGain}:undefined);
              return {...api,unlock(){r.unlock();w.unlock();},dispose({preserveCues=false}={}){
                if(preserveCues){r.retire();w.retire();}else{r.destroy();w.destroy();}
                winMarkPack?.dispose();
              },props:{ending:{...ending,play:r.play},victory:{...victory,play:w.play},transition,
                paintWinMarks,roundUi:{paint:opening.paint,play:roundOwner.play}}};
            };
            const makeResult=async roundOwner=>{
              let paintWinMarks=null,winMarkPack=null;
              if(params.get("rematch-win-marks")==="original"||prepareCpu&&homeGuard){
                const marks=await import("./core/original-battle-win-marks.mjs");
                const pack=await marks.loadOriginalBattleWinMarks();
                if(!pack)return null;
                winMarkPack=pack;
                paintWinMarks=marks.createOriginalBattleWinMarkPainter(ctx,pack);
              }
              return assembleResult(roundOwner,paintWinMarks,winMarkPack);
            };
            stagedResult=await makeResult(roundSound);
            if(!stagedResult)return;
            if(postLocal){postLocal.result=await makeResult(postLocal.roundSound);if(!postLocal.result)return;}
            if(thirdResults){
              third.result=await makeResult(third.roundSound);
              if(!third.result)return;
            }
          }
          const zhao3PaintApi=prepareCpu&&homeGuard?await import("./core/local-naruto-zhao3.mjs"):null;
          const groundUPaintApi=prepareCpu&&homeGuard?await import("./core/stock-ichigo-ground-u-paint.mjs"):null;
          const guardBreakMedia=homeGuard&&!prepareLocal?await Promise.all([
            import("./core/original-garra-effects.mjs"),import("./core/original-garra-hit-audio.mjs"),
          ]):null;
          const stagedCpuDash=prepareCpu&&homeGuard?await import("./core/stock-cpu-ground-dash.mjs").then(m=>m.loadStockCpuGroundDash()):null;
          if(prepareCpu&&homeGuard&&!stagedCpuDash)return;
          const stagedKon=cpuPlayerKon?await import("./core/local-stock-kon-runtime.mjs"):null;
          const stagedGarra=prepareLocal||cpuPlayerKon?await Promise.all([import("./core/local-stock-kon-runtime.mjs"),import("./core/local-stock-garra-runtime.mjs"),
            import("./core/stock-garra-hit-audio.mjs"),import("./core/original-garra-effects.mjs"),
            import("./core/original-kon-effects.mjs")]):null;
          const makeOrdinaryGarra=g=>{
            const [,garra,hitAudio,fx,common]=stagedGarra;
            return garra.createLocalStockGarraRuntime({art:g.actor,audioPack:g.audio,getSfxGain,independent:true,
              hitAudio:hitAudio.createStockGarraHitAudio(g.hitAudio,{getSfxGain}),visual:{read(kind,age){
                return kind==="flash"?common.readOriginalKonEffectFrame(g.common,"flash",age):
                  fx.readOriginalGarraEffectFrame(g.effects,kind==="portal"?"naruto-portal":"hit-type5",age);
              }}});
          };
          const stagedAssists=params.get("rematch-assists")==="original"?await Promise.all([
            import("./core/local-stock-kon-runtime.mjs"),import("./core/local-stock-garra-runtime.mjs"),
            import("./core/stock-garra-hit-audio.mjs"),import("./core/original-garra-effects.mjs"),import("./core/original-kon-effects.mjs"),
          ]):null;
          let stagedGauges=null;
          if(stagedGarra||params.get("rematch-gauges")==="original"){
            const [asset,paint]=await Promise.all([import("./core/original-battle-gauge-companion.mjs"),
              import("./core/stock-battle-gauges.mjs")]);
            const pack=await asset.loadOriginalBattleGaugeCompanion();
            if(!asset.isVerifiedOriginalBattleGaugeCompanion(pack))return;
            stagedGauges={pack,create:paint.createStockBattleGauges};
          }
          function newCpuBout(bout,{arcade=false}={}){
            const owners={bout,...(arcade?{}:{loading:{...loading,audio:loading.newAudio()},
              returnAudio:audioApi.createStockCharacterSelectAudio(contents.audio)}),
              introActors:presenter.createStockLiveIntroActors(poses,takes,{getSfxGain}),
              music:runtime.createStockRematchMusic({getMusicGain}),
              roundSound:audioFactory.createLocalRoundAudio(roundBuffers,undefined,{getSfxGain}),
              cpuAudio:arcade?createArcadeJAudio():audioFactory.createLocalRoundAudio({58:narutoEffect.audio.swing,3:narutoEffect.audio.hit},[58,3],{getSfxGain})};
            owners.ko=cpuGroundJKo?{...stagedKo,audio:audioFactory.createLocalRoundAudio(stagedKo.fx.audio,[2218,2216,22,4,1],{getSfxGain})}:null;
            owners.result=assembleResult(owners.roundSound);
            owners.unlock=()=>{
              void owners.returnAudio?.unlock();void owners.loading?.audio.unlock();owners.introActors.unlock();
              owners.music.unlock();owners.roundSound.unlock();owners.cpuAudio.unlock();owners.ko?.audio.unlock();owners.result.unlock();
            };
            owners.dispose=()=>{
              owners.returnAudio?.destroy();owners.loading?.audio.destroy();owners.introActors.dispose();owners.music.dispose();
              owners.roundSound.destroy();owners.cpuAudio.destroy();owners.ko?.audio.destroy();owners.result.dispose();
            };
            return owners;
          }
          rematch={script,freshArcade(){const fresh=newCpuBout(1,{arcade:true});return {...rematch.withClock(null,null,20,fresh),unlock:fresh.unlock,dispose:fresh.dispose};},
          unlock({arcade=false}={}){introActors.unlock();music.unlock();roundSound.unlock();(arcade?arcadeJAudio:cpuFlowAudio)?.unlock();void returnAudio?.unlock();void cpuReturnAudio?.unlock();stagedKo?.audio.unlock();stagedResult?.unlock();},
          dispose(){introActors.dispose();music.dispose();roundSound.destroy();cpuFlowAudio?.destroy();arcadeJAudio?.destroy();cpuReturnAudio?.destroy();stagedKo?.audio.destroy();stagedResult?.dispose();ordinaryPause?.dispose();stagedCpuDash?.dispose();},
          withClock(priorClock,thirdExit=null,entryMode=null,cpuBout=null){return {script,
            open(handoff){
              const initialArcade=entryMode===20,postLocalSeries=entryMode==="post21",initialLocal=entryMode===21,initialCpu=cpuFlow&&!initialLocal&&!postLocalSeries&&!initialArcade;
              if(initialArcade&&(handoff.resources?.p2?.candidate||handoff.resources?.p2?.stageTwo))return candidateIntro.mountStockArcadeCandidateIntro({
                koPack: ["sasuke","sakura"].includes(handoff.resources?.p2?.candidate?.id)?{...(cpuBout?cpuBout.ko:stagedKo),enhancedBackground:handoff.resources.p2.candidate.arcadeSasukeBishaBackground??handoff.resources.p2.candidate.arcadeSakuraBishaBackground}:cpuBout?cpuBout.ko:stagedKo,resultPack:cpuBout?cpuBout.result:stagedResult,winnerArt,
                ...handoff,canvas,ctx,poses,takes,hud,opening,roundBuffers,controls,effect1:effect,effect2:narutoFxModule.isVerifiedOriginalNarutoJ1Fx(narutoEffect)?narutoEffect:null,createFx:player.createFirstJFx,drawTransition:transition.paint,getMusicGain,getSfxGain,
                fightTime:loadStockFightTime(homeStorage),life:handoff.life,
              });
              const completedSeriesExit=thirdExit?.()??null;
              if(thirdExit&&!completedSeriesExit)return false;
              const primary=thirdExit===null&&!postLocalSeries&&!cpuBout;
              const other=cpuBout??(postLocalSeries?postLocal:third);
              const battleCpuAudio=cpuBout?.cpuAudio??(initialArcade?arcadeJAudio:cpuFlowAudio);
              const nextCpuSelectAudio=initialCpu&&cpuSeriesReselect?(cpuBout?.returnAudio??cpuReturnAudio):null;
              if(!primary&&!other)return false;
              const fightIntro=primary?introActors:other.introActors,fightMusic=primary?music:other.music;
              const fightRoundSound=primary?roundSound:other.roundSound;
              const fightKo=initialCpu&&!cpuGroundJKo?null:primary?stagedKo:other.ko,fightResult=initialCpu&&!cpuTimeResult?null:primary?stagedResult:other.result;
              let cpuSelectAudioTransferred=false;
              const returnCpuSeries=(receipt,onBuiltBeforeAudio)=>{
                  const next=newCpuBout((cpuBout?.bout??1)+1);
                  next.completedCpuSeriesExit=receipt;
                  nextCpuSelectAudio.setMusicGain(getMusicGain());
                  nextCpuSelectAudio.setSfxGain(getSfxGain());
                  next.loading.audio.setMusicGain(getMusicGain());
                  const nextFight=rematch.withClock(null,null,null,next);
                  disposePendingCpuBout=next.dispose;
                  try{cpuReturnedBoard=selector.startStockCharacterSelect({canvas,ctx,chrome,contents,assist,map,...publicCpuSelection,
                    audio:nextCpuSelectAudio,mode:22,loading:next.loading,onTrustedSelect(){
                      publicCpuSelection?.onTrustedSelect();next.unlock();
                    },
                    rematch:{...nextFight,open(handoff){
                      return nextFight.open({...handoff,onBuilt(){
                        handoff.onBuilt();
                        cpuReturnedBoard=null;disposePendingCpuBout=null;
                      }});
                    }},
                    onBuiltBeforeAudio(){
                      cpuSelectAudioTransferred=true;
                      onBuiltBeforeAudio();
                    }});
                  }catch(error){
                    if(!cpuSelectAudioTransferred){
                      next.dispose();disposePendingCpuBout=null;nextCpuSelectAudio.destroy();
                    }
                    throw error;
                  }
                  return cpuReturnedBoard;
                };
              const sourceCpuLevel=initialCpu?readStockMissionCpuLevel():null;
              const stageArt=handoff.resources.map;
              const admittedLayers=stageArt.layers.map(layer=>({...layer,image:stageArt.images[layer.assetId]}));
              if(initialCpu&&handoff.resources.p1.candidate){
                if(sourceCpuLevel!==6){
                  showCpuNotice("当前闯关继承的电脑难度尚未接入此对战角色；未使用难度6替代。");
                  if(ordinaryTitleReturn){
                    const back=document.createElement("button");back.type="button";back.className="preview-map-confirm";back.textContent="返回标题";
                    back.addEventListener("click",event=>{if(event.isTrusted){back.remove();ordinaryTitleReturn.go(null);}});
                    status.after(back);
                  }
                  return false;
                }
                const mod=mode22SasukeApi,lane=mod?.createStockMode22SasukePlayer(handoff);if(!lane||!battleCpuAudio)return false;
                const source=lane.entry,p2=handoff.resources.p2,chainMedia=mod.createMode22SasukeChainMedia(source,{getSfxGain}),uMedia=mod.createMode22SasukeUMedia(source,{getSfxGain,steelFist:narutoEffect,slashFx:effect}),dashMedia=mod.createMode22SasukeDashMedia(source,{getSfxGain}),intro=mod.createStockMode22SasukeIntroActors(fightIntro,handoff.resources,handoff.loadingReceipts);
                if(!intro||!chainMedia||!dashMedia||!uMedia)return false;
                const voice=audioFactory.createLocalRoundAudio({50:source.firstJ.sound(50),53:source.firstJ.sound(53),115:source.j3.sound(115),118:source.j3.sound(118),1:source.actor.voice("hurt"),465:source.sound(972),14:source.mode22GuardContact.audio.contact,6:source.mode22GuardBreak.audio},[50,53,115,118,1,465,14,6],{getSfxGain});
                // The real trusted roster/map choice unlocks this fresh bout
                // as well, including passive P1 hurt before its first key.
                if(navigator.userActivation?.hasBeenActive){voice.unlock();chainMedia.unlock();dashMedia.unlock();uMedia.unlock();}
                const unlock=e=>{if(e.isTrusted){voice.unlock();chainMedia.unlock();dashMedia.unlock();uMedia.unlock();}};
                window.addEventListener("keydown",unlock);controls.addEventListener("pointerdown",unlock);
                const liveAction={drawBeforeActors:world=>{dashMedia.drawShadows(world);uMedia.drawShadows(world);},drawActor(world,a){
                  if(a.id==="naruto"&&uMedia.drawReaction(world,a))return true;
                  if(a.id!=="sasuke")return false;
                  const {x,y}=a.anchor??a,facing=a.facing;
                  const frame=a.timeline==="stand"?1:a.visualFrame;
                  const ok=a.timeline==="sasuke-up-j"?source.mode22UpJ.draw(world,frame,x,y,facing):a.timeline==="sasuke-down-j"?source.mode22DownJ.draw(world,frame,x,y,facing,{glow:a.steelBody}):a.timeline==="sasuke-down-u"?source.mode22DownU.draw(world,frame,x,y,facing):a.timeline==="sasuke-up-u"?source.mode22UpU.draw(world,frame,x,y,facing):a.timeline==="sasuke-ground-u"?source.mode22U.draw(world,frame,x,y,facing):a.timeline==="dash"?source.dash.draw(world,{frame,x,y,facing}):a.timeline==="guard"?source.ownGuard.draw(world,frame,x,y,facing):a.timeline==="candidate-j"?(frame>=224?source.j3:frame>=187?source.j2:source.firstJ).draw(world,frame,x,y,facing):
                    ["stand","walk","jump"].includes(a.timeline)?source.movement.draw(world,frame,a.timeline==="stand"?a.visualFrame:a.childFrame??0,x,y,facing):a.timeline==="victory"?source.actor.draw(world,frame,x,y,facing,Math.max(0,(a.childFrame??0)-1)):source.draw(world,{frame,x,y,facing});
                  if(!ok)throw Error("Missing signed Mode22 Sasuke drawing "+frame);return true;
                },find:(id,label,frame,child)=>label==="ko-actor"?fightKo?.cardArt.actor[id].find(r=>r.frame===frame):label==="victory"?winnerArt.find(winnerArt.pack,id,frame,child):reciprocalRole(id,label)?reciprocalModule.findOriginalLocal2pCell(p2.reciprocal,id,label,frame):firstJModule.findOriginalFirstJCell(p2.basic,id,label,frame),
                  image:(id,label)=>label==="ko-actor"?fightKo?.cardArt.images[id]:label==="victory"?winnerArt.pack.images[id]:uMedia.tintedImage(reciprocalRole(id,label)?p2.reciprocal.images[id]:p2.basic.images[id])};
                const fx=()=>player.createFirstJFx({atlas:narutoEffect.atlas,frames:narutoEffect.frames,hitType:2,
                  guardFrames:source.mode22GuardContact.layout.contact,guardAtlas:source.mode22GuardContact.images.contact,guardBreakFrame:source.mode22GuardBreak.read,
                  play:cue=>cue==="contact"?voice.play(14):cue==="break"?voice.play(6):battleCpuAudio.play(cue==="swing"?58:cue==="hit"?3:-1)});
                const freshHud=painter.createLocalDuelHud(hud,{playerId:"sasuke",playerCandidate:source,mode22Resources:handoff.resources,mode22Receipts:handoff.loadingReceipts});
                const livePlay={controls,mode22Sasuke:lane,mode22Chain:chainMedia,mode22U:uMedia,mode22Dash:dashMedia,guardBreak:true,cpuController:lane.cpu,fx:fx(),narutoFx:fx(),
                  mode22Boundary(){showCpuNotice("本场普通佐助的终局尚未接入；可通过暂停菜单返回标题。");},
                  mode22Audio(b,prior){if(b.tick===prior.tick)return;if(b.p1.candidateJ?.soundId)voice.play(b.p1.candidateJ.soundId);if(b.contacts.some(h=>h.target==="p1"&&h.kind==="hit"))voice.play(1);},
                  disposeAudio(){window.removeEventListener("keydown",unlock);controls.removeEventListener("pointerdown",unlock);voice.destroy();chainMedia.dispose();uMedia.dispose();dashMedia.dispose();battleCpuAudio.destroy();}};
                if(fightKo){const controller=fightKo.api.createLocalKoRuntime({...fightKo,mode22Resources:handoff.resources,playMode22SasukeBuffer:()=>voice.play(1),
                    advanceMode22Winner:(a,b,c)=>lane.stepActor(a,b,{}, {...c,mode:22,stage:handoff.resources.map.stage,speedPlus:.5})});
                  livePlay.ko={...controller,drawShine:()=>controller.drawShine(ctx),drawCard:()=>controller.drawCard(ctx)};
                }
                if(fightResult){livePlay.result=fightResult.createStockRematchTimeResult({...fightResult.props,mode:22,resources:handoff.resources,receipts:handoff.loadingReceipts,mode22Sasuke:lane,mode22SasukeVoice:()=>voice.play(465),ko:livePlay.ko,allowCpuGroundJKo:!!livePlay.ko,allowCpuSeriesReselect:!!nextCpuSelectAudio});
                  if(nextCpuSelectAudio)livePlay.onCpuSeriesReturn=returnCpuSeries;
                  livePlay.disposeResultAudio=({preserveCues=false}={})=>{fightResult.dispose({preserveCues});if(!cpuSelectAudioTransferred)nextCpuSelectAudio?.destroy();if(preserveCues)fightKo?.audio.retire();else fightKo?.audio.destroy();};
                }
                if(ordinaryPause)livePlay.pause={assets:ordinaryPause,title:ordinaryTitleReturn,getMusicGain,getSfxGain,touch:true};
                return runtime.startStockRematchIntroPreview({...handoff,canvas,initialCpu:true,allowCpuTimeResult:!!livePlay.result,allowCpuGroundJKo:!!livePlay.ko,cpuBout:cpuBout?.bout??1,completedCpuSeriesExit:cpuBout?.completedCpuSeriesExit,fightTime:loadStockFightTime(homeStorage),introActors:intro,music:fightMusic,narutoJ,play:livePlay,
                  onBuilt(){handoff.onBuilt();showCpuNotice("佐助对鸣人：移动、跳跃、普攻三段、地面防御与瞬步。高级招式和同时倒地分支尚未接入。");},
                  roundUi:{paint:opening.paint,play:fightRoundSound.play,destroy:fightRoundSound.destroy,retire:fightRoundSound.retire},drawTransition:transition.paint,
                  drawHud:s=>freshHud(ctx,s),draw:(camera,fighters,drawEffects,mapVisible,shiftY)=>drawScene(camera,fighters,{imagesByActor:{naruto:p2.walk.images.naruto}},
                    (_atlas,id,label,frame)=>walkModule.findOriginalWalkCell(p2.walk,id,label,frame),
                    {pack:p2.jump,find:jumpModule.findOriginalJumpCell},liveAction,drawEffects,shiftY,mapVisible,{pack:poses,find:visuals.findOriginalIntroActorRow},admittedLayers)});
              }
              const actors={ichigo:handoff.resources.p1.walk,naruto:handoff.resources.p2.walk};
              const freshAtlas={imagesByActor:{ichigo:actors.ichigo.images.ichigo,naruto:actors.naruto.images.naruto}};
              const byId={ichigo:handoff.resources.p1,naruto:handoff.resources.p2};
              const liveJump={pack:{images:{ichigo:byId.ichigo.jump.images.ichigo,naruto:byId.naruto.jump.images.naruto}},
                find:(_pack,id,frame,child)=>jumpModule.findOriginalJumpCell(byId[id].jump,id,frame,child)};
              const ichigoGuard=initialCpu&&homeGuard?byId.ichigo.ichigoGuard:null;
              const groundUPack=initialCpu&&groundUPaintApi?byId.ichigo.ichigoGroundU:null;
              const groundUPainter=groundUPack?groundUPaintApi.createIchigoGroundUPainter(groundUPack):null;
              const zhao3Hurt=(initialCpu||initialArcade)&&fightKo?.cardArt?byId.ichigo.zhao3Hurt:null;
              const skillFx=initialCpu||initialArcade?byId.naruto.zhao3Fx:null;
              const zhao3Floor=initialCpu||initialArcade?byId.ichigo.zhao3Floor:null;
              const zhao3Pack=zhao3Hurt&&skillFx&&zhao3Floor&&zhao3PaintApi?byId.naruto.narutoZhao3:null;
              const liveAction={drawBeforeActors:ctx=>play?.cpuDash?.drawShadows(ctx),drawActor:(ctx,a)=>play?.narutoBisha?.lane?.drawActor(ctx,a)||play?.narutoAirJ?.lane?.drawActor(ctx,a)||play?.narutoGroundU?.lane?.drawActor(ctx,a)||play?.cpuDash?.drawActor(ctx,a)||play?.drawArcadeNarutoChain?.(ctx,a)||play?.drawArcadeNarutoUpJ?.(ctx,a)||zhao3Pack&&zhao3PaintApi.paintNarutoZhao3(ctx,a,zhao3Pack,zhao3Hurt)||groundUPainter?.drawActor(ctx,a),find:(id,label,frame,child)=>label==="ko-actor"?fightKo?.cardArt.actor[id].find(r=>r.frame===frame):
                label==="victory"?winnerArt.find(winnerArt.pack,id,frame,child):
                label==="chain"?j2Module.findOriginalSecondJCell(byId[id].chain,id,frame):
                label==="guard"?(id==="ichigo"?ichigoGuard?.frame(frame):guardModule.findOriginalNarutoGuardCell(byId[id].guard,frame)):
                reciprocalRole(id,label)?reciprocalModule.findOriginalLocal2pCell(byId[id].reciprocal,id,label,frame):
                firstJModule.findOriginalFirstJCell(byId[id].basic,id,label,frame),
                image:(id,label)=>label==="ko-actor"?fightKo?.cardArt.images[id]:label==="victory"?winnerArt.pack.images[id]:label==="chain"?byId[id].chain.images[id]:label==="guard"?(id==="ichigo"?ichigoGuard?.image:byId[id].guard.images[id]):
                reciprocalRole(id,label)?byId[id].reciprocal.images[id]:byId[id].basic.images[id]};
              let play=null;
              if(params.get("rematch-play")==="original"){
                if(initialArcade&&(!stagedCpuDash||!zhao3Pack))return false;
                if(!narutoFxModule.isVerifiedOriginalNarutoJ1Fx(narutoEffect))return false;
                const waitInputs=[[window,"keydown"],[controls,"pointerdown"]];
                const freshGuard=byId.naruto.guard;
                // Use the two already-verified media objects from this bout's loading handoff.
                const breakArt=ichigoGuard&&guardBreakMedia?guardBreakMedia[0]:null;
                const breakAudio=breakArt?{break:guardBreakMedia[1].getOriginalGarraHitAudioBuffer(handoff.resources.garra.hitAudio)}:{};
                if(initialArcade&&!battleCpuAudio?.playIchigo)return false;
                const p1=initialArcade?null:player.createFirstJAudio({...effect.audio,...freshGuard.audio,...breakAudio},waitInputs,ichigoGuard?["KeyJ","KeyS"]:["KeyJ"],volumePrefs?{getSfxGain}:undefined);
                const p2=(initialCpu||initialArcade)&&battleCpuAudio?{
                  play(cue){battleCpuAudio.play(cue==="swing"?58:cue==="hit"?3:-1);},
                  retire:()=>battleCpuAudio.retire(),destroy:()=>battleCpuAudio.destroy(),
                }:player.createFirstJAudio(narutoEffect.audio,waitInputs,["Numpad1"],volumePrefs?{getSfxGain}:undefined);
                play={controls,ichigoGuard:!!ichigoGuard,guardBreak:!!breakArt,fx:player.createFirstJFx({atlas:effect.atlas,frames:effect.frames,
                  guardBreakFrame:breakArt?age=>breakArt.readOriginalGarraEffectFrame(handoff.resources.garra.effects,"hit-type5",age):null,
                  guardFrames:freshGuard.layout.contact,guardAtlas:freshGuard.images.contact,play:initialArcade?battleCpuAudio.playIchigo:p1.play}),
                  narutoFx:player.createFirstJFx({atlas:narutoEffect.atlas,frames:narutoEffect.frames,play:p2.play,hitType:2}),
                  disposeAudio({preserveCues=false}={}){if(preserveCues){p1?.retire();p2.retire();}else{p1?.destroy();p2.destroy();}}};
                if(ordinaryPause&&!initialArcade)play.pause={assets:ordinaryPause,title:ordinaryTitleReturn,getMusicGain,getSfxGain,touch:true};
                if(groundUPainter){
                  const floor=groundUPack.floor,garra=handoff.resources.garra;
                  const guardMedia=homeGuard&&typeof floor?.readGuard==="function"&&!!floor.audio[26];
                  const contactMedia=floor&&guardBreakMedia&&
                    guardBreakMedia[0].isVerifiedOriginalGarraEffects(garra.effects)&&
                    guardBreakMedia[1].isVerifiedOriginalGarraHitAudio(garra.hitAudio)?{
                      readImpact:age=>guardBreakMedia[0].readOriginalGarraEffectFrame(garra.effects,"hit-type5",age),
                      readFloor:floor.readFloor,...(guardMedia?{readGuard:floor.readGuard}:{}),
                    }:null;
                  const guardContact=!!contactMedia&&guardMedia;
                  const buffers=contactMedia?{...groundUPack.action.audio,...floor.audio,
                    6:guardBreakMedia[1].getOriginalGarraHitAudioBuffer(garra.hitAudio)}:groundUPack.action.audio;
                  const guardBreak=guardContact&&!!buffers[6]&&firstJModule.isVerifiedOriginalFirstJPack(byId.naruto.basic);
                  const guardZeroHpBreak=guardBreak&&!!fightKo&&!!fightResult;
                  const guardChipKo=guardZeroHpBreak&&[1,6,16,22].every(id=>!!buffers[id]);
                  play.ichigoGroundU={painter:groundUPainter,mainFloor:homeGuard,contactMedia,guardContact,guardBreak,guardZeroHpBreak,guardChipKo,
                    audio:audioFactory.createLocalRoundAudio(buffers,contactMedia?[1,6,16,22,...(guardContact?[26]:[]),84,87]:[84,87],{getSfxGain})};
                }
                if(initialCpu&&zhao3Pack&&byId.naruto.narutoAirJ){
                  const pack=byId.naruto.narutoAirJ;
                  play.narutoAirJ={pack,audio:audioFactory.createLocalRoundAudio({58:pack.sound},[58],{getSfxGain})};
                }
                if(initialCpu&&zhao3Pack&&byId.naruto.narutoGroundBisha&&byId.naruto.narutoCutIn&&handoff.resources.kon&&handoff.resources.garra){
                  const light=byId.naruto.narutoBishaLightHit;
                  play.narutoBisha=light&&createLocalNarutoBishaPresentation(byId.naruto.narutoGroundBisha,byId.naruto.narutoCutIn,handoff.resources.kon,handoff.resources.garra,light,narutoEffect.audio.hit,getSfxGain);
                }
                if((initialCpu&&zhao3Pack||initialArcade)&&byId.naruto.narutoGroundU){
                  const pack=byId.naruto.narutoGroundU,raw=pack.sound;
                  // SWF StartSound #296 inPoint 2800 is in 44.1kHz units.
                  const cue=initialArcade?new OfflineAudioContext(1,1,raw.sampleRate).createBuffer(1,raw.length-1400,raw.sampleRate):raw;
                  if(initialArcade)cue.copyToChannel(raw.getChannelData(0).subarray(1400),0);
                  const audio=audioFactory.createLocalRoundAudio({296:cue,27:effect.audio.hit},[296,27],{getSfxGain});
                  play.narutoGroundU={pack,audio,fx:player.createFirstJFx({atlas:effect.atlas,frames:effect.frames,play:cue=>{if(cue==="hit")audio.play(27);}})};
                }
                if(zhao3Pack){
                  const ids=[58,84,115],buffers=Object.fromEntries(ids.map(id=>[id,zhao3Pack.sound(id)]));
                  play.narutoZhao3={pack:zhao3Pack,breakfall:zhao3Hurt.breakfall,floorPack:zhao3Floor,floorAudio:audioFactory.createLocalRoundAudio(zhao3Floor.audio,[16,22],{getSfxGain}),fxPack:skillFx,fxAudio:audioFactory.createLocalRoundAudio(skillFx.audio,[2,6,9,26,27,31],{getSfxGain}),audio:audioFactory.createLocalRoundAudio({...buffers,...zhao3Hurt.audio},[...ids,2,...(zhao3Hurt.breakfall?[485,495]:[])],{getSfxGain})};
                }
                if(initialCpu&&stagedCpuDash)play.cpuDash=stagedCpuDash.create({getSfxGain});
                if(initialArcade){
                  play.arcadeNarutoChain=byId.naruto.narutoChain;play.arcadeNarutoJ4=byId.naruto.narutoJ4;
                  const j3Sounds=play.arcadeNarutoChain?.sounds(167),j4Sounds=play.arcadeNarutoJ4?.sounds(200);if(j3Sounds?.length!==2||j4Sounds?.length!==2||[...j3Sounds,...j4Sounds].some(s=>!s))return false;
                  play.arcadeNarutoChainAudio=audioFactory.createLocalRoundAudio({84:j3Sounds[0],115:j3Sounds[1],20084:j4Sounds[0],200115:j4Sounds[1]},[84,115,20084,200115],{getSfxGain});
                  play.arcadeNarutoJumpFx=byId.naruto.arcadeJumpFx;if(!play.arcadeNarutoJumpFx)return false;
                  play.arcadeNarutoJumpAudio=audioFactory.createLocalRoundAudio(play.arcadeNarutoJumpFx.audio,[7,17],{getSfxGain});
                  play.arcadeNarutoUpJ=byId.naruto.narutoUpJ;play.arcadeIchigoHurtVoice=byId.ichigo.arcadeIchigoHurtVoice;if(!play.arcadeNarutoUpJ||!play.arcadeIchigoHurtVoice)return false;
                  const upJBuffers={};
                  for(const [symbol,first,last] of [[737,290,327],[236,1,34],[249,1,40]])for(let f=first;f<=last;f++)
                    play.arcadeNarutoUpJ.sounds(symbol,f).forEach((buffer,i)=>{upJBuffers[symbol+"-"+f+"-"+i]=buffer;});
                  for(const id of play.arcadeIchigoHurtVoice.order)upJBuffers["voice-"+id]=play.arcadeIchigoHurtVoice.audio[id];
                  play.arcadeNarutoUpJAudio=audioFactory.createLocalRoundAudio(upJBuffers,Object.keys(upJBuffers),{getSfxGain});
                  play.cpuDash=stagedCpuDash.create({getSfxGain,resources:handoff.resources,receipts:handoff.loadingReceipts});
                  play.cpuController=arcadeLevel1.createArcadeFirstStageContact({mission:handoff.resources.mission,map:handoff.resources.map,narutoZhao3:!!zhao3Pack,chain:play.arcadeNarutoChain,j4Pack:play.arcadeNarutoJ4,upJ:play.arcadeNarutoUpJ,groundU:play.narutoGroundU?.pack,jumpPack:byId.naruto.jump,jumpFx:play.arcadeNarutoJumpFx});
                  if(!play.cpuDash||!play.cpuController)return false;
                }
                if(initialCpu&&cpuFlowApi){if(sourceCpuLevel!==6)return false;play.cpuTrial=cpuFlowApi.createStockCpuOpeningTrial();}
                if(initialCpu&&cpuContinuousApi)play.cpuController=cpuContinuousApi.createStockCpuLiveNeutral({level:sourceCpuLevel,narutoZhao3:!!zhao3Pack,narutoGroundU:!!play.narutoGroundU,narutoAirJ:!!play.narutoAirJ,narutoGroundBisha:!!play.narutoBisha,guardTarget:!!ichigoGuard,ordinaryAssist:!!stagedGarra&&!!ichigoGuard,ordinaryGroundDash:!!stagedCpuDash,groundedJump:cpuGroundedJump,groundUGuard:play.ichigoGroundU?.guardContact===true,groundUGuardBreak:play.ichigoGroundU?.guardBreak===true,groundUGuardZeroHpBreak:play.ichigoGroundU?.guardZeroHpBreak===true,groundUGuardLethal:play.ichigoGroundU?.guardChipKo===true});
                if(fightKo){
                  const controller=fightKo.api.createLocalKoRuntime({...fightKo,getsuga:play.ichigoGroundU?.guardChipKo===true?play.ichigoGroundU:null});
                  play.ko={...controller,drawShine:()=>controller.drawShine(ctx),drawCard:()=>controller.drawCard(ctx)};
                }
                if(primary&&returnAudio&&!initialCpu)play.onSeriesReturn=onBuiltBeforeAudio=>{
                  let exit=null;
                  if(volumePrefs){returnAudio.setMusicGain(getMusicGain());returnAudio.setSfxGain(getSfxGain());}
                  if(postLocal)postLocal.loading.audio.setMusicGain(getMusicGain());
                  return selector.startStockCharacterSelect({
                    canvas,ctx,chrome,contents,assist,map,audio:returnAudio,...publicLocalSelection,
                    onBuiltBeforeAudio(){exit=onBuiltBeforeAudio();},
                    ...(postLocal?{loading:postLocal.loading,rematch:rematch.withClock(null,()=>exit,"post21"),
                      onTrustedSelect(){postLocal.introActors.unlock();postLocal.music.unlock();postLocal.roundSound.unlock();
                        postLocal.ko?.audio.unlock();postLocal.result?.unlock();void postLocal.loading.audio.unlock();}}:
                      third?{loading:third.loading,rematch:rematch.withClock(priorClock,()=>exit),
                      onTrustedSelect(){third.introActors.unlock();third.music.unlock();third.roundSound.unlock();third.ko?.audio.unlock();third.result?.unlock();void third.loading.audio.unlock();}}:{}),
                  });
                };
                if(nextCpuSelectAudio)play.onCpuSeriesReturn=returnCpuSeries;
                if(fightResult){
                  const cpuArcadeActor=initialArcade?runtime.createArcadeFirstStageActor(handoff.resources.mission):null;
                  play.result=fightResult.createStockRematchTimeResult({...fightResult.props,mode:initialArcade?20:initialCpu?22:21,mission:initialArcade?handoff.resources.mission:null,
                    arcadeActors:initialArcade?(id,pos)=>cpuArcadeActor(id,pos):null,ko:play.ko,allowCpuGroundJKo:initialCpu&&cpuGroundJKo,allowCpuGetsugaChipKo:initialCpu&&play.ichigoGroundU?.guardChipKo===true,allowCpuSeriesReselect:!!nextCpuSelectAudio,returnSelector:primary&&!!returnAudio&&!initialCpu,allowLocalKoClockExit:initialLocal&&localKoReopen});
                  play.disposeResultAudio=({preserveCues=false}={})=>{
                    fightResult.dispose({preserveCues});
                    if(!cpuSelectAudioTransferred)nextCpuSelectAudio?.destroy();
                    if(preserveCues)fightKo?.audio.retire();else fightKo?.audio.destroy();
                  };
                }
                if(initialCpu&&stagedKon){
                  const k=handoff.resources.kon;
                  const konRuntime=stagedKon.createLocalStockKonRuntime(k.actor,k.audio,k.effects,
                    {guard:true,power:true,buffPack:k.buff,getSfxGain,leftRoof:prepareCpu,independent:!!stagedGarra});
                  play.assistants={konRuntime};
                  if(stagedGarra){
                    const garraRuntime=makeOrdinaryGarra(handoff.resources.garra);
                    play.assistants={independent:true,konRuntime,garraRuntime,drawShine:()=>garraRuntime.drawShines(ctx)};
                  }
                  play.assistGaugeOnly=true;
                }else if((initialLocal||postLocalSeries)&&stagedGarra){
                  const [kon]=stagedGarra,{kon:k,garra:g}=handoff.resources;
                  const konRuntime=kon.createLocalStockKonRuntime(k.actor,k.audio,k.effects,
                    {guard:true,power:true,buffPack:k.buff,getSfxGain,independent:true});
                  const garraRuntime=makeOrdinaryGarra(g);
                  play.assistants={independent:true,konRuntime,garraRuntime,drawShine:()=>garraRuntime.drawShines(ctx)};
                }else if(primary&&stagedAssists){
                  const [kon,garra,hitAudio,fx,common]=stagedAssists;
                  const {kon:k,garra:g}=handoff.resources;
                  const konRuntime=kon.createLocalStockKonRuntime(k.actor,k.audio,k.effects,{guard:true,power:true,buffPack:k.buff});
                  const garraRuntime=garra.createLocalStockGarraRuntime({art:g.actor,audioPack:g.audio,
                    hitAudio:hitAudio.createStockGarraHitAudio(g.hitAudio),visual:{read(kind,age){
                      return kind==="flash"?common.readOriginalKonEffectFrame(g.common,"flash",age):
                        fx.readOriginalGarraEffectFrame(g.effects,kind==="portal"?"naruto-portal":"hit-type5",age);
                    }}});
                  play.assistants={konRuntime,garraRuntime,drawShine:()=>garraRuntime.drawShines(ctx)};
                }
                if(!initialArcade&&(primary||initialCpu&&stagedKon||postLocalSeries&&stagedGarra)&&stagedGauges){
                  const gauges=stagedGauges.create(hud,stagedGauges.pack,{assists:["kon","garra"],comicTypes:[0,1]});
                  if(!gauges)return false;
                  play.gauges=gauges;play.drawGauges=hideQi=>{
                    const qi=hideQi||gauges.drawQi(ctx),energy=gauges.drawEnergy(ctx);
                    return qi&&energy;
                  };
                }
              }
              const freshHud=painter.createLocalDuelHud(hud);
              return runtime.startStockRematchIntroPreview({...handoff,...(prepareLocal&&homeGuard?{onBuilt(){
                handoff.onBuilt();showCpuNotice("双人对战：双方可移动、跳跃和普通攻击；P1 可召唤魂，P2 可召唤我爱罗。");
              }}:{}),...(initialCpu&&homeGuard?{onBuilt(){
                handoff.onBuilt();
                showCpuNotice([
                  "移动、跳跃、普攻；O 或「援」召唤魂。",
                  ichigoGuard?"地面长按 S 或「防」可挡正面普攻。":"本场防御素材未就绪。",
                  groundUPainter?"地面站定按 U 或点「技」释放月牙，可击中主地面中央面向一护、站立或走动的鸣人。":"本场月牙素材未就绪。",
                  play?.ichigoGroundU?.guardBreak?"鸣人正面挡月牙时，体力不足会破防；击倒命中未接入。":
                    play?.ichigoGroundU?.guardContact?"近身正面的普通格挡已接入；破防和击倒命中未接入。":
                    groundUPainter?"防御中和击倒命中未接入。":"",
                  "爆气暂未接入。",
                ].join(""));
              }}:{}),canvas,priorClock,completedSeriesExit,initialCpu,initialLocal,initialArcade,postLocalSeries,fightTime:homeGuard&&(initialArcade||initialCpu)?loadStockFightTime(homeStorage):60,allowLocalKoClockExit:localKoReopen,allowCpuTimeResult:initialCpu&&cpuTimeResult,allowCpuGroundJKo:initialCpu&&cpuGroundJKo,cpuBout:cpuBout?.bout??1,completedCpuSeriesExit:cpuBout?.completedCpuSeriesExit,introActors:fightIntro,music:fightMusic,narutoJ,
                roundUi:{paint:opening.paint,play:fightRoundSound.play,destroy:fightRoundSound.destroy,retire:fightRoundSound.retire},drawTransition:transition.paint,play,
                drawHud:s=>freshHud(ctx,s),
                draw:(camera,fighters,drawEffects,mapVisible,shiftY,drawBack)=>drawScene(camera,fighters,freshAtlas,
                  (_atlas,id,label,frame)=>walkModule.findOriginalWalkCell(actors[id],id,label,frame),liveJump,liveAction,drawEffects,shiftY,mapVisible,
                  {pack:poses,find:visuals.findOriginalIntroActorRow},admittedLayers,drawBack),
              });
            },
          };}};
        }
        selection={contentsAudio:contents.audio,...(prepareCpu&&rematch?{arcadeIntro:{...rematch.withClock(null,null,20),
          unlock:()=>rematch.unlock({arcade:true}),fresh:()=>rematch.freshArcade()}}:{}),unlock:()=>{void audio.unlock();void loading?.audio.unlock();rematch?.unlock();},
          dispose(){audio.destroy();loading?.audio.destroy();rematch?.dispose();},
          open:({priorClock,verifiedSeries,onBuiltBeforeAudio,requestedMode,preparedContext}={})=>{
            const mode=cpuCold&&requestedMode===21?21:cpuFlow?22:21;
            if(volumePrefs){audio.setMusicGain?.(getMusicGain());audio.setSfxGain?.(getSfxGain());loading?.audio.setMusicGain?.(getMusicGain());}
            if(preparedContext)void audio.unlock({preparedContext});
            return selector.startStockCharacterSelect({canvas,ctx,chrome,contents,audio,assist,map,loading,onBuiltBeforeAudio,...publicCpuSelection,...publicLocalSelection,
              ...(preparedContext?{onTrustedSelect(){publicCpuSelection?.onTrustedSelect();if(preparedContext){preparedContext=null;selection.unlock();}}}:{}),
              mode,rematch:mode===22?rematch?.withClock(null):cpuCold&&requestedMode===21?rematch?.withClock(null,null,21):verifiedSeries?rematch?.withClock(priorClock):null});
          }};

      }
      if(preparing)return selection;
      if(cpuTitle){
        if(!selection)return notReady();
        const [media,title,audioApi]=await Promise.all([import("./core/original-stock-title-menu.mjs"),
          import("./core/stock-title-menu-preview.mjs"),import("./core/stock-character-select-audio.mjs")]);
        const signed=await media.loadOriginalStockTitleMenu();
        if(!media.isVerifiedOriginalStockTitleMenu(signed))return notReady();
        let cold=null,settingsPack=null;
        if(cpuCold){
          ctx.fillStyle="#000";ctx.fillRect(0,0,800,600);
          const launch=await import("./core/original-stock-first-launch.mjs");
          const settingsMedia=await import("./core/original-stock-settings.mjs");
          [cold,settingsPack]=await Promise.all([launch.loadOriginalStockFirstLaunch(),settingsMedia.loadOriginalStockSettings()]);
          if(!launch.isVerifiedStockFirstLaunch(cold)){signed.dispose();settingsPack?.dispose();return notReady();}
        }
        const selectAudio=selection.contentsAudio;
        const titleAudio=settingsPack ? (await import("./core/stock-settings-audio.mjs")).createStockSettingsAudio({
          back:settingsPack.back,op:signed.voices.music,2214:signed.voices.opener,223:selectAudio[223],224:selectAudio[224],
        }) : audioApi.createStockCharacterSelectAudio({music:signed.voices.music,2214:signed.voices.opener,
          223:selectAudio[223],224:selectAudio[224]},{acceptedCueIds:[2214,223,224]});
        delete canvas.dataset.originalMap;
        title.startStockTitleMenuPreview({canvas,ctx,pack:signed,audio:titleAudio,unlockNext:selection.unlock,
          openCpu:selection.open,touch:params.get("touch-menu")==="original",cold,settingsPack,volumePrefs,allowLocal2P:cpuCold});
        return;
      }
      if(cpuFlow){
        if(!selection)return;
        const start=document.querySelector("[data-round-start]");
        if(!start)return;
        start.hidden=false;
        let boarded=null;
        start.addEventListener("click",e=>{
          if(!e.isTrusted||boarded)return;
          selection.unlock();boarded=selection.open();start.hidden=true;
        });
        window.addEventListener("pagehide",e=>{
          if(!e.persisted&&!window.bvnLocalDuelEvidence)boarded?.dispose();
        });
        return;
      }
      let cpuOpeningTrial=null;
      if(params.get("cpu-opening-trial")==="original"){
        if(!opening||!narutoJ||!narutoFx||konRuntime||garraRuntime||selection)return;
        const cpu=await import("./core/stock-cpu-opening-trial.mjs");
        cpuOpeningTrial=cpu.createStockCpuOpeningTrial();
      }
      const paintHud = painter.createLocalDuelHud(hud);
      host.startLocalDuelPreview({ controls, fx, narutoFx, narutoJ, opening, ending, victory, transition, koRuntime,konRuntime,garraRuntime,
        selection,stockJumpFx,cpuOpeningTrial,
        continueTimeoutContact:params.get("timeout-contact")==="original"&&params.get("timeout-world")==="original"&&!!ending&&!konRuntime&&!garraRuntime,
        continueOrdinaryTimeout:params.get("timeout-world")==="original"&&!!ending&&!konRuntime&&!garraRuntime,stopFightAudio:()=>{for(const bus of fightAudio)bus.destroy?.();},
        startButton: document.querySelector("[data-round-start]"),
        drawHud: state => paintHud(ctx, state),
        draw: (camera, roster, drawEffect,mapVisible) => drawScene(camera, roster, atlas, walkModule.findOriginalWalkCell,
          { pack: jump, find: jumpModule.findOriginalJumpCell }, {
            find: (id, label, frame, child) => label === "ko-actor" ? koArt.actor[id].find(r=>r.frame===frame) :
              label === "victory" ? winnerArt.find(winnerArt.pack,id,frame,child) :
              label === "chain" ? j2Module.findOriginalSecondJCell(j2,id,frame) :
              label === "guard" ? guardModule.findOriginalNarutoGuardCell(guard,frame) :
              reciprocalRole(id,label) ? reciprocalModule.findOriginalLocal2pCell(reciprocalArt,id,label,frame) :
                firstJModule.findOriginalFirstJCell(basic,id,label,frame),
            image: (id, label) => label === "ko-actor" ? koArt.images[id] :
              label === "victory" ? winnerArt.pack.images[id] :
              label === "chain" ? j2.images[id] : label === "guard" ? guard.images.naruto :
              reciprocalRole(id,label) ? reciprocalArt.images[id] : basic.images[id],
          }, drawEffect, koRuntime?.shiftY()??garraRuntime?.shiftY()??0,mapVisible),
      });
      return;
    }
    if (mode === "first-j" || mode === "j-chain") {
      const range = params.get("range") ?? "close";
      if (range !== "close" && range !== "miss") return;
      const [combatPackModule, hostModule, action] = await Promise.all([
        import("./core/original-first-j-pack.mjs"), import("./core/first-j-preview.mjs"),
        import("./core/stock-j-action.mjs"),
      ]);
      const combatPack = await combatPackModule.loadOriginalFirstJPack({ expectedManifestSha256: FIRST_J_MANIFEST_SHA256 });
      if (!combatPackModule.isVerifiedOriginalFirstJPack(combatPack)) return;
      let chain = null, secondArt = null, guard = null, guardArt = null;
      const scenario = params.get("scenario") ?? "chain";
      if (mode === "j-chain" && scenario === "chain") {
        const [actionJ2, packJ2, hitsJ2] = await Promise.all([
          import("./core/stock-j-chain-action.mjs"), import("./core/original-second-j-pack.mjs"),
          import("./core/stock-second-j.mjs"),
        ]);
        const secondPack = await packJ2.loadOriginalSecondJPack({ expectedManifestSha256: SECOND_J_MANIFEST_SHA256 });
        if (!packJ2.isVerifiedOriginalSecondJPack(secondPack)) return;
        chain = { ...actionJ2, resolveSecondJ: hitsJ2.resolveStockSecondJContact };
        secondArt = { pack: secondPack, find: packJ2.findOriginalSecondJCell };
      } else if (mode === "j-chain" && scenario === "guard") {
        if (!GUARD_MANIFEST_SHA256 || !FIRST_J_FX_MANIFEST_SHA256) return;
        const [guardLoader, guardCore] = await Promise.all([
          import("./core/original-naruto-guard-pack.mjs"), import("./core/stock-guard.mjs"),
        ]);
        const guardPack = await guardLoader.loadOriginalNarutoGuardPack({ expectedManifestSha256: GUARD_MANIFEST_SHA256 });
        if (!guardLoader.isVerifiedOriginalNarutoGuardPack(guardPack)) return;
        guard = guardCore;
        guardArt = { pack: guardPack, find: guardLoader.findOriginalNarutoGuardCell };
      } else if (mode === "j-chain") return;
      const controls = document.querySelector("#attack-controls");
      let fx;
      if (FIRST_J_FX_MANIFEST_SHA256) {
        const [fxAssets, player] = await Promise.all([
          import("./core/original-first-j-fx.mjs"), import("./core/first-j-fx-playback.mjs"),
        ]);
        const verified = await fxAssets.loadOriginalFirstJFx({ expectedManifestSha256: FIRST_J_FX_MANIFEST_SHA256 });
        if (verified.state === "verified") {
          const audio = player.createFirstJAudio({ ...verified.audio, ...guardArt?.pack.audio }, [[window, "keydown"], [controls, "pointerdown"]]);
          fx = player.createFirstJFx({ atlas: verified.atlas, frames: verified.frames, guardFrames: guardArt?.pack.layout.contact, guardAtlas: guardArt?.pack.images.contact, play: audio.play });
        }
      }
      if (guard && !fx) return;
      hostModule.startFirstJPreview({ range, action, controls, fx, chain, guard,
        hpOutput: document.querySelector("#attack-target-hp"),
        draw: (camera, roster, drawEffect) => drawScene(camera, roster, atlas, walkModule.findOriginalWalkCell, null,
          {
            find: (id, label, frame) => label === "chain" ? secondArt.find(secondArt.pack, id, frame) :
              label === "guard" ? guardArt.find(guardArt.pack, frame) : combatPackModule.findOriginalFirstJCell(combatPack, id, label, frame),
            image: (id, label) => label === "chain" ? secondArt.pack.images[id] : label === "guard" ? guardArt.pack.images.naruto : combatPack.images[id],
          }, drawEffect),
      });
      return;
    }
    let jumpArt = null;
    let jumpAdapter = null;
    if (mode === "jump") {
      const [jumpModule, bridge] = await Promise.all([
        import("./core/original-jump-pack.mjs"), import("./core/jump-preview-state.mjs"),
      ]);
      const jumpPack = await jumpModule.loadOriginalJumpPack({ expectedManifestSha256: JUMP_MANIFEST_SHA256 });
      if (!jumpModule.isVerifiedOriginalJumpPack(jumpPack)) return;
      jumpArt = { pack: jumpPack, find: jumpModule.findOriginalJumpCell };
      jumpAdapter = bridge;
    }
    inputModule.startWalkPreview({
      camera, controls: document.querySelector("#walk-controls"), ...walkCore, jumpAdapter,
      draw: (camera, roster) => drawScene(camera, roster, atlas, walkModule.findOriginalWalkCell, jumpArt),
    });
  } catch {
    if(preparing)return;
    // A missing add-on is not a missing static scene.
    document.querySelector("#walk-controls").hidden = true;
    document.querySelector("#attack-controls").hidden = true;
    document.querySelector("#local-duel-controls").hidden = true;
  }
  }
}

preview().catch(notReady);
