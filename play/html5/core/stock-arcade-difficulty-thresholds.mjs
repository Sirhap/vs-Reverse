// Original FighterAILogic state tables (decompiled/main/scripts/net/play5d/game/bvn/fighter/ctrler/ai/FighterAILogic.as).
// Select a single probability out of ten. This does not grant a move or claim it has a consumer.
const one=[0,0,0,0,0,0],ten=[10,10,10,10,10,10];
const at=(level,values)=>values[level-1];
const states=(level,state,ordinary,overrides={})=>at(level,overrides[state]??ordinary);
export function arcadeSourceDifficultyThreshold(key,{level,state=0,cont=false,breaks=false,dist=0,deltaY=0,energy=100,opposite=false,toward=false,bulletDx=0,bulletDy=0}={}){
 if(!Number.isInteger(level)||level<1||level>6)return null;
 const s=(d,o)=>states(level,state,d,o),a=v=>at(level,v),superState={16:[.2,.5,0,0,0,0],10:[0,.2,.5,2,1,1],11:[0,0,.1,0,0,0],12:[0,0,.1,0,0,0],13:[0,0,.1,0,0,0]};
 switch(key){
 case "dash":
  if(energy<40){
   if(dist>200&&toward)return s([0,0,.1,.5,0,0],{10:[0,.05,.3,1,0,0],11:[0,.05,.3,1,0,0],12:one,13:one});
   return s([0,0,.05,0,0,0],{10:one,11:one,12:one,13:one});
  }
  if(dist>200&&opposite)return s([.5,1,2,5,7,9],{10:[0,0,.1,3,1,0],11:[0,0,.05,1,0,0],12:one,13:one});
  return s([0,0,.05,.1,0,0],{10:one,11:one,12:one,13:one});
 case "attack":return s(cont?[1,2,3,6,9,10]:[.5,1,4,6,8,10],{20:[.5,1,3,2,2,1],16:[.5,1,1,.5,0,0],10:[.5,1,1,0,0,0],11:one,12:one,13:one});
 case "skill":return s(breaks?(cont?[.1,.2,.5,3,6,10]:[0,.2,.5,2,1,0]):(cont?[0,0,.1,1,5,10]:[.1,.5,1,3,2,.2]),{20:breaks?(cont?[0,.2,.7,5,7,9]:[.1,.2,.5,1,2,2]):[0,0,1,1,0,0],16:[.5,1,.5,0,0,0],10:[0,0,0,1,1,2],11:one,12:one,13:one});
 case "super":return breaks?s(cont?[0,0,.3,2,5,10]:[.1,.2,.5,2,2,2],{...superState,20:cont?[0,0,.5,3,7,9]:[.1,.2,1,6,8,10]}):
  s(cont?[0,0,.5,4,8,10]:[.2,.5,1,2,2,0],{...superState,21:[.2,.5,1,3,5,6],14:[.2,.5,1,3,4,4],20:cont?[.2,.5,1,3,2,1]:[.2,.5,1,2,1,0]});
 case "catch":return dist<50?s([0,.5,1,3,2,1],{20:[1,2,4,5,7,10]}):s([0,.5,1,0,0,0],{20:[1,2,3,4,3,2]});
 case "assist":return s([0,.02,.05,.05,0,0],{20:[0,.02,.05,.1,.3,.5],12:one,13:one});
 case "guardTurn":return a([1,2,4,5,6,8]);
 case "move":return s([3,5,7,8,9,10],{10:[2,4,5,3,1,0],11:[2,4,3,2,0,0],12:[2,1,0,0,0,0],13:[2,1,0,0,0,0]});
 case "jump":
  if(cont)return s([1,2,3,2,1,0],{21:[0,1,2,3,3,4]});
  return deltaY>50?s([2,3,4,5,6,6],{12:[2,1,0,0,0,0],13:[2,1,0,0,0,0]}):s([.01,0,0,0,0,0],{12:[.02,0,0,0,0,0],13:[.02,0,0,0,0,0]});
 case "jumpDown":return deltaY< -50?s([2,3,4,5,6,6],{12:[2,1,0,0,0,0],13:[2,1,0,0,0,0]}):s([.01,0,0,0,0,0],{12:[.02,0,0,0,0,0],13:[.02,0,0,0,0,0]});
 case "downJump":return s([0,0,.2,1,3,5],{11:one,12:one,13:one});
 case "heldDefense":return s(ten,{40:[5,4,4,3,2,1],0:[2,1,1,0,0,0],21:one,22:one,23:one});
 case "defense":return s(one,{10:dist<100&&Math.abs(deltaY)<100?[.5,1,3,5,7,9]:[.5,1,3,2,1,0],11:[1,3,5,7,9,10],12:[2,4,6,8,10,10],13:[2,4,6,8,10,10]});
 case "bulletDefense":return bulletDx<200&&bulletDy<150?a([2,4,5,7,9,10]):a([2,4,5,5,2,1]);
 case "specialSkill":return s([0,0,0,0,.1,.2],{11:[0,0,0,0,.2,.4]});
 case "ghostStep":return s(one,{21:[0,0,0,0,.1,.2]});
 default:return null;
 }
}
