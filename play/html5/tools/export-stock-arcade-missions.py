#!/usr/bin/env python3
"""Normalize the canonical embedded BVN 3.3 mission.xml, never execute Flash."""
from pathlib import Path
from xml.etree import ElementTree as ET
import argparse, hashlib, json

SOURCE_SHA = "43a662f67066b7d1cd34716a00146e9b7f20633130c07e94d5bf7ff0a81b72e7"

def normalized(source: bytes) -> bytes:
    if hashlib.sha256(source).hexdigest() != SOURCE_SHA:
        raise ValueError("Not the pinned BVN 3.3 mission.xml")
    root = ET.fromstring(source)
    if root.tag != "mession":
        raise ValueError("Unexpected mission root")
    designs=[]
    for design in root.findall("design"):
        stages=[]
        for stage in design.findall("stage"):
            rates={key: float(stage.get(key,"1")) for key in ("attackRate","hpRate")}
            stages.append(dict(fighters=stage.attrib["fighter"].split(","), assister=stage.attrib["assister"],
                map=stage.attrib["map"], **{key: (value if value>0 else 1) for key,value in rates.items()}))
        designs.append(dict(comicType=int(design.attrib["comicType"]),gameMode=int(design.attrib["gameMode"]),stages=stages))
    if len(designs)!=4 or any(len(d["stages"])!=8 for d in designs):
        raise ValueError("Unexpected mission design count")
    return (json.dumps(dict(schema="bvn33-arcade-mission/v1",sourceMember="assets/config/mission.xml",sourceSha256=SOURCE_SHA,designs=designs),ensure_ascii=False,separators=(",",":"))+"\n").encode()

if __name__=="__main__":
    args=argparse.ArgumentParser();args.add_argument("source",type=Path);args.add_argument("output",type=Path);a=args.parse_args()
    payload=normalized(a.source.read_bytes());a.output.parent.mkdir(parents=True,exist_ok=True);a.output.write_bytes(payload)
    print(hashlib.sha256(payload).hexdigest())
