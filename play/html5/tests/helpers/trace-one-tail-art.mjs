// Instrument only candidate dimensions, then tag pixels by exact supplied atlas digest.
export function traceOneTailArt(pins){
 const original=window.createImageBitmap,owners=new WeakMap();window.traceOneTailBitmap=im=>owners.get(im);
 window.createImageBitmap=async function(image,...args){
  const bitmap=await original.call(this,image,...args),matches=pins.filter(p=>p.w===bitmap.width&&p.h===bitmap.height);
  if(matches.length&&image instanceof Blob){const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",await image.arrayBuffer())),v=>v.toString(16).padStart(2,"0")).join("");const tag=matches.find(p=>p.sha===hash);if(tag)owners.set(bitmap,tag.id);}
  return bitmap;
 };
}
