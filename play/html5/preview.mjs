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

async function preview() {
  if (!VERIFIED_MANIFEST_SHA256) return notReady();
  const [{ loadOriginalAssetPack }, { paintStagePlanes }] = await Promise.all([
    import("./core/original-pack.mjs"), import("./core/stage-paint.mjs"),
  ]);
  const pack = await loadOriginalAssetPack({ expectedManifestSha256: VERIFIED_MANIFEST_SHA256 });
  if (pack.state !== "verified") return notReady();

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
  const layers = pack.layout.stage.map(layer => ({ ...layer, image: pack.images[layer.assetId] }));
  const ctx = canvas.getContext("2d");
  if (!ctx) return notReady();
  function drawScene(camera, roster, atlas = null, findCell = null, jumpArt = null, firstJArt = null, drawEffect = null, shiftY = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    try {
      if (shiftY) ctx.translate(0,shiftY);
      paintStagePlanes(ctx, {
      camera, layers, mapBottom: stage.bottom,
      drawActors(world) {
        for (const fighter of roster) {
          const { id, facing } = fighter;
          const anchor = fighter.anchor ?? fighter;
          const staticCell = pack.layout.fighters[id];
          const inJump = fighter.timeline === "jump";
          const inFirstJ = ["attack", "hurt", "chain", "guard", "victory", "ko-actor"].includes(fighter.timeline);
          const cell = inJump ? jumpArt?.find(jumpArt.pack, id, fighter.visualFrame, fighter.childFrame ?? 0) :
            inFirstJ ? firstJArt?.find(id, fighter.timeline, fighter.visualFrame, fighter.childFrame ?? 0) :
            atlas ? findCell(atlas, id, fighter.timeline, fighter.visualFrame) : staticCell;
          if (!cell) throw new Error("Missing verified native actor frame");
          world.save();
          try {
            world.translate(anchor.x, anchor.y);
            world.scale(facing, 1);
            if (atlas) {
              const image = inJump ? jumpArt.pack.images[id] : inFirstJ ? firstJArt.image(id, fighter.timeline) : atlas.images[id];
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
  drawScene(camera, fighters);

  canvas.dataset.source = "bvn-3.3";
  canvas.dataset.assetState = "ready";
  canvas.dataset.renderer = "native-html5";
  canvas.dataset.originalMap = "xianshi";
  canvas.dataset.originalAssets = "verified";
  canvas.dataset.renderReady = "true";
  Object.defineProperty(window, "bvnPreviewEvidence", {
    value: Object.freeze({ renderer: "canvas2d", scene: "xianshi", reference: "BVN 3.3",
      fighters: Object.freeze(fighters.map(f => f.id)), scope: "standing-scene" }),
    writable: false, configurable: false,
  });
  status.hidden = true;
  canvas.hidden = false;
  const params = new URLSearchParams(location.search);
  const mode = params.get("mode");
  if (!WALK_MANIFEST_SHA256 || !["first-j", "j-chain", "walk", "jump", "local-duel"].includes(mode)) return;
  if (mode === "jump" && !JUMP_MANIFEST_SHA256) return;
  try {
    const [walkModule, inputModule, walkCore] = await Promise.all([
      import("./core/original-walk-pack.mjs"), import("./core/walk-preview.mjs"), import("./core/stock-walk.mjs"),
    ]);
    const atlas = await walkModule.loadOriginalWalkPack({ expectedManifestSha256: WALK_MANIFEST_SHA256 });
    if (!walkModule.isVerifiedOriginalWalkPack(atlas)) return;
    if (mode === "local-duel") {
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
        [[window, "keydown"], [controls, "pointerdown"]]);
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
          [[window, "keydown"], [controls, "pointerdown"]], ["Numpad1"]);
        narutoFx = player.createFirstJFx({ atlas: narutoEffect.atlas, frames: narutoEffect.frames,
          play: audio.play, hitType: 2 });
      }
      const reciprocalRole = (id,label) => (id === "naruto" && label === "attack") ||
        (id === "ichigo" && label === "hurt");
      let opening = null, ending = null, victory = null, winnerArt = null, transition = null;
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
        opening = { core, paint: m.createRoundOpeningPaint(ctx, visual, visuals.findOriginalRoundOpeningRow),
          ...audioApi.createLocalRoundAudio(audio.audio) };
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
        ending = { core, paint: m.createRoundResultPaint(ctx, visual, visuals.findOriginalRoundResultRow),
          ...audioApi.createLocalRoundAudio(audio.audio, [190,193]) };
        const [winVisual, winAudio, pose, camera] = await Promise.all([
          import("./core/original-winner-actors.mjs"), import("./core/original-winner-audio.mjs"),
          import("./core/stock-winner-pose.mjs"), import("./core/stock-settlement-stage.mjs"),
        ]);
        const [winArt, winVoice] = await Promise.all([
          winVisual.loadOriginalWinnerActors({ expectedManifestSha256: WINNER_ACTORS_SHA256 }),
          winAudio.loadOriginalWinnerAudio({ expectedManifestSha256: WINNER_AUDIO_SHA256 }),
        ]);
        if (winVisual.isVerifiedOriginalWinnerActors(winArt) && winAudio.isVerifiedOriginalWinnerAudio(winVoice)) {
          winnerArt = { pack: winArt, find: winVisual.findOriginalWinnerActorRow };
          victory = { pose, camera, ...audioApi.createLocalRoundAudio(winVoice.audio,[535,679]) };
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
        const control = runtime.createLocalKoRuntime({fx:effectMedia,cardArt,audio});
        koRuntime = {...control,drawShine:()=>control.drawShine(ctx),drawCard:()=>control.drawCard(ctx)};
      }
      const paintHud = painter.createLocalDuelHud(hud);
      host.startLocalDuelPreview({ controls, fx, narutoFx, narutoJ, opening, ending, victory, transition, koRuntime,
        startButton: document.querySelector("[data-round-start]"),
        drawHud: state => paintHud(ctx, state),
        draw: (camera, roster, drawEffect) => drawScene(camera, roster, atlas, walkModule.findOriginalWalkCell,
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
          }, drawEffect, koRuntime?.shiftY() ?? 0),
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
