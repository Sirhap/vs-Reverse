import {isVerifiedOriginalArcadeTutorial} from "./original-stock-arcade-tutorial.mjs";
import {loadStockPlayerKeys,stockKeyInfo} from "./stock-player-key-config.mjs";
const menuSkip=new Set(["Escape","KeyJ","KeyK","KeyL","KeyU","KeyI","KeyO"]);
// Native timeline callbacks, not a destination selector or a simulated Arcade battle.
export function createStockArcadeTutorial(pack,{startedAt=performance.now(),players=loadStockPlayerKeys(),audio=null,onComplete=()=>{}}={}){
  if(!isVerifiedOriginalArcadeTutorial(pack)||!Number.isFinite(startedAt))throw TypeError("Verified original tutorial required");
  const m=pack.layout,keys=m.keys.map(k=>({...k,name:stockKeyInfo(players?.[1]?.[k.key])?.name??k.initial}));
  let frame=m.playStart,target=frame,skipping=false,failed=false,complete=false,disposed=false,windowFrames=[];
  const pending=new Map(),missing=new Set();
  function prepare(start){
    windowFrames=[frame,...Array.from({length:12},(_,i)=>start+i).filter(f=>f<=m.completeFrame)];pack.keep(windowFrames);
    for(const f of windowFrames){
      if(pack.frame(f)||pending.has(f)||missing.has(f))continue;
      const p=pack.request(f).then(b=>{if(!b&&windowFrames.includes(f)&&!disposed)missing.add(f);}).finally(()=>pending.delete(f));pending.set(f,p);
    }
  }
  prepare(frame);audio?.switchMusic("back");
  function requestSkip(now){
    if(disposed||failed||complete||skipping||!Number.isFinite(now)||now-startedAt<m.inputDelayMs)return false;
    skipping=true;target=m.skipFrame;prepare(target);return true;
  }
  function key(code,now){return menuSkip.has(code)&&requestSkip(now);}
  function tap(x,y,now){const [l,t,w,h]=m.skipHitRect;return x>=l&&x<l+w&&y>=t&&y<t+h&&requestSkip(now);}
  function step(){
    if(disposed||failed||complete)return false;
    if(target===frame)target++;
    if(missing.has(target)){failed=true;audio?.stopMusic();return false;}
    if(!pack.frame(target)){prepare(target);return false;}
    frame=target;prepare(frame);
    if(frame===m.completeFrame){complete=true;audio?.stopMusic();onComplete();}return true;
  }
  function draw(ctx){
    const b=pack.frame(frame);if(disposed||!b)return false;
    ctx.save();ctx.beginPath();ctx.rect(0,0,800,600);ctx.clip();ctx.fillStyle="#000";ctx.fillRect(0,0,800,600);ctx.drawImage(b,m.drawX,m.drawY);
    if(frame<m.completeFrame)for(const k of keys){
      const [l,t,r,bt]=k.bounds;ctx.save();ctx.translate(k.x,k.y);ctx.scale(k.scale,k.scale);ctx.beginPath();ctx.rect(l,t,r-l,bt-t);ctx.clip();
      ctx.font=k.height+"px Arial";ctx.textBaseline="alphabetic";ctx.fillStyle="#000";ctx.fillText(k.name,l+2.8,t+18.2);ctx.restore();
    }
    ctx.restore();return true;
  }
  return Object.freeze({draw,step,key,tap,requestSkip,get state(){return Object.freeze({frame,skipping,complete,failed,disposed});},
    dispose(){if(!disposed){disposed=true;audio?.stopMusic();pack.dispose();windowFrames=[];}}});
}
