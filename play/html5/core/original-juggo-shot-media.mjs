// #171 has "hitmc" but no "main": Bullet.setHitVO caches the entire initial
// display bounds relative to the owner. Collision shape is not the actor body.
const F=Object.freeze;
const point=([a,b,c,d,e,g],[x,y])=>[(a*x+c*y)/65536+e/20,(b*x+d*y)/65536+g/20];
const corners=([l,r,t,b])=>[[l,t],[r,t],[r,b],[l,b]].map(([x,y])=>[x/20,y/20]);
export function juggoShotMedia(group,m,image){
 if(group!=="neutral-u")return;
 const shot=m.shot,specs=new Map(),[leaf,art]=shot.rows[1];
 for(const [f,[name,mat]] of Object.entries(shot.placed)){
  const x=(m.outer[4]+mat[4])/20,y=(m.outer[5]+mat[5])/20;
  const points=[[shot.bounds[leaf],art],[shot.markerBounds,shot.marks[1]]].flatMap(([r,mx])=>corners(r).map(p=>point(m.outer,point(mat,point(mx,p)))));
  const xx=points.map(p=>p[0]-x),yy=points.map(p=>p[1]-y),left=Math.min(...xx),top=Math.min(...yy);
  specs.set(+f,F({symbol:shot.symbol,name,localX:mat[4]/20,localY:mat[5]/20,outerX:m.outer[4]/20,outerY:m.outer[5]/20,loop:shot.labels.loop,hit:shot.labels.hit,total:Object.keys(shot.rows).length,bounds:F({x:left,y:top,width:Math.max(...xx)-left,height:Math.max(...yy)-top})}));
 }
 return {shotSpec:f=>image()&&specs.get(f)||null,
  drawShot(ctx,f,x,y,face){
   const im=image();if(!im||!Number.isInteger(f)||!Object.hasOwn(shot.rows,f)||!Number.isFinite(x)||!Number.isFinite(y)||![1,-1].includes(face))return false;
   const row=shot.rows[f];if(!row)return true;
   const [id,[a,b,c,d,tx,ty]]=row,[sx,sy,w,h,l,t]=m.cells[id];ctx.save();
   try{ctx.translate(x,y);ctx.scale(face,1);ctx.transform(a/65536,b/65536,c/65536,d/65536,tx/20,ty/20);ctx.drawImage(im,sx,sy,w,h,l,t,w,h);}
   finally{ctx.restore();}return true;
  }};
}
