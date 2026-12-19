#!/usr/bin/env node
// Publish a source-audited result-card atlas to a private art directory.
import { createHash } from "node:crypto";
import { lstat, mkdtemp, readFile, realpath, rename, rm, stat, writeFile } from "node:fs/promises";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SOURCE_SHA256 } from "../core/original-pack.mjs";
import {
  ORIGINAL_ROUND_RESULT_ATLAS, ORIGINAL_ROUND_RESULT_MANIFEST_SHA256, ORIGINAL_ROUND_RESULT_SCHEMA,
} from "../core/original-round-result.mjs";

const sourceDescriptorSha256 = "806e1a27c27a1772325f45e5b8a54491069297915ee909bcdcc750ac4c468ac0";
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
  require(!exists, "Output round-result/ already exists; use a private art root without it");
}

export function createOriginalRoundResultManifest(sourceDescriptor, atlas) {
  require(sha(sourceDescriptor) === sourceDescriptorSha256, "Unexpected result source descriptor digest");
  const source = JSON.parse(sourceDescriptor);
  require(source.asset.path === ORIGINAL_ROUND_RESULT_ATLAS && sha(atlas) === source.asset.sha256,
    "Result atlas does not match the independently audited source");
  const data = {
    schema: ORIGINAL_ROUND_RESULT_SCHEMA, gameVersion: "3.3", scene: ORIGINAL_PACK_SCENE,
    source: { mainSha256: ORIGINAL_PACK_SOURCE_SHA256, ...source.source },
    asset: { ...source.asset, byteLength: atlas.byteLength },
    layout: source.layout,
  };
  const manifest = Buffer.from(JSON.stringify(data, null, 2) + "\n", "utf8");
  require(sha(manifest) === ORIGINAL_ROUND_RESULT_MANIFEST_SHA256, "Result manifest does not match release pin");
  return manifest;
}

export async function packageOriginalRoundResult({ exportDir, outputArtRoot }) {
  const input = await realpath(exportDir);
  const output = await realpath(outputArtRoot);
  const checkout = await realpath(fileURLToPath(new URL("../../../", import.meta.url)));
  require(!inside(checkout, output), "Keep original assets outside the repository");
  const dest = join(output, "round-result");
  await requireAbsent(dest);
  const descriptor = await readChild(input, "stock-round-result.json", 128 * 1024);
  const atlas = await readChild(input, ORIGINAL_ROUND_RESULT_ATLAS, 8 * 1024 * 1024);
  const manifest = createOriginalRoundResultManifest(descriptor, atlas);
  const stage = await mkdtemp(join(output, ".round-result-"));
  try {
    await writeFile(join(stage, "round-result.png"), atlas, { mode: 0o600, flag: "wx" });
    await writeFile(join(stage, "manifest.json"), manifest, { mode: 0o600, flag: "wx" });
    await requireAbsent(dest);
    await rename(stage, dest);
  } finally {
    await rm(stage, { recursive: true, force: true });
  }
  return { destination: dest, manifestSha256: ORIGINAL_ROUND_RESULT_MANIFEST_SHA256 };
}

async function main() {
  const { values } = parseArgs({ options: {
    "export-dir": { type: "string" }, "out-art-root": { type: "string" }, help: { type: "boolean" },
  } });
  if (values.help) {
    console.log("Usage: node play/html5/tools/pack-original-round-result.mjs --export-dir /private/stock-round-result-export --out-art-root /private/native-art");
    return;
  }
  require(values["export-dir"] && values["out-art-root"], "Both private directories are required (see --help)");
  const result = await packageOriginalRoundResult({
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
