#!/usr/bin/env python3
"""Assemble the six already-exported local PNGs into a private preview manifest."""
import argparse
import hashlib
import json
from pathlib import Path
import struct

SOURCE_SHA256 = "5ddf9410af93872c2b988af81e2580d466cc0f87d5e885198687f129cc00ba3e"
STAGE_SHA256 = "720f18dce91cf6aa588ec058abe68ef54367d04c39c10a88fc7d872e20c32b34"
STAGE_PATHS = {"stage-bg": "bg.png", "stage-map": "map.png", "stage-front-post": "front-post.png",
               "stage-front-panel": "front-panel.png"}
FIGHTERS = {
    "ichigo": ("bacb318fb577b1911db1c4ff65b35fe00144758b1c7d91047378a23b1057ef3e", (71, 49),
               {"assetId": "ichigo", "x": -29, "y": -47.2, "width": 71, "height": 49}),
    "naruto": ("de050660fda5ba45fe90008a2dee9e811c2f15a0a801e03aa0e00086d7339a06", (39, 54),
               {"assetId": "naruto", "x": -21.65, "y": -23.9 - 27.85 * (65582 / 65536),
                "width": 39, "height": 54 * (65582 / 65536)}),
}


def png(data: bytes) -> tuple[int, int]:
    if not data.startswith(b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR") or len(data) < 45:
        raise ValueError("Expected an original exported PNG")
    return struct.unpack_from(">II", data, 16)


def assemble(root: Path) -> str:
    repo = Path(__file__).resolve().parents[3]
    root = root.resolve()
    if root.is_relative_to(repo):
        raise ValueError("The generated pack must stay outside the checkout")
    stage = json.loads((root / "xianshi/stage.json").read_text(encoding="utf-8"))
    if stage["version"] != 1 or stage["stage"] != "xianshi" or stage["sourceSha256"] != STAGE_SHA256:
        raise ValueError("Stage export is not the verified Xianshi source")
    if len(stage["layers"]) != 14 or {a["id"] for a in stage["assets"]} != set(STAGE_PATHS):
        raise ValueError("Unexpected stage layout")
    desc = {a["id"]: a for a in stage["assets"]}
    paths = {key: "xianshi/" + file for key, file in STAGE_PATHS.items()}
    paths.update({key: "fighters/" + key + ".png" for key in FIGHTERS})
    assets = {}
    for key, rel in paths.items():
        data = (root / rel).read_bytes()
        dims = png(data)
        sha = hashlib.sha256(data).hexdigest()
        if key in desc and (sha != desc[key]["sha256"] or dims != (desc[key]["width"], desc[key]["height"])):
            raise ValueError(f"Stage raster does not match the export manifest: {key}")
        if key in FIGHTERS and (sha, dims) != FIGHTERS[key][:2]:
            raise ValueError(f"Source cel pixels or dimensions do not match: {key}")
        assets[key] = {"path": rel, "sha256": sha, "width": dims[0], "height": dims[1]}
    fields = ("assetId", "id", "plane", "space", "x", "y", "width", "height", "opticalBounds")
    layers = [{field: row[field] for field in fields if field in row} for row in stage["layers"]]
    manifest = {"schema": "bvn33-original-pack/v1", "gameVersion": "3.3", "scene": "xianshi-ichigo-naruto",
                "sourceSha256": SOURCE_SHA256, "assets": assets, "layout": {"stage": layers, "fighters": {key: row[2] for key, row in FIGHTERS.items()}}}
    encoded = (json.dumps(manifest, ensure_ascii=True, separators=(",", ":"), allow_nan=False) + "\n").encode("utf-8")
    with (root / "manifest.json").open("xb") as target:
        target.write(encoded)
    return hashlib.sha256(encoded).hexdigest()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("export_root", type=Path)
    args = parser.parse_args()
    try:
        print(assemble(args.export_root))
    except (OSError, ValueError, KeyError) as exc:
        parser.exit(1, f"Original scene pack refused: {exc}\n")
