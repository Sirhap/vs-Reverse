// Presentation only. Nothing in this module creates a battle result, edits a mission or navigates.
import {isOriginalArcadeContinue} from "./original-arcade-continue.mjs";
const answers=new Set(["KeyJ","KeyK","KeyL","KeyU","KeyI","KeyO"]);
export function createArcadeContinuePresentation({canvas,pack,score,drawLoser,audioContext,getMusicGain=()=>.7,getSfxGain=()=>.7,
  onYes,onNo,onBack,windowTarget=globalThis.window}={}){
  if(!isOriginalArcadeContinue(pack)||!canvas?.getContext||!Number.isSafeInteger(score)||score<0||
     !audioContext?.createBufferSource||![drawLoser,getMusicGain,getSfxGain,onYes,onNo,onBack].every(fn=>typeof fn==="function"))return null;
  const ctx=canvas.getContext("2d"),abort=new AbortController(),{signal}=abort,voices=new Set();
  let frame=5,selected=null,arrow=null,arrowFrame=1,hover=null,age=0,idle=false,done=false,destroyed=false,track=null;
  const snapshot=()=>Object.freeze({frame,selected,arrow,arrowFrame,age,idle,done});
  function sound(key,loop=false){
    const b=pack.sound(key);if(!b||destroyed)return;
    const src=audioContext.createBufferSource(),gain=audioContext.createGain();
    src.buffer=b;src.loop=loop;gain.gain.value=loop?getMusicGain():getSfxGain();src.connect(gain);gain.connect(audioContext.destination);
    voices.add(src);src.onended=()=>{src.disconnect();gain.disconnect();voices.delete(src);};src.start();return src;
  }
  const stopMusic=()=>{if(track){voices.delete(track);track.stop();track=null;}};
  const paint=()=>{if(!destroyed){ctx.clearRect(0,0,canvas.width,canvas.height);
    pack.paint(ctx,{frame,score,arrow,arrowFrame,drawLoser:c=>drawLoser(c,{idle,age})});}};
  function setArrow(key){
    selected=key;
    if(pack.buttons(frame).some(b=>b.name===key)){arrow=key;sound("focus");}
  }
  function stop(){if(!done){done=true;abort.abort();stopMusic();}}
  function select(key){
    if(done||destroyed||!arrow)return;
    const old=frame;selected=key;
    if(old===50&&(key==="yes"||key==="no")){
      frame=key==="yes"?92:55;idle=key==="yes";if(idle)age=0;arrow=null;hover=null;
    }
    sound("confirm");
    if(old===238&&key==="back"){stop();onBack();return;}
    paint();
  }
  function tick(){
    if(done||destroyed)return snapshot();
    age++;
    if(arrow){arrowFrame=arrowFrame%14+1;paint();return snapshot();}
    frame++;
    if(frame===20)sound("f20");
    if(frame===50){arrowFrame=1;setArrow("yes");}
    if(frame===85){
      frame=132;selected=null;onNo();sound("gameover");stopMusic();
    }else if(frame===124){paint();stop();onYes();return snapshot();}
    else if(frame===181)sound("f181");
    else if(frame===238){arrowFrame=1;setArrow("back");}
    paint();return snapshot();
  }
  function wake(){if(audioContext.state==="suspended")audioContext.resume().catch(()=>{});}
  windowTarget.addEventListener("keydown",e=>{
    if(done||!arrow||e.repeat||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||
       e.target?.closest?.("input, textarea, select, [contenteditable]"))return;
    if(e.code!=="KeyA"&&e.code!=="KeyD"&&!answers.has(e.code))return;
    wake();e.preventDefault();
    if(answers.has(e.code)){select(selected);return;}
    // On F238 a direction can change the selected name but cannot move its
    // arrow to a nonexistent yes/no clip (GameOverState.setArrow).
    setArrow(e.code==="KeyA"?"yes":"no");paint();
  },{signal});
  function hit(e){
    const b=canvas.getBoundingClientRect();if(!b.width||!b.height)return null;
    const x=(e.clientX-b.left)*800/b.width,y=(e.clientY-b.top)*600/b.height;
    return pack.buttons(frame).find(a=>x>=a.x&&x<a.x+a.width&&y>=a.y&&y<a.y+a.height)?.name??null;
  }
  canvas.addEventListener("pointermove",e=>{if(!arrow||e.pointerType==="touch")return;const k=hit(e);
    if(k!==hover){hover=k;if(k){setArrow(k);paint();}}},{signal});
  canvas.addEventListener("pointerleave",()=>{hover=null;},{signal});
  canvas.addEventListener("click",e=>{if(done||!arrow)return;const k=hit(e);if(k){wake();select(k);}},{signal});
  track=sound("continue",true);paint();
  return Object.freeze({tick,read:snapshot,dispose(){if(destroyed)return;stop();destroyed=true;
    for(const src of voices){try{src.stop();}catch{}}
  }});
}
