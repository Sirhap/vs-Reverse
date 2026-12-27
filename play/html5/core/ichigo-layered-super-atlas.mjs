// Authenticated callers supply the original matrices; depth order is actor, optional underlay, then beam.
const F=Object.freeze,aff=(c,[a,b,d,e,x,y])=>c.transform(a/65536,b/65536,d/65536,e/65536,x/20,y/20);
function bounds(mat,outer){if(!mat)return null;const [a,b,c,d,x,y]=mat,X=(outer[4]+x)/20,Y=(outer[5]+y)/20,
 xx=[0,1319/20*a/65536,810/20*c/65536,1319/20*a/65536+810/20*c/65536],yy=[0,1319/20*b/65536,810/20*d/65536,1319/20*b/65536+810/20*d/65536];
 return F({x:X+Math.min(...xx),y:Y+Math.min(...yy),width:Math.max(...xx)-Math.min(...xx),height:Math.max(...yy)-Math.min(...yy)});
}
export function ichigoLayeredSuperAtlas(m,atlas,valid){
 const draw=(ctx,id)=>{const [sx,sy,w,h,x,y]=m.cells[id];ctx.drawImage(atlas,sx,sy,w,h,x,y,w,h);};
 return {body:f=>valid()?bounds(m.bodies[f],m.outer):null,hit:f=>valid()?bounds(m.hit[f],m.outer):null,
   draw(ctx,{x,y,facing,frame,overlayChild=1}){
    if(!valid()||![x,y].every(Number.isFinite)||![1,-1].includes(facing)||![1,2].includes(overlayChild)||!Number.isInteger(frame)||!m.rows[frame])return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(facing,1);aff(ctx,m.outer);
     const [id,mat]=m.rows[frame];ctx.save();try{aff(ctx,mat);draw(ctx,id);}finally{ctx.restore();}
     const under=m.underlay?.[frame];if(under){ctx.save();try{aff(ctx,under[1]);draw(ctx,under[0]);}finally{ctx.restore();}}
     const clip=m.flash[frame];if(clip&&clip[1]){aff(ctx,clip[0]);ctx.globalAlpha*=clip[1]/256;
      for(const [shape,matrix,child,alpha] of m.overlay[overlayChild]){
       ctx.save();try{aff(ctx,matrix);if(child)aff(ctx,child);ctx.globalAlpha*=alpha/256;draw(ctx,shape);}finally{ctx.restore();}
      }
     }return true;
    }finally{ctx.restore();}
   }};
}
