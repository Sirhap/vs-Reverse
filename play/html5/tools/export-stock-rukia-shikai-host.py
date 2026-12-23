#!/usr/bin/env python3
"""Verify in-match form 2 without importing the separately selectable fighter's HUD.
Export the exact F1 inner idle provenance and 24 frame-3 actor definitions,
not as executable combat actions. Opening on 1035 is a different signed pack.
"""
import argparse,json,re,runpy
from pathlib import Path


R=runpy.run_path(str(Path(__file__).with_name('rukia_ground_skill_art.py')))
W,A,T=R['W'],R['AIR'],R['TITLE']
need,sha,tag=W['require'],W['sha'],T['tag']
rootdir=Path(__file__).resolve().parents[3]
scripts=rootdir/'decompiled/fighters/rukia/scripts/rukia_fla'
def export(main,out):
    need(not out.exists() and not out.resolve().is_relative_to(rootdir),'fresh isolated destination required')
    raw=A['BASE']['get_source'](main)
    need(sha(raw)==A['BASE']['SOURCE_SHA'],'wrong original input')
    root=W['load_timeline'](raw)
    timeline=lambda id:list(W['tags'](W['definition'](root,39,id),4))
    st=W['frame_states'](root,3)
    need([v[1] for v in st]==[{}, {1:(499,A['BASE']['OUTER'],'mc')},{1:(952,A['BASE']['OUTER'],'mc')}],'outer form')
    actor=timeline(952);s=W['frame_states'](iter(actor),1)[0]
    need(s==('站立',{1:(500,(65536,0,0,65536,10,9),'AImain'),23:(509,A['BASE']['STAND_MATRIX'],None),28:(510,A['BASE']['BODY_MATRIX'],'bdmn')}),'bad new host')
    need(W['frame_states'](iter(timeline(510)),1)==[(None,{1:(4,W['IDENTITY'],None)})] and W['rect'](W['definition'](root,32,4),2)[0]==(0,1319,0,810),'body')
    frames=W['frame_states'](iter(timeline(509)),12); ids=[502,504,506,508]
    need(all(slots=={1:(ids[i//3],W['IDENTITY'],None)} for i,(_,slots) in enumerate(frames)),'new idle layout')
    labels={};n=1;body=True
    for k,d in actor:
        if k in (26,70) and W['u16'](d,1 if k==26 else 2)==28:body=True
        if k==28 and W['u16'](d)==28:body=False
        if k==43:labels[d.rstrip(b'\0').decode()]=n
        if k==1:
            if 1035<=n<=1096:need(not body,'unexpected opening hurtbody')
            n+=1
    need((n-1,labels['开场'],labels['站立'])==(1174,1035,1),'actor labels')
    code=(scripts/'MainTimeline.as').read_bytes()
    need(sha(code)=='baffbb51321102f7df7246113f454fd95b0736e9689825ef9540c87f63a0f82e','decompiled action source differs')
    expr=r'this\.defineAction\("([^"]+)",(\{[^}]+\})\);'
    prev,after=code.decode().split('internal function frame3()')
    acts={k:json.loads(v) for k,v in re.findall(expr,after)}
    need(len(acts)==24 and set(k for k,_ in re.findall(expr,prev))<=acts.keys(),'incomplete action redefinitions')
    stats={k:int(v) for k,v in re.findall(r'this\.\$fighter_ctrler\.(speed|jumpPower|heavy|defenseType) = (\d+);',after)}
    need(stats==dict(speed=9,jumpPower=15,heavy=2,defenseType=0),'wrong form physics')
    m=dict(schema='bvn33-rukia-shikai-host/v1',source=sha(raw),outerFrame=3,actor=952,actorFrames=n-1,
           rosterId='rukia',hud='assets/face/rukia_m.png',idleActorFrame=1,idleClip=509,idleFrames=12,
           body=dict(id=510,shape=4,matrix=A['BASE']['BODY_MATRIX'],rect=[0,1319,0,810]),stats=stats,labels=labels,
           actions=acts,idleShapes=ids)
    data=(json.dumps(m,ensure_ascii=False,separators=(',',':'))+'\n').encode()
    out.mkdir();(out/'definition.json').write_bytes(data)
    print(len(data),sha(data))
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for a in ('main','out'):p.add_argument(a,type=Path)
    a=p.parse_args();export(a.main,a.out)
