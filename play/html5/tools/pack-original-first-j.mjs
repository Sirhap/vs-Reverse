#!/usr/bin/env node
// Rebuild the admitted first-J combat art manifest from verified, private offline exports.
import { createHash } from "node:crypto";
import { chmod, lstat, mkdtemp, readFile, realpath, rename, rm, stat, writeFile } from "node:fs/promises";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SOURCE_SHA256 } from "../core/original-pack.mjs";
import {
  ORIGINAL_FIRST_J_ASSETS, ORIGINAL_FIRST_J_FIGHTERS, ORIGINAL_FIRST_J_PACK_SCHEMA,
} from "../core/original-first-j-pack.mjs";

export const VERIFIED_FIRST_J_MANIFEST_SHA256 =
  "88dd8dfaae1643743c106de2c3d9eb718f64b1e983711eb78bb38901f4fdbe0e";
const fighterIds = Object.keys(ORIGINAL_FIRST_J_ASSETS);
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const offline = Object.freeze({
  ichigo: { descriptor: "stock-first-j.json", path: "first-j/ichigo.png" },
  naruto: { descriptor: "stock-naruto-hurt.json", path: "naruto-hurt/naruto.png" },
});
const cellKeys = ["frame", "child", "sx", "sy", "sw", "sh", "x", "y", "width", "height"];
function normalizeRows(rows) {
  return rows.map((row) => Object.fromEntries(cellKeys.map((key) => [
    key, key === "child" ? (row.child ?? 0) : row[key],
  ])));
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
  require(!exists, "Output first-j/ already exists; use a private output root without it");
}

export function createOriginalFirstJManifest(extracted) {
  require(extracted && Object.keys(extracted).length === fighterIds.length, "Unexpected first-J export profile");
  for (const id of fighterIds) {
    const record = extracted[id];
    const p = ORIGINAL_FIRST_J_FIGHTERS[id];
    const source = record?.source;
    const asset = record?.asset;
    require(source?.game === "BVN 3.3" && source.sha256 === p.sourceSha256 &&
      source.actorId === p.symbol && source.outerFrame === 2 && source.facing === "right" &&
      source.fps === 30 && Array.isArray(source.outerMatrix) &&
      source.outerMatrix.length === expectedMatrix[id].length &&
      expectedMatrix[id].every((v, i) => source.outerMatrix[i] === v) &&
      (id === "ichigo" ? source.firstJIdleCallbackFrame === 139 :
        source.normalHurtLabel === "被打" && source.entryFrame === 1033 &&
        source.holdFrame === 1040 && source.advanceCount === 7),
    `${id}: unsupported first-J source identity`);
    require(asset?.path === offline[id].path &&
      asset.width === p.atlasWidth && asset.height === p.atlasHeight &&
      typeof asset.sha256 === "string" && /^[a-f0-9]{64}$/.test(asset.sha256),
    `${id}: unsupported first-J atlas identity`);
  }
  const data = {
    schema: ORIGINAL_FIRST_J_PACK_SCHEMA,
    gameVersion: "3.3",
    scene: ORIGINAL_PACK_SCENE,
    sourceSha256: ORIGINAL_PACK_SOURCE_SHA256,
    assets: Object.fromEntries(fighterIds.map((id) =>
      [id, { ...extracted[id].asset, path: ORIGINAL_FIRST_J_ASSETS[id] }])),
    layout: { fighters: Object.fromEntries(fighterIds.map((id) => {
      const key = ORIGINAL_FIRST_J_FIGHTERS[id].action;
      return [id, { [key]: normalizeRows(extracted[id].layout[key]) }];
    })) },
  };
  const bytes = Buffer.from(JSON.stringify(data, null, 2) + "\n", "utf8");
  require(sha(bytes) === VERIFIED_FIRST_J_MANIFEST_SHA256,
    "Exporter is not byte-identical to the pinned original first-J manifest");
  return bytes;
}

export async function packageOriginalFirstJ({ ichigoExportDir, narutoExportDir, outputArtRoot }) {
  const input = { ichigo: await realpath(ichigoExportDir), naruto: await realpath(narutoExportDir) };
  const output = await realpath(outputArtRoot);
  const checkout = await realpath(fileURLToPath(new URL("../../../", import.meta.url)));
  require(!inside(checkout, output), "Keep original assets outside the repository");
  const destination = join(output, "first-j");
  await requireAbsent(destination);
  const extracted = {};
  for (const id of fighterIds) {
    const record = JSON.parse((await readChild(input[id], offline[id].descriptor, 512 * 1024)).toString("utf8"));
    require(record && Object.keys(record).length === 1 && Object.hasOwn(record, id), `${id}: descriptor scope mismatch`);
    extracted[id] = record[id];
  }
  const manifest = createOriginalFirstJManifest(extracted);
  const atlases = new Map();
  for (const id of fighterIds) {
    const bytes = await readChild(input[id], offline[id].path, 8 * 1024 * 1024);
    require(sha(bytes) === extracted[id].asset.sha256, `${id}: atlas does not match pinned digest`);
    atlases.set(id, bytes);
  }
  const staging = await mkdtemp(join(output, ".first-j-"));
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
  return { destination, manifestSha256: VERIFIED_FIRST_J_MANIFEST_SHA256 };
}

async function main() {
  const { values } = parseArgs({ options: {
    "ichigo-export-dir": { type: "string" }, "naruto-export-dir": { type: "string" }, "out-art-root": { type: "string" }, help: { type: "boolean" },
  } });
  if (values.help) {
    console.log("Usage: node play/html5/tools/pack-original-first-j.mjs --ichigo-export-dir /private/stock-first-j-export --naruto-export-dir /private/stock-naruto-hurt-export --out-art-root /private/native-art");
    return;
  }
  require(values["ichigo-export-dir"] && values["naruto-export-dir"] && values["out-art-root"],
    "Both export directories and --out-art-root are required (see --help)");
  const result = await packageOriginalFirstJ({
    ichigoExportDir: values["ichigo-export-dir"], narutoExportDir: values["naruto-export-dir"], outputArtRoot: values["out-art-root"],
  });
  console.log(result.manifestSha256);
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
