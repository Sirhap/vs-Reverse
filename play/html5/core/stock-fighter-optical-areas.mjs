// FighterMC.findBodyArea takes bdmn.getBounds(_fighterDisplay); FighterCtrler.getCurrentRect
// mirrors that rectangle about the actor foot, not its image center. FighterMain.getArea
// keeps the body Rectangle object, so a missing marker retains the last populated rectangle.
import {stockOpticalMarkers} from "./stock-optical-markers.mjs";
const bodies=new Map(Object.entries(stockOpticalMarkers).map(([id,{length,outer,runs}])=>{
 const [oa,od,ox,oy]=outer;
 const frames=Array(length+1);
 for(let i=0;i<runs.length;i++){
  const [from,a,d,x,y]=runs[i],next=runs[i+1]?.[0]??length+1;
  frames.fill(a===undefined?null:Object.freeze({x:(ox+oa*x/65536)/20,y:(oy+od*y/65536)/20,
    width:oa*a*1319/(65536**2*20),height:od*d*810/(65536**2*20)}),from,next);
 }
 return [id,frames];
}));
export function createStockFighterOpticalAreas(){
 const previous=[];
 return actors=>actors.map((a,i)=>{
  const id=a?.id??a?.fighterId,table=bodies.get(id),anchor=a?.anchor??a;
  const frame=a?.timeline==="intro"?a.visualFrame:a?.frame??a?.visualFrame??(a?.anchor?1:NaN);
  if(!table||!Number.isInteger(frame)||frame<1||frame>=table.length||!Number.isFinite(anchor?.x)||
     !Number.isFinite(anchor?.y)||![1,-1].includes(a?.facing)){previous[i]=null;return null;}
  const b=table[frame];
  if(!b)return previous[i]?.id===id?previous[i].area:null;
  const area={x:anchor.x+(a.facing===1?b.x:-b.x-b.width),y:anchor.y+b.y,width:b.width,height:b.height};
  previous[i]={id,area};return area;
 });
}
