// Edit both key sets only through the actual unparameterized settings UI.
// The calling test then navigates to the existing opt-in cold Mode21; that
// route is NOT currently installed as a default-home leaf.
import assert from "node:assert/strict";
const key="bvn33-native-player-bindings";
const sets=[["w","s","a","d","q","k","l","u","i","o"],["Home","End","g","h","f","v","b","n","m","m"]];
export async function configureMode21Keys({p,coldUrl}){
  const home=new URL(coldUrl);home.search="";home.hash="";await p.goto(home.href);
  const read=()=>p.evaluate(()=>window.bvnStockTitleEvidence);
  async function until(fn,message){
    for(let i=0;i<600;i++){const view=await read();if(view&&fn(view))return view;await p.clock.runFor(20);await new Promise(r=>setTimeout(r,6));}
    throw Error(message);
  }
  const tap=async({x,y,width,height})=>{const r=await p.locator("#duel").boundingBox();
    await p.touchscreen.tap(r.x+(x+width/2)*r.width/800,r.y+(y+height/2)*r.height/600);};
  async function enter(){
    const w=await until(t=>t.boot?.button&&Math.abs(t.boot.panelY-100)<.01,"UPDATE");
    await tap(w.boot.button);await until(t=>t.titleInput,"title");await tap({x:400,y:300,width:0,height:0});await until(t=>t.menuInput,"menu");
    const row=(await read()).rows.find(r=>r.key==="option");await tap(row);await p.clock.runFor(220);await tap(row);
    await until(t=>t.settings?.rows?.length,"settings rows");
  }
  const press=async(k,n=1)=>{while(n--)await p.keyboard.press(k);};
  const editor=async()=>{await press("j");await until(t=>t.settings?.keys,"inner");await p.clock.runFor(340);};
  const close=async item=>{await press("s",item);await press("j");await p.clock.runFor(350);};
  const stored=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  await enter();
  for(const [i,set] of sets.entries()){
    if(i)await press("s");
    await editor();assert.equal((await read()).settings.keys.seat,i+1);await press("j");for(const k of set)await press(k);
    await close(2);assert.equal(await stored(),null);
  }
  await press("w",2);await press("j");
  const saved=await stored();assert.equal(saved[1].attack,81);assert.equal(saved[2].attack,70);
  // After reload, cancel a P2 factory-reset draft and APPLY the outer menu.
  await p.reload({waitUntil:"domcontentloaded"});await enter();await press("s");await editor();
  assert.equal((await read()).settings.keys.draft.attack,70);await press("s");await press("j");
  assert.equal((await read()).settings.keys.draft.attack,97);await press("s",2);await press("j");await p.clock.runFor(350);
  await press("w",2);await press("j");assert.deepEqual(await stored(),saved);
}
export async function checkMode21Selectors({p,board}){
  const eff=async k=>{await p.keyboard.down(k);await p.clock.runFor(80);await p.keyboard.up(k);await p.clock.runFor(45);};
  assert.deepEqual((await board()).focus,[0,9]);
  await p.keyboard.down("h");await p.clock.runFor(80);await p.keyboard.up("h"); // held from title
  assert.deepEqual((await board()).focus,[0,9],"Repeated P2 direction leaked across scenes");
  await eff("ArrowLeft");assert.deepEqual((await board()).focus,[0,9]);
  await eff("g");assert.deepEqual((await board()).focus,[0,8]);await eff("h");assert.deepEqual((await board()).focus,[0,9]);
  await eff("f");await eff("q");assert.deepEqual((await board()).seats.map(s=>s.frame),[null,null],"Battle keys confirmed the fighter selector");
}
export async function checkOldFightKeys({p,live,readBattle}){
  await p.keyboard.down("ArrowLeft");await p.keyboard.down("Numpad1");await p.keyboard.down("j");await p.clock.runFor(180);
  const r=(await readBattle()).rows.at(-1);assert.equal(r.p2.x,live.r.p2.x);assert.equal(r.p1.x,live.r.p1.x);
  assert.equal(r.p1.pose,"idle");assert.equal(r.p2.pose,"idle");assert.equal(r.p1.hp,1000);
  for(const k of ["ArrowLeft","Numpad1","j"])await p.keyboard.up(k);
}
