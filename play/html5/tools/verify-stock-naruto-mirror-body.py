#!/usr/bin/env python3
"""Verify the ordinary Naruto mirror's walked and warm hurt BDMN from the original."""
import argparse
from pathlib import Path
import runpy

def verify(source):
    tools = runpy.run_path(str(Path(__file__).with_name("export-stock-sasuke-movement.py")))
    w, j = tools["W"], tools["J"]
    raw = source.read_bytes()
    assert w["sha"](raw) == "73028bffff2e9c13be50da985ee7372e060f0343903356984891b35409bb79ad"
    root = w["load_timeline"](raw)
    assert w["frame_states"](root, 2)[1][1] == {1: (737, (65536, 0, 0, 65582, -13, -478), "mc")}
    frames = {1, *range(10, 24), 132, 133, *range(1033, 1041)}
    rows = j["tracked_frames"](list(w["tags"](w["definition"](root, 39, 737), 4)), frames)
    for frame in frames:
        slots = rows[frame][1]
        if frame <= 23:
            assert slots[32][:3] == (9, (26443, 0, 0, 72356, -245, -416), "bdmn"), frame
        elif frame < 1033:
            assert slots[24][:3] == (9, (38192, 0, 0, 40426, 93, -416), "k1atm"), frame
        else:
            assert slots[24][:3] == (9, (27927, 0, 0, 84608, -295, -537), "bdmn"), frame
    print("Verified original #737 F1, F10–23 walk, F132/133 J and F1033–1040 hurt placements")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    verify(parser.parse_args().source)
