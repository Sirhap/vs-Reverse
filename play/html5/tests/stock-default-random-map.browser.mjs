import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
// No seeded RNG, direct state writes, or diagnostic route. Each press is a new genuine lock attempt.
const outcomes=[],accepted=[];
for(let visit=0;visit<4&&(!outcomes.length||!accepted.length);visit++){
 await withDefaultCpuFight(async({live})=>{
    assert.deepEqual(live.fight.hp,[1000,1000]);assert.equal(live.fight.mode,22);
 },{chooseMap:async({p,map,middle})=>{
   const read=()=>p.evaluate(()=>{
    const s=window.bvnCharacterSelectEvidence;
    return {stage:s.stage,mode:s.mode,index:s.mapIndex,preview:s.mapId,selected:s.selectedMap,
      paint:s.mapPaint?.mapId,transfer:s.transfer?.phase,events:s.events,notice:document.querySelector("#asset-status")?.textContent};
   });
   await p.evaluate(async()=>{
    const {maps}=await (await fetch("assets/map-thumbnails/manifest.json")).json();
    const img=await createImageBitmap(await(await fetch("assets/"+maps[0].thumbnail)).blob());
    const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;
    proto.drawImage=function(image,...args){
     if(this.canvas.id!=="duel"||image.width!==450||image.height!==240||args.length!==4)return Reflect.apply(draw,this,[image,...args]);
     // Existing subsequent chrome overlays are not thumbnail pixels. Capture the real draw
     // at its authored depth and independently replay the expected authenticated random card.
     const c=document.createElement("canvas");c.width=this.canvas.width;c.height=this.canvas.height;const q=c.getContext("2d");
     q.drawImage(this.canvas,0,0);q.setTransform(this.getTransform());q.imageSmoothingEnabled=this.imageSmoothingEnabled;
     q.globalAlpha=this.globalAlpha;q.globalCompositeOperation=this.globalCompositeOperation;Reflect.apply(draw,q,[img,...args]);
     const result=Reflect.apply(draw,this,[image,...args]),box=[335,231,96,80];
     const expected=q.getImageData(...box).data,actual=this.getImageData(...box).data;
     let matches=0,colours=new Set();for(let i=0;i<expected.length;i+=4){
      colours.add([expected[i],expected[i+1],expected[i+2]].join(","));
      if(expected.slice(i,i+4).every((n,j)=>n===actual[i+j]))matches++;
     }
     window.randomMapPixels={colours:colours.size,matches,pixels:expected.length/4,count:maps.length,names:Object.fromEntries(maps.map(m=>[m.id,m.name]))};
     proto.drawImage=draw;img.close();return result;
    };
   });
   await p.clock.runFor(60);const art=await p.evaluate(()=>window.randomMapPixels);
   assert.equal(art.count,15);assert(art.colours>15&&art.matches/art.pixels>.99,JSON.stringify(art));
   for(let i=0;i<160;i++){
    await middle(map.board.zones.center);await p.clock.runFor(45);
    const s=await read(),e=s.events.at(-1);assert.equal(s.preview,"random");
    if(e?.type==="map-confirm"){
      assert.equal(e.previewId,"random");assert.equal(e.mapId,"xianshi");assert(e.randomDraws>=1);
      assert.equal(s.selected,"xianshi");accepted.push({id:e.mapId,draws:e.randomDraws,stillPaints:s.paint,pixels:art.matches});return;
    }
    assert.equal(e?.type,"selection-boundary",JSON.stringify(s));assert.equal(s.stage,"map");assert.equal(s.selected,null);
    assert.equal(s.paint,"random");assert.equal(s.transfer??"map","map");
    assert(e.randomDraws>=1&&e.previewId==="random"&&e.id!=="xianshi"&&e.id!=="random");
    assert.equal(e.name,art.names[e.id]);assert(s.notice.includes(e.name)&&s.notice.includes("尚不能入场"),s.notice);
    outcomes.push({id:e.id,draws:e.randomDraws});
   }
   throw Error("No naturally sampled playable map; no seed or fallback was substituted.");
 }});
}
assert(outcomes.length&&accepted.length);console.log(JSON.stringify({realRolls:outcomes,accepted}));
