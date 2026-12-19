import { createBattleCamera, stepBattleCamera } from "./core/game-camera.mjs";
import { XIANSHI_STAGE } from "./core/xianshi-stage.mjs";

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

function notReady() {
  canvas.hidden = true;
  canvas.dataset.assetState = "not-ready";
  status.hidden = false;
  status.textContent = "原版现世画面尚未通过校验，暂不显示预览。";
}

async function preview({carriedTitleAudio=null}={}) {
  if (!VERIFIED_MANIFEST_SHA256) return notReady();
  const [{ loadOriginalAssetPack }, { paintStagePlanes }] = await Promise.all([
    import("./core/original-pack.mjs"), import("./core/stage-paint.mjs"),
  ]);
  const pack = await loadOriginalAssetPack({ expectedManifestSha256: VERIFIED_MANIFEST_SHA256 });
  if (pack.state !== "verified") {carriedTitleAudio?.destroy();return notReady();}

  const stage = XIANSHI_STAGE;
  const fighters = [
    { id: "ichigo", anchor: stage.p1pos, facing: 1 },
    { id: "naruto", anchor: stage.p2pos, facing: -1 },
  ];
  const params = new URLSearchParams(location.search);
  const mode = params.get("mode");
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
  const layers = pack.layout.stage.map(layer => ({ ...layer, image: pack.images[layer.assetId] }));
  const ctx = canvas.getContext("2d");
  if (!ctx) return notReady();
  function drawScene(camera, roster, atlas = null, findCell = null, jumpArt = null, firstJArt = null, drawEffect = null, shiftY = 0,mapVisible=true,introArt=null,sceneLayers=layers) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    try {
      if(!mapVisible){ctx.fillStyle="#000";ctx.fillRect(0,0,canvas.width,canvas.height);}
      if (shiftY) ctx.translate(0,shiftY);
      paintStagePlanes(ctx, {
      camera,layers:sceneLayers,mapBottom:stage.bottom,mapVisible,
      drawActors(world) {
        for (const fighter of roster) {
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
  if(mode==="training-title"||mode==="training-load"||mode==="training-fight"){
    const [titleMedia,titleHost,selectChrome,selectContents,selector,audioFactory,assistMedia,assistState,selectPaint,
      mapChrome,mapMedia,mapState,mapPaint]=await Promise.all([
      import("./core/original-stock-title-menu.mjs"),import("./core/stock-title-menu-preview.mjs"),
      import("./core/original-character-select.mjs"),import("./core/original-selection-contents.mjs"),
      import("./core/local-character-select-preview.mjs"),import("./core/stock-character-select-audio.mjs"),
      import("./core/original-assist-selection-contents.mjs"),import("./core/stock-assist-select-state.mjs"),
      import("./core/stock-character-select-paint.mjs"),import("./core/original-map-select-chrome.mjs"),
      import("./core/original-map-selection-contents.mjs"),import("./core/stock-map-select-state.mjs"),
      import("./core/stock-map-selection-paint.mjs"),
    ]);
    const [titlePack,chrome,contents,mapSkins,maps]=await Promise.all([
      titleMedia.loadOriginalStockTitleMenu(),selectChrome.loadOriginalCharacterSelect(),
      selectContents.loadOriginalSelectionContents(),mapChrome.loadOriginalMapSelectChrome(),
      mapMedia.loadOriginalMapSelectionContents(),
    ]);
    const assistants=selectContents.isVerifiedOriginalSelectionContents(contents)?
      await assistMedia.loadOriginalAssistSelectionContents(contents):null;
    let loading=null,training=null,preparedReturnAudio=null,titleAudioAdopted=false;
    const sceneLifecycle=new AbortController();
    const dispose=()=>{sceneLifecycle.abort();if(!titleAudioAdopted)carriedTitleAudio?.destroy();preparedReturnAudio?.destroy();training?.dispose();loading?.dispose();for(const p of [pack,chrome,contents,mapSkins,maps,assistants])p?.dispose?.();};
    if(!titleMedia.isVerifiedOriginalStockTitleMenu(titlePack)||!selectChrome.isVerifiedOriginalCharacterSelect(chrome)||
       !selectContents.isVerifiedOriginalSelectionContents(contents)||!assistMedia.isVerifiedOriginalAssistSelectionContents(assistants)||
       !mapChrome.isVerifiedOriginalMapSelectChrome(mapSkins)||!mapMedia.isVerifiedOriginalMapSelectionContents(maps)){
      titlePack?.dispose();dispose();return notReady();
    }
    if(mode!=="training-title"){
      const loader=await import("./core/original-training-loading-boundary.mjs");
      loading=await loader.loadOriginalTrainingLoadingBoundary(ctx);
      if(!loading){titlePack.dispose();dispose();return notReady();}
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
      const volumePrefs=()=>volume.loadStockVolumePrefs(()=>globalThis.localStorage);
      const getMusicGain=()=>volumePrefs().bgmVolume,getSfxGain=()=>volumePrefs().soundVolume;
      let pause=null;
      if(params.get("training-pause")==="original"){
        const [loader,audio,moveList,painter,controller]=await Promise.all([
          import("./core/original-stock-practice-pause.mjs"),import("./core/original-stock-practice-pause-audio.mjs"),
          import("./core/original-stock-practice-move-list.mjs"),import("./core/stock-practice-pause-paint.mjs"),
          import("./core/stock-training-pause-controller.mjs"),
        ]);
        const [pack,voices,moveListPack]=await Promise.all([loader.loadOriginalStockPracticePause(),
          audio.loadOriginalStockPracticePauseAudio(),moveList.loadOriginalStockPracticeMoveList()]);
        if(!loader.isVerifiedOriginalStockPracticePause(pack)||!voices||!moveList.isVerifiedOriginalStockPracticeMoveList(moveListPack)){
          for(const p of [hudPack,ichigoFx,narutoFx,pack,moveListPack])p?.dispose?.();titlePack.dispose();dispose();return notReady();
        }
        let confirm=null;
        if(params.get("training-return")==="original"){
          const [asset,view]=await Promise.all([
            import("./core/original-stock-practice-title-confirm.mjs"),import("./core/stock-practice-title-confirm-paint.mjs"),
          ]);
          const titleConfirmPack=await asset.loadOriginalStockPracticeTitleConfirm();
          if(!asset.isVerifiedOriginalStockPracticeTitleConfirm(titleConfirmPack)){
            for(const p of [hudPack,ichigoFx,narutoFx,pack,moveListPack,titleConfirmPack])p?.dispose?.();
            titlePack.dispose();dispose();return notReady();
          }
          confirm={pack:titleConfirmPack,paint:view.paintStockPracticeTitleConfirm,
            unlockTitleMusic(e){if(e?.isTrusted)void preparedReturnAudio?.unlock();},
            startTitleMusic(){
              preparedReturnAudio?.setMusicGain(getMusicGain());preparedReturnAudio?.setSfxGain(getSfxGain());
              preparedReturnAudio?.start();
            },
            returnToTitle(){
              const carriedTitleAudio=preparedReturnAudio;preparedReturnAudio=null;
              board?.dispose();dispose();
              ctx.clearRect(0,0,800,600);ctx.fillStyle="#000";ctx.fillRect(0,0,800,600);
              void preview({carriedTitleAudio}).catch(()=>{carriedTitleAudio?.destroy();notReady();});
            }};
        }
        pause={pack,voices:voices.audio,moveListPack,confirm,touch:params.get("touch-menu")==="original",
          paint:painter.paintStockPracticePause,create:controller.createStockTrainingPauseController,
          dispose(){pack.dispose();moveListPack.dispose();confirm?.pack.dispose();}};
      }
      if(pause?.confirm)preparedReturnAudio=audioFactory.createStockCharacterSelectAudio({
        music:titlePack.voices.music,2214:titlePack.voices.opener,223:contents.audio[223],224:contents.audio[224],
      },{acceptedCueIds:[2214,223,224]});
      let kon=null,garra=null,assistHud=null;
      const sequentialAssists=params.get("training-assists")==="sequential";
      const wantsKon=params.get("training-kon")==="original",wantsGarra=params.get("training-garra")==="original";
      if((wantsKon&&wantsGarra)||(sequentialAssists&&(wantsKon||wantsGarra))){
        for(const p of [hudPack,ichigoFx,narutoFx,pause])p?.dispose?.();titlePack.dispose();dispose();return notReady();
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
      const narutoGuard=params.get("training-guard")==="original",showAssists=params.get("training-fz")==="original";
      const dashMode=params.get("training-ground-dash");
      const dashSeat=dashMode==="original-p1"?1:dashMode==="original-p2"?2:null;
      const hitstopPause=params.get("training-hitstop-pause")==="original";
      const dashShadow=params.get("training-dash-shadow")==="original";
      if((dashMode!==null&&(!dashSeat||kon||garra||narutoGuard||hitstopPause))||(dashShadow&&!dashSeat)){
        for(const p of [hudPack,ichigoFx,narutoFx,pause])p?.dispose?.();titlePack.dispose();dispose();return notReady();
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
          for(const p of [hudPack,ichigoFx,narutoFx,pause,companion])p?.dispose?.();titlePack.dispose();dispose();return notReady();
        }
        assistHud={painter:art,stamina,dispose:()=>companion.dispose()};
      }
      if(hitstopPause&&(!pause||kon||garra)||narutoGuard&&(kon||garra)){
        for(const p of [hudPack,ichigoFx,narutoFx,pause,assistHud])p?.dispose?.();titlePack.dispose();dispose();return notReady();
      }
      let groundDash=null;
      if(dashSeat){
        const [actor,fx,input]=await Promise.all([
          import("./core/stock-ground-dash-art.mjs"),import("./core/stock-ground-dash-fx.mjs"),
          import("./core/stock-training-dash-controls.mjs"),
        ]);
        const [art,effects]=await Promise.all([actor.loadOriginalStockGroundDashArt(),fx.loadOriginalStockGroundDashFx()]);
        if(!actor.isVerifiedOriginalStockGroundDashArt(art)||!effects){
          for(const p of [hudPack,ichigoFx,narutoFx,pause,assistHud,art,effects])p?.dispose?.();titlePack.dispose();dispose();return notReady();
        }
        const [shadowClock,shadowPaint]=dashShadow?await Promise.all([
          import("./core/stock-ground-dash-shadow.mjs"),import("./core/stock-ground-dash-shadow-paint.mjs"),
        ]):[null,null];
        groundDash={seat:dashSeat,art,effects,find:actor.findOriginalStockGroundDashCell,
          createShadow:shadowClock?.createStockGroundDashShadow,
          createShadowPainter:shadowPaint?.createStockGroundDashShadowPainter,
          createFx:fx.createStockGroundDashFx,install:input.installStockTrainingDashControls,
          dispose(){art.dispose?.();effects.dispose?.();}};
      }
      training=host.createStockTrainingFightPreview({controls:document.querySelector("#local-duel-controls"),
        hudPack,ichigoFx,narutoFx,getMusicGain,getSfxGain,pause,kon,garra,assistHud,sequentialAssists,hitstopPause,narutoGuard,groundDash});
      if(!training){for(const p of [hudPack,ichigoFx,narutoFx,pause,assistHud,groundDash])p?.dispose?.();titlePack.dispose();dispose();return notReady();}
    }
    const assist={contents:assistants,create:assistState.createStockAssistSelect,update:assistState.updateStockAssistSelect,
      draw:selectPaint.drawStockCharacterSelect};
    const map={chrome:mapSkins,contents:maps,create:mapState.createStockMapSelect,update:mapState.updateStockMapSelect,
      draw:mapPaint.drawStockMapSelection,hitTest:mapPaint.hitTestStockMapSelection};
    const selectionAudio=audioFactory.createStockCharacterSelectAudio(contents.audio);
    const titleAudio=carriedTitleAudio??audioFactory.createStockCharacterSelectAudio({music:titlePack.voices.music,2214:titlePack.voices.opener,
      223:contents.audio[223],224:contents.audio[224]},{acceptedCueIds:[2214,223,224]});
    let board=null;
    delete canvas.dataset.originalMap;
    const initialImage=await titlePack.request("enter",0);
    if(!initialImage){titlePack.dispose();selectionAudio.destroy();titleAudio.destroy();dispose();return notReady();}
    titleHost.startStockTitleMenuPreview({canvas,ctx,pack:titlePack,audio:titleAudio,touch:params.get("touch-menu")==="original",
      allowTraining:true,allowCpu:false,reentrant:true,initialImage,initialMusicStarted:!!carriedTitleAudio,unlockNext(){void selectionAudio.unlock();void loading?.audio.unlock();void training?.unlock();},openCpu({requestedMode,onBuiltBeforeAudio}){
        if(requestedMode!==40||board)return false;
        board=selector.startStockCharacterSelect({canvas,ctx,chrome,contents,assist,map,loading,audio:selectionAudio,
          mode:40,training,onBuiltBeforeAudio,onTrustedSelect:loading?()=>{void loading.audio.unlock();void training?.unlock();}:null});
        return true;
      }});
    titleAudioAdopted=true;
    window.addEventListener("pagehide",e=>{
      if(e.persisted)return;
      if(board)board.dispose();else selectionAudio.destroy();
      dispose();
    },{signal:sceneLifecycle.signal});
    return;
  }
  const cpuCold=mode==="cpu-cold";
  const volumeApi=cpuCold?await import("./core/stock-volume-prefs.mjs"):null;
  const storage=()=>globalThis.localStorage;
  let currentVolumes=volumeApi?.loadStockVolumePrefs(storage)??{soundVolume:.7,bgmVolume:.7};
  const getSfxGain=()=>currentVolumes.soundVolume, getMusicGain=()=>currentVolumes.bgmVolume;
  const volumePrefs=volumeApi?{
    read:()=>currentVolumes,
    apply:values=>{
      currentVolumes=volumeApi.validateStockVolumePrefs(values);
      volumeApi.saveStockVolumePrefs(storage,currentVolumes);
    },
  }:null;
  const cpuTitle=mode==="cpu-title"||cpuCold;
  const cpuFlow=mode==="cpu-flow"||cpuTitle;
  const localKoReopen=cpuCold&&params.get("local-ko-reopen")==="original";
  const localSeriesReopen=cpuCold&&(localKoReopen||params.get("local-series-reopen")==="original");
  const freshLocalSeries=cpuCold&&(localSeriesReopen||params.get("local-series")==="original");
  const freshLocalResults=cpuCold&&(freshLocalSeries||params.get("local-results")==="original");
  if(freshLocalSeries)params.set("rematch-return","original");
  if(freshLocalResults)for(const key of ["rematch-ko","rematch-results","rematch-win-marks"])params.set(key,"original");
  if(cpuFlow)for(const key of ["opening","result","select","assist","map","loading","loading-resources","loading-kon",
    "loading-garra","loading-xianshi","loading-bgm","rematch-intro","rematch-play"])params.set(key,"original");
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
      const sounds = player.createFirstJAudio({ ...effect.audio, ...guard.audio },
        [[window, "keydown"], [controls, "pointerdown"]],
        params.get("kon-guard")==="original"?["KeyJ","KeyO"]:["KeyJ"]);
      const fightAudio=[sounds];
      const fx = player.createFirstJFx({ atlas: effect.atlas, frames: effect.frames,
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
      if (reciprocalModule.isVerifiedOriginalLocal2pPack(reciprocalArt) &&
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
      if(params.get("rematch-gauges")==="original"&&params.get("rematch-assists")!=="original")return;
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
        const [chrome,contents]=await Promise.all([chromeApi.loadOriginalCharacterSelect(),contentsApi.loadOriginalSelectionContents()]);
        if(!chromeApi.isVerifiedOriginalCharacterSelect(chrome)||!contentsApi.isVerifiedOriginalSelectionContents(contents))return;
        let assist=null,map=null,loading=null;
        if(params.get("assist")==="original"){
          const [packApi,stateApi,paintApi]=await Promise.all([
            import("./core/original-assist-selection-contents.mjs"),import("./core/stock-assist-select-state.mjs"),
            import("./core/stock-character-select-paint.mjs"),
          ]);
          const pack=await packApi.loadOriginalAssistSelectionContents(contents);
          if(!packApi.isVerifiedOriginalAssistSelectionContents(pack))return;
          assist={contents:pack,create:stateApi.createStockAssistSelect,update:stateApi.updateStockAssistSelect,
            draw:paintApi.drawStockCharacterSelect};
        }
        if(params.get("map")==="original"){
          const [chromeApi,mapApi,stateApi,paintApi]=await Promise.all([
            import("./core/original-map-select-chrome.mjs"),import("./core/original-map-selection-contents.mjs"),
            import("./core/stock-map-select-state.mjs"),import("./core/stock-map-selection-paint.mjs"),
          ]);
          const [chrome,pack]=await Promise.all([chromeApi.loadOriginalMapSelectChrome(),mapApi.loadOriginalMapSelectionContents()]);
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
            loading.resources={create:executor.createStockLoadingFighterExecutor,load:actor.loadOriginalMode21FighterPacks};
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
          const cpuFlowApi=cpuFlow?await import("./core/stock-cpu-opening-trial.mjs"):null;
          const cpuFlowAudio=cpuFlow?audioFactory.createLocalRoundAudio({58:narutoEffect.audio.swing,3:narutoEffect.audio.hit},[58,3],volumePrefs?{getSfxGain}:undefined):null;
          const thirdResults=params.get("rematch-third-results")==="original";
          let stagedResult=null,stagedKo=null;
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
            const makeResult=async roundOwner=>{
              let paintWinMarks=null,winMarkPack=null;
              if(params.get("rematch-win-marks")==="original"){
                const marks=await import("./core/original-battle-win-marks.mjs");
                const pack=await marks.loadOriginalBattleWinMarks();
                if(!pack)return null;
                winMarkPack=pack;
                paintWinMarks=marks.createOriginalBattleWinMarkPainter(ctx,pack);
              }
              const r=audioFactory.createLocalRoundAudio(resultBuffers,[190,193],volumePrefs?{getSfxGain}:undefined),w=audioFactory.createLocalRoundAudio(winnerBuffers,[535,679],volumePrefs?{getSfxGain}:undefined);
              return {...api,unlock(){r.unlock();w.unlock();},dispose({preserveCues=false}={}){
                if(preserveCues){r.retire();w.retire();}else{r.destroy();w.destroy();}
                winMarkPack?.dispose();
              },props:{ending:{...ending,play:r.play},victory:{...victory,play:w.play},transition,
                paintWinMarks,roundUi:{paint:opening.paint,play:roundOwner.play}}};
            };
            stagedResult=await makeResult(roundSound);
            if(!stagedResult)return;
            if(postLocal){postLocal.result=await makeResult(postLocal.roundSound);if(!postLocal.result)return;}
            if(thirdResults){
              third.result=await makeResult(third.roundSound);
              if(!third.result)return;
            }
          }
          const stagedAssists=params.get("rematch-assists")==="original"?await Promise.all([
            import("./core/local-stock-kon-runtime.mjs"),import("./core/local-stock-garra-runtime.mjs"),
            import("./core/stock-garra-hit-audio.mjs"),import("./core/original-garra-effects.mjs"),import("./core/original-kon-effects.mjs"),
          ]):null;
          let stagedGauges=null;
          if(params.get("rematch-gauges")==="original"){
            const [asset,paint]=await Promise.all([import("./core/original-battle-gauge-companion.mjs"),
              import("./core/stock-battle-gauges.mjs")]);
            const pack=await asset.loadOriginalBattleGaugeCompanion();
            if(!asset.isVerifiedOriginalBattleGaugeCompanion(pack))return;
            stagedGauges={pack,create:paint.createStockBattleGauges};
          }
          rematch={script,unlock(){introActors.unlock();music.unlock();roundSound.unlock();cpuFlowAudio?.unlock();void returnAudio?.unlock();stagedKo?.audio.unlock();stagedResult?.unlock();},withClock(priorClock,thirdExit=null,entryMode=null){return {script,
            open(handoff){
              const postLocalSeries=entryMode==="post21",initialLocal=entryMode===21,initialCpu=cpuFlow&&!initialLocal&&!postLocalSeries;
              const completedSeriesExit=thirdExit?.()??null;
              if(thirdExit&&!completedSeriesExit)return false;
              const primary=thirdExit===null&&!postLocalSeries;
              const other=postLocalSeries?postLocal:third;
              if(!primary&&!other)return false;
              const fightIntro=primary?introActors:other.introActors,fightMusic=primary?music:other.music;
              const fightRoundSound=primary?roundSound:other.roundSound;
              const fightKo=initialCpu?null:primary?stagedKo:other.ko,fightResult=initialCpu?null:primary?stagedResult:other.result;
              const stageArt=handoff.resources.map;
              const admittedLayers=stageArt.layers.map(layer=>({...layer,image:stageArt.images[layer.assetId]}));
              const actors={ichigo:handoff.resources.p1.walk,naruto:handoff.resources.p2.walk};
              const freshAtlas={imagesByActor:{ichigo:actors.ichigo.images.ichigo,naruto:actors.naruto.images.naruto}};
              const byId={ichigo:handoff.resources.p1,naruto:handoff.resources.p2};
              const liveJump={pack:{images:{ichigo:byId.ichigo.jump.images.ichigo,naruto:byId.naruto.jump.images.naruto}},
                find:(_pack,id,frame,child)=>jumpModule.findOriginalJumpCell(byId[id].jump,id,frame,child)};
              const liveAction={find:(id,label,frame,child)=>label==="ko-actor"?fightKo?.cardArt.actor[id].find(r=>r.frame===frame):
                label==="victory"?winnerArt.find(winnerArt.pack,id,frame,child):
                label==="chain"?j2Module.findOriginalSecondJCell(byId[id].chain,id,frame):
                label==="guard"?guardModule.findOriginalNarutoGuardCell(byId[id].guard,frame):
                reciprocalRole(id,label)?reciprocalModule.findOriginalLocal2pCell(byId[id].reciprocal,id,label,frame):
                firstJModule.findOriginalFirstJCell(byId[id].basic,id,label,frame),
                image:(id,label)=>label==="ko-actor"?fightKo?.cardArt.images[id]:label==="victory"?winnerArt.pack.images[id]:label==="chain"?byId[id].chain.images[id]:label==="guard"?byId[id].guard.images[id]:
                reciprocalRole(id,label)?byId[id].reciprocal.images[id]:byId[id].basic.images[id]};
              let play=null;
              if(params.get("rematch-play")==="original"){
                if(!narutoFxModule.isVerifiedOriginalNarutoJ1Fx(narutoEffect))return false;
                const waitInputs=[[window,"keydown"],[controls,"pointerdown"]];
                const freshGuard=byId.naruto.guard;
                const p1=player.createFirstJAudio({...effect.audio,...freshGuard.audio},waitInputs,["KeyJ"],volumePrefs?{getSfxGain}:undefined);
                const p2=initialCpu&&cpuFlowAudio?{
                  play(cue){cpuFlowAudio.play(cue==="swing"?58:cue==="hit"?3:-1);},
                  retire:()=>cpuFlowAudio.retire(),destroy:()=>cpuFlowAudio.destroy(),
                }:player.createFirstJAudio(narutoEffect.audio,waitInputs,["Numpad1"],volumePrefs?{getSfxGain}:undefined);
                play={controls,fx:player.createFirstJFx({atlas:effect.atlas,frames:effect.frames,
                  guardFrames:freshGuard.layout.contact,guardAtlas:freshGuard.images.contact,play:p1.play}),
                  narutoFx:player.createFirstJFx({atlas:narutoEffect.atlas,frames:narutoEffect.frames,play:p2.play,hitType:2}),
                  disposeAudio({preserveCues=false}={}){if(preserveCues){p1.retire();p2.retire();}else{p1.destroy();p2.destroy();}}};
                if(initialCpu&&cpuFlowApi)play.cpuTrial=cpuFlowApi.createStockCpuOpeningTrial();
                if(fightKo){
                  const controller=fightKo.api.createLocalKoRuntime(fightKo);
                  play.ko={...controller,drawShine:()=>controller.drawShine(ctx),drawCard:()=>controller.drawCard(ctx)};
                }
                if(primary&&returnAudio&&!initialCpu)play.onSeriesReturn=onBuiltBeforeAudio=>{
                  let exit=null;
                  if(volumePrefs){returnAudio.setMusicGain(getMusicGain());returnAudio.setSfxGain(getSfxGain());}
                  if(postLocal)postLocal.loading.audio.setMusicGain(getMusicGain());
                  return selector.startStockCharacterSelect({
                    canvas,ctx,chrome,contents,assist,map,audio:returnAudio,
                    onBuiltBeforeAudio(){exit=onBuiltBeforeAudio();},
                    ...(postLocal?{loading:postLocal.loading,rematch:rematch.withClock(null,()=>exit,"post21"),
                      onTrustedSelect(){postLocal.introActors.unlock();postLocal.music.unlock();postLocal.roundSound.unlock();
                        postLocal.ko?.audio.unlock();postLocal.result?.unlock();void postLocal.loading.audio.unlock();}}:
                      third?{loading:third.loading,rematch:rematch.withClock(priorClock,()=>exit),
                      onTrustedSelect(){third.introActors.unlock();third.music.unlock();third.roundSound.unlock();third.ko?.audio.unlock();third.result?.unlock();void third.loading.audio.unlock();}}:{}),
                  });
                };
                if(fightResult){
                  play.result=fightResult.createStockRematchTimeResult({...fightResult.props,ko:play.ko,returnSelector:primary&&!!returnAudio&&!initialCpu,allowLocalKoClockExit:initialLocal&&localKoReopen});
                  play.disposeResultAudio=({preserveCues=false}={})=>{
                    fightResult.dispose({preserveCues});
                    if(preserveCues)fightKo?.audio.retire();else fightKo?.audio.destroy();
                  };
                }
                if(primary&&stagedAssists){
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
                if(primary&&stagedGauges){
                  const gauges=stagedGauges.create(hud,stagedGauges.pack,{assists:["kon","garra"],comicTypes:[0,1]});
                  if(!gauges)return false;
                  play.gauges=gauges;play.drawGauges=hideQi=>{
                    const qi=hideQi||gauges.drawQi(ctx),energy=gauges.drawEnergy(ctx);
                    return qi&&energy;
                  };
                }
              }
              const freshHud=painter.createLocalDuelHud(hud);
              return runtime.startStockRematchIntroPreview({...handoff,canvas,priorClock,completedSeriesExit,initialCpu,initialLocal,postLocalSeries,allowLocalKoClockExit:localKoReopen,introActors:fightIntro,music:fightMusic,narutoJ,
                roundUi:{paint:opening.paint,play:fightRoundSound.play,destroy:fightRoundSound.destroy,retire:fightRoundSound.retire},drawTransition:transition.paint,play,
                drawHud:s=>freshHud(ctx,s),
                draw:(camera,fighters,drawEffects,mapVisible,shiftY)=>drawScene(camera,fighters,freshAtlas,
                  (_atlas,id,label,frame)=>walkModule.findOriginalWalkCell(actors[id],id,label,frame),liveJump,liveAction,drawEffects,shiftY,mapVisible,
                  {pack:poses,find:visuals.findOriginalIntroActorRow},admittedLayers),
              });
            },
          };}};
        }
        selection={contentsAudio:contents.audio,unlock:()=>{void audio.unlock();void loading?.audio.unlock();rematch?.unlock();},
          open:({priorClock,verifiedSeries,onBuiltBeforeAudio,requestedMode}={})=>{
            const mode=cpuCold&&requestedMode===21?21:cpuFlow?22:21;
            if(volumePrefs){audio.setMusicGain?.(getMusicGain());audio.setSfxGain?.(getSfxGain());loading?.audio.setMusicGain?.(getMusicGain());}
            return selector.startStockCharacterSelect({canvas,ctx,chrome,contents,audio,assist,map,loading,onBuiltBeforeAudio,
              mode,rematch:mode===22?rematch?.withClock(null):cpuCold&&requestedMode===21?rematch?.withClock(null,null,21):verifiedSeries?rematch?.withClock(priorClock):null});
          }};

      }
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
    // A missing add-on is not a missing static scene.
    document.querySelector("#walk-controls").hidden = true;
    document.querySelector("#attack-controls").hidden = true;
    document.querySelector("#local-duel-controls").hidden = true;
  }
}

preview().catch(notReady);
