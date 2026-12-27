import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
// Original stable top HUD painter: #112 mirrored HP components and #132
// real timer symbol/digits. No textual or generated art fallback.
const n = v => Math.max(0, Math.min(1, v));
const blend = (old, target, fall, rise, threshold) =>
  Math.abs(target - old) <= threshold ? target : old + (target - old) * (old > target ? fall : rise);

import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {isOriginalArcadeCandidateEntry,isOriginalMode22SasukePlayerEntry} from "./original-arcade-candidate-entry.mjs";
import {ownsStockTeamSwapReceipt} from "./stock-team-battle-world.mjs";
import {ownsStockTeamReadyReceipt} from "./stock-team-loading.mjs";
import {isVerifiedOriginalStockRukiaHudPortrait} from "./original-stock-rukia-hud-portrait.mjs";
export function createLocalDuelHud(pack,{candidate=null,playerId="ichigo",playerCandidate=null,opponentId="naruto",opponentFace=null,playerFace=null,teamResources=null,teamSwap=null,mode22Resources=null,mode22Receipts=null}={}) {
  const mode22Player=mode22Resources?.mode===22&&ownsStockBattleLoadingReceipts(mode22Resources,mode22Receipts)&&mode22Resources.p1.candidate===playerCandidate&&isOriginalMode22SasukePlayerEntry(playerCandidate)&&playerId==="sasuke"&&opponentId==="naruto";
  if(playerCandidate!==null&&(!mode22Player&&!isOriginalArcadeCandidateEntry(playerCandidate)&&!isOriginalArcadeSecondFighter(playerCandidate)||playerId!==playerCandidate.id))throw TypeError("Verified HUD player candidate required");
  const teamNaruto=playerId==="naruto"&&["ichigo","naruto"].includes(opponentId)&&ownsStockTeamReadyReceipt(teamResources,teamResources?.receipt)&&(teamResources.teams.every((t,i)=>t[0].id===[playerId,opponentId][i])||ownsStockTeamSwapReceipt(teamSwap,teamResources)&&teamSwap.active[0]===playerId&&teamSwap.active[1]===opponentId);
  if(playerFace&&!isVerifiedOriginalStockRukiaHudPortrait(playerFace,playerId))throw TypeError("Signed player portrait required");
  if(!playerFace&&!playerCandidate&&!["naruto","ichigo"].includes(playerId)||playerId==="naruto"&&!candidate&&!teamNaruto)throw TypeError("Verified original HUD player required");
  if(opponentFace&&!isVerifiedOriginalStockRukiaHudPortrait(opponentFace,opponentId))throw TypeError("Signed opponent portrait required");
  if(!opponentFace&&!candidate&&!(["naruto","ichigo"].includes(opponentId)))throw TypeError("Verified original HUD base opponent required");
  if(candidate!==null&&!isOriginalArcadeCandidateEntry(candidate)&&!isOriginalArcadeSecondFighter(candidate))throw TypeError("Verified HUD opponent required");
  if (pack?.state !== "verified" || !pack.manifest?.assets || !pack.images) {
    throw new TypeError("An authenticated original HUD pack is required");
  }
  const { layout } = pack.manifest;
  const assets = new Map(pack.manifest.assets.map(a => [a.id, a]));
  if (layout?.screen?.width !== 800 || layout?.screen?.height !== 600 || layout.stableHpbarFrame !== 25) {
    throw new TypeError("Expected steady source 800 × 600 local battle HUD");
  }
  const h = layout.health, t = layout.timer;
  const gauge = [{ live: 1, trailing: 1 }, { live: 1, trailing: 1 }];
  let lastWorld = 0;
  // The original #113 alpha mask clips the portrait back and role face.
  // Build the layer once on a transparent surface, then mirror the result
  // with the corresponding original frame edge.
  const portraitLayers = new Map();
  if (typeof OffscreenCanvas === "function") {
    for (const id of [playerId, candidate?.id??opponentId]) {
      const canvas = new OffscreenCanvas(110, 70);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not compose authentic HUD masks");
      const margin = 3;
      for (const idKey of ["portrait-back", "portrait-" + id, "portrait-mask"]) {
        const actorCandidate=[candidate,playerCandidate].find(c=>c&&idKey==="portrait-"+c.id);
        const useCandidate=Boolean(actorCandidate),rukiaFace=idKey==="portrait-"+playerId&&playerFace||idKey==="portrait-"+opponentId&&opponentFace;
        // All role faces use the original unshifted facebar slot inside #113.
        const a=useCandidate||rukiaFace?{origin:{x:0,y:0}}:assets.get(idKey),image=rukiaFace?rukiaFace.image:useCandidate?actorCandidate.face("bar"):pack.images[idKey];
        if (!a || !image) throw new Error("Missing HUD portrait layer: " + idKey);
        ctx.globalCompositeOperation = idKey === "portrait-mask" ? "destination-in" : "source-over";
        ctx.drawImage(image, a.origin.x + margin, a.origin.y + margin);
      }
      portraitLayers.set(id, { canvas, margin });
    }
  }

  return function drawHud(ctx, state) {
    const draws = [];
    for (let step = lastWorld; step < state.tick; step++) {
      for (const [seat, a] of [state.p1, state.p2].entries()) {
        const goal = n(a.hp / (a.hpMax ?? 1000));
        const g = gauge[seat];
        g.live = blend(g.live, goal, h.liveFallBlend, h.liveRiseBlend, h.snapThreshold);
        g.trailing = blend(g.trailing, goal, h.trailingFallBlend, h.trailingRiseBlend, h.snapThreshold);
      }
    }
    lastWorld = state.tick;
    const paint = (id, offset = null, scaleX = 1) => {
      const asset = assets.get(id), image = pack.images[id];
      if (!asset || !image) throw new Error("Missing authenticated original HUD asset: " + id);
      ctx.save();
      try {
        if (offset) ctx.translate(offset.x, offset.y);
        if (scaleX !== 1) ctx.scale(scaleX, 1);
        ctx.drawImage(image, 0, 0, asset.width, asset.height,
          asset.origin.x, asset.origin.y, asset.width, asset.height);
      } finally { ctx.restore(); }
      draws.push(Object.freeze({ id, atlasWidth: asset.width, atlasHeight: asset.height,
        sx: 0, sy: 0, sw: asset.width, sh: asset.height }));
    };
    const place = (point, fn) => {
      ctx.save();
      try {
        ctx.translate(point.x, point.y);
        if ((point.scaleX ?? 1) !== 1) ctx.scale(point.scaleX, 1);
        fn();
      } finally { ctx.restore(); }
    };

    for (const [seat, anchor] of h.anchors.entries()) {
      place(anchor, () => {
        paint("hp-track");
        paint("hp-trailing", h.fillOffset, gauge[seat].trailing);
        paint("hp-live", h.fillOffset, gauge[seat].live);
        paint("hp-border");
      });
    }
    for (const [seat, point] of layout.portraits.anchors.entries()) {
      const id = seat === 0 ? state.p1.id : state.p2.id;
      const layer = portraitLayers.get(id);
      if (layer) place(point, () => {
        ctx.drawImage(layer.canvas, -layer.margin, -layer.margin);
        paint(layout.portraits.unmaskedTopLayer);
      });
    }
    for (const wing of t.wings) place(wing, () => paint("timer-wing"));
    paint(t.back, t.anchor);
    const clock = state.clock.snapshot().displayTime;
    if (clock == null) {
      paint("timer-infinite", { x: t.anchor.x + t.infiniteOffset.x, y: t.anchor.y + t.infiniteOffset.y });
    } else {
      const digits = String(Math.max(0, clock)).padStart(t.minDigits, "0");
      for (const [i, digit] of [...digits].entries()) {
        paint(t.digits[Number(digit)], { x: t.firstDigit.x + i * t.advance, y: t.firstDigit.y });
      }
    }
    return Object.freeze({ source: "BVN 3.3", verified: true, frames: Object.freeze([25]),
      p1Hp: state.p1.hp, p2Hp: state.p2.hp, time: clock, draws: Object.freeze(draws) });
  };
}
