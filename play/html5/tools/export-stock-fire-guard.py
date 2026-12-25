#!/usr/bin/env python3
"""Project original Type7 guard #802; the shared #26 PCM already exists."""
import argparse,json,runpy,shutil,tempfile
from pathlib import Path
P=runpy.run_path(str(Path(__file__).with_name('export-stock-rukia-super-effects.py')))
def export(source,jar,out):
    assert not out.exists()
    renderer=P['export'];ctx=renderer.__globals__
    ctx['S']={802:('XG_fire_fy',15,'e7e93d352df657bc8bff8cd1a8730ed79e1b0ee4ad9a873263adb9c4a457dd8b')}
    ctx['ice_audio']=lambda *_:None # #26 already signed by original-heavy-guard
    with tempfile.TemporaryDirectory() as tmp:
        result=Path(tmp)/'projection';renderer(source,jar,result)
        doc=json.loads((result/'manifest.json').read_bytes());doc['schema']='bvn33-fire-guard/v1'
        assert len(doc['effects']['802']['frames'])==14
        out.mkdir(parents=True);shutil.copyfile(result/'effects.png',out/'guard.png')
        (out/'manifest.json').write_text(json.dumps(doc,separators=(',',':'))+'\n')
    print(P['sha']((out/'manifest.json').read_bytes()), doc['art'],len(doc['cells']))
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for k in ('source','jar','out'):p.add_argument(k,type=Path)
    a=p.parse_args();export(a.source,a.jar,a.out)
