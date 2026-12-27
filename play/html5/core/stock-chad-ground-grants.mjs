// Held commands take the same route as standing inputs, but only when the
// currently owned original move granted that particular label on a previous callback.
import {hasChadGroundChainGrant} from "./stock-chad-first-j.mjs";
import {hasChadDownJGrant} from "./stock-chad-down-j.mjs";
import {hasChadDownUGrant} from "./stock-chad-down-u.mjs";
export function readChadGroundGrant(entry,a,i){
 if(!a.alive||!a.grounded||a.inAir||a.id!=="chad"||i.jump||i.super||i.assist||i.catch||i.dash||i.up&&i.down||!!i.attack===!!i.skill)return null;
 const next=i.attack?(i.up?"up-j":i.down||i.left||i.right?null:"j1"):i.up?"up-u":i.down?"down-u":"ground-u";
 if(!next)return null;
 const s=a.active==="candidate-j"?a.candidateJ:a.active==="chad-down-j"?a.chadDownJ:a.active==="chad-down-u"?a.chadDownU:null;
 if(!s||s.frame!==a.frame||s.actionLabel!==a.actionLabel||s.facing!==a.facing)return null;
 return (a.active==="candidate-j"?hasChadGroundChainGrant(s,next):a.active==="chad-down-j"?hasChadDownJGrant(entry.chadDownJ,s,next):hasChadDownUGrant(entry.chadDownU,s,next))?next:null;
}
