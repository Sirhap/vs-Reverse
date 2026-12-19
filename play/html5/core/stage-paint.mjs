// Original composition: GameState.as:77–82,135–157,261–276;
// MapMain.as:146–180,280–358. Source frames and actor getArea() rectangles
// are supplied by the host. No renderer loads or invents original art here.
import { BATTLE_CAMERA_VIEWPORT } from "./game-camera.mjs";

export const STAGE_PLANE_ORDER = Object.freeze(["bg", "map", "actors", "front_fix", "front"]);
const planeKeys = new Set(STAGE_PLANE_ORDER);
const FRONT_PARALLAX = 0.1;

function asNumber(value, name) {
  if (!Number.isFinite(value)) throw new TypeError(`${name} must be finite`);
  return value;
}

function rect(value, name, { allowEmpty = false } = {}) {
  if (!value) throw new TypeError(`${name} is required`);
  const x = asNumber(value.x, `${name}.x`);
  const y = asNumber(value.y, `${name}.y`);
  const width = asNumber(value.width, `${name}.width`);
  const height = asNumber(value.height, `${name}.height`);
  if (width < 0 || height < 0 || (!allowEmpty && (!width || !height))) {
    throw new RangeError(`${name} must have ${allowEmpty ? "nonnegative" : "positive"} extents`);
  }
  return { x, y, width, height };
}

/** Strict positive-area Rectangle.intersects; tangent edges do not fade. */
export function stageAreasIntersect(a, b) {
  return Boolean(a && b && a.width > 0 && a.height > 0 && b.width > 0 && b.height > 0 &&
    a.x < b.x + b.width && b.x < a.x + a.width &&
    a.y < b.y + b.height && b.y < a.y + a.height);
}

function suppliedImage(layer, images) {
  if (layer.image && typeof layer.image === "object") return layer.image;
  const key = (typeof layer.image === "string" ? layer.image : undefined) ?? layer.assetId;
  if (typeof key !== "string" || !images) return undefined;
  if (images instanceof Map) return images.get(key);
  return Object.hasOwn(images, key) ? images[key] : undefined;
}

/**
 * A layer descriptor is {id, plane?, space?, image, x, y, width, height,
 * sourceRect?, alpha?, smoothing?, opticalBounds?}. The logical plane may
 * also be called layer. image can be a host-verified CanvasImageSource or
 * its string key in a host-verified images collection (alternatively assetId).
 * x/y are normalized
 * stage-world positions, except the screen-space bg. Width/height are the
 * destination dimensions, so they can differ from the native image size.
 * An atlas image uses sourceRect. The opticalBounds of a real foreground
 * MovieClip are absolute normalized stage coordinates before parallax, not
 * an assumed raster bbox. Split every such child independently. When no
 * source game sprites remain, pass the clip's previous alpha to retain it.
 */
export function planStagePlanes({
  camera,
  layers,
  images,
  mapBottom = BATTLE_CAMERA_VIEWPORT.height,
  actorAreas = [],
  mapVisible = true,
}) {
  if (!camera || !Array.isArray(layers) || !Array.isArray(actorAreas)) {
    throw new TypeError("camera, stage layers and actor area array are required");
  }
  // Before the first GameCamera.render there is no world scrollRect yet.
  const applied = camera.applied !== false;
  const scroll = applied ? rect(camera.rect, "camera.rect") : null;
  const scale = applied ? asNumber(camera.scale, "camera.scale") : 1;
  if (scale <= 0) throw new RangeError("camera.scale must be positive");
  const bottom = asNumber(mapBottom, "mapBottom");
  const shiftX = applied ? -scroll.x * FRONT_PARALLAX : 0;
  const shiftY = applied ? (bottom - scroll.y) * FRONT_PARALLAX : 0;
  const areas = actorAreas.map((area, i) => area == null ? null : rect(area, `actorAreas[${i}]`, { allowEmpty: true }));
  const planes = Object.fromEntries(STAGE_PLANE_ORDER.filter(name => name !== "actors").map(name => [name, []]));
  if (mapVisible) {
    for (const [i, layer] of layers.entries()) {
      const plane = layer?.plane ?? layer?.layer ?? layer?.id;
      if (!planeKeys.has(plane)) throw new TypeError(`layers[${i}] has no original stage plane`);
      if (plane === "actors") continue;
      const space = plane === "bg" ? "screen" : "world";
      if (layer.space !== undefined && layer.space !== space) throw new TypeError(`${plane} must use ${space} space`);
      const image = suppliedImage(layer, images);
      if (!image || typeof image !== "object") throw new TypeError(`layers[${i}].image must be supplied by host`);
      const dst = rect(layer, `layers[${i}]`);
      const src = layer.sourceRect == null ? undefined : rect(layer.sourceRect, `layers[${i}].sourceRect`);
      let alpha = layer.alpha ?? 1;
      if (!Number.isFinite(alpha) || alpha < 0 || alpha > 1) throw new RangeError(`layers[${i}].alpha must be in [0,1]`);
      if (layer.smoothing !== undefined && typeof layer.smoothing !== "boolean") {
        throw new TypeError(`layers[${i}].smoothing must be boolean`);
      }
      const parallax = plane === "front";
      const dx = parallax ? shiftX : 0;
      const dy = parallax ? shiftY : 0;
      if (layer.opticalBounds != null) {
        if (plane !== "front" && plane !== "front_fix") {
          throw new TypeError("only foreground MovieClips have optical bounds");
        }
        const optical = rect(layer.opticalBounds, `layers[${i}].opticalBounds`, { allowEmpty: true });
        if (applied && areas.length) {
          optical.x += dx;
          optical.y += dy;
          // MapMain writes (rather than multiplies) each MovieClip's alpha.
          alpha = areas.some(area => stageAreasIntersect(optical, area)) ? 0.5 : 1;
        }
      }
      planes[plane].push({
        id: layer.id, image, alpha, smoothing: layer.smoothing, src,
        x: dst.x + dx, y: dst.y + dy, width: dst.width, height: dst.height,
      });
    }
    if (!planes.map.length) throw new TypeError("visible stage requires a host-provided map frame");
  }
  return { planes, scroll, scale, shiftX, shiftY };
}

function drawFrames(context, frames) {
  for (const { image, x, y, width, height, src, alpha, smoothing } of frames) {
    context.save();
    try {
      context.globalAlpha *= alpha;
      if (smoothing !== undefined) context.imageSmoothingEnabled = smoothing;
      if (src) {
        context.drawImage(image, src.x, src.y, src.width, src.height, x, y, width, height);
      } else {
        context.drawImage(image, x, y, width, height);
      }
    } finally {
      context.restore();
    }
  }
}

function clipRect(context, x, y, width, height) {
  context.beginPath();
  context.rect(x, y, width, height);
  context.clip();
}

/**
 * Paint on a caller-supplied logical 800×600 drawing surface or existing
 * viewport transform. Does not resize or clear. drawActors(context) receives
 * the world transform and camera clip. Paint UI after this returns. As with
 * Canvas clipping generally, this consumes the context's current path.
 */
export function paintStagePlanes(context, options) {
  const plan = planStagePlanes(options);
  const { planes, scroll, scale } = plan;
  const { drawActors } = options;
  if (drawActors != null && typeof drawActors !== "function") throw new TypeError("drawActors must be a function");
  context.save();
  try {
    clipRect(context, 0, 0, BATTLE_CAMERA_VIEWPORT.width, BATTLE_CAMERA_VIEWPORT.height);
    drawFrames(context, planes.bg);
    if (scroll) {
      // Flash scrollRect renders world coordinates as (point - scroll) * scale.
      context.transform(scale, 0, 0, scale, -scroll.x * scale, -scroll.y * scale);
      clipRect(context, scroll.x, scroll.y, scroll.width, scroll.height);
    }
    drawFrames(context, planes.map);
    if (drawActors) {
      context.save();
      try {
        drawActors(context);
      } finally {
        context.restore();
      }
    }
    drawFrames(context, planes.front_fix);
    drawFrames(context, planes.front);
  } finally {
    context.restore();
  }
  return plan;
}
