import assert from "node:assert/strict";
// Only read the real native #519 composition. Repaint its exact source, transformation and
// pre-existing background into two detached comparison canvases; never alter the game canvas.
export async function observeQuality(p){
 await p.addInitScript(()=>{
  const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;window.qualityPixels=[];
  proto.drawImage=function(image,...args){
   if(this.canvas.id!=="duel"||image.width!==116||image.height!==605||args.length!==8||
     this.globalCompositeOperation!=="lighter"||window.qualityPixels.length>=8)return Reflect.apply(draw,this,[image,...args]);
   const m=this.getTransform(),span=144,x=Math.max(0,Math.min(this.canvas.width-span,Math.floor(m.e-span/2))),
     y=Math.max(0,Math.min(this.canvas.height-span,Math.floor(m.f-span/2)));
   const before=this.getImageData(x,y,span,span),result=Reflect.apply(draw,this,[image,...args]),actual=this.getImageData(x,y,span,span).data;
   const sampled=[false,true].map(s=>{
    const c=document.createElement("canvas");c.width=c.height=span;const ctx=c.getContext("2d");
    ctx.putImageData(before,0,0);ctx.setTransform(m.a,m.b,m.c,m.d,m.e-x,m.f-y);
    ctx.globalAlpha=this.globalAlpha;ctx.globalCompositeOperation=this.globalCompositeOperation;
    ctx.imageSmoothingEnabled=s;Reflect.apply(draw,ctx,[image,...args]);
    return ctx.getImageData(0,0,span,span).data;
   });
   let distinct=0,match=[0,0];
   for(let k=0;k<actual.length;k+=4){
    const same=(a,b)=>a[k]===b[k]&&a[k+1]===b[k+1]&&a[k+2]===b[k+2];
    if(same(sampled[0],sampled[1]))continue;
    distinct++;for(let n=0;n<2;n++)if(same(actual,sampled[n]))match[n]++;
   }
   window.qualityPixels.push({distinct,match,smooth:this.imageSmoothingEnabled,source:args.slice(0,4)});return result;
  };
 });
}
export async function setQuality({p,level,tapRow,until,tap}){
 const levels=["low","medium","high","best"];assert(levels.includes(level));
 await tapRow("option",31);await p.clock.runFor(220);await tapRow("option",32);await p.clock.runFor(1150);
 const press=async(k,n=1)=>{for(let i=0;i<n;i++)await p.keyboard.press(k);};
 await press("s",8);
 const values=[];for(let i=0;i<4;i++){await press("d");values.push(await p.evaluate(()=>window.bvnStockTitleEvidence.settings.events.findLast(e=>e.type==="settings-value")?.value));}
 assert.deepEqual(values,["high","best","low","medium"]);
 await press("d",(levels.indexOf(level)+3)%4);await press("s");await press("j");
 await until(w=>w.title.titleInput,"Applied "+level);assert.equal(await p.evaluate(()=>localStorage.getItem("bvn33-native-quality")),level);
 await tap(390,300,33);await until(w=>w.title.menuInput,"Training after real QUALITY");
}
export async function assertQualityPixels(p,level){
 const samples=await p.evaluate(()=>window.qualityPixels),want=Number(level==="best");
 const sample=samples.find(s=>s.distinct>=25&&s.smooth===!!want&&s.match[want]/s.distinct>.95&&s.match[1-want]/s.distinct<.05);
 assert(sample,"No matching real #519 pixels: "+JSON.stringify(samples));console.log(JSON.stringify({quality:level,actual519:sample}));
}
