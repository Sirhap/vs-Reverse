#!/usr/bin/env node
import { createHash } from "node:crypto";
import { link, mkdir, mkdtemp, readFile, realpath, rm, stat, writeFile } from "node:fs/promises";
import { basename, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SOURCE_SHA256 } from "../core/original-pack.mjs";
import {
  ORIGINAL_NARUTO_J1_FX_CUES, ORIGINAL_NARUTO_J1_FX_PATHS, ORIGINAL_NARUTO_J1_FX_SCHEMA,
  ORIGINAL_NARUTO_J1_FX_SOURCES,
} from "../core/original-naruto-j1-fx.mjs";

export const VERIFIED_NARUTO_J1_FX_MANIFEST_SHA256 =
  "feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946";
const exporterAuditSha256 = "9a25613dbbbd05e7f97580213f88be63a6e55001b8cc63df78b3cc5712415f64";
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const outputManifestName = "naruto-first-j-manifest.json";

function require(condition, message) {
  if (!condition) throw new Error(message);
}
function inside(parent, child) {
  const path = relative(parent, child);
  return path !== ".." && !path.startsWith(".." + sep) && !isAbsolute(path);
}
async function readChild(root, name, maxBytes) {
  const file = await realpath(join(root, name));
  require(inside(root, file), `${name}: input escapes export folder`);
  const info = await stat(file);
  require(info.isFile() && info.size > 0 && info.size <= maxBytes, `${name}: invalid size or type`);
  return readFile(file);
}

export function createOriginalNarutoJ1FxManifest(rawAudit) {
  require(sha(rawAudit) === exporterAuditSha256, "Unexpected Naruto J1 effect exporter audit digest");
  const audit = JSON.parse(rawAudit);
  const contact = audit.normalContact;
  const { art, sound } = contact;
  const sources = ORIGINAL_NARUTO_J1_FX_SOURCES;
  require(audit.schema === "bvn33-naruto-first-j-effects/v1" &&
    audit.source.narutoSha256 === sources.narutoSha256 &&
    audit.source.effectSha256 === sources.effectSha256 &&
    audit.swing.frame === 132 && audit.swing.soundId === 58 && audit.swing.symbolId === 737 &&
    contact.symbolId === 662 && sound.soundId === 3 && contact.hitType === 2 &&
    contact.lastVisibleSourceFrame === 10 && contact.removeBeforeSourceFrame === 11,
  "Unsupported Naruto J1 effect topology");
  const paths = ORIGINAL_NARUTO_J1_FX_PATHS;
  const data = {
    schema: ORIGINAL_NARUTO_J1_FX_SCHEMA,
    gameVersion: "3.3",
    scene: ORIGINAL_PACK_SCENE,
    sourceSha256: ORIGINAL_PACK_SOURCE_SHA256,
    sources: { ...sources },
    assets: {
      atlas: { path: paths.atlas, sha256: art.sha256, width: art.width, height: art.height },
      swing: { path: paths.swing, sha256: audit.swing.sha256, ...ORIGINAL_NARUTO_J1_FX_CUES.swing },
      hit: { path: paths.hit, sha256: sound.sha256, ...ORIGINAL_NARUTO_J1_FX_CUES.hit },
    },
    frames: contact.cachedCells.slice(0, 10).map((cell, i) => {
      const { sx, sy, width, height, x, y } = art.cells[cell];
      return { frame: i + 1, sx, sy, sw: width, sh: height, x, y, width, height };
    }),
  };
  const manifest = Buffer.from(JSON.stringify(data, null, 2) + "\n", "utf8");
  require(sha(manifest) === VERIFIED_NARUTO_J1_FX_MANIFEST_SHA256, "Naruto J1 FX manifest does not match release pin");
  return manifest;
}

export async function packageOriginalNarutoJ1Fx({ exportDir, outputArtRoot }) {
  const input = await realpath(exportDir);
  const output = await realpath(outputArtRoot);
  const checkout = await realpath(fileURLToPath(new URL("../../../", import.meta.url)));
  require(!inside(checkout, output), "Keep original assets outside the repository");
  const audit = await readChild(input, "naruto-first-j-effects.json", 512 * 1024);
  const manifest = createOriginalNarutoJ1FxManifest(audit);
  const expected = JSON.parse(manifest);
  const files = new Map();
  for (const asset of Object.values(expected.assets)) {
    const name = basename(asset.path);
    const bytes = await readChild(input, name, 1024 * 1024);
    require(sha(bytes) === asset.sha256, `${name}: source does not match pinned digest`);
    files.set(name, bytes);
  }
  // Publish the manifest last. Link is atomic/no-clobber and never changes
  // any of the already admitted Ichigo effect files in the shared directory.
  files.set(outputManifestName, manifest);
  const destination = join(output, "effects");
  try {
    await mkdir(destination, { mode: 0o700 });
  } catch (err) {
    if (err.code !== "EEXIST") throw err;
  }
  require(await realpath(destination) === destination && (await stat(destination)).isDirectory(),
    "Effects output directory must be a real child of the private art root");
  const staging = await mkdtemp(join(output, ".naruto-j1-fx-"));
  const published = [];
  try {
    for (const [name, bytes] of files) {
      await writeFile(join(staging, name), bytes, { mode: 0o600, flag: "wx" });
    }
    for (const name of files.keys()) {
      const target = join(destination, name);
      await link(join(staging, name), target);
      published.push(target);
    }
  } catch (err) {
    await Promise.all(published.map((file) => rm(file, { force: true })));
    throw err;
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
  return { destination, manifestSha256: VERIFIED_NARUTO_J1_FX_MANIFEST_SHA256 };
}

async function main() {
  const { values } = parseArgs({ options: {
    "export-dir": { type: "string" }, "out-art-root": { type: "string" }, help: { type: "boolean" },
  } });
  if (values.help) {
    console.log("Usage: node play/html5/tools/pack-original-naruto-j1-fx.mjs --export-dir /private/naruto-first-j-effects --out-art-root /private/native-art");
    return;
  }
  require(values["export-dir"] && values["out-art-root"], "Both private directories are required (see --help)");
  const result = await packageOriginalNarutoJ1Fx({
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
