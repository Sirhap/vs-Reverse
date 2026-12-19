#!/usr/bin/env node
// Rebuild the admitted reciprocal local-2P manifest from verified, private offline exports.
import { createHash } from "node:crypto";
import { chmod, lstat, mkdtemp, readFile, realpath, rename, rm, stat, writeFile } from "node:fs/promises";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SOURCE_SHA256 } from "../core/original-pack.mjs";
import {
  ORIGINAL_LOCAL_2P_ASSETS, ORIGINAL_LOCAL_2P_FIGHTERS, ORIGINAL_LOCAL_2P_PACK_SCHEMA,
} from "../core/original-local-2p-pack.mjs";

export const VERIFIED_LOCAL_2P_MANIFEST_SHA256 =
  "3a4a526a6eade85cbfb061a0b91ef979445b7f9d7213f9b008504820536b57ff";
const fighterIds = Object.keys(ORIGINAL_LOCAL_2P_ASSETS);
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const wantedRoots = { naruto: { 128: "砍1" }, ichigo: { 753: "防御", 759: "防御恢复", 777: "被打" } };
const cellKeys = ["frame", "child", "sx", "sy", "sw", "sh", "x", "y", "width", "height"];
function normalizeRows(rows) {
  return rows.map((row) => Object.fromEntries(cellKeys.map((key) => [
    key, key === "child" ? (row.child ?? 0) : row[key],
  ])));
}
function originalTiming(id, source) {
  if (id === "naruto") return source.firstJIdleCallbackFrame === 140 &&
    Array.isArray(source.contactFrames) && source.contactFrames.length === 2 &&
    source.contactFrames[0] === 132 && source.contactFrames[1] === 133;
  return source.normalHurtLabel === "被打" && source.hurtEntryFrame === 777 &&
    source.hurtHoldFrame === 784 && source.hurtAdvanceCount === 7 &&
    source.guardEntryFrame === 753 && source.guardHoldFrame === 756 &&
    source.guardRecoveryFrame === 759 && source.guardAdvanceCount === 3;
}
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
  require(!exists, "Output local-2p/ already exists; use a private output root without it");
}

export function createOriginalLocal2pManifest(extracted) {
  require(extracted && Object.keys(extracted).length === fighterIds.length, "Unexpected reciprocal local-2P export profile");
  for (const id of fighterIds) {
    const record = extracted[id];
    const p = ORIGINAL_LOCAL_2P_FIGHTERS[id];
    const source = record?.source;
    const asset = record?.asset;
    require(source?.game === "BVN 3.3" && source.sha256 === p.sourceSha256 &&
      source.actorId === p.symbol && source.outerFrame === 2 && source.facing === "right" &&
      source.fps === 30 && Array.isArray(source.outerMatrix) &&
      source.outerMatrix.length === expectedMatrix[id].length &&
      expectedMatrix[id].every((v, i) => source.outerMatrix[i] === v) &&
      Object.entries(wantedRoots[id]).every(([frame, label]) => source.rootLabels?.[frame] === label) &&
      originalTiming(id, source),
    `${id}: unsupported reciprocal local-2P source identity`);
    require(asset?.path === ORIGINAL_LOCAL_2P_ASSETS[id] &&
      asset.width === p.atlasWidth && asset.height === p.atlasHeight &&
      typeof asset.sha256 === "string" && /^[a-f0-9]{64}$/.test(asset.sha256),
    `${id}: unsupported reciprocal local-2P atlas identity`);
  }
  const data = {
    schema: ORIGINAL_LOCAL_2P_PACK_SCHEMA,
    gameVersion: "3.3",
    scene: ORIGINAL_PACK_SCENE,
    sourceSha256: ORIGINAL_PACK_SOURCE_SHA256,
    assets: Object.fromEntries(fighterIds.map((id) => [id, extracted[id].asset])),
    layout: { fighters: {
      naruto: { attack: normalizeRows(extracted.naruto.layout.attack) },
      ichigo: { hurt: normalizeRows(extracted.ichigo.layout.hurt), guard: normalizeRows(extracted.ichigo.layout.guard) },
    } },
  };
  const bytes = Buffer.from(JSON.stringify(data, null, 2) + "\n", "utf8");
  require(sha(bytes) === VERIFIED_LOCAL_2P_MANIFEST_SHA256,
    "Exporter is not byte-identical to the pinned original reciprocal local-2P manifest");
  return bytes;
}

export async function packageOriginalLocal2p({ exportDir, outputArtRoot }) {
  const input = await realpath(exportDir);
  const output = await realpath(outputArtRoot);
  const checkout = await realpath(fileURLToPath(new URL("../../../", import.meta.url)));
  require(!inside(checkout, output), "Keep original assets outside the repository");
  const destination = join(output, "local-2p");
  await requireAbsent(destination);
  const extracted = JSON.parse((await readChild(input, "stock-local-2p.json", 512 * 1024)).toString("utf8"));
  const manifest = createOriginalLocal2pManifest(extracted);
  const atlases = new Map();
  for (const id of fighterIds) {
    const bytes = await readChild(input, ORIGINAL_LOCAL_2P_ASSETS[id], 8 * 1024 * 1024);
    require(sha(bytes) === extracted[id].asset.sha256, `${id}: atlas does not match pinned digest`);
    atlases.set(id, bytes);
  }
  const staging = await mkdtemp(join(output, ".local-2p-"));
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
  return { destination, manifestSha256: VERIFIED_LOCAL_2P_MANIFEST_SHA256 };
}

async function main() {
  const { values } = parseArgs({ options: {
    "export-dir": { type: "string" }, "out-art-root": { type: "string" }, help: { type: "boolean" },
  } });
  if (values.help) {
    console.log("Usage: node play/html5/tools/pack-original-local-2p.mjs --export-dir /private/stock-local-2p-export --out-art-root /private/native-art");
    return;
  }
  require(values["export-dir"] && values["out-art-root"],
    "Both --export-dir and --out-art-root are required (see --help)");
  const result = await packageOriginalLocal2p({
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
