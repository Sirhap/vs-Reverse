#!/usr/bin/env python3
"""Export the separately selected Rukia Shijie role's exact source bar portrait from the authorized original archive."""
import argparse,hashlib,io,json,runpy,xml.etree.ElementTree as ET,zipfile
from pathlib import Path
from PIL import Image
sha=lambda b:hashlib.sha256(b).hexdigest()
ARCHIVE="ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14"
R=runpy.run_path(str(Path(__file__).with_name("rukia_ground_skill_art.py")))
A,W=R["AIR"],R["W"];J,B=A["J"],A["BASE"]
def export(archive,out):
 raw=archive.read_bytes()
 if sha(raw)!=ARCHIVE or out.resolve().is_relative_to(Path(__file__).resolve().parents[3]):raise ValueError("Expected canonical original archive and private export")
 with zipfile.ZipFile(io.BytesIO(raw)) as z:
  config=z.read("assets/config/fighter.xml");actor=z.read("assets/fighter/rukia.swf");png=z.read("assets/face/rukia_sj_m.png")
  select=z.read("assets/config/select.xml")
 if sha(actor)!=B["SOURCE_SHA"] or sha(config)!="b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624":raise ValueError("Source role files changed")
 role=ET.fromstring(config).find("./fighter[@id='rukia_shijie']")
 if role is None or role.get("comic_type")!="0" or role.find("file").attrib!={"url":"assets/fighter/rukia.swf","startFrame":"2"} or role.find("face").get("bar_url")!="assets/face/rukia_sj_m.png":raise ValueError("Source role declaration")
 if not any(e.text=="rukia_shijie" for e in ET.fromstring(select).iter("item")):raise ValueError("Missing original select role")
 timeline=W["load_timeline"](actor)
 if J["tracked_frames"](timeline,{3})[3][1]!={1:(952,B["OUTER"],"mc",J["COLOR_IDENTITY"])}:raise ValueError("Source outer F3")
 if len(png)!=2691 or sha(png)!="f808f37738c14b4a6ca537f577afc9e9d4cab1e0ad17f2290d73dccb5a5d56fc":raise ValueError("Source portrait bytes")
 with Image.open(io.BytesIO(png)) as decoded:
  image=decoded.convert("RGBA")
  if decoded.format!="PNG" or image.size!=(102,64) or image.getchannel("A").getextrema()!=(255,255):raise ValueError("Source portrait geometry")
  pixel_sha=sha(image.tobytes())
 out.mkdir(parents=True,exist_ok=False);file="portrait-rukia-shijie.png";(out/file).write_bytes(png)
 m={"schema":"bvn33-rukia-shijie-fight-portrait/v1","source":{"archiveSha256":ARCHIVE,"fighterXml":"assets/config/fighter.xml","fighterXmlSha256":sha(config),"selectXmlSha256":sha(select),"fighterId":"rukia_shijie","startFrame":2,"outerFrame":3,"actorId":952,"actorSha256":sha(actor),"comicType":0},
    "asset":{"id":"portrait-rukia_shijie","file":file,"member":"assets/face/rukia_sj_m.png","byteLength":len(png),"sha256":sha(png),"rgbaSha256":pixel_sha,"width":102,"height":64,"origin":{"x":0,"y":0}},
    "hud":{"maskSymbol":113,"maskedLayers":["portrait-back","portrait-rukia_shijie"],"unmaskedTopLayer":"portrait-edge"}}
 p=out/"manifest-shijie.json";p.write_text(json.dumps(m,indent=2)+"\n",encoding="utf8");print(sha(p.read_bytes()))
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__);p.add_argument("archive",type=Path);p.add_argument("output",type=Path);a=p.parse_args();export(a.archive,a.output)
