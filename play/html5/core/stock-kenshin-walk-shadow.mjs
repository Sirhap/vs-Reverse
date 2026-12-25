// FighterMcCtrler F10 starts shadow(255,50,-255); idle/doAction/hurt end emission.
// Source EffectCtrl runs independent 30Hz afterimage capture/decay, not a dash effect.
import {isOriginalKenshinMotion} from "./original-stock-kenshin.mjs";
const isWalk=a=>a?.id==="kenshin"&&a.slot==="p2"&&a.active==="move"&&a.pose==="walk"&&a.frame>=10&&a.frame<=20;
export function createKenshinWalkShadow(motion){
 if(!isOriginalKenshinMotion(motion))throw TypeError("Original Kenshin walk source required");
 let active=false,retained=false,counter=0,rows=[],starts=0,captures=0;
 return Object.freeze({
  observe(previous,current){
   if(!isWalk(previous)&&isWalk(current)){active=true;starts++;if(!retained)counter=0;retained=true;}
   if(isWalk(previous)&&!isWalk(current))active=false;
  },
  advance(animation,previous){
   if(!animation)return;
   if(active&&counter++>1){counter=0;if(isWalk(previous)){
    rows.push({frame:previous.frame,x:previous.renderX??previous.x,y:previous.renderY??previous.y,facing:previous.facing,
      child:Math.max(0,(previous.move?.evidence?.childFrame??1)-1),alpha:.8});captures++;
   }}
   for(let i=0;i<rows.length;i++){const a=rows[i];a.alpha-=.1;if(a.alpha<=0)rows.splice(i,1);}
   if(!active&&!rows.length)retained=false;
  },
  draw(ctx){
   for(const a of [...rows].reverse()){
    ctx.save();try{ctx.globalAlpha*=a.alpha;motion.draw(ctx,a.frame,a.x,a.y,a.facing,a.child,true);}finally{ctx.restore();}
   }
  },
  read(){return Object.freeze({active,starts,captures,paintOrder:Object.freeze([...rows].reverse().map(x=>Object.freeze({...x})))});},
  clear(){active=retained=false;counter=starts=captures=0;rows=[];}
 });
}
