import assert from "node:assert/strict";

export async function verifyRepresentativeMoveList({p,id,readPause}){
  const panel=p.locator("#representative-move-list");
  const wait=async fn=>{for(let i=0;i<150;i++){const pause=await readPause();if(fn(pause))return pause;await p.clock.runFor(20);}throw Error("Pause transition not reached");};
  const pulse=async key=>{await p.keyboard.down(key);await p.clock.runFor(75);await p.keyboard.up(key);await p.clock.runFor(70);};
  assert.equal(await panel.count(),0);
  await pulse("Escape");await wait(p=>p?.open);
  await pulse("KeyW");await pulse("KeyJ");
  const list=await wait(p=>p?.paint?.view==="move-list"&&p?.paint?.moveListReady);
  assert(list.paint.draws.some(d=>d.kind==="move-list-bitmap"&&d.symbol===2219));
  assert(await panel.isVisible(),"Representative reference is absent from live move list");
  assert.equal(await panel.getAttribute("data-fighter"),id);
  const text=await panel.innerText();
  assert(text.includes(id==="ichigo"?"黑崎·一护":id==="rukia"?"义骸":"始解"));
  assert(text.includes(id==="rukia"?"无 W+I":"W+I"));
  assert(text.includes(id==="rukia"?"空中 I":"无空中 I"));
  assert(text.includes(id==="rukia_shijie"?"无变身":"J+K"));
  if(id==="ichigo")assert(text.includes("鬼步缺原声"));
  else{assert(text.includes("满100援助气")&&text.includes("Numpad6"));assert(text.includes("地面鬼步／空中鬼下")&&text.includes("W+L 鬼上")&&text.includes("鬼步缺原声")&&!text.includes("仍待接入"));}
  const box=await panel.boundingBox();assert(box?.height>0&&box.width>0);
  assert.equal(await p.evaluate(()=>document.querySelector("#representative-move-list").scrollWidth<=document.querySelector("#representative-move-list").clientWidth),true);
  const canvas=await p.locator("#duel").boundingBox();assert(canvas&&(box.y>=canvas.y+canvas.height-1||box.x>=canvas.x+canvas.width-1),"reference overlaps original Back button");
  if(process.env.BVN_REPRESENTATIVE_SCREENSHOT)await p.screenshot({path:process.env.BVN_REPRESENTATIVE_SCREENSHOT+"-"+id+".png",fullPage:true});
  if(id==="rukia_shijie"){
    const back=list.paint.rows.find(r=>r.action==="move-list-back");assert(back?.enabled);
    await p.touchscreen.tap(canvas.x+(back.x+back.width/2)*canvas.width/800,canvas.y+(back.y+back.height/2)*canvas.height/600);
  }else await pulse("KeyJ");
  await wait(p=>p?.paint?.view==="pause");
  assert.equal(await panel.count(),0);
  await pulse("Escape");await wait(p=>!p?.open);
  assert.equal(await panel.count(),0);
  console.log(JSON.stringify({id,visibleReference:true,sourceMoveListPreserved:true,backAndResume:true}));
}
