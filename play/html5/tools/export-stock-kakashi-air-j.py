#!/usr/bin/env python3
"""Decode the six original #642 jump strike bitmaps from the supplied archive."""
import argparse
import json
from pathlib import Path
import runpy
import zipfile

TOOLS = Path(__file__).parent
W = runpy.run_path(str(TOOLS / "export-stock-walk.py"))
J = runpy.run_path(str(TOOLS / "export-stock-title-menu.py"))["_SPRITES"]
SOURCE = "b99c838c6544afaa4edee34c50f8b27036f3cdd683ec6932fc43a8a8c5b8f958"


def bitmap(root, sid):
    shape = W["definition"](root, 2, sid)
    (left, right, top, bottom), pos = W["rect"](shape, 2)
    count = shape[pos]
    pos += 1
    assert count == 1 + bool(left or top)
    for i in range(count):
        assert shape[pos] == 65
        live = i == count - 1
        assert W["u16"](shape, pos + 1) == (sid - 1 if live else 65535)
        m, pos = W["matrix"](shape, pos + 3)
        assert m == (1310720, 0, 0, 1310720, *( (left, top) if live else (0, 0) ))
    assert shape[pos] == 0
    w, h, rgba = W["decode_bitmap"](W["definition"](root, 36, sid - 1))
    assert (right - left, bottom - top) == (w * 20, h * 20) == (1300, 2160)
    return w, h, rgba, sid - 1, (left, top)


def export(archive, out):
    with zipfile.ZipFile(archive) as z:
        raw = z.read("assets/fighter/kakashi.swf")
    assert W["sha"](raw) == SOURCE
    root = W["load_timeline"](raw)
    get = lambda k, i: W["definition"](root, k, i)
    outer = (65536, 0, 0, 65536, -11, -464)
    assert W["frame_states"](root, 2)[1][1] == {1: (642, outer, "mc")}
    assert W["frame_states"](W["tags"](get(39, 5), 4), 1)[0][1] == {1: (4, W["IDENTITY"], None)}
    assert W["rect"](get(32, 4), 2)[0] == (0, 1319, 0, 810)
    tags = list(W["tags"](get(39, 642), 4))
    frame, cues, labels = 1, {}, {}
    for kind, data in tags:
        if kind == 43:
            labels[frame] = data.rstrip(b"\0").decode()
        if kind == 15 and 81 <= frame <= 92:
            cues[frame] = data.hex()
        if kind == 1:
            frame += 1
    assert labels[81] == "跳砍" and labels[108] == "跳招"
    # Shared #54, HasOutPoint = 5286 at the SWF 44.1 kHz time base.
    assert cues == {83: "360002a6140000"}
    j1 = json.loads((TOOLS.parent / "assets/stock-kakashi-j1/manifest.json").read_bytes())
    sound = j1["audio"]["144"]
    assert sound["id"] == 54 and sound["hz"] == 44100 and W["sha"](get(14, 54)[9:]) == sound["source"]
    rows, clips = {}, {}
    for f, (_, slots) in J["tracked_frames"](tags, set(range(81, 93))).items():
        sid, m, name, color = slots[23]
        assert not name and color == J["COLOR_IDENTITY"] and m[:4] == W["IDENTITY"][:4]
        if sid not in clips:
            clips[sid] = bitmap(root, sid)
        markers = {v[2]: v[1] for v in slots.values() if v[0] == 5}
        assert set(markers) == ({"bdmn", "tkatm"} if 85 <= f <= 88 else {"bdmn"})
        rows[f] = [1, 1, m[4]/20, m[5]/20, [sid], markers["bdmn"], markers.get("tkatm")]
    assert list(clips) == [51, 53, 56, 58, 60, 62]
    png, width, height, rects = W["build_atlas"](clips)
    cells = {i: [*rects[i], x/20, y/20, W["sha"](px[3::4])] for i, (_, _, px, _, (x, y)) in clips.items()}
    manifest = dict(schema="kakashi-air-j/v1", actor=642, source=SOURCE, outer=outer,
                    rows=rows, labels={81: labels[81]}, cells=cells, faces={}, audio={},
                    cue=dict(frame=83, id=54, out44=5286),
                    atlas=dict(path="actor.png", width=width, height=height, sha256=W["sha"](png)))
    data = (json.dumps(manifest, ensure_ascii=False, separators=(",", ":")) + "\n").encode()
    out.mkdir()
    (out / "actor.png").write_bytes(png)
    (out / "manifest.json").write_bytes(data)
    print(W["sha"](data), manifest["atlas"])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("out", type=Path)
    args = parser.parse_args()
    export(args.archive, args.out)
