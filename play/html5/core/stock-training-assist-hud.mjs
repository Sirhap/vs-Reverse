import {isVerifiedOriginalBattleHud,ORIGINAL_BATTLE_HUD_MANIFEST_SHA256} from "./original-battle-hud.mjs";
import {isVerifiedOriginalBattleGaugeCompanion} from "./original-battle-gauge-companion.mjs";

const sourceHashes=Object.freeze({
  "assist-track":"c661ab1e61f32ea411d198f8d2cf900d1b26b2ba9197a5fc27d9b6be80c59348",
  "assist-border":"05b405ebaf7cbaf11010b2fa8d1869b9652c86ac2d44f38b5a4dc5f6fc46231a",
  "assist-face-back":"bfecca6c27afb4cda6ee3dcf49e123db8652ebedf3cb4668bbe94237f4462ece",
  "assist-face-mask":"67a3eb4a2c16343186b37b437520eda0f3523993fa87d430dffe2031a03a1024",
  "assist-face-edge":"61ff430a1921eb53f07d425c525b92a14e781d9809e79d9d9f252414b279be5e",
  "assist-fill":"b706a394da9d0ae23c51e491a1dad4acbff11d4a3c7a32b24a6fcbaa2d84af5c",
});
import {isTrainingKenpachiAssistResources} from "./original-training-kenpachi-assist-resources.mjs";
import {isTrainingShishioAssistResources} from "./original-training-shishio-assist-resources.mjs";
import {isTrainingMinatoAssistResources} from "./original-training-minato-assist-resources.mjs";
import {isTrainingWhite2AssistResources} from "./original-training-white2-assist-resources.mjs";
import {isTrainingByakuyaAssistResources} from "./original-training-byakuya-assist-resources.mjs";
import {isTrainingMadaraAssistResources} from "./original-training-madara-assist-resources.mjs";
import {isTrainingNemuAssistResources} from "./original-training-nemu-assist-resources.mjs";
import {isTrainingTsuchikageAssistResources} from "./original-training-tsuchikage-assist-resources.mjs";
import {isTrainingKimimaroAssistResources} from "./original-training-kimimaro-assist-resources.mjs";
import {isTrainingJiraiyaAssistResources} from "./original-training-jiraiya-assist-resources.mjs";
import {isTrainingSoifonAssistResources} from "./original-training-soifon-assist-resources.mjs";
import {isTrainingRangikuAssistResources} from "./original-training-rangiku-assist-resources.mjs";
import {isTrainingYamamotoAssistResources} from "./original-training-yamamoto-assist-resources.mjs";
import {isTrainingPadipataAssistResources} from "./original-training-padipata-assist-resources.mjs";
import {isTrainingTemariAssistResources} from "./original-training-temari-assist-resources.mjs";
import {isTrainingYoruichiAssistResources} from "./original-training-yoruichi-assist-resources.mjs";
import {isTrainingHalibelAssistResources} from "./original-training-halibel-assist-resources.mjs";
import {isTrainingHinataAssistResources} from "./original-training-hinata-assist-resources.mjs";
import {isTrainingInoAssistResources} from "./original-training-ino-assist-resources.mjs";
import {isTrainingStakeAssistResources} from "./original-training-stake-assist-resources.mjs";
import {isTrainingYinAssistResources} from "./original-training-yin-assist-resources.mjs";
import {isTrainingGrimmjowAssistResources} from "./original-training-grimmjow-assist-resources.mjs";
import {isTrainingYachiruAssistResources} from "./original-training-yachiru-assist-resources.mjs";
import {isTrainingUryuuAssistResources} from "./original-training-uryuu-assist-resources.mjs";
import {isTrainingOrihimeAssistResources} from "./original-training-orihime-assist-resources.mjs";
import {isTrainingObitoAssistResources} from "./original-training-obito-assist-resources.mjs";
import {isTrainingTsunateAssistResources} from "./original-training-tsunate-assist-resources.mjs";
import {isTrainingItachiAssistResources} from "./original-training-itachi-assist-resources.mjs";
import {isOriginalSuigetsu} from "./original-stock-suigetsu.mjs";
import {isOriginalShikamaru} from "./original-stock-shikamaru.mjs";
import {isOriginalTenten} from "./original-stock-tenten.mjs";
import {isSaiSpeedMedia} from "./original-stock-sai-speed.mjs";
const freeze=Object.freeze;
const at=(ctx,p,fn,sx=p.scaleX??1,sy=1)=>{
  ctx.save();try{ctx.translate(p.x,p.y);ctx.scale(sx,sy);fn();}finally{ctx.restore();}
};

export function createStockTrainingAssistHud(base,companion,sai=null,tenten=null,shikamaru=null,suigetsu=null,itachi=null,tsunate=null,obito=null,orihime=null,uryuu=null,yachiru=null,kenpachi=null,grimmjow=null,yin=null,stake=null,ino=null,hinata=null,halibel=null,yoruichi=null,temari=null,padipata=null,yamamoto=null,rangiku=null,soifon=null,jiraiya=null,kimimaro=null,tsuchikage=null,nemu=null,madara=null,shishio=null,byakuya=null,minato=null,white2=null){
  if(sai&&!isSaiSpeedMedia(sai))return null;
  if(tenten&&(!isOriginalTenten(tenten)||sai))return null;
  if(shikamaru&&(!isOriginalShikamaru(shikamaru)||tenten||sai))return null;
  if(suigetsu&&(!isOriginalSuigetsu(suigetsu)||shikamaru||tenten||sai))return null;
  if(itachi&&(!isTrainingItachiAssistResources(itachi)||suigetsu||shikamaru||tenten||sai))return null;
  if(tsunate&&(!isTrainingTsunateAssistResources(tsunate)||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(obito&&(!isTrainingObitoAssistResources(obito)||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(orihime&&(!isTrainingOrihimeAssistResources(orihime)||obito||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(uryuu&&(!isTrainingUryuuAssistResources(uryuu)||orihime||obito||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(kenpachi&&(!isTrainingKenpachiAssistResources(kenpachi)||yachiru||uryuu||orihime||obito||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(shishio&&(!isTrainingShishioAssistResources(shishio)||madara||nemu||tsuchikage||kimimaro||jiraiya||soifon||rangiku||yamamoto||padipata||temari||yoruichi||halibel||hinata||ino||stake||yin||kenpachi||grimmjow||yachiru||uryuu||orihime||obito||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(minato&&(!isTrainingMinatoAssistResources(minato)||white2||byakuya||shishio||madara||nemu||tsuchikage||kimimaro||jiraiya||soifon||rangiku||yamamoto||padipata||temari||yoruichi||halibel||hinata||ino||stake||yin||kenpachi||grimmjow||yachiru||uryuu||orihime||obito||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(white2&&(!isTrainingWhite2AssistResources(white2)||minato||byakuya||shishio||madara||nemu||tsuchikage||kimimaro||jiraiya||soifon||rangiku||yamamoto||padipata||temari||yoruichi||halibel||hinata||ino||stake||yin||kenpachi||grimmjow||yachiru||uryuu||orihime||obito||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(byakuya&&(!isTrainingByakuyaAssistResources(byakuya)||white2||minato||shishio||madara||nemu||tsuchikage||kimimaro||jiraiya||soifon||rangiku||yamamoto||padipata||temari||yoruichi||halibel||hinata||ino||stake||yin||kenpachi||grimmjow||yachiru||uryuu||orihime||obito||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(madara&&(!isTrainingMadaraAssistResources(madara)||nemu||tsuchikage||kimimaro||jiraiya||soifon||rangiku||yamamoto||padipata||temari||yoruichi||halibel||hinata||ino||stake||yin||kenpachi||grimmjow||yachiru||uryuu||orihime||obito||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(nemu&&(!isTrainingNemuAssistResources(nemu)||tsuchikage||kimimaro||jiraiya||soifon||rangiku||yamamoto||padipata||temari||yoruichi||halibel||hinata||ino||stake||yin||kenpachi||grimmjow||yachiru||uryuu||orihime||obito||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(tsuchikage&&(!isTrainingTsuchikageAssistResources(tsuchikage)||kimimaro||jiraiya||soifon||rangiku||yamamoto||padipata||temari||yoruichi||halibel||hinata||ino||stake||yin||kenpachi||grimmjow||yachiru||uryuu||orihime||obito||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(kimimaro&&(!isTrainingKimimaroAssistResources(kimimaro)||jiraiya||soifon||rangiku||yamamoto||padipata||temari||yoruichi||halibel||hinata||ino||stake||yin||kenpachi||grimmjow||yachiru||uryuu||orihime||obito||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(jiraiya&&(!isTrainingJiraiyaAssistResources(jiraiya)||soifon||rangiku||yamamoto||padipata||temari||yoruichi||halibel||hinata||ino||stake||yin||kenpachi||grimmjow||yachiru||uryuu||orihime||obito||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(soifon&&(!isTrainingSoifonAssistResources(soifon)||rangiku||yamamoto||padipata||temari||yoruichi||halibel||hinata||ino||stake||yin||kenpachi||grimmjow||yachiru||uryuu||orihime||obito||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(rangiku&&(!isTrainingRangikuAssistResources(rangiku)||yamamoto||padipata||temari||yoruichi||halibel||hinata||ino||stake||yin||grimmjow||kenpachi||yachiru||uryuu||orihime||obito||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(yamamoto&&(!isTrainingYamamotoAssistResources(yamamoto)||padipata||temari||yoruichi||halibel||hinata||ino||stake||yin||kenpachi||grimmjow||yachiru||uryuu||orihime||obito||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(padipata&&(!isTrainingPadipataAssistResources(padipata)||temari||yoruichi||halibel||hinata||ino||stake||yin||kenpachi||grimmjow||yachiru||uryuu||orihime||obito||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(temari&&(!isTrainingTemariAssistResources(temari)||yoruichi||halibel||hinata||ino||stake||yin||grimmjow||kenpachi||yachiru||uryuu||orihime||obito||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(yoruichi&&(!isTrainingYoruichiAssistResources(yoruichi)||halibel||hinata||ino||stake||yin||grimmjow||kenpachi||yachiru||uryuu||orihime||obito||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(halibel&&(!isTrainingHalibelAssistResources(halibel)||hinata||ino||stake||yin||grimmjow||kenpachi||yachiru||uryuu||orihime||obito||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(hinata&&(!isTrainingHinataAssistResources(hinata)||ino||stake||yin||grimmjow||kenpachi||yachiru||uryuu||orihime||obito||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(ino&&(!isTrainingInoAssistResources(ino)||stake||yin||grimmjow||kenpachi||yachiru||uryuu||orihime||obito||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(stake&&(!isTrainingStakeAssistResources(stake)||yin||grimmjow||kenpachi||yachiru||uryuu||orihime||obito||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(yin&&(!isTrainingYinAssistResources(yin)||kenpachi||grimmjow||yachiru||uryuu||orihime||obito||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(grimmjow&&(!isTrainingGrimmjowAssistResources(grimmjow)||kenpachi||yachiru||uryuu||orihime||obito||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  if(yachiru&&(!isTrainingYachiruAssistResources(yachiru)||uryuu||orihime||obito||tsunate||itachi||suigetsu||shikamaru||tenten||sai))return null;
  const ids=grimmjow?["grimmjow","garra"]:yin?["yin","garra"]:stake?["stake","garra"]:ino?["ino","garra"]:hinata?["hinata","garra"]:halibel?["halibel","garra"]:yoruichi?["yoruichi","garra"]:temari?["temari","garra"]:padipata?["ichigo_padipata","garra"]:yamamoto?["yamamoto","garra"]:rangiku?["rangiku","garra"]:soifon?["soifon","garra"]:jiraiya?["jiraiya","garra"]:kimimaro?["kimimaro","garra"]:tsuchikage?["tsuchikage","garra"]:nemu?["nemu","garra"]:madara?["madara","garra"]:byakuya?["byakuya","garra"]:white2?["ichigo_white2","garra"]:minato?["minato","garra"]:shishio?["shishio","garra"]:kenpachi?["kenpachi","garra"]:yachiru?["yachiru","garra"]:uryuu?["uryuu","garra"]:orihime?["orihime","garra"]:obito?["obito","garra"]:tsunate?["tsunate","garra"]:itachi?["itachi","garra"]:suigetsu?["suigetsu","garra"]:shikamaru?["shikamaru","garra"]:tenten?["tenten","garra"]:sai?["sai","garra"]:["kon","garra"];
  const live=()=>isVerifiedOriginalBattleHud(base)&&
    isVerifiedOriginalBattleGaugeCompanion(companion);
  if(!live()||typeof globalThis.OffscreenCanvas!=="function")return null;
  const {qi}=base.manifest.layout,{ready}=companion.manifest.layout;
  // The host also admits the exact release base via createStockMode40HudPainter.
  const assets=new Map([...base.manifest.assets,...companion.manifest.assets].map(a=>[a.id,a]));
  if(Object.entries(sourceHashes).some(([id,hash])=>assets.get(id)?.sha256!==hash))return null;
  const image=id=>base.images[id]??companion.images[id];
  const paint=(ctx,id,p={x:0,y:0},scale=1)=>{
    const a=assets.get(id),im=image(id);
    if(!a||!im)throw new Error("Missing original training assist HUD: "+id);
    at(ctx,p,()=>ctx.drawImage(im,a.origin.x,a.origin.y),scale);
  };
  const portraits=ids.map(id=>{
    const c=new OffscreenCanvas(58,51),ctx=c.getContext("2d");
    ctx.imageSmoothingEnabled=false;ctx.drawImage(id==="grimmjow"?grimmjow.face("small"):id==="yin"?yin.face("small"):id==="stake"?stake.face("small"):id==="ino"?ino.face("small"):id==="hinata"?hinata.face("small"):id==="halibel"?halibel.face("small"):id==="yoruichi"?yoruichi.face("small"):id==="temari"?temari.face("small"):id==="ichigo_padipata"?padipata.face("small"):id==="yamamoto"?yamamoto.face("small"):id==="rangiku"?rangiku.face("small"):id==="soifon"?soifon.face("small"):id==="jiraiya"?jiraiya.face("small"):id==="kimimaro"?kimimaro.face("small"):id==="tsuchikage"?tsuchikage.face("small"):id==="nemu"?nemu.face("small"):id==="madara"?madara.face("small"):id==="byakuya"?byakuya.face("small"):id==="ichigo_white2"?white2.face("small"):id==="minato"?minato.face("small"):id==="shishio"?shishio.face("small"):id==="kenpachi"?kenpachi.face("small"):id==="yachiru"?yachiru.face("small"):id==="uryuu"?uryuu.face("small"):id==="orihime"?orihime.face("small"):id==="obito"?obito.face("small"):id==="tsunate"?tsunate.face("small"):id==="itachi"?itachi.actor.face("small"):id==="suigetsu"?suigetsu.face("small"):id==="shikamaru"?shikamaru.face("small"):id==="tenten"?tenten.face("small"):id==="sai"?sai.face:image("assist-face-"+id),0,0,50,50);
    ctx.globalCompositeOperation="destination-in";paint(ctx,"assist-face-mask");
    return c;
  });
  let uiAnimation=0;
  const gauges=ids.map(id=>({id,fzqi:100,readySince:0}));
  function update(seats,{animation=false}={}){
    if(!live())return;
    if(animation)uiAnimation++;
    for(const [i,seat] of [seats.p1,seats.p2].entries()){
      if(!Number.isFinite(seat.fzqi)||seat.fzqi<0)throw new TypeError("Live training FZ is required");
      const g=gauges[i];g.fzqi=Math.min(100,seat.fzqi);
      if(g.fzqi<100)g.readySince=null;
      else if(g.readySince===null)g.readySince=uiAnimation;
    }
  }
  const read=()=>live()?freeze(gauges.map(g=>freeze({id:g.id,fzqi:g.fzqi,
    readyFrame:g.readySince===null?null:1+(uiAnimation-g.readySince)%ready.childFrames,
    readyVisible:g.readySince!==null&&1+(uiAnimation-g.readySince)%ready.childFrames<=ready.visibleThrough}))):null;
  function drawSeat(ctx,i){
    const g=read()?.[i];if(!g)return false;
    at(ctx,qi.anchors[i],()=>{
      at(ctx,qi.assistGaugeOffset,()=>{
        paint(ctx,"assist-track",qi.assistGaugeBackOffset);
        if(g.fzqi>0)at(ctx,{x:qi.assistGaugeFillInitialOffset.x,y:45},()=>{
          ctx.beginPath();ctx.rect(0,0,64,45*g.fzqi/100);ctx.clip();paint(ctx,"assist-fill");
        },1,-1);
        paint(ctx,"assist-border");
      });
      at(ctx,qi.assistFaceOffset,()=>{
        paint(ctx,"assist-face-back");ctx.drawImage(portraits[i],0,0);paint(ctx,"assist-face-edge");
      });
      if(g.readyVisible)paint(ctx,"assist-ready",ready.offset,i===0?1:-1);
    });
    return true;
  }
  return freeze({update,drawSeat,read,manifest:ORIGINAL_BATTLE_HUD_MANIFEST_SHA256});
}
