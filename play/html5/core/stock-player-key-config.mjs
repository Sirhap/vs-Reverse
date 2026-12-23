// ConfigVO / KeyConfigVO / SetCtrlBtnUI / GameKeyInput. MENU is its own
// factory map. Selector confirmation reads selects, not the editable attack.
export const STOCK_KEY_ACTIONS=Object.freeze(["up","down","left","right","attack","jump","dash","skill","superKill","beckons"]);
const keyIds=new Map(),byDom=new Map();
function key(id,code,name){const row=Object.freeze({id,code,name});keyIds.set(id,row);byDom.set(code,row);}
for(let i=0;i<10;i++){key(48+i,"Digit"+i,i?String(i):"O");key(96+i,"Numpad"+i,"NUM"+i);}
for(let i=65;i<=90;i++){const l=String.fromCharCode(i);key(i,"Key"+l,l);}
for(const [id,code,name] of [[38,"ArrowUp","UP"],[40,"ArrowDown","DOWN"],[37,"ArrowLeft","LEFT"],[39,"ArrowRight","RIGHT"],
  [46,"Delete","DELETE"],[35,"End","END"],[34,"PageDown","PAGEDOWN"],[33,"PageUp","PAGEUP"],[45,"Insert","INSERT"],[36,"Home","HOME"]])key(id,code,name);
export const stockKeyInfo=id=>keyIds.get(id)??null;
export function stockKeyEvent(event){
  // Flash consumes the numeric KeyboardEvent.keyCode. Browser tests or
  // engines without that legacy field can still supply the physical code.
  // Keep the numeric keyboard seat physical. Chromium reports END (35) for
  // Numpad1 with NumLock off; the separate six-key navigation cluster stays editable.
  if(/^Numpad[0-9]$/.test(event.code))return byDom.get(event.code);
  return (event.keyCode?keyIds.get(event.keyCode):byDom.get(event.code))??null;
}
const map=values=>Object.freeze(Object.fromEntries(STOCK_KEY_ACTIONS.map((k,i)=>[k,values[i]])));
const factory=Object.freeze({1:map([87,83,65,68,74,75,76,85,73,79]),2:map([38,40,37,39,97,98,99,100,101,102])});
const valid=a=>STOCK_KEY_ACTIONS.every(k=>keyIds.has(a?.[k]));
const checked=a=>map(STOCK_KEY_ACTIONS.map(k=>a[k]));
export const defaultStockPlayers=()=>factory;
export const STOCK_PLAYER_KEY_PREF="bvn33-native-player-bindings";
export function loadStockPlayerKeys(storage=()=>globalThis.localStorage){
  try{
    const raw=JSON.parse(storage()?.getItem(STOCK_PLAYER_KEY_PREF));
    if(valid(raw?.[1])&&valid(raw?.[2]))return Object.freeze({1:checked(raw[1]),2:checked(raw[2])});
  }catch{}
  return factory;
}
export function saveStockPlayerKeys(storage,players){
  if(!valid(players?.[1])||!valid(players?.[2]))return false;
  try{const s=storage();if(!s)return false;
    s.setItem(STOCK_PLAYER_KEY_PREF,JSON.stringify({1:checked(players[1]),2:checked(players[2])}));return true;
  }catch{return false;}
}
export function beginStockKeyEdit(players,seat){
  if(![1,2].includes(seat)||!valid(players?.[1])||!valid(players?.[2]))throw new TypeError("Expected original player key maps");
  return Object.freeze({players,seat,draft:checked(players[seat]),index:null,done:false,accepted:false});
}
export function commandStockKeyEdit(s,id){
  if(s.done||s.index!==null)return s;
  if(id==="SET ALL")return Object.freeze({...s,index:0});
  if(id==="SET DEFAULT")return Object.freeze({...s,draft:factory[s.seat]});
  if(id==="CANCEL")return Object.freeze({...s,done:true});
  if(id==="APPLY")return Object.freeze({...s,players:Object.freeze({...s.players,[s.seat]:s.draft}),done:true,accepted:true});
  return s;
}
export function captureStockKey(s,id){
  if(s.done||s.index===null||!stockKeyInfo(id))return s;
  return Object.freeze({...s,draft:Object.freeze({...s.draft,[STOCK_KEY_ACTIONS[s.index]]:id}),
    index:s.index===STOCK_KEY_ACTIONS.length-1?null:s.index+1});
}
export function stockControlBindings(players,seat,allowed,role="battle"){
  if(!valid(players?.[seat])||!["battle","select"].includes(role))throw new TypeError("Expected stock control map");
  const config=players[seat];
  return Object.fromEntries(Object.keys(allowed).map(k=>{
    // KeyConfigVO.setKeys initializes selects to the factory attack once.
    // SET ALL changes ten scalar values but never changes selects.
    const action=k==="assist"?"beckons":k==="super"?"superKill":k;
    const id=role==="select"&&k==="attack"?factory[seat].attack:config[action];
    const info=stockKeyInfo(id);if(!info)throw new TypeError("Unknown action "+k);
    return [k,info.code];
  }));
}
// Convert authored fighter gesture gates, never MENU shortcuts or semantic touch buttons.
export function stockGestureCodes(codes,players=loadStockPlayerKeys()){
  return codes.map(code=>{
    for(const seat of [1,2])for(const action of STOCK_KEY_ACTIONS){
      if(stockKeyInfo(factory[seat][action]).code===code)return stockKeyInfo(players[seat][action]).code;
    }
    return code;
  });
}
