// ShadowEffectView: sample the previous signed pose, fade retained cels and paint newest first.
export function createStockPoseShadow(emits,childTick,drawPose,sourceKey){
 let active=false,retained=false,counter=0,rows=[],starts=0,captures=0;
 return Object.freeze({
  observe(previous,current){
   if(!emits(previous)&&emits(current)){active=true;starts++;if(!retained)counter=0;retained=true;}
   if(emits(previous)&&!emits(current))active=false;
  },
  advance(animation,previous){
   if(!animation)return;
   if(active&&counter++>1){counter=0;if(emits(previous)){
    rows.push({frame:previous.frame,x:previous.renderX??previous.x,y:previous.renderY??previous.y,facing:previous.facing,
      child:childTick(previous),...(sourceKey?{source:sourceKey(previous)}:{}),alpha:.8});captures++;
   }}
   for(let i=0;i<rows.length;i++){const a=rows[i];a.alpha-=.1;if(a.alpha<=0)rows.splice(i,1);}
   if(!active&&!rows.length)retained=false;
  },
  draw(ctx){
   for(const a of [...rows].reverse()){
    ctx.save();try{ctx.globalAlpha*=a.alpha;drawPose(ctx,a);}finally{ctx.restore();}
   }
  },
  read(){return Object.freeze({active,starts,captures,paintOrder:Object.freeze([...rows].reverse().map(x=>Object.freeze({...x})))});},
  clear(){active=retained=false;counter=starts=captures=0;rows=[];}
 });
}
