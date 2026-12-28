// DOM visibility and trusted-event filter only. The existing sampled touch
// binder owns tracking/hold, independent pointer IDs, and cancel/release.
const codes=Object.freeze({p1:"KeyL",p2:"Numpad3"});
const installed=new WeakSet();

export function installStockTrainingDashControls(controls,dashSeat,{airOnly=false,groundSeats=[]}={}){
  if(dashSeat==null)return null;
  const seats=dashSeat==="both"?["p1","p2"]:[dashSeat];
  if(!seats.every(s=>Object.hasOwn(codes,s))||!controls||installed.has(controls))
    throw new TypeError("Signed training dash seat required");
  const buttons=seats.map(s=>controls.querySelector(`[data-training-dash="${s}"][data-key="${codes[s]}"]`));
  if(buttons.some(b=>!b||!b.hidden||!b.disabled))throw new TypeError("Unavailable training dash control");
  const lifecycle=new AbortController(),original=buttons.map((b,i)=>airOnly&&!groundSeats.includes(seats[i])?{label:b.getAttribute("aria-label"),text:b.textContent}:null);
  for(const [i,button] of buttons.entries()){
    for(const type of ["pointerdown","click"]){
      button.addEventListener(type,event=>{
        if(event.isTrusted)return;
        event.preventDefault();event.stopPropagation();
      },{capture:true,signal:lifecycle.signal});
    }
    if(original[i]){button.setAttribute("aria-label",seats[i]==="p1"?"一号空中冲刺":"二号空中冲刺");button.textContent="空冲";}
    button.hidden=false;button.disabled=false;
  }
  installed.add(controls);
  return Object.freeze({
    dispose(){
      if(lifecycle.signal.aborted)return;
      for(const [i,button] of buttons.entries()){button.hidden=true;button.disabled=true;if(original[i]){button.setAttribute("aria-label",original[i].label);button.textContent=original[i].text;}}
      lifecycle.abort();
      installed.delete(controls);
    },
  });
}
