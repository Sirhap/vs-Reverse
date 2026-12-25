#!/usr/bin/env python3
"""Project original Type9 guard #828; the shared #26 PCM already exists."""
import argparse,json,runpy,shutil,tempfile
from pathlib import Path
P=runpy.run_path(str(Path(__file__).with_name('export-stock-rukia-super-effects.py')))
def export(source,jar,out):
    assert not out.exists()
    renderer=P['export'];ctx=renderer.__globals__
    ctx['S']={828:('XG_dian_fy',16,'4424040a215110353dc1e8b98ec58eae8a363ea10028dec2cd313fa197fae1a5')}
    ctx['ice_audio']=lambda *_:None # #26 already signed by original-heavy-guard
    with tempfile.TemporaryDirectory() as tmp:
        result=Path(tmp)/'projection';renderer(source,jar,result)
        doc=json.loads((result/'manifest.json').read_bytes());doc['schema']='bvn33-shock-guard/v1'
        assert len(doc['effects']['828']['frames'])==15
        out.mkdir(parents=True);shutil.copyfile(result/'effects.png',out/'guard.png')
        (out/'manifest.json').write_text(json.dumps(doc,separators=(',',':'))+'\n')
    print(P['sha']((out/'manifest.json').read_bytes()), doc['art'],len(doc['cells']))
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for k in ('source','jar','out'):p.add_argument(k,type=Path)
    a=p.parse_args();export(a.source,a.jar,a.out)
