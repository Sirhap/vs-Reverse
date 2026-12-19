#!/usr/bin/env node
// Rebuild the admitted jump manifest from verified, private offline exports.
import { createHash } from "node:crypto";
import { chmod, lstat, mkdtemp, readFile, realpath, rename, rm, stat, writeFile } from "node:fs/promises";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SOURCE_SHA256 } from "../core/original-pack.mjs";
import {
  ORIGINAL_JUMP_ASSETS, ORIGINAL_JUMP_FIGHTERS, ORIGINAL_JUMP_PACK_SCHEMA,
} from "../core/original-jump-pack.mjs";

export const VERIFIED_JUMP_MANIFEST_SHA256 =
  "7de3d20780d96d6ebd6f611d51e89839aec2c7f3df93fabeeee71dcc41b92519";
const fighterIds = Object.keys(ORIGINAL_JUMP_ASSETS);
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const expectedLabels = Object.freeze({ 54: "起跳", 59: "跳", 64: "跳中", 69: "落", 74: "落地" });
const expectedMatrix = Object.freeze({
  ichigo: [65536, 0, 0, 65536, 20, -479],
  naruto: [65536, 0, 0, 65582, -13, -478],
});

function inside(parent, child) {
  const rel = relative(parent, child);
  return rel !== ".." && !rel.startsWith(".." + sep) && !isAbsolute(rel);
}
function require(condition, message) {
  if (!condition) throw new Error(message);
}
async function readChild(root, path, maxBytes) {
  const file = await realpath(join(root, path));
  require(inside(root, file), `${path}: path escapes the export root`);
  const info = await stat(file);
  require(info.isFile() && info.size > 0 && info.size <= maxBytes, `${path}: invalid size or type`);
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
  require(!exists, "Output jump/ already exists; use a private output root without it");
}

export function createOriginalJumpManifest(extracted) {
  require(extracted && Object.keys(extracted).length === fighterIds.length, "Unexpected jump export profile");
  for (const id of fighterIds) {
    const record = extracted[id];
    const p = ORIGINAL_JUMP_FIGHTERS[id];
    const source = record?.source;
    const asset = record?.asset;
    require(source?.game === "BVN 3.3" && source.sha256 === p.sourceSha256 &&
      source.actorId === p.symbol && source.outerFrame === 2 && source.facing === "right" &&
      source.fps === 30 && Array.isArray(source.outerMatrix) &&
      source.outerMatrix.length === expectedMatrix[id].length &&
      expectedMatrix[id].every((v, i) => source.outerMatrix[i] === v) &&
      Object.entries(expectedLabels).every(([frame, label]) => source.rootLabels?.[frame] === label),
    `${id}: unsupported jump source identity`);
    require(asset?.path === ORIGINAL_JUMP_ASSETS[id] &&
      asset.width === p.atlasWidth && asset.height === p.atlasHeight &&
      typeof asset.sha256 === "string" && /^[a-f0-9]{64}$/.test(asset.sha256),
    `${id}: unsupported jump atlas identity`);
  }
  const data = {
    schema: ORIGINAL_JUMP_PACK_SCHEMA,
    gameVersion: "3.3",
    scene: ORIGINAL_PACK_SCENE,
    sourceSha256: ORIGINAL_PACK_SOURCE_SHA256,
    assets: Object.fromEntries(fighterIds.map((id) => [id, extracted[id].asset])),
    layout: { fighters: Object.fromEntries(fighterIds.map((id) => [id, extracted[id].layout])) },
  };
  const bytes = Buffer.from(JSON.stringify(data, null, 2) + "\n", "utf8");
  require(sha(bytes) === VERIFIED_JUMP_MANIFEST_SHA256,
    "Exporter is not byte-identical to the pinned original jump manifest");
  return bytes;
}

export async function packageOriginalJump({ exportDir, outputArtRoot }) {
  const input = await realpath(exportDir);
  const output = await realpath(outputArtRoot);
  const checkout = await realpath(fileURLToPath(new URL("../../../", import.meta.url)));
  require(!inside(checkout, output), "Keep original assets outside the repository");
  const destination = join(output, "jump");
  await requireAbsent(destination);
  const extracted = JSON.parse((await readChild(input, "stock-jump.json", 512 * 1024)).toString("utf8"));
  const manifest = createOriginalJumpManifest(extracted);
  const atlases = new Map();
  for (const id of fighterIds) {
    const bytes = await readChild(input, ORIGINAL_JUMP_ASSETS[id], 8 * 1024 * 1024);
    require(sha(bytes) === extracted[id].asset.sha256, `${id}: atlas does not match pinned digest`);
    atlases.set(id, bytes);
  }
  const staging = await mkdtemp(join(output, ".jump-"));
  try {
    await chmod(staging, 0o700);
    for (const [id, bytes] of atlases) {
      await writeFile(join(staging, id + ".png"), bytes, { mode: 0o600, flag: "wx" });
    }
    await writeFile(join(staging, "manifest.json"), manifest, { mode: 0o600, flag: "wx" });
    await requireAbsent(destination);
    await rename(staging, destination);
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
  return { destination, manifestSha256: VERIFIED_JUMP_MANIFEST_SHA256 };
}

async function main() {
  const { values } = parseArgs({ options: {
    "export-dir": { type: "string" }, "out-art-root": { type: "string" }, help: { type: "boolean" },
  } });
  if (values.help) {
    console.log("Usage: node play/html5/tools/pack-original-jump.mjs --export-dir /private/stock-jump-export --out-art-root /private/native-art");
    return;
  }
  require(values["export-dir"] && values["out-art-root"],
    "Both --export-dir and --out-art-root are required (see --help)");
  const result = await packageOriginalJump({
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
