#!/usr/bin/env python3
"""Pinned original xg_buff_effect_defense (#160) and xg_buff_defense (#161) source visuals."""
import argparse,runpy
from pathlib import Path
BASE=runpy.run_path(str(Path(__file__).with_name("export-stock-kon-owner-buff.py")))
SPECS={
 "grant":{"symbol":160,"class":"xg_buff_effect_defense","projection":4200,"cols":4,"source":tuple(i for i in range(143,158,2) for _ in range(2))+(None,),
   "spriteSha":"0d2f642c340b3f5ea3b2b4b05582f7c116a903e700a29428bc3d5ca6ee976e52","matrix":(16798,0,0,16798,-1099,-2620),
   "rgb":(255,-42,-255,0),"projectedPixels":"7ed8a6cbe200ed8bfd146811783f5e7aed26766f9493bf748181ca7580307557"},
 "sustain":{"symbol":161,"class":"xg_buff_defense","projection":4250,"cols":2,"source":tuple(i for i in range(133,140,2) for _ in range(2)),
   "spriteSha":"c350d23b4974a81e753f02e2a2c044a00eb691a50823b43dd87269034a673de2","matrix":(10251,0,0,8912,-585,-218),
   "rgb":(255,92,-255,0),"projectedPixels":"7713effcadd2674aa678716f870e5d838005cf75e82b665c1ed95a0443cce8f4"},
}
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__)
 for s in ["source","ffdec","output"]:p.add_argument(s,type=Path)
 a=p.parse_args();print(BASE["export"](a.source,a.ffdec,a.output,"java",specs=SPECS,schema="bvn33-stock-tsuchikage-owner-buff-fx/v1",trigger=("tsuchikageSourceTriggerFrame",33)))
