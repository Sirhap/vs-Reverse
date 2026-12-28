// FighterEffectCtrl uses a knockout white/yellow GlowFilter (20 × 20, strength 2,
// quality 1). Apply one separable box pass to the signed pose's actual alpha.
export function stockSteelGlow(bitmap,c,color){
  const pad=10,W=c.sw+2*pad,H=c.sh+2*pad,g=new OffscreenCanvas(W,H).getContext("2d",{willReadFrequently:true});g.drawImage(bitmap,c.sx,c.sy,c.sw,c.sh,pad,pad,c.sw,c.sh);
  const p=g.getImageData(0,0,W,H),a=p.data,tmp=new Uint16Array(W*H);
  for(let y=0;y<H;y++){let sum=0;for(let x=-pad;x<W;x++){
    if(x+pad<W)sum+=a[(y*W+x+pad)*4+3];if(x-pad>=0)sum-=a[(y*W+x-pad)*4+3];if(x>=0)tmp[y*W+x]=sum;}}
  for(let x=0;x<W;x++){let sum=0;for(let y=-pad;y<H;y++){
    if(y+pad<H)sum+=tmp[(y+pad)*W+x];if(y-pad>=0)sum-=tmp[(y-pad)*W+x];if(y<0)continue;
    const i=(y*W+x)*4;a[i]=a[i+1]=255;a[i+2]=color===0xffffff?255:0;a[i+3]=Math.min(255,sum/200)*(1-a[i+3]/255);}}
  g.putImageData(p,0,0);return g.canvas;
}
// BitmapFilterView renders the target display itself, not its collision box.
// Measure the signed actor's transformed raster draws before applying the
// shared filter to the assembled alpha, so a multi-part pose has one outline.
export function createStockActorSteelGlow(drawActor,color=0xffff00){
 const measure=new OffscreenCanvas(1,1).getContext("2d");let key=null,ink=null,left=0,top=0;
 return (world,a)=>{
  const next=a.frame+":"+a.active+":"+a.facing;
  if(next!==key){
   const pose={...a,x:0,y:0,renderX:0,renderY:0};
   let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
   measure.drawImage=function(image,...args){
    const [x,y,w,h]=args.length===8?args.slice(4):[args[0],args[1],args[2]??image.width,args[3]??image.height];
    const m=this.getTransform();for(const dx of [x,x+w])for(const dy of [y,y+h]){
     const X=m.a*dx+m.c*dy+m.e,Y=m.b*dx+m.d*dy+m.f;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y);
    }
   };
   measure.resetTransform();drawActor(measure,pose);ink=null;key=next;
   if(x1>x0&&y1>y0){
    left=Math.floor(x0);top=Math.floor(y0);const sw=Math.ceil(x1)-left,sh=Math.ceil(y1)-top;
    const image=new OffscreenCanvas(sw,sh),g=image.getContext("2d");g.imageSmoothingEnabled=false;g.translate(-left,-top);drawActor(g,pose);
    ink=stockSteelGlow(image,{sx:0,sy:0,sw,sh},color);
   }
  }
  if(ink)world.drawImage(ink,(a.renderX??a.x)+left-10,(a.renderY??a.y)+top-10);
 };
}
