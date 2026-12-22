import test from "node:test";
import assert from "node:assert/strict";
import {stockKeyInfo,defaultStockPlayers,beginStockKeyEdit,commandStockKeyEdit,captureStockKey,loadStockPlayerKeys,saveStockPlayerKeys,stockControlBindings} from "../core/stock-player-key-config.mjs";
const sequence=[89,89,71,72,70,71,76,85,73,79];
test("only names in KyoKeyCode._keyArray: 56 entries; SPACE was declared but is absent there",()=>{
  assert.equal(Array.from({length:256},(_,i)=>stockKeyInfo(i)).filter(Boolean).length,56);
  assert.deepEqual([stockKeyInfo(32),stockKeyInfo(13),stockKeyInfo(27),stockKeyInfo(112)],[null,null,null,null]);
  assert.equal(stockKeyInfo(48).name,"O");assert.equal(stockKeyInfo(100).name,"NUM4");assert.equal(stockKeyInfo(46).name,"DELETE");
});
test("SetCtrlBtnUI: invalid inputs do not consume a slot, 10 sequential bindings, duplicate values are not swapped",()=>{
  const players=defaultStockPlayers();
  let s=commandStockKeyEdit(beginStockKeyEdit(players,1),"SET ALL");
  assert.equal(captureStockKey(s,32),s);assert.equal(s.index,0);
  for(const n of sequence)s=captureStockKey(s,n);
  assert.equal(s.index,null);
  assert.deepEqual([s.draft.up,s.draft.down,s.draft.attack,s.draft.left,s.draft.jump],[89,89,70,71,71]);
  assert.equal(commandStockKeyEdit(s,"CANCEL").players,players);
  const applied=commandStockKeyEdit(s,"APPLY").players;assert.equal(applied[1].attack,70);
  assert.equal(players[1].attack,74);assert.deepEqual(applied[2],players[2]);
  assert.deepEqual(commandStockKeyEdit(s,"SET DEFAULT").draft,players[1]);
  const select=stockControlBindings(applied,1,{left:"KeyA",attack:"KeyJ"},"select");
  const game=stockControlBindings(applied,1,{left:"KeyA",attack:"KeyJ",jump:"KeyK",assist:"KeyO"},"battle");
  assert.deepEqual([select.left,select.attack,game.left,game.attack,game.jump,game.assist],["KeyG","KeyJ","KeyG","KeyF","KeyG","KeyO"]);
});
test("outer storage save is separate from an inner APPLY; rejects malformed codes, preserves cross-seat duplicates",()=>{
  const data=new Map(),storage=()=>({getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)});
  const base=loadStockPlayerKeys(storage);
  let s=commandStockKeyEdit(beginStockKeyEdit(base,2),"SET ALL");
  for(const n of sequence)s=captureStockKey(s,n);
  const next=commandStockKeyEdit(s,"APPLY").players;
  assert.equal(loadStockPlayerKeys(storage)[2].attack,97);
  assert(saveStockPlayerKeys(storage,next));assert.deepEqual(loadStockPlayerKeys(storage)[2],next[2]);
  assert(!saveStockPlayerKeys(storage,{...next,2:{...next[2],attack:32}}));
  assert.deepEqual(loadStockPlayerKeys(storage)[2],next[2]);
});
import {bindLocalDuelInput} from "../core/local-duel-input.mjs";
test("live bindings separate editable combat actions, factory confirmation and semantic touch; shared key is not stolen",()=>{
  const base=defaultStockPlayers(),players={1:{...base[1],left:70,attack:71},2:{...base[2],jump:70}};
  const make=role=>{const root=new EventTarget(),touch=new Set(["KeyJ"]);
    const input=bindLocalDuelInput(root,{keyPlayers:players,inputRole:role,touch:{sample:()=>touch,releaseAll:()=>touch.clear()}});
    const event=(type,code)=>root.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),{code}));
    return {input,touch,event};};
  const {input,touch,event}=make("battle");assert.equal(input.sample()[0].attack,true);touch.clear();
  event("keydown","KeyF");assert.equal(input.sample()[0].left,true);assert.equal(input.sample()[1].jump,true);
  event("keyup","KeyF");event("keydown","KeyJ");assert.equal(input.sample()[0].attack,false);
  event("keydown","KeyG");assert.equal(input.sample()[0].attack,true);input.teardown();
  const s=make("select");s.touch.clear();s.event("keydown","KeyG");assert.equal(s.input.sample()[0].attack,false);
  s.event("keydown","KeyJ");assert.equal(s.input.sample()[0].attack,true);s.input.teardown();
});
test("a physical numeric keypad key with NumLock off cannot become the separate HOME/END cluster",async()=>{
  const {stockKeyEvent}=await import("../core/stock-player-key-config.mjs");
  assert.deepEqual([stockKeyEvent({location:3,code:"Numpad1",keyCode:35}).id,
    stockKeyEvent({type:"keyup",location:1,code:"Numpad1",keyCode:35}).id,
    stockKeyEvent({location:0,code:"End",keyCode:35}).id],[97,97,35]);
});
