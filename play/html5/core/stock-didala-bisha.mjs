// Didala #524 ground bisha F478–570: bs F501–538 and bs2 F539–545.
// doBisha uses FighterMain.useQi(100); endBisha at F500 resumes the world without Qi cost.
import {isOriginalDidalaBisha} from "./original-stock-didala.mjs";
import {hasDidalaGroundChainGrant} from "./stock-didala-first-j.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";

const F = Object.freeze, live = new WeakMap();
const own = (pack, s) => (live.set(s, pack), F(s));
const box = r => r && ({left: r.x, top: r.y, right: r.x + r.width, bottom: r.y + r.height});
const vo = (id, power, hitType, hurtTime, hurtType) =>
  F({id, power, hitType, hitx: 12, hity: 0, hurtTime, hurtType, isBreakDef: false, isBisha: true});
export const DIDALA_GROUND_BISHA_HIT = Object.freeze({
  bs: vo("bs", 20, 2, 500, 0),
  bs2: vo("bs2", 100, 7, 0, 1),
});
// speed = 10 in #524 MainTimeline.frame2; movePercent(1.4, 0) sets raw vx = 14 * direct, damping 0.
const DASH_VX = 14;

export const isDidalaBishaClock = (pack, s) => !!s && isOriginalDidalaBisha(pack) && live.get(s) === pack;

export function enterDidalaBisha(pack, a, input, {enabled = true, x = a?.x} = {}) {
  if (!enabled || !isOriginalDidalaBisha(pack) || input?.super !== true || input.up || input.down) return null;
  if (a?.id !== "didala" || a.actorSymbol !== 524 || a.slot !== "p2" || !a.alive || !a.grounded || a.inAir ||
      !Number.isFinite(a.qi) || a.qi < 100 || ![1, -1].includes(a.facing) || ![x, a.y].every(Number.isFinite)) return null;
  const ordinary = a.active === "move" && a.actionState === 0 && (a.pose === "idle" || a.pose === "walk");
  const chain = a.active === "candidate-j" && a.candidateJ?.frame === a.frame &&
    hasDidalaGroundChainGrant(a.candidateJ, "ground-bisha");
  if (!ordinary && !chain) return null;
  return own(pack, {
    x, y: a.y, facing: a.facing, from: chain ? a.candidateJ.actionLabel : a.pose,
    frame: 478, pose: "bisha", actionLabel: "必杀", actionState: 12,
    qi: a.qi - 100, qiDelta: -100, vecX: 0, vecY: 0, dampingX: 0, dampingY: 0,
    casterOnly: false, cutInStart: false, cutInEnd: false, shadow: false,
    bodyWarm: !!pack.bodyArea(478, x, a.y, a.facing), cues: F([]),
  });
}

export function stepDidalaBisha(pack, s, {
  animation = false, worldRan = true, paused = false, constrainedX = s?.x, speedPlus = STOCK_WALK_SPEED_PLUS,
} = {}) {
  if (!isDidalaBishaClock(pack, s) || s.pose !== "bisha") throw new TypeError("Expected active Didala ground bisha");
  if (paused || !worldRan && !s.casterOnly) return s;
  if (!Number.isFinite(constrainedX)) throw new TypeError("Invalid Didala bisha stage x");
  // BaseGameSprite.renderVelocity moves before renderAnimate runs the frame callback.
  const x = constrainedX + (s.casterOnly ? 0 : s.vecX * speedPlus);
  const n = {...s, x, qiDelta: 0, cutInStart: false, cutInEnd: false, cues: F([])};
  if (animation) {
    const f = ++n.frame;
    if (typeof pack.soundCues === "function") n.cues = pack.soundCues(f);
    switch (f) {
      case 481: n.casterOnly = true; n.cutInStart = true; break;
      case 500: n.casterOnly = false; n.cutInEnd = true; break;
      case 501: n.vecX = DASH_VX * n.facing; n.vecY = 0; n.dampingX = 0; n.dampingY = 0; n.shadow = true; break;
      case 539: n.vecX = 0; n.vecY = 0; n.shadow = false; break; // stopMove() + endShadow()
      case 546: n.actionState = 40; break; // endAct()
      case 570: Object.assign(n, {pose: "idle", frame: 1, actionLabel: "站立", actionState: 0, vecX: 0, vecY: 0}); break;
    }
    n.cues = F([...n.cues]);
    n.bodyWarm = n.pose !== "idle" && !!pack.bodyArea(n.frame, n.x, n.y, n.facing);
  }
  return own(pack, n);
}

export function readDidalaBishaHitVO(pack, s) {
  if (!isDidalaBishaClock(pack, s) || s.pose !== "bisha" || s.casterOnly) return null;
  const label = pack.attackLabel(s.frame);
  return label === "bsatm" ? DIDALA_GROUND_BISHA_HIT.bs : label === "bs2atm" ? DIDALA_GROUND_BISHA_HIT.bs2 : null;
}

export function sampleDidalaBishaContact(pack, s, a, targetBody) {
  if (!isDidalaBishaClock(pack, s) || s.pose !== "bisha" || s.casterOnly || s.frame !== a.frame || !targetBody) return null;
  const hitVO = readDidalaBishaHitVO(pack, s);
  if (!hitVO) return null;
  const area = pack.attackArea(s.frame, a.x, a.y, a.facing);
  const rect = area && stockSecondJIntersection(box(area), box(targetBody));
  return rect ? F({frame: s.frame, rect, hitVO, didalaBisha: true}) : null;
}
