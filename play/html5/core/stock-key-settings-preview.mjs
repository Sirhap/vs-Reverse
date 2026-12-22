import {STOCK_KEY_ACTIONS,stockKeyEvent,stockKeyInfo,beginStockKeyEdit,commandStockKeyEdit,captureStockKey} from "./stock-player-key-config.mjs";
const buttons=[["SET ALL","设置全部"],["SET DEFAULT","还原默认按键"],["APPLY","应用"],["CANCEL","取消"]];
const actions=[["UP","上"],["DOWN","下"],["LEFT","左"],["RIGHT","右"],["ATTACK","攻击"],["JUMP","跳跃"],["DASH","冲刺"],["SKILL","技能"],["SUPER SKILL","大招"],["SPECIAL","特殊"]];
const t=n=>Math.max(0,Math.min(1,n)),ease=x=>1-(1-t(x))**2;
export function createStockKeySettingsPreview({pack,outer,players,seat,now,play,apply,touch=false}){
  let state=beginStockKeyEdit(players,seat),index=0,exiting=null,focusAt=now,rows=[],lastCapture=null;
  const start=now,draw=(ctx,img)=>ctx.drawImage(img.image,img.x,img.y);
  const ready=at=>exiting===null&&at-start>=300;
  play(223);
  function choose(i,at){if(index!==i){index=i;focusAt=at;play(223);}}
  function confirm(at){lastCapture=null;state=commandStockKeyEdit(state,buttons[index][0]);play(224);
    if(state.done){if(state.accepted)apply(state.players);exiting=at;}}
  function key(e,menuAction,at){
    if(!ready(at))return;
    if(state.index!==null){
      const info=stockKeyEvent(e);if(info){e.preventDefault();state=captureStockKey(state,info.id);lastCapture=e.code;}return;
    }
    if(menuAction==="up"||menuAction==="down"){e.preventDefault();choose((index+(menuAction==="up"?3:1))%4,at);}
    if(menuAction==="confirm"){e.preventDefault();confirm(at);}
  }
  const hit=({x,y})=>rows.findIndex(r=>x>=r.x&&x<r.x+r.width&&y>=r.y&&y<r.y+r.height);
  function pointer(kind,point,at){
    if(!ready(at)||state.index!==null)return;
    const i=hit(point);if(i<0)return;
    if(kind==="mouse"||kind==="touch"&&i!==index)choose(i,at);
    else{choose(i,at);confirm(at);}
  }
  function offsets(at){
    const dt=exiting===null?at-start:at-exiting;
    return exiting===null?{outerY:-600*ease(dt/200),innerY:600*(1-ease(dt/300)),man:Math.min(25,16+Math.floor(Math.max(0,dt)*.03))}:
      {outerY:-600*(1-ease((dt-100)/200)),innerY:600*ease(dt/300),man:Math.min(35,26+Math.floor(Math.max(0,dt)*.03))};
  }
  function paint(ctx,at){
    const off=offsets(at);
    ctx.save();
    try{
      ctx.translate(0,off.innerY);draw(ctx,pack.keyset);
      for(const [i,action] of STOCK_KEY_ACTIONS.entries()){
        const point=pack.anchors.keys[i],name=stockKeyInfo(state.draft[action]).name,r=pack.word(name,{key:true}),max=i<4?40:60;
        const scale=r.width>max?max/r.width:i<4?.8:1;
        ctx.drawImage(r.image,r.sx,r.sy,r.width,r.height,point.x-scale*r.width/2,point.y-scale*r.height/2+(i<4?5:0),r.width*scale,r.height*scale);
      }
      const groupScale=touch?1.1:1;ctx.save();ctx.scale(groupScale,groupScale);
      rows=buttons.map(([label,cn],i)=>{
        const y=30+75*i,r=pack.word(label);pack.drawWord(ctx,label,100,y);
        if(i===index){
          const a=outer.arrow[Math.floor(Math.max(0,at-start)*.03)%outer.arrow.length];ctx.drawImage(a.image,90+a.x,y+15+a.y);
          ctx.fillStyle="#fded65";ctx.fillRect(100,y+44,r.width*(.1+.9*ease((at-focusAt)/300)),1);
          ctx.font='20px KaiTi,"楷体","Noto Sans CJK SC",sans-serif';ctx.textBaseline="top";ctx.textAlign="right";ctx.fillText(cn,100+r.width,y+48);
        }
        return {index:i,label,x:100*groupScale,y:y*groupScale+off.innerY,width:r.width*groupScale,height:44*groupScale};
      });
      ctx.restore();
      if(state.index!==null){
        draw(ctx,pack.dialog);
        const [name,cn]=actions[state.index];
        for(const [label,p] of [["PUSH A KEY FOR",pack.anchors.dialog.ct_msg],[name,pack.anchors.dialog.ct_keyname]]){
          const r=pack.word(label);pack.drawWord(ctx,label,p.x-r.width/2,p.y-30);
        }
        ctx.fillStyle="#fded65";ctx.font='20px KaiTi,"楷体","Noto Sans CJK SC",sans-serif';ctx.textAlign="center";ctx.textBaseline="top";
        ctx.fillText("请按下一个键设置【"+cn+"】",400,pack.anchors.dialog.txt.y);
      }
    }finally{ctx.restore();}
  }
  return {key,pointer,hit,offsets,paint,repeats:code=>state.index!==null&&code===lastCapture,ended:at=>exiting!==null&&at-exiting>=300,
    read:()=>({seat,focus:index,capture:state.index,draft:{...state.draft},rows:rows.map(r=>({...r})),closing:exiting!==null})};
}
