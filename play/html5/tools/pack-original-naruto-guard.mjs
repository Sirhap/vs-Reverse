#!/usr/bin/env node
// Materialize only genuine offline exports into a new private effects directory.
import { createHash } from "node:crypto";
import { lstat, mkdtemp, readFile, realpath, rename, rm, stat, writeFile } from "node:fs/promises";
import { basename, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SOURCE_SHA256 } from "../core/original-pack.mjs";
import { ORIGINAL_NARUTO_GUARD_SCHEMA, ORIGINAL_NARUTO_GUARD_PATHS, ORIGINAL_NARUTO_GUARD_SOUND,
  ORIGINAL_NARUTO_GUARD_SOURCES } from "../core/original-naruto-guard-pack.mjs";

export const VERIFIED_NARUTO_GUARD_MANIFEST_SHA256 =
  "1339f2237180880c63c33eb9f08d9dcbfe22fbf65832be76a16745ce9727d43b";
const actorAuditSha = "ecf15129fe6cdf1280e45d420836b169e1e623ca0b687ad6ed36be0fb01f541e";
const effectAuditSha = "a5ca12502d1b88a1a06c6e5918c3c5ce7df754f6b41a4709f6369fdcaf559390";
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const guardKeys = ["frame", "child", "sx", "sy", "sw", "sh", "x", "y", "width", "height"];

function require(condition, message) {
  if (!condition) throw new Error(message);
}
function inside(parent, file) {
  const rel = relative(parent, file);
  return rel !== ".." && !rel.startsWith(".." + sep) && !isAbsolute(rel);
}
async function readChild(root, name, maxBytes) {
  const file = await realpath(join(root, name));
  require(inside(root, file), `${name}: source escapes the export root`);
  const info = await stat(file);
  require(info.isFile() && info.size > 0 && info.size <= maxBytes, `${name}: invalid size or type`);
  return readFile(file);
}
async function requireAbsent(path) {
  let exists = false;
  try {
    await lstat(path);
    exists = true;
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
  }
  require(!exists, "Output guard/ already exists; use a private output root without it");
}

export function createOriginalNarutoGuardManifest(actorAudit, effectAudit) {
  require(sha(actorAudit) === actorAuditSha && sha(effectAudit) === effectAuditSha,
    "Unexpected Naruto guard exporter audit digest");
  const record = JSON.parse(actorAudit).naruto;
  const fx = JSON.parse(effectAudit);
  const contact = fx.normalGuardContact;
  const sources = ORIGINAL_NARUTO_GUARD_SOURCES;
  require(record.source.sha256 === sources.narutoSha256 && record.source.outerFrame === 2 &&
    record.source.actorId === 737 && record.source.entryFrame === 1015 &&
    record.source.holdFrame === 1018 && record.source.recoveryFrame === 1021 &&
    fx.schema === "bvn33-naruto-light-guard-contact/v1" && fx.effectSha256 === sources.effectSha256 &&
    contact.symbolId === 571 && contact.sound.soundId === 14 && contact.defenseEffectType === 2 &&
    contact.lastVisibleSourceFrame === 8 && contact.removeBeforeSourceFrame === 9,
  "Unsupported Naruto guard source evidence");
  const paths = ORIGINAL_NARUTO_GUARD_PATHS;
  const row = (r) => Object.fromEntries(guardKeys.map((key) => [key, key === "child" ? (r.child ?? 0) : r[key]]));
  const manifest = {
    schema: ORIGINAL_NARUTO_GUARD_SCHEMA, gameVersion: "3.3", scene: ORIGINAL_PACK_SCENE,
    sourceSha256: ORIGINAL_PACK_SOURCE_SHA256, sources,
    assets: {
      naruto: { ...record.asset },
      contact: { path: paths.contact, sha256: contact.art.sha256, width: contact.art.width, height: contact.art.height },
      sound: { path: paths.sound, sha256: contact.sound.sha256, ...ORIGINAL_NARUTO_GUARD_SOUND },
    },
    layout: {
      fighters: { naruto: { guard: record.layout.guard.map(row) } },
      contact: contact.cachedCells.slice(0, 8).map((i, index) => {
        const { sx, sy, width, height, x, y } = contact.art.cells[i];
        return { frame: index + 1, sx, sy, sw: width, sh: height, x, y, width, height };
      }),
    },
  };
  const bytes = Buffer.from(JSON.stringify(manifest, null, 2) + "\n", "utf8");
  require(sha(bytes) === VERIFIED_NARUTO_GUARD_MANIFEST_SHA256, "Naruto guard manifest does not match release pin");
  return bytes;
}

export async function packageOriginalNarutoGuard({ actorExportDir, effectExportDir, outputArtRoot }) {
  const actor = await realpath(actorExportDir);
  const effect = await realpath(effectExportDir);
  const output = await realpath(outputArtRoot);
  const checkout = await realpath(fileURLToPath(new URL("../../../", import.meta.url)));
  require(!inside(checkout, output), "Keep original assets outside the repository");
  const dest = join(output, "guard");
  await requireAbsent(dest);
  const actorAudit = await readChild(actor, "stock-naruto-guard.json", 512 * 1024);
  const effectAudit = await readChild(effect, "naruto-guard-contact.json", 512 * 1024);
  const manifest = createOriginalNarutoGuardManifest(actorAudit, effectAudit);
  const expected = JSON.parse(manifest);
  const files = new Map();
  for (const [id, entry] of Object.entries(expected.assets)) {
    const name = basename(entry.path);
    const file = await readChild(id === "naruto" ? actor : effect, id === "naruto" ? entry.path : name, 1024 * 1024);
    require(sha(file) === entry.sha256, `${name}: does not match pinned source digest`);
    files.set(name, file);
  }
  const stage = await mkdtemp(join(output, ".guard-"));
  try {
    for (const [name, file] of files) {
      await writeFile(join(stage, name), file, { mode: 0o600, flag: "wx" });
    }
    await writeFile(join(stage, "manifest.json"), manifest, { mode: 0o600, flag: "wx" });
    await requireAbsent(dest);
    await rename(stage, dest);
  } finally {
    await rm(stage, { recursive: true, force: true });
  }
  return { destination: dest, manifestSha256: VERIFIED_NARUTO_GUARD_MANIFEST_SHA256 };
}

async function main() {
  const { values } = parseArgs({ options: {
    "actor-export-dir": { type: "string" }, "effect-export-dir": { type: "string" },
    "out-art-root": { type: "string" }, help: { type: "boolean" },
  } });
  if (values.help) {
    console.log("Usage: node play/html5/tools/pack-original-naruto-guard.mjs --actor-export-dir /private/stock-naruto-guard-export --effect-export-dir /private/naruto-guard-effects --out-art-root /private/native-art");
    return;
  }
  require(values["actor-export-dir"] && values["effect-export-dir"] && values["out-art-root"],
    "Both private export directories and --out-art-root are required (see --help)");
  const result = await packageOriginalNarutoGuard({
    actorExportDir: values["actor-export-dir"], effectExportDir: values["effect-export-dir"],
    outputArtRoot: values["out-art-root"],
  });
  console.log(result.manifestSha256);
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
