import {readWinnerAssetBytes as readBytes,winnerDigest as sha} from "./original-winner-actors.mjs";
const root=new URL("../original-assets/",import.meta.url), own=new WeakSet();
const pins={
  cardManifest:"5c1df46d3854dc365caf3424f65005f4d195128f193fc3a78c3238ed3a35e4a4",
  actorManifest:"8c1ac1a66adf3a1a1bb351b25e1e6dcfd6202ee80a30b070fc184fb41ae26c25",
  card:"f61a4ffff20e1a23295ebd1ff757c79949402cf01b352f1c05870d1f9cb67523",
  ichigo:"1373e790f6e4039dea13e317a775f94deab796c45c828f094f26af3373b3e263",
  naruto:"6ab842cbf18ffa1ba2efa2ad26ee0834cafa779015d4e8466480344608743365",
};
const unavailable=()=>Object.freeze({state:"unavailable"});
const blank=new Set([184,186,188,189,190]);
const actors={ichigo:[805,814],naruto:[1061,1070]};

export async function loadOriginalGroundKoArt(){
  if(root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle)return unavailable();
  const images=Object.create(null);
  async function resource(path,pin,type,max){
    const data=await readBytes(new URL(path,root),type,max);
    if(await sha(data)!==pin)throw new Error("Original KO asset pin mismatch");
    return data;
  }
  const manifest=async(path,pin)=>JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(
    await resource(path,pin,"application/json",20000)));
  function verifyRows(rows,frames,w,h,allowBlank=false){
    if(rows?.length!==frames.length)throw new Error("Invalid source KO selectors");
    rows.forEach((row,i)=>{
      if(row.frame!==frames[i])throw new Error("Wrong source KO frame");
      if (allowBlank&&blank.has(row.frame)){
        if(row.blank!==true)throw new Error("Missing source KO blank");
      }else if(row.blank||![row.x,row.y,row.width,row.height].every(Number.isFinite)||
        ![row.sx,row.sy,row.sw,row.sh].every(Number.isInteger)||row.sw<=0||row.sh<=0||
        row.sx<0||row.sy<0||row.sx+row.sw>w||row.sy+row.sh>h||row.width<=0||row.height<=0){
        throw new Error("Invalid source KO crop");
      }
      Object.freeze(row);
    });
    return Object.freeze(rows);
  }
  try {
    const [art,roles]=await Promise.all([manifest("round-ko/manifest.json",pins.cardManifest),
      manifest("ko-actors/manifest.json",pins.actorManifest)]);
    const card=verifyRows(art.layout.ko,Array.from({length:46},(_,i)=>145+i),1518,160,true);
    const roleRows={};
    const plans=[["card","round-ko/normal-ko.png",1518,160],["ichigo","ko-actors/ichigo.png",101,145],
      ["naruto","ko-actors/naruto.png",101,145]];
    for(const [id,path,w,h] of plans){
      if(id!=="card")roleRows[id]=verifyRows(roles[id].layout.ko,actors[id],w,h);
      const data=await resource(path,pins[id],"image/png",512000);
      const image=images[id]=await createImageBitmap(new Blob([data],{type:"image/png"}));
      if(image.width!==w||image.height!==h)throw new Error("Wrong KO atlas dimensions");
    }
    const pack=Object.freeze({state:"verified",images:Object.freeze(images),card,actor:Object.freeze(roleRows)});
    own.add(pack);return pack;
  }catch{
    for(const image of Object.values(images))image.close();
    return unavailable();
  }
}
export function isVerifiedOriginalGroundKoArt(pack){return own.has(pack);}
