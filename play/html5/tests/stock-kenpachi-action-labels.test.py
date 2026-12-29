"""Verify original #503 source and the absence of per-actor form/air-super labels."""
import hashlib
import os
from pathlib import Path
import runpy
import unittest
from xml.etree import ElementTree as ET


HERE = Path(__file__).resolve()
REPO = HERE.parents[3]
ASSETS = Path(os.environ.get("BVN_REFERENCE_ASSETS",
                             REPO.parent / "BVN3.3-reference/extracted/assets"))
W = runpy.run_path(str(HERE.parents[1] / "tools/export-stock-walk.py"))
LABELS = {
    1:"站立",10:"走",23:"瞬步",43:"起跳",48:"跳",53:"跳中",58:"落",63:"落地",
    80:"跳砍",98:"跳招",105:"跳招20",115:"跳招3",136:"砍1",153:"砍2",174:"砍3",
    210:"砍技1",246:"砍技2",259:"砍技21",287:"砍技22",333:"招1",371:"招2",
    407:"招21",458:"招3",490:"摔1",512:"摔2",584:"必杀",645:"上必杀",
    758:"超必杀",830:"超必杀1",1036:"防御",1043:"防御恢复",1060:"被打",
    1073:"击飞",1080:"击飞_落",1089:"击飞_弹",1096:"击飞_倒",1104:"击飞_起",
    1122:"起身",1145:"开场",1202:"胜利",1232:"失败"
}


class KenpachiSourceLabels(unittest.TestCase):
    @unittest.skipUnless((ASSETS / "fighter/kenpachi.swf").is_file(), "original private source required")
    def test_registered_actor_labels(self):
        cfg = (ASSETS / "config/fighter.xml").read_bytes()
        self.assertEqual(hashlib.sha256(cfg).hexdigest(),
                         "b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624")
        entry = ET.fromstring(cfg).find("./fighter[@id='kenpachi']/file")
        self.assertEqual(entry.attrib, {"url": "assets/fighter/kenpachi.swf", "startFrame": "1"})
        raw = (ASSETS.parent / entry.attrib["url"]).read_bytes()
        self.assertEqual(hashlib.sha256(raw).hexdigest(),
                         "3cc7d6c3c9f40ade354bf09f2b574fbd6c7a7ee5803d860c2e8d59d68c2eaa4f")
        root = W["load_timeline"](raw)
        self.assertEqual(W["frame_states"](root,2)[1][1],
                         {1:(503,(65536,0,0,65582,-13,-478),"mc")})
        actor = W["definition"](root,39,503)
        frame, labels = 1, {}
        for kind, payload in W["tags"](actor,4):
            if kind == 43:
                self.assertNotIn(frame, labels)
                labels[frame] = payload.split(b"\0",1)[0].decode()
            if kind == 1:
                frame += 1
        self.assertEqual(frame-1,1261)
        self.assertEqual(labels,LABELS)
        self.assertFalse({"空中必杀","万解","万解W","万解S"} & set(labels.values()))


if __name__ == "__main__":
    unittest.main()
