#!/usr/bin/env node
// Package already verified offline exports; no game runtime or network here.
import { createHash } from "node:crypto";
import { chmod, lstat, mkdtemp, readFile, realpath, rename, rm, stat, writeFile } from "node:fs/promises";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SOURCE_SHA256 } from "../core/original-pack.mjs";
import {
  ORIGINAL_WALK_ASSETS, ORIGINAL_WALK_FIGHTERS, ORIGINAL_WALK_PACK_SCHEMA,
} from "../core/original-walk-pack.mjs";

export const VERIFIED_WALK_MANIFEST_SHA256 =
  "cb318d6a5e6a3cdeb35fbcd7155a797bd81e795afcddb9413f0610cd19c984ed";
const members = Object.keys(ORIGINAL_WALK_ASSETS);
const sourceCels = { ichigo: 26, naruto: 19 };
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");

function inside(parent, child) {
  const rel = relative(parent, child);
  return rel !== ".." && !rel.startsWith(".." + sep) && !isAbsolute(rel);
}
function require(condition, message) {
  if (!condition) throw new Error(message);
}
async function childFile(root, path, maxBytes) {
  const file = await realpath(join(root, path));
  require(inside(root, file), `${path} must be inside the export directory`);
  const info = await stat(file);
  require(info.isFile() && info.size > 0 && info.size <= maxBytes, `${path} has invalid size or type`);
  return readFile(file);
}
async function mustNotExist(path) {
  let exists = false;
  try {
    await lstat(path);
    exists = true;
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  require(!exists, "Output walk/ already exists; use a fresh private output directory");
}

/** Emit exactly the signed manifest bytes that the original release consumes. */
export function createOriginalWalkManifest(extracted) {
  require(extracted && Object.keys(extracted).length === members.length, "Unexpected export profile");
  for (const id of members) {
    const record = extracted[id];
    const fighter = ORIGINAL_WALK_FIGHTERS[id];
    const source = record?.source;
    const asset = record?.asset;
    require(source?.game === "BVN 3.3" && source.sha256 === fighter.sourceSha256 &&
      source.actorId === fighter.symbol && source.outerFrame === 2 && source.facing === "right" &&
      source.fps === 30 && source.standingActorFrame === 1 && source.standingClipId === sourceCels[id] &&
      source.standingInitialChildFrame === 2 && source.walkLoopCallbackFrame === fighter.last + 1,
    `${id}: unsupported exporter source identity`);
    require(asset?.path === ORIGINAL_WALK_ASSETS[id] && asset.width === fighter.atlasWidth &&
      asset.height === fighter.atlasHeight && typeof asset.sha256 === "string" &&
      /^[a-f0-9]{64}$/.test(asset.sha256), `${id}: unsupported atlas identity`);
  }
  const manifest = {
    schema: ORIGINAL_WALK_PACK_SCHEMA,
    gameVersion: "3.3",
    scene: ORIGINAL_PACK_SCENE,
    sourceSha256: ORIGINAL_PACK_SOURCE_SHA256,
    assets: Object.fromEntries(members.map((id) => [id, extracted[id].asset])),
    layout: { fighters: Object.fromEntries(members.map((id) => [id, extracted[id].layout])) },
  };
  const bytes = Buffer.from(JSON.stringify(manifest, null, 2) + "\n", "utf8");
  require(sha(bytes) === VERIFIED_WALK_MANIFEST_SHA256,
    "Exporter data does not reproduce the independently pinned walk manifest");
  return bytes;
}

export async function packageOriginalWalk({ exportDir, outputArtRoot }) {
  const input = await realpath(exportDir);
  const output = await realpath(outputArtRoot);
  const checkout = await realpath(fileURLToPath(new URL("../../../", import.meta.url)));
  require(!inside(checkout, output), "Keep original assets outside the repository");
  const destination = join(output, "walk");
  await mustNotExist(destination);
  const extracted = JSON.parse((await childFile(input, "stock-walk.json", 512 * 1024)).toString("utf8"));
  const manifest = createOriginalWalkManifest(extracted);
  const content = new Map();
  for (const id of members) {
    const path = ORIGINAL_WALK_ASSETS[id];
    const bytes = await childFile(input, path, 8 * 1024 * 1024);
    require(sha(bytes) === extracted[id].asset.sha256, `${id}: atlas digest does not match the pinned manifest`);
    content.set(id, bytes);
  }

  // Nothing reaches the final destination if either export cannot be verified.
  const staging = await mkdtemp(join(output, ".walk-"));
  try {
    await chmod(staging, 0o700);
    for (const [id, bytes] of content) {
      await writeFile(join(staging, id + ".png"), bytes, { mode: 0o600, flag: "wx" });
    }
    await writeFile(join(staging, "manifest.json"), manifest, { mode: 0o600, flag: "wx" });
    await mustNotExist(destination);
    await rename(staging, destination);
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
  return { manifestSha256: VERIFIED_WALK_MANIFEST_SHA256, destination };
}

async function main() {
  const { values } = parseArgs({ options: {
    "export-dir": { type: "string" }, "out-art-root": { type: "string" }, help: { type: "boolean" },
  } });
  if (values.help) {
    console.log("Usage: node play/html5/tools/pack-original-walk.mjs --export-dir /private/stock-walk-export --out-art-root /private/native-art");
    return;
  }
  require(values["export-dir"] && values["out-art-root"],
    "Both --export-dir and --out-art-root are required (see --help)");
  const result = await packageOriginalWalk({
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
