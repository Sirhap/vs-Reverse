import assert from "node:assert/strict";
import {watchAudio} from "./observe-audio-gain.mjs";

export async function configure({p,tapRow,until,tap}){
  const press=async(key,times=1)=>{for(let n=0;n<times;n++)await p.keyboard.press(key);};
  await tapRow("option",31);await p.clock.runFor(220);await tapRow("option",32);await p.clock.runFor(1150);
  await press("j");
  await until(w=>w.title.settings?.keys?.seat===1,"P1 KEY SET");
  await p.clock.runFor(340);await press("j");
  for(const k of ["w","s","g","h","f","k","l","u","i","o"]){await press(k);await p.clock.runFor(35);}
  await press("s",2);await press("j");await p.clock.runFor(360);
  assert.equal(await p.evaluate(()=>localStorage.getItem("bvn33-native-player-bindings")),null);
  await press("s",6);await press("a",2); // SOUND
  await press("s");await press("a");    // BGM
  await press("s");await press("d",2);  // QUALITY
  const v=await p.evaluate(()=>bvnStockTitleEvidence.settings.values);
  assert.deepEqual([v.sound,v.bgm,v.quality],[.3,.5,"best"]);
  await press("s");await press("j");
  await until(w=>w.title.titleInput,"APPLY returns to title");
  await p.addInitScript(watchAudio);
  await p.reload({waitUntil:"domcontentloaded"});
  const notice=await until(w=>w.title?.boot?.button&&Math.abs(w.title.boot.panelY-100)<.01,"fresh UPDATE");
  const b=notice.title.boot.button;
  await tap(b.x+(b.width??b.w)/2,b.y+(b.height??b.h)/2,33);
  await until(w=>w.title.titleInput,"fresh title");
  const saved=await p.evaluate(()=>[JSON.parse(localStorage.getItem("bvn33-native-player-bindings"))[1],
    JSON.parse(localStorage.getItem("bvn33-native-private-volumes")),localStorage.getItem("bvn33-native-quality")]);
  assert.deepEqual([saved[0].attack,saved[0].right,saved[1],saved[2]],[70,72,{soundVolume:.3,bgmVolume:.5},"best"]);
  await tap(390,300,34);await until(w=>w.title.menuInput,"fresh menu");
  console.log(JSON.stringify({saved}));
}

export async function verify({p,born,waitFight}){
  await p.keyboard.down("d");await p.keyboard.down("j");await p.clock.runFor(320);
  await p.keyboard.up("d");await p.keyboard.up("j");
  const old=await p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
  assert(old.length>5&&old.every(r=>!r.p1.right&&!r.p1.j&&r.p1.x===born.p1.x&&r.p1.frame===1),"old keys leaked");
  await p.keyboard.down("h");await p.keyboard.down("ArrowLeft");
  const moved=await waitFight(r=>r.p1.right&&r.p1.x>born.p1.x&&r.p2.x-r.p1.x<=43,"mapped H approach");
  await p.keyboard.up("h");await p.keyboard.up("ArrowLeft");await p.clock.runFor(55);
  await p.keyboard.down("f");await waitFight(r=>r.p1.j&&r.p1.admitted===127,"mapped F attack");
  await p.keyboard.up("f");
  const hit=(await waitFight(r=>r.contacts.some(h=>h.attacker==="p1"&&h.sourceFrame===131),"actual J1 impact")).last;
  assert.equal(hit.p2.hp,960);
  const audio=await p.evaluate(()=>actualVolumeProbe.read().filter(e=>e.kind==="start"));
  const check=(n,level,loop)=>{
    const starts=audio.filter(e=>e.n===n&&e.loop===loop);
    assert(starts.length&&starts.every(e=>e.running&&e.gain.length===1&&Math.abs(e.gain[0]-level)<1e-6),JSON.stringify({n,level,audio}));
    return starts;
  };
  const music=check(479808,.5,true),swing=check(8064,.3,false).find(e=>e.hz===44100&&e.ch===1&&e.tick===hit.tick);
  assert(swing,"Missing original swing at mapped F131");
  const impact=check(7423,.3,false);
  console.log(JSON.stringify({oldKeysInactive:true,x:moved.last.p1.x,hp:hit.p2.hp,music,swing,impact}));
}
