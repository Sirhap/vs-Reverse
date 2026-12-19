#!/usr/bin/env node
// Publish a source-audited opening-card atlas to a private art directory.
import { createHash } from "node:crypto";
import { lstat, mkdtemp, readFile, realpath, rename, rm, stat, writeFile } from "node:fs/promises";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SOURCE_SHA256 } from "../core/original-pack.mjs";
import {
  ORIGINAL_ROUND_OPENING_ATLAS, ORIGINAL_ROUND_OPENING_MANIFEST_SHA256, ORIGINAL_ROUND_OPENING_SCHEMA,
} from "../core/original-round-opening.mjs";

const sourceDescriptorSha256 = "ec61cf984b53767c1e855e941e5c8b95968dbb45925b30f051a4516b22cc698a";
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");

function require(condition, message) {
  if (!condition) throw new Error(message);
}
function inside(parent, child) {
  const rel = relative(parent, child);
  return rel !== ".." && !rel.startsWith(".." + sep) && !isAbsolute(rel);
}
async function readChild(root, name, maxBytes) {
  const path = await realpath(join(root, name));
  require(inside(root, path), `${name}: input escapes its private export directory`);
  const info = await stat(path);
  require(info.isFile() && info.size > 0 && info.size <= maxBytes, `${name}: invalid file type or size`);
  return readFile(path);
}
async function requireAbsent(path) {
  let exists = false;
  try {
    await lstat(path);
    exists = true;
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
  }
  require(!exists, "Output round-opening/ already exists; use a private art root without it");
}

export function createOriginalRoundOpeningManifest(sourceDescriptor, atlas) {
  require(sha(sourceDescriptor) === sourceDescriptorSha256, "Unexpected opening source descriptor digest");
  const source = JSON.parse(sourceDescriptor);
  require(source.asset.path === ORIGINAL_ROUND_OPENING_ATLAS && sha(atlas) === source.asset.sha256,
    "Opening atlas does not match the independently audited source");
  const data = {
    schema: ORIGINAL_ROUND_OPENING_SCHEMA, gameVersion: "3.3", scene: ORIGINAL_PACK_SCENE,
    source: { mainSha256: ORIGINAL_PACK_SOURCE_SHA256, ...source.source },
    asset: { ...source.asset, byteLength: atlas.byteLength },
    rows: source.layout.frames,
  };
  const manifest = Buffer.from(JSON.stringify(data, null, 2) + "\n", "utf8");
  require(sha(manifest) === ORIGINAL_ROUND_OPENING_MANIFEST_SHA256, "Opening manifest does not match release pin");
  return manifest;
}

export async function packageOriginalRoundOpening({ exportDir, outputArtRoot }) {
  const input = await realpath(exportDir);
  const output = await realpath(outputArtRoot);
  const checkout = await realpath(fileURLToPath(new URL("../../../", import.meta.url)));
  require(!inside(checkout, output), "Keep original assets outside the repository");
  const dest = join(output, "round-opening");
  await requireAbsent(dest);
  const descriptor = await readChild(input, "stock-round-opening.json", 128 * 1024);
  const atlas = await readChild(input, ORIGINAL_ROUND_OPENING_ATLAS, 8 * 1024 * 1024);
  const manifest = createOriginalRoundOpeningManifest(descriptor, atlas);
  const stage = await mkdtemp(join(output, ".round-opening-"));
  try {
    await writeFile(join(stage, "round-opening.png"), atlas, { mode: 0o600, flag: "wx" });
    await writeFile(join(stage, "manifest.json"), manifest, { mode: 0o600, flag: "wx" });
    await requireAbsent(dest);
    await rename(stage, dest);
  } finally {
    await rm(stage, { recursive: true, force: true });
  }
  return { destination: dest, manifestSha256: ORIGINAL_ROUND_OPENING_MANIFEST_SHA256 };
}

async function main() {
  const { values } = parseArgs({ options: {
    "export-dir": { type: "string" }, "out-art-root": { type: "string" }, help: { type: "boolean" },
  } });
  if (values.help) {
    console.log("Usage: node play/html5/tools/pack-original-round-opening.mjs --export-dir /private/stock-round-opening-export --out-art-root /private/native-art");
    return;
  }
  require(values["export-dir"] && values["out-art-root"], "Both private directories are required (see --help)");
  const result = await packageOriginalRoundOpening({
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
