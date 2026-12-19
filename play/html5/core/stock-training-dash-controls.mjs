// DOM visibility and trusted-event filter only. The existing sampled touch
// binder owns tracking/hold, independent pointer IDs, and cancel/release.
const codes=Object.freeze({p1:"KeyL",p2:"Numpad3"});
const installed=new WeakSet();

export function installStockTrainingDashControls(controls,dashSeat){
  if(dashSeat==null)return null;
  if(!Object.hasOwn(codes,dashSeat)||!controls||installed.has(controls))
    throw new TypeError("One signed training dash seat required");
  const button=controls.querySelector(`[data-training-dash="${dashSeat}"][data-key="${codes[dashSeat]}"]`);
  if(!button||!button.hidden||!button.disabled)throw new TypeError("Unavailable training dash control");
  const lifecycle=new AbortController();
  for(const type of ["pointerdown","click"]){
    button.addEventListener(type,event=>{
      if(event.isTrusted)return;
      event.preventDefault();
      event.stopPropagation();
    },{capture:true,signal:lifecycle.signal});
  }
  installed.add(controls);
  button.hidden=false;button.disabled=false;
  return Object.freeze({
    dispose(){
      if(lifecycle.signal.aborted)return;
      button.hidden=true;button.disabled=true;
      lifecycle.abort();
      installed.delete(controls);
    },
  });
}
