import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {createStockCharacterSelect,updateStockCharacterSelect} from "../core/stock-character-select-state.mjs";
import {createStockAssistSelect,updateStockAssistSelect} from "../core/stock-assist-select-state.mjs";
import {createStockMapSelect,updateStockMapSelect,isStockMode12MapConfirmation} from "../core/stock-map-select-state.mjs";
import {createStockTitleMenu,stepStockTitleMenu} from "../core/stock-title-menu.mjs";
import {mayStockTeamFirstFight,supportsStockTeamFirstFight} from "../core/stock-team-battle-world.mjs";
const asset=file=>JSON.parse(readFileSync(new URL("../assets/"+file,import.meta.url)));
const grid=asset("character-select/grid.json"),assists=asset("assist-select/grid.json");
test("Mode12 authentic title submenu is optional, only CPU leaf is wired",()=>{
 let s=createStockTitleMenu({allowTeam:true}),now=500;
 const step=command=>{const r=stepStockTitleMenu(s,{now:now+=1001,command});s=r.state;return r.events;};
 step({type:"open"});step({type:"confirm"});assert.equal(s.section,"team");
 assert.deepEqual(step({type:"confirm"}),[{type:"scope-boundary",id:"team-arcade"}]);
 step({type:"down"});assert.deepEqual(step({type:"confirm"}),[{type:"scope-boundary",id:"team-people"}]);
 step({type:"down"});assert.equal(step({type:"confirm"})[0].id,"team-cpu");
 assert.deepEqual(step(),[{type:"open-character-select",mode:12}]);
});
test("both teams use P1 only, each requires three distinct members, P2 owns independent copies, F13 and held keys honored",()=>{
 let s=createStockCharacterSelect(grid,{mode:12,enableStockRandom:true,random:()=>0}),now=500;
 const tick=(p1={},p2={},pointer)=>s=updateStockCharacterSelect(s,{now:now+=34,animation:true,inputs:[p1,p2],pointer,random:()=>0});
 const confirm=()=>tick({confirm:true});
 const finish=(held=false)=>{for(let i=0;i<8;i++)tick(held?{confirm:true}:{});};
 tick({}, {confirm:true});assert.equal(s.seats[0].teamPicks.length,0);
 confirm();finish(true);assert.equal(s.seats[0].slot,1);
 tick({confirm:true});assert.equal(s.seats[0].teamPicks.length,1);
 tick();tick({}, {},{kind:"touch",slot:0});assert.equal(s.seats[0].slot,1);
 confirm();finish();assert.equal(s.seats[0].slot,2);
 confirm();finish();assert.equal(s.seats[0].hidden,true);assert.equal(s.seats[1].slot,9);
 tick({}, {},{kind:"click",slot:0});finish();assert.equal(s.seats[1].teamPicks[0].id,"ichigo");assert.equal(s.seats[1].slot,9);
 confirm();finish();assert.equal(s.seats[1].slot,8);confirm();finish();
 assert.equal(s.phase,"close");now+=300;
 assert.deepEqual(tick().selected,[["ichigo","rukia","renji"],["ichigo","naruto","sakura"]]);
 assert(Object.isFrozen(s.selected)&&s.selected.every(Object.isFrozen));
});
test("random selection excludes prior own team picks but not opposing team",()=>{
 let s=createStockCharacterSelect(grid,{mode:12,enableStockRandom:true,random:()=>0}),now=500;
 const tick=(pointer)=>s=updateStockCharacterSelect(s,{now:now+=34,animation:true,pointer,random:()=>0});
 tick();tick({kind:"click",slot:64});assert.equal(s.seats[0].teamPicks[0].id,"ichigo");
 for(let i=0;i<8;i++)tick();assert.equal(s.seats[0].slot,64);assert.equal(s.seats[0].randomPick.pool.length,47);
 tick({kind:"click",slot:64});assert.equal(s.seats[0].teamPicks[1].id,"rukia");
 for(let i=0;i<8;i++)tick();tick({kind:"click",slot:64});
 for(let i=0;i<8;i++)tick();assert.equal(s.seats[0].teamPicks[2].id,"renji");
 tick({kind:"click",slot:64});assert.equal(s.seats[1].teamPicks[0].id,"ichigo");
});
test("Mode12 assist/map preserve both immutable triplets; signed cue is owned, not a cloned notice",()=>{
 const fighters=[["ichigo","rukia","renji"],["ichigo","sasuke","naruto"]];
 assert.throws(()=>createStockAssistSelect(assists,{mode:12,fighters:[["ichigo","ichigo","renji"],fighters[1]]}));
 let s=createStockAssistSelect(assists,{mode:12,fighters,random:()=>0}),now=500;
 const tick=(inputs=[])=>s=updateStockAssistSelect(s,{now:now+=34,animation:true,inputs,random:()=>0});
 tick([{confirm:true}]);for(let i=0;i<8;i++)tick();tick([{confirm:true}]);for(let i=0;i<8;i++)tick();now+=300;tick();
 const event=s.events.find(e=>e.type==="init-map");assert.deepEqual(event.fighters,fighters);assert.deepEqual(event.assists,["kon","garra"]);
 const maps=["random","xianshi","liuhunjie","jingyantin","shuangji","shihunjietongdao","jianchang","zoulang","muyecun","wenquan","pubu","louding","yuzhibocun","senlin","wuyingcun"].map((id,i)=>({id,random:i===0}));
 let m=createStockMapSelect(maps,{...event,now,initialMapId:"xianshi",mode:12});
 m=updateStockMapSelect(m,{now:now+300,pointer:{kind:"click",target:"center"}});
 const cue=m.events.find(e=>e.type==="map-confirm");assert(isStockMode12MapConfirmation(cue));assert(!isStockMode12MapConfirmation({...cue}));assert.deepEqual(cue.fighters,fighters);
 assert.throws(()=>updateStockMapSelect({...m},{now:now+400}));
});


test("first-pair menu projection permits only the existing Mode12 pair contract, never attests resources",()=>{
 const aids=["kon","garra"],city="xianshi";
 for(const pair of [["ichigo","rukia"],["ichigo","rukia_shijie"],["ichigo","ichigo"],["rukia","naruto"],["rukia_shijie","naruto"],["lee","chad"],["renji","sasuke"]])
   assert(mayStockTeamFirstFight(...pair,city,aids),pair.join("/"));
 for(const pair of [["rukia","ichigo"],["rukia_shijie","rukia"],["naruto","rukia"],["renji","rukia_shijie"],["random","naruto"]])
   assert(!mayStockTeamFirstFight(...pair,city,aids),pair.join("/"));
 assert(!mayStockTeamFirstFight("ichigo","rukia","liuhunjie",aids));
 assert(!mayStockTeamFirstFight("ichigo","rukia",city,[...aids].reverse()));
 assert(!supportsStockTeamFirstFight({map:{scene:city},assists:aids.map(id=>({id})),teams:[[{id:"ichigo"}],[{id:"rukia"}]]}));
});
