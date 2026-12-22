import assert from "node:assert/strict";
export function observeCityPaint(){
   const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,rows=[];window.cityFrames=rows;
   let frame;
   proto.drawImage=function(image,...args){
    if(this.canvas.id==="duel"){
      if(image.width===1000&&image.height===397){
       const t=this.getTransform();frame={camera:[t.a,t.e,t.f],front:[],actors:0};
       rows.push(frame);if(rows.length>240)rows.shift();
      }else if(frame&&[[30,229],[79,48]].some(([w,h])=>image.width===w&&image.height===h)){
       frame.front.push({x:args[0],y:args[1],alpha:this.globalAlpha});
       if(frame.front.length===12)frame=null;
      }else if(frame&&args.length===8)frame.actors++;
    }
    return Reflect.apply(draw,this,[image,...args]);
   };
}
export async function verifyCityRoute({p,born,waitFight,route}){
 const east=route==="east",seat=east?"p2":"p1",go=east?"ArrowRight":"a",back=east?"ArrowLeft":"d",jump=east?"Numpad2":"k",y=east?492.2:493.2;
 assert.deepEqual([born.p1.x,born.p2.x],[374.1,637.1]);
 await p.keyboard.down(go);
 await waitFight(r=>east?r.p2.x>=800:r.p1.x<=220,"Did not reach original city platform");
 await p.keyboard.up(go);await p.clock.runFor(50);await p.keyboard.down(jump);
 await waitFight(r=>r[seat].y<550,"Real jump did not start");await p.keyboard.up(jump);
 const roof=await waitFight(r=>Math.abs(r[seat].y-y)<.00001&&r[seat].frame===1,"Did not land on authored city platform");
 // Compare every independent foreground clip against native idle body geometry on a stopped roof.
 await p.clock.runFor(75);
 const probe=await p.evaluate(async()=>{
   const r=window.bvnStockTrainingFightEvidence.rows.at(-1),f=window.cityFrames.findLast(v=>v.front.length===12);
   const m=await (await fetch("assets/xianshi/stage.json")).json();
   return {actors:[r.p1,r.p2],front:f.front,clips:m.layers.filter(v=>v.opticalBounds)};
 });
 const actors=probe.actors.map((a,i)=>{
   // Source first-form F1 marker measured independently in the first-J source fixture.
   const oa=65536,od=i?65582:65536,ox=i?-13:20,oy=i?-478:-479,ax=i?26443:19817,dx=i?-245:-231,dy=i?-416:-406;
   const w=oa*ax*1319/(65536**2*20),h=od*72356*810/(65536**2*20),x=(ox+oa*dx/65536)/20,y=(oy+od*dy/65536)/20;
   return {x:a.x+(a.facing===1?x:-x-w),y:a.y+y,w,h};
 });
 for(const [i,layer] of probe.clips.entries()){
   const actual=probe.front[i],b=layer.opticalBounds,x=b.x+actual.x-layer.x,y=b.y+actual.y-layer.y;
   const faded=actors.some(a=>x<a.x+a.w&&a.x<x+b.width&&y<a.y+a.h&&a.y<y+b.height);
   assert.equal(actual.alpha,faded?.5:1,"Incorrect per-clip registration: "+layer.id);
 }
 await p.keyboard.down(back);await waitFight(r=>east?r.p2.x<=690:r.p1.x>=324,"Did not leave platform");await p.keyboard.up(back);
 const ground=await waitFight(r=>r[seat].y===570,"Did not land on main floor");
 const frames=await p.evaluate(()=>window.cityFrames.filter(r=>r.front.length===12&&r.actors>=2));
 assert(frames.length);const faded=frames.find(f=>f.front.some(v=>v.alpha===.5)&&f.front.some(v=>v.alpha===1));
 assert(faded,"Source MapMain.renderOptical: no independently fading original foreground clip after walking and jumping");
 assert(frames.every(f=>f.front.every(v=>[.5,1].includes(v.alpha))));
 assert(frames.some(f=>f.camera.some((v,i)=>v!==faded.camera[i])),"Camera never followed native coordinates");
 // To reach the hard wall the opponent must not hold the opposite screen edge.
 await p.keyboard.down(east?"d":"ArrowLeft");await p.keyboard.down(go);
 await waitFight(r=>east?r.p2.x>=990:r.p1.x<=10,"Native wall check was not reached");
 await p.keyboard.up(go);await p.keyboard.up(east?"d":"ArrowLeft");
 const wall=await waitFight(r=>east?r.p2.x===990:r.p1.x===10,"Native pre-velocity wall did not settle after release");
 console.log(JSON.stringify({route,seat,platform:[roof.last[seat].x,roof.last[seat].y],floor:[ground.last[seat].x,ground.last[seat].y],wall:wall.last[seat].x,
   matchedClipAlphas:faded.front.map(v=>v.alpha),camera:faded.camera}));
}
