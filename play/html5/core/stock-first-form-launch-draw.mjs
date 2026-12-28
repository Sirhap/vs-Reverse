import {findOriginalIchigoZhao3HurtCell} from "./original-ichigo-zhao3-hurt.mjs";
export function drawFirstFormLaunch(ctx,a,{fly,ko},tintedImage=null){
   if(a.active!=="zhao3-fly"||a.slot!=="p1")return false;
   const f=findOriginalIchigoZhao3HurtCell(fly,a.frame,a.childFrame);
   const k=ko.actor.ichigo.find(c=>c.frame===(a.frame>=805&&a.frame<814?805:a.frame>=814&&a.frame<823?814:a.frame));
   const cell=f??k,image=f?fly.image:k?ko.images.ichigo:null;
   if(!cell||!image)return false;
   ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(tintedImage?tintedImage(a,image):image,cell.sx,cell.sy,cell.sw,cell.sh,cell.x,cell.y,cell.width??cell.sw,cell.height??cell.sh);}finally{ctx.restore();}
   return true;
  }
