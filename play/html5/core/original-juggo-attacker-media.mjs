// Source #213 tu and #220 kuwu. Root placeholders are mounts, never actor hits.
// kuwu reuses the original #171 atlas; its nested #219 keeps animating on F5 stop.
const F=Object.freeze;
const valid=(f,x,y,face)=>Number.isSafeInteger(f)&&Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(face);
const apply=(ctx,[a,b,c,d,e,g])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,e/20,g/20);
export function juggoAttackerMedia(group,m,image,sounds){
 if(group!=="down-u")return;
 const info=m.audio[365],points=info.envelopePoints,pcm=sounds.get(365),src=pcm.getChannelData(0);
 // #187 StartSound: all positions land on native samples; left ramps out
 // between 3775 and 3850; right steps to zero at the duplicated final position.
 if(info.hz!==11025||info.count!==3975||info.out44!==15900||JSON.stringify(points)!=="[[0,32768,32768],[15100,32768,32768],[15400,0,32768],[15400,0,0]]")throw Error("Unexpected #187 StartSound");
 const out=new AudioBuffer({numberOfChannels:2,sampleRate:pcm.sampleRate,length:info.out44/4});
 for(let ch=0;ch<2;ch++){
  const dest=out.getChannelData(ch);let i=0;
  for(let n=0;n<dest.length;n++){
   const pos=n*4;while(i+1<points.length&&points[i+1][0]<=pos)i++;
   const a=points[i],b=points[i+1],g=b?a[ch+1]+(b[ch+1]-a[ch+1])*(pos-a[0])/(b[0]-a[0]):a[ch+1];
   dest[n]=src[n]*g/32768;
  }
 }sounds.set(365,out);
 function draw(ctx,s,f,age){
  const c=m.children[s],im=image(s===213?"actor":"kuwu");
  for(const [sym,mx] of c.rows[f]){
   ctx.save();try{apply(ctx,mx);if(sym===219)draw(ctx,219,1+age%4,age);
   else {const [x,y,w,h,l,t]=(s===213?m.cells:m.shotCells)[sym];ctx.drawImage(im,x,y,w,h,l,t,w,h);}}
   finally{ctx.restore();}
  }
 }
 return {attackerMount(f){const q=image()&&m.mounts[f];return q?F({symbol:q[0],x:q[1][4]/20,y:q[1][5]/20}):null;},
  attackerMark(s,f,x,y,face){if(!image()||!valid(f,x,y,face))return null;
   const v=m.children[s]?.marks[f];if(!v)return null;
   const [name,[a,, ,d,tx,ty]]=v,left=tx/20,width=a/65536*1319/20;
   return {name,x:x+(face===1?left:-left-width),y:y+ty/20,width,height:d/65536*810/20};
  },
  drawAttacker(ctx,s,f,x,y,face,childAge=0){if(!image()||![213,220].includes(s)||!valid(f,x,y,face)||!m.children[s].rows[f]||!Number.isSafeInteger(childAge)||childAge<0)return false;
   ctx.save();try{ctx.translate(x,y);ctx.scale(face,1);draw(ctx,s,f,childAge);}finally{ctx.restore();}return true;
  }};
}
