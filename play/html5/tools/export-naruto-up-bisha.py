#!/usr/bin/env python3
"""#737 上必杀 with detached #518 翻身 clone, original #7 portrait and sound."""
import argparse,io,json,re,runpy,struct,subprocess,wave
from pathlib import Path
HERE=Path(__file__).resolve().parent
S=runpy.run_path(str(HERE/"export-stock-first-j.py"));T=runpy.run_path(str(HERE/"export-stock-title-menu.py"))
OUT=(65536,0,0,65582,-13,-478);CUES=[3,8,12,16,20,25,30,35,39,43]
def callbacks(path,lo,hi):
 txt=path.read_text()
 return {int(f):re.sub(r"\s+","",x).replace("parent.$mc_ctrler.","").replace("parent.$effect_ctrler.","effect.").replace("this.$attacker_ctrler.","") for f,x in re.findall(r"internal function frame(\d+)\(\) : \*\s*\{(.*?)\n      \}",txt,re.S) if lo<=int(f)<=hi}
def export(src,jar,out):
 raw=src.read_bytes();assert S["sha"](raw)==S["SOURCE"]["naruto"][0] and S["sha"](jar.read_bytes())==T["FFDEC_SHA"]
 root=S["load_timeline"](raw);get=lambda k,i:S["definition"](root,k,i)
 assert S["frame_states"](root,2)[1][1]=={1:(737,OUT,"mc")} and S["rect"](get(32,8),2)[0]==(0,1319,0,810)
 assert any(k==76 and b"\x07\x00bsface1\x00" in d for k,d in root)
 assert any(k==76 and b"\x06\x02"+"naruto_fla.鸣人_砍技2_13".encode()+b"\x00" in d for k,d in root)
 leaves=set();rows={};frame_sounds={737:{719:[493]},518:{f:[84,75] for f in CUES}}
 for sym,start,end in [(737,717,825),(518,1,72)]:
  tags=list(S["tags"](get(39,sym),4));begins=[];n=1
  for k,b in tags:
   if k in (15,89) and start<=n<=end:begins.append((n,k,b.hex()))
   n+=k==1
  assert begins==([(719,15,"ed0100")] if sym==737 else [(f,15,h) for f in CUES for h in ("540000","4b0008020000000094401e3d5682000000000000")])
  if sym==518:assert n-1==73
  rows[sym]={}
  for f,(label,ls) in S["tracked_frames"](tags,set(range(start,end+1))).items():
   assert label==("上必杀" if (sym,f)==(737,717) else None)
   paint=[];body=hit=spawn=None
   for depth,(sid,m,name,color) in sorted(ls.items()):
    assert color==S["COLOR_IDENTITY"]
    if name=="AImain":assert sym==737 and depth==1 and sid==10;continue
    if name=="bdmn":assert sid==9 and sym==737 and depth in [28,57];body=m;continue
    if name=="fensheng":assert sym==737 and sid==518 and depth==24 and m==(65536,0,0,65536,1131,-126);spawn=[sid,*m];continue
    if name:
     assert sym==518 and sid==9 and depth==32
     assert (name,m)==(("sbsatm",(193602,0,0,281728,-2100,-3502)) if f<46 else ("sbs2atm",(92552,0,0,99762,-962,-1235)))
     hit=[name[:-3],*m];continue
    get(2,sid);leaves.add(sid);paint.append([depth,sid,*m])
   assert bool(body)==(sym==737 and (f<719 or f>=789));assert bool(spawn)==(sym==737 and 791<=f<=794)
   assert (hit[0] if hit else None)==("sbs" if sym==518 and 8<=f<=45 else "sbs2" if sym==518 and 46<=f<=49 else None)
   assert bool(paint)==(sym==737 or f<63) # Original F63–72 tail is empty, not a standing replacement.
   rows[sym][f]=dict(paint=paint,body=body,hit=hit,spawn=spawn)
 scripts=HERE.parents[2]/"decompiled/fighters/naruto/scripts/naruto_fla"
 cb={737:callbacks(scripts/"鸣人全动作_1.as",717,826),518:callbacks(scripts/"鸣人_砍技2_13.as",1,73)}
 assert cb=={737:{719:'effect.bisha(false,"鸣人1");',788:'effect.endBisha();',791:'addAttacker("fensheng",{"x":{"moveToTarget":true,"offset":0},"y":{"moveToTarget":false,"offset":0},"applyG":true});effect.shine();',826:'idle();'},518:{1:'',51:'endAct();'}}
 outer=(scripts/"MainTimeline.as").read_text().split("internal function frame3()")[0];assert 'defineBishaFace("鸣人1",bsface1)' in outer
 hits={name:json.loads(re.search(r'this.defineAction\("'+name+r'",(\{[^}]+\})\);',outer)[1]) for name in ['sbs','sbs2']}
 assert [(v['power'],v['hitType'],v['hitx'],v['hity'],v['hurtTime'],v['hurtType'],v['isBreakDef'],v['checkDirect']) for v in hits.values()]==[(30,2,0,2,800,0,False,False),(30,1,10,0,0,1,False,False)]
 audio={};files={}
 for n,folder,sha,hz,ch,size in [(84,'naruto-zhao3','0fb6103693d1be1de0a7b806204c97c83ff27bdd7766a91be6ceba0f66bc07a3',22050,2,8064),(75,'naruto-down-j','fbb65b486a24f8b920fdc9c5f037c86137780ccab0ad14711137ad71f9fd5f32',11025,1,9792)]:
  f=f'../{folder}/sound-{n}.wav';assert S['sha']((out.parent/folder/f'sound-{n}.wav').read_bytes())==sha;audio[n]=dict(file=f,sha256=sha,rate=hz,samples=size,channels=ch)
 audio[75]['envelope']=[[0,16532,15646],[33366,0,0]]
 b=get(14,493);assert b[2]==0x2a and struct.unpack_from('<Ih',b,3)==(55872,1669) and S['sha'](b[9:])=='03b686c33f1d35744fcdcf919bbda87663ed2e31bb717eacc12fd2c744f1112b'
 dec=subprocess.run(['ffmpeg','-nostdin','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=b[9:],capture_output=True,check=True);pcm=dec.stdout[1669*2:(1669+55872)*2];assert not dec.stderr and len(pcm)==111744
 buf=io.BytesIO()
 with wave.open(buf,'wb') as w:w.setparams((1,2,22050,0,'NONE','not compressed'));w.writeframes(pcm)
 data=buf.getvalue();files['sound-493.wav']=data;audio[493]=dict(file='sound-493.wav',sha256=S['sha'](data),rate=22050,samples=55872,channels=1)
 png,(aw,ah),cells,portrait=runpy.run_path(str(HERE/"naruto_bisha_art.py"))["art"](src,jar,leaves,get,S,T,7)
 m=dict(source=S["SOURCE"]["naruto"][0],actor=737,clone=518,outer=OUT,rows=rows,cells=cells,callbacks=cb,hits=hits,audio=audio,frameSounds=frame_sounds,portrait=dict(file='bsface1.png',symbol=7,sha256=S['sha'](portrait)),atlas=dict(width=aw,height=ah,sha256=S['sha'](png)))
 out.mkdir(parents=True,exist_ok=True)
 for f,b in {'manifest.json':(json.dumps(m,ensure_ascii=False,separators=(',',':'))+'\n').encode(),'move.png':png,'bsface1.png':portrait,**files}.items():
  (out/f).write_bytes(b);print(f,len(b),S['sha'](b))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for n in ('src','jar','out'):p.add_argument(n,type=Path)
 a=p.parse_args();export(a.src,a.jar,a.out)
