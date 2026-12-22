#!/usr/bin/env python3
"""Use the authored blue speed effect, not the power effect's red CXFORM."""
import argparse,runpy
from pathlib import Path
b=runpy.run_path(str(Path(__file__).with_name("export-stock-kon-owner-buff.py")))
spec={
 "grant":{**b["ORIGINALS"]["grant"],"symbol":158,"class":"xg_buff_effect_speed","rgb":(-100,-95,255,0),"spriteSha":"5cc3caf2ceca509abe5aff6ef25ac2e3bf3aac8fe75a3922aa68a9bea4a837fa","projectedPixels":"ad6351a2052aaa9c4fed4245da040f509a510dba11adfaa738fca431047a8816"},
 "sustain":{**b["ORIGINALS"]["sustain"],"symbol":140,"class":"xg_buff_speed","matrix":(8921,0,0,8921,-510,-218),"rgb":(0,0,255,0),"spriteSha":"afaf206fe86100d69b6dd4abcc35b971712d7377a21425bede6f2964a8fb8393","projectedPixels":"3a521a766c0bf77f96179b300f0a2dea9ba26ee506d01fc3ce5a91637f5819b6"},
}
if __name__=="__main__":
 a=argparse.ArgumentParser();a.add_argument("effect",type=Path);a.add_argument("jar",type=Path);a.add_argument("output",type=Path);a.add_argument("--sai-face",required=True,type=Path,help="archive member assets/face/sai.png");args=a.parse_args()
 face=args.sai_face.read_bytes()
 if b["fx"]["sha"](face)!="f055ce8e7403d4c4cd7256e154320783b5f416da8bbca300f6ff0d9c0e060745":raise ValueError("Unexpected original Sai portrait")
 print(b["export"](args.effect,args.jar,args.output,"java",specs=spec,schema="bvn33-stock-sai-owner-speed/v1",trigger=("saiSourceTriggerFrame",15)))
 (args.output/"face.png").write_bytes(face)
