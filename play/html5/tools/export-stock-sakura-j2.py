import argparse,json,runpy,zipfile
from pathlib import Path
S=runpy.run_path(str(Path(__file__).with_name('export-stock-sakura-base.py')));W,J=S['W'],S['J']
M=(17150,0,0,61489,177,-311)
def export(source,out):
 assert W['sha'](source.read_bytes())=='ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14'
 with zipfile.ZipFile(source) as z:raw=z.read('assets/fighter/sakura.swf')
 assert W['sha'](raw)==S['SOURCE']
 root=W['load_timeline'](raw);assert W['frame_states'](root,2)[1][1]=={1:(629,S['STAGE'],'mc')}
 actor=W['definition'](root,39,629);assert W['u16'](actor,2)==1156
 records=list(W['tags'](actor,4));states=J['tracked_frames'](records,set(range(182,199)));clips={};rows=[]
 mark=lambda m:S['stage_rect'](S['bounds'](m,0,0,1319/20,810/20))
 assert W['rect'](W['definition'](root,32,13),2)[0]==(0,1319,0,810)
 for f in range(182,198):
  label,layers=states[f];sid=118 if f<184 else 120 if f<186 else 122 if f<188 else 124;active=f in (186,187);ci=J['COLOR_IDENTITY']
  assert layers=={1:(5,(65536,0,0,65536,10,9),'AImain',ci),23:(sid,(65536,0,0,65536,-284,-905),None,ci),29:(14,S['MARKER'],'bdmn',ci),**({24:(14,M,'k2atm',ci)} if active else {})}
  assert label==('砍2' if f==182 else None)
  if sid not in clips:clips[sid]=S['cut'](root,sid)
  w,h,p,bid,off=clips[sid];rows.append(dict(frame=f,shape=sid,bitmap=bid,rgba=W['sha'](p),dest=S['stage_rect'](S['bounds'](layers[23][1],*off,w,h)),active=active))
 assert states[198][0] is None
 assert [c[:2]+c[3:] for c in clips.values()]==[(68,70,117,(0,15)),(68,70,119,(-210,0)),(68,70,121,(-500,0)),(68,70,123,(-500,0))]
 f=1;events=[]
 for kind,d in records:
  if kind==1:f+=1
  elif 182<=f<198 and kind in (15,89):events.append((f,kind,d.hex()))
 assert events==[(186,15,'2d0000')]
 png,w,h,crops=W['build_atlas'](clips)
 for r in rows:r['src']=crops[r['shape']]
 m=dict(schema='bvn33-sakura-j2/v1',source=S['SOURCE'],actor=629,outer=S['STAGE'],body=mark(S['MARKER']),attack=mark(M),attackMatrix=M,markerShape=13,markerClip=14,image=dict(file='j2.png',width=w,height=h,sha256=W['sha'](png)),cells=rows,swing=dict(frame=186,soundId=45,source='stock-sakura-j1'))
 data=(json.dumps(m,ensure_ascii=False,separators=(',',':'))+'\n').encode()
 assert W['sha'](data)=='a3b981f6848496e5be05fedfad6537e0409717595ef4019f1e7bef60933821dc'
 out.mkdir(parents=True,exist_ok=True);(out/'j2.png').write_bytes(png);(out/'manifest.json').write_bytes(data)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('output',type=Path);a=p.parse_args();export(a.source,a.output)
