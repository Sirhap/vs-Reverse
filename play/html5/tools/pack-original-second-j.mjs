#!/usr/bin/env node
// Rebuild the admitted second-J manifest from verified, private offline exports.
import { createHash } from "node:crypto";
import { chmod, lstat, mkdtemp, readFile, realpath, rename, rm, stat, writeFile } from "node:fs/promises";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SOURCE_SHA256 } from "../core/original-pack.mjs";
import {
  ORIGINAL_SECOND_J_ASSETS, ORIGINAL_SECOND_J_FIGHTER, ORIGINAL_SECOND_J_PACK_SCHEMA,
} from "../core/original-second-j-pack.mjs";

export const VERIFIED_SECOND_J_MANIFEST_SHA256 =
  "1396b199719a19af7ae3df578f2acd0c124e8386f09397666ca7fabb225d2e4e";
const fighterIds = Object.keys(ORIGINAL_SECOND_J_ASSETS);
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const expectedMatrix = Object.freeze([65536, 0, 0, 65536, 20, -479]);
const cellKeys = ["frame", "child", "sx", "sy", "sw", "sh", "x", "y", "width", "height"];
function normalizeRows(rows) {
  return rows.map((row) => Object.fromEntries(cellKeys.map((key) => [
    key, key === "child" ? (row.child ?? 0) : row[key],
  ])));
}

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
  require(!exists, "Output second-j/ already exists; use a private output root without it");
}

export function createOriginalSecondJManifest(extracted) {
  require(extracted && Object.keys(extracted).length === fighterIds.length, "Unexpected second-J export profile");
  for (const id of fighterIds) {
    const record = extracted[id];
    const p = ORIGINAL_SECOND_J_FIGHTER;
    const source = record?.source;
    const asset = record?.asset;
    require(source?.game === "BVN 3.3" && source.sha256 === p.sourceSha256 &&
      source.actorId === p.symbol && source.outerFrame === 2 && source.facing === "right" &&
      source.fps === 30 && Array.isArray(source.outerMatrix) &&
      source.outerMatrix.length === expectedMatrix.length &&
      expectedMatrix.every((v, i) => source.outerMatrix[i] === v) && source.attackLabel === "砍2" &&
      source.secondJIdleCallbackFrame === 162 && Array.isArray(source.contactFrames) &&
      source.contactFrames.length === 2 && source.contactFrames[0] === 148 && source.contactFrames[1] === 149,
    `${id}: unsupported second-J source identity`);
    require(asset?.path === ORIGINAL_SECOND_J_ASSETS[id] &&
      asset.width === p.atlasWidth && asset.height === p.atlasHeight &&
      typeof asset.sha256 === "string" && /^[a-f0-9]{64}$/.test(asset.sha256),
    `${id}: unsupported second-J atlas identity`);
  }
  const data = {
    schema: ORIGINAL_SECOND_J_PACK_SCHEMA,
    gameVersion: "3.3",
    scene: ORIGINAL_PACK_SCENE,
    sourceSha256: ORIGINAL_PACK_SOURCE_SHA256,
    assets: Object.fromEntries(fighterIds.map((id) => [id, extracted[id].asset])),
    layout: { fighters: { ichigo: { attack: normalizeRows(extracted.ichigo.layout.attack) } } },
  };
  const bytes = Buffer.from(JSON.stringify(data, null, 2) + "\n", "utf8");
  require(sha(bytes) === VERIFIED_SECOND_J_MANIFEST_SHA256,
    "Exporter is not byte-identical to the pinned original second-J manifest");
  return bytes;
}

export async function packageOriginalSecondJ({ exportDir, outputArtRoot }) {
  const input = await realpath(exportDir);
  const output = await realpath(outputArtRoot);
  const checkout = await realpath(fileURLToPath(new URL("../../../", import.meta.url)));
  require(!inside(checkout, output), "Keep original assets outside the repository");
  const destination = join(output, "second-j");
  await requireAbsent(destination);
  const extracted = JSON.parse((await readChild(input, "stock-second-j.json", 512 * 1024)).toString("utf8"));
  const manifest = createOriginalSecondJManifest(extracted);
  const atlases = new Map();
  for (const id of fighterIds) {
    const bytes = await readChild(input, ORIGINAL_SECOND_J_ASSETS[id], 8 * 1024 * 1024);
    require(sha(bytes) === extracted[id].asset.sha256, `${id}: atlas does not match pinned digest`);
    atlases.set(id, bytes);
  }
  const staging = await mkdtemp(join(output, ".second-j-"));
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
  return { destination, manifestSha256: VERIFIED_SECOND_J_MANIFEST_SHA256 };
}

async function main() {
  const { values } = parseArgs({ options: {
    "export-dir": { type: "string" }, "out-art-root": { type: "string" }, help: { type: "boolean" },
  } });
  if (values.help) {
    console.log("Usage: node play/html5/tools/pack-original-second-j.mjs --export-dir /private/stock-second-j-export --out-art-root /private/native-art");
    return;
  }
  require(values["export-dir"] && values["out-art-root"],
    "Both --export-dir and --out-art-root are required (see --help)");
  const result = await packageOriginalSecondJ({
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
