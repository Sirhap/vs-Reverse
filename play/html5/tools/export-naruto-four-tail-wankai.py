#!/usr/bin/env python3
"""Extract the genuine second Naruto form change (outer F3 → F4), not the F2 changemovie."""
import argparse,io,json,runpy,struct,subprocess,wave
from pathlib import Path
HERE=Path(__file__).resolve().parent
S=runpy.run_path(str(HERE/'export-stock-first-j.py'));T=runpy.run_path(str(HERE/'export-stock-title-menu.py'))
def export(src,jar,out):
 raw=src.read_bytes();assert S['sha'](raw)==S['SOURCE']['naruto'][0] and S['sha'](jar.read_bytes())==T['FFDEC_SHA']
 root=S['load_timeline'](raw);get=lambda k,i:S['definition'](root,k,i)
 assert any(k==76 and b'\x04\x00bsface4\x00' in b for k,b in root)
 outer=(65536,0,0,65536,-15,-486);assert [r[1] for r in S['frame_states'](root,4)[2:]]==[{1:(i,outer,'mc')} for i in [1302,1858]]
 rows={};leaves=set();shapes={i:22 for i in (1818,1820,1822,1824)}
 for sym,lo,hi,label in [(1302,1096,1124,'万解'),(1858,1025,1085,'开场'),(1301,1,43,None)]:
  rec=list(S['tags'](get(39,sym),4));n=1;cues=[]
  for k,b in rec:
   if lo<=n<=hi and k in (15,89):cues.append((n,b.hex()))
   n+=k==1
  assert cues=={1302:[(1096,'fd0400'),(1096,'e00202f4980200')],1858:[(1025,'e0020a377b010004bfed0000008000802e7d010000000000c03f0600008000800055080000000000')],1301:[]}[sym]
  if sym==1301: assert n-1==43
  rows[sym]={}
  for f,(lab,ls) in S['tracked_frames'](rec,set(range(lo,hi+1))).items():
   assert lab==('stop' if sym==1301 and f==43 else label if f==lo else None)
   paint=[]
   for depth,(sid,m,name,c) in sorted(ls.items()):
    if name:
     assert depth==1 and name=='AImain' and sid=={1302:738,1858:1303}[sym];continue
    assert c==S['COLOR_IDENTITY']
    if sid==1301:assert (sym==1302 and depth==24 and f>=1118) or (sym==1858 and depth==25 and f<1075)
    else:get(shapes.get(sid,2),sid);leaves.add(sid)
    if sym==1301:assert depth==1 and m==S['IDENTITY']
    paint.append([depth,sid,*m])
   if sym!=1301:assert paint
   rows[sym][f]=paint
 png,size,cells,face=runpy.run_path(str(HERE/'naruto_bisha_art.py'))['art'](src,jar,leaves,get,S,T,4,shapes,(1024,4096))
 # #1277 is byte-identical to the already released native #bisha_super cue;
 # they are still separate SWF placements and may sound simultaneously.
 b=get(14,1277);assert (b[2],*struct.unpack_from('<Ih',b,3))==(0x2a,29952,0)
 tail=bytes.fromhex('3f09ec1100000e');assert len(b[9:])==6767 and b.endswith(tail)
 pcm=subprocess.run(['ffmpeg','-nostdin','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=b[9:-7],capture_output=True,check=True).stdout
 assert len(pcm)==2*29952
 with wave.open(str(HERE.parent/'assets/stock-rukia-super-bisha-audio/super.wav')) as w:assert w.readframes(w.getnframes())==pcm
 q=HERE.parent/'assets/naruto-wankai/sound-736.wav';sound=q.read_bytes();assert S['sha'](sound)=='bc10566d51fef4dd7774a6768e54b5e642b0c9f3cab4cfcd281767610983c139'
 with wave.open(io.BytesIO(sound)) as w:assert w.getparams()[:3]==(1,2,22050) and w.getnframes()==273024
 m=dict(source=S['SOURCE']['naruto'][0],outer=outer,rows=rows,cells=cells,atlas=dict(width=size[0],height=size[1],sha256=S['sha'](png)),face=dict(symbol=4,sha256=S['sha'](face)),
  placements={'1302:1096':[1277,'736-start'],'1858:1025':['736-end']},envelope=[[60863,32768,32768],[97582,0,0],[409536,32768,32768],[546048,0,0]])
 base=dict(file='../naruto-wankai/sound-736.wav',rate=22050,samples=273024,channels=1,sha256=S['sha'](sound))
 m['audio']={'1277':dict(file='../stock-rukia-super-bisha-audio/super.wav',rate=22050,samples=29952,channels=1,sha256=S['sha']((HERE.parent/'assets/stock-rukia-super-bisha-audio/super.wav').read_bytes())), '736-start':dict(**base,outPoint44=170228),'736-end':dict(**base,outPoint44=97079,envelope=m['envelope'][:2])}
 out.mkdir(parents=True,exist_ok=True)
 for name,data in [('move.png',png),('bsface4.png',face),('manifest.json',(json.dumps(m,ensure_ascii=False,separators=(',',':'))+'\n').encode())]:
  (out/name).write_bytes(data);print(name,len(data),S['sha'](data))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for n in ('src','jar','out'):p.add_argument(n,type=Path)
 a=p.parse_args();export(a.src,a.jar,a.out)
