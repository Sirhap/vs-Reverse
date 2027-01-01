#!/usr/bin/env python3
"""Exact user-supplied F3/#952 bodyless KO flight/down and stopped victory."""
import argparse,json,runpy,zipfile,struct,zlib
from pathlib import Path
T=Path(__file__).parent
W=runpy.run_path(str(T/'export-stock-walk.py'))
S=runpy.run_path(str(T/'export-stock-title-menu.py'))['_SPRITES']
AUDIO=runpy.run_path(str(T/'export-stock-renji.py'))['decode_sound']
sha,require=W['sha'],W['require']
ZIP_SHA='ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14'
SWF_SHA='2989b595111317dbbb08d9e7c587f9950f6d6a87be6988ca0ea6158fd39fcd0a'
OUTER=(65536,0,0,65536,-11,-474)
IDENT=W['IDENTITY']; COLOR=((256,256,256,256),(0,0,0,0))
SEGMENTS=[(963,967,898,-1571,-907),(968,969,901,-1571,-917),(970,973,903,-1571,-917),(974,977,905,-1571,-917),(978,986,903,-1571,-917),(987,995,905,-1571,-917),(1115,1117,941,-418,-527),(1118,1119,944,-338,-427),(1120,1121,946,-338,-427),(1122,1123,948,-338,-427),(1124,1125,950,-338,-427),(1126,1127,944,-338,-427),(1128,1129,946,-338,-427),(1130,1131,948,-338,-427),(1132,1137,950,-338,-427)]
LABELS={963:'击飞',968:'击飞_落',978:'击飞_弹',987:'击飞_倒',1115:'胜利'}
LEAVES=[891,891,893,893,895,895,897,897]

def export(archive,out):
 require(sha(archive.read_bytes())==ZIP_SHA,'wrong user ZIP')
 with zipfile.ZipFile(archive) as z:
  require(z.testzip() is None,'ZIP CRC');raw=z.read('assets/fighter/rukia.swf')
 require(sha(raw)==SWF_SHA,'wrong Rukia source');root=W['load_timeline'](raw);get=lambda t,s:W['definition'](root,t,s)
 require(W['frame_states'](root,3)[2][1]=={1:(952,OUTER,'mc')},'wrong outer form')
 actor=get(39,952);require(W['u16'](actor,2)==1174,'wrong actor root')
 expected={f:(sid,x,y) for a,b,sid,x,y in SEGMENTS for f in range(a,b+1)}
 wanted=set(expected)|{996,1145};tags=[];filtered=set();f=1;sounds=[]
 for k,b in W['tags'](actor,4):
  # Existing original intro parser strips unrelated filter placement metadata;
  # no filtered depth is allowed on a captured root frame.
  if k in (26,70):
   flag=b[0];depth=W['u16'](b,1 if k==26 else 2);at=3 if k==26 else 4
   if flag&2:at+=2
   if flag&4:_,at=S['matrix'](b,at)
   if flag&8:_,at=S['color_transform'](b,at)
   if flag&16:at+=2
   if flag&32:at=b.index(0,at)+1
   if flag&2 and not flag&1:filtered.discard(depth)
   if k==70 or flag&64:
    filtered.add(depth);flag&=~64;k,b=26,bytes([flag])+b[2:at] if k==70 else bytes([flag])+b[1:at]
  elif k==28:filtered.discard(W['u16'](b))
  if f in expected and k in (15,18,19,45,89):
   require(k==15,'unexpected stream');sounds.append((f,b.hex()))
  tags.append((k,b))
  if k==1:
   require(f not in expected or not filtered,'filtered captured frame');f+=1
 states=S['tracked_frames'](tags,wanted)
 require(states[996][0]=='击飞_起' and states[1145][0]=='失败','excluded labels')
 for f,(sid,x,y) in expected.items():
  require(states[f]==(LABELS.get(f),{1:(500,(65536,0,0,65536,10,9),'AImain',COLOR),23:(sid,IDENT[:4]+(x,y),None,COLOR)}),'wrong root placement '+str(f))
 child=get(39,898);require(W['u16'](child,2)==8,'wrong flight child count')
 for f,(label,slots) in S['tracked_frames'](W['tags'](child,4),set(range(1,9))).items():
  require(label is None and slots=={1:(LEAVES[f-1],IDENT,None,COLOR)},'wrong flight child')
 require(sounds==[(964,'830302c4860000'),(1115,'ae0300'),(1125,'b70300')],'wrong original sounds')
 # Every source shape is one complete bitmap over a null placeholder fill.
 # The exact signed bitmap registration and source dimensions are retained.
 clips={}
 for sid in sorted(set(LEAVES)|{sid for sid,_,_ in expected.values() if sid!=898}):
  shape=get(2,sid);bounds,pos=W['rect'](shape,2);require(shape[pos]==2,'fill count');pos+=1
  flat=(W['BITMAP_SCALE'],0,0,W['BITMAP_SCALE'])
  require(shape[pos]==0x41 and W['u16'](shape,pos+1)==65535,'null fill');m,pos=W['matrix'](shape,pos+3);require(m==flat+(0,0),'null transform')
  require(shape[pos]==0x41 and W['u16'](shape,pos+1)==sid-1,'bitmap binding');m,pos=W['matrix'](shape,pos+3)
  x,y=m[4:];tag=get(36,sid-1);width,height=struct.unpack_from('<HH',tag,3)
  require(tag[2]==5 and m==flat+(x,y) and shape[pos]==0 and bounds==(x,x+width*20,y,y+height*20),'bitmap bounds')
  argb=zlib.decompress(tag[7:]);require(len(argb)==width*height*4,'ARGB length');rgba=bytearray(len(argb))
  for i in range(0,len(argb),4):
   alpha,*rgb=argb[i:i+4];require(all(c<=alpha for c in rgb),'invalid premultiplied channels')
   straight=[(c*255+alpha//2)//alpha if alpha else 0 for c in rgb]
   require([(c*alpha+127)//255 for c in straight]==rgb,'lossless premultiplied roundtrip')
   rgba[i:i+4]=bytes([*straight,alpha])
  clips[sid]=(width,height,bytes(rgba),sid-1,(x,y))
 png,w,h,rects=W['build_atlas'](clips);out.mkdir(parents=True,exist_ok=True);(out/'actor.png').write_bytes(png)
 cells={sid:{'rect':rects[sid],'bitmap':bitmap,'offset':offset,'rgbaSha256':sha(rgba)} for sid,(_,_,rgba,bitmap,offset) in clips.items()}
 audio={str(f):AUDIO(get,sid,out/('sound-'+str(sid)+'.wav')) for f,sid in [(964,899),(1115,942),(1125,951)]}
 # StartSound #899 carries an explicit 44.1kHz out-point (34500 samples).
 audio['964']['out44']=34500
 require([(a['id'],a['hz'],a['channels'],a['count'],a['seek']) for a in audio.values()]==[(899,44100,2,34560,0),(942,22050,1,7399,1633),(951,11025,1,7092,1633)],'wrong original PCM metadata')
 m={'schema':'bvn33-rukia-shikai-reactions/v1','source':SWF_SHA,'archive':ZIP_SHA,'actor':952,'outerFrame':3,'outer':OUTER,'root':expected,'nested':{'898':LEAVES},'labels':LABELS,'cells':cells,'atlas':{'file':'actor.png','width':w,'height':h,'bytes':len(png),'sha256':sha(png)},'audio':audio,'retainedDownFrame':987,'winnerStopFrame':1137}
 b=(json.dumps(m,separators=(',',':'),ensure_ascii=False)+'\n').encode();(out/'manifest.json').write_bytes(b);print(sha(b),[(k,v['sha256']) for k,v in audio.items()])

if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('archive',type=Path);p.add_argument('out',type=Path);a=p.parse_args();require(not a.out.resolve().is_relative_to(Path(__file__).resolve().parents[3]),'private export first');export(a.archive,a.out)
