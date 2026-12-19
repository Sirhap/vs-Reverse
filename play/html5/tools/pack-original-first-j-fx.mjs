#!/usr/bin/env node
// Materialize only genuine offline exports into a new private effects directory.
import { createHash } from "node:crypto";
import { lstat, mkdtemp, readFile, realpath, rename, rm, stat, writeFile } from "node:fs/promises";
import { basename, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SOURCE_SHA256 } from "../core/original-pack.mjs";
import {
  ORIGINAL_FIRST_J_FX_CUES, ORIGINAL_FIRST_J_FX_PATHS, ORIGINAL_FIRST_J_FX_SCHEMA,
  ORIGINAL_FIRST_J_FX_SOURCES,
} from "../core/original-first-j-fx.mjs";

export const VERIFIED_FIRST_J_FX_MANIFEST_SHA256 =
  "15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b";
const exporterAuditSha256 = "457676b57983c2982890cc07404c45e19675fdbb1f386a94e74f9a4b9e1d4ce6";
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const sourceVisibleCells = [0, 1, 1, 2, 2, 3, 3, 4];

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
  require(!exists, "Output effects/ already exists; use a private output root without it");
}

export function createOriginalFirstJFxManifest(audit) {
  require(sha(audit) === exporterAuditSha256, "Unexpected first-J effect exporter audit signature");
  const source = JSON.parse(Buffer.from(audit).toString("utf8"));
  const { art, sound, hitType, symbolId, lastVisibleSourceFrame, removeBeforeSourceFrame } = source.normalContact;
  require(source.schema === "bvn33-ichigo-first-j-effects/v1" &&
    source.source.ichigoSha256 === ORIGINAL_FIRST_J_FX_SOURCES.ichigoSha256 &&
    source.source.effectSha256 === ORIGINAL_FIRST_J_FX_SOURCES.effectSha256 &&
    source.swing.frame === 131 && source.swing.soundId === 73 && sound.soundId === 27 &&
    symbolId === 519 && hitType === 1 && lastVisibleSourceFrame === 8 && removeBeforeSourceFrame === 9,
  "Unsupported first-J source evidence");
  const data = {
    schema: ORIGINAL_FIRST_J_FX_SCHEMA,
    gameVersion: "3.3",
    scene: ORIGINAL_PACK_SCENE,
    sourceSha256: ORIGINAL_PACK_SOURCE_SHA256,
    sources: { ...ORIGINAL_FIRST_J_FX_SOURCES },
    assets: {
      atlas: { path: ORIGINAL_FIRST_J_FX_PATHS.atlas, sha256: art.sha256, width: art.width, height: art.height },
      swing: { path: ORIGINAL_FIRST_J_FX_PATHS.swing, sha256: source.swing.sha256,
        ...ORIGINAL_FIRST_J_FX_CUES.swing },
      hit: { path: ORIGINAL_FIRST_J_FX_PATHS.hit, sha256: sound.sha256, ...ORIGINAL_FIRST_J_FX_CUES.hit },
    },
    frames: sourceVisibleCells.map((i, index) => {
      const { sx, sy, width, height, x, y } = art.cells[i];
      return { frame: index + 1, sx, sy, sw: width, sh: height, x, y, width, height };
    }),
  };
  const manifest = Buffer.from(JSON.stringify(data, null, 2) + "\n", "utf8");
  require(sha(manifest) === VERIFIED_FIRST_J_FX_MANIFEST_SHA256, "First-J FX manifest does not match its release pin");
  return manifest;
}

export async function packageOriginalFirstJFx({ exportDir, outputArtRoot }) {
  const input = await realpath(exportDir);
  const output = await realpath(outputArtRoot);
  const checkout = await realpath(fileURLToPath(new URL("../../../", import.meta.url)));
  require(!inside(checkout, output), "Keep original assets outside the repository");
  const dest = join(output, "effects");
  await requireAbsent(dest);
  const audit = await readChild(input, "ichigo-first-j-effects.json", 512 * 1024);
  const manifest = createOriginalFirstJFxManifest(audit);
  const expected = JSON.parse(manifest);
  const files = new Map();
  for (const entry of Object.values(expected.assets)) {
    const name = basename(entry.path);
    const bytes = await readChild(input, name, 1024 * 1024);
    require(sha(bytes) === entry.sha256, `${name}: source does not match pinned digest`);
    files.set(name, bytes);
  }
  const stage = await mkdtemp(join(output, ".effects-"));
  try {
    for (const [name, bytes] of files) {
      await writeFile(join(stage, name), bytes, { mode: 0o600, flag: "wx" });
    }
    await writeFile(join(stage, "first-j-manifest.json"), manifest, { mode: 0o600, flag: "wx" });
    await requireAbsent(dest);
    await rename(stage, dest);
  } finally {
    await rm(stage, { recursive: true, force: true });
  }
  return { destination: dest, manifestSha256: VERIFIED_FIRST_J_FX_MANIFEST_SHA256 };
}

async function main() {
  const { values } = parseArgs({ options: {
    "export-dir": { type: "string" }, "out-art-root": { type: "string" }, help: { type: "boolean" },
  } });
  if (values.help) {
    console.log("Usage: node play/html5/tools/pack-original-first-j-fx.mjs --export-dir /private/first-j-effects --out-art-root /private/native-art");
    return;
  }
  require(values["export-dir"] && values["out-art-root"],
    "Both --export-dir and --out-art-root are required (see --help)");
  const result = await packageOriginalFirstJFx({
    exportDir: values["export-dir"], outputArtRoot: values["out-art-root"],
  });
  console.log(result.manifestSha256);
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
