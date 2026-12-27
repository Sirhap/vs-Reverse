export async function playNarutoGroundKo(p, readFight, initial){
  let b=initial;const first=new Map();
  // An actual Level6 Ichigo gets the first J at extended range. If hit,
  // jump on recovery, close above his swing, then use the neutral key at
  // short range. Holding direction+J requests a catch, not this attack.
  let held={},motion="walk",seenAir=false,hurt=false;
  const steer=async keys=>{for(const c of ["KeyK","KeyD","KeyA","KeyJ"])if(held[c]&&!keys[c])await p.keyboard.up(c);
    for(const c of ["KeyD","KeyA","KeyK","KeyJ"])if(keys[c]&&!held[c])await p.keyboard.down(c);held=keys;};
  for(let i=0;i<2300&&b.phase==="active";i++){
    const dx=b.p2.x-b.p1.x,face=Math.sign(dx),direction=face>0?"KeyD":"KeyA",gap=Math.abs(dx);
    let keys={};
    if(motion==="air"){
      seenAir||=b.p1.y<568;
      if(gap>3)keys[direction]=true;
      if(seenAir&&b.p1.y>=569.99){motion="fight";seenAir=false;}
    }else if(motion==="walk"){if(gap>85)keys[direction]=true;else motion="fight";}
    if(motion==="fight"){
      keys=b.p1.facing!==face&&b.p1.active==="move"?{[direction]:true}:gap<=36?{KeyJ:true}:{[direction]:true};
      hurt||=b.p1.active==="hurt";
      if(hurt&&b.p1.active==="move"){keys={[direction]:true,KeyK:true};motion="air";hurt=false;}
    }
    await steer(keys);await p.clock.runFor(16);b=await readFight();
    for(const r of b.rows)if(r.round===1)first.set(r.tick+":"+r.contact.attacker,r.contact);
    if(i%180===0)console.error("Mode12 original Naruto KO",i,b.p1.hp,b.p2.hp,b.clock.displayTime,b.phase);
  }
  await steer({});
  return {battle:b,first};
}
