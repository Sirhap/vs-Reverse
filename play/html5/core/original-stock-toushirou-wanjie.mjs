import {makeIceFormSource} from "./original-toushirou-media.mjs";
const pack=makeIceFormSource({
 "id": "toushirou_wanjie",
 "actor": 894,
 "source": "2557a4cb38338a8a20cac2e432a407c2b3811ea88f825c4a13dff5f8702858e9",
 "outerY": -484,
 "pins": {
  "motion": "bf9321469a9d503ac0206213e4289d24bf8d2dd4607c5e04a61e04613518467a",
  "dash": "465e197f08008629b2b458599e00141f0a2dbe12be84b94b5a1d69a4a06ed7b4",
  "j1": "4f0aa31baa6e8d3af2c30b8750ea8329297861d5c53560619029dae2b5f407a8",
  "reactions": "2daaca161fe6cd083e1ceedf1accc545d312b6516abf96dd93485b211470f35e"
 }
});
export const loadOriginalToushirouWanjieMotion=o=>pack.load("motion",o),isOriginalToushirouWanjieMotion=p=>pack.is("motion",p);
export const loadOriginalToushirouWanjieDash=o=>pack.load("dash",o),isOriginalToushirouWanjieDash=p=>pack.is("dash",p);
export const loadOriginalToushirouWanjieFirstJ=o=>pack.load("j1",o),isOriginalToushirouWanjieFirstJ=p=>pack.is("j1",p);
export const loadOriginalToushirouWanjieReactions=o=>pack.load("reactions",o),isOriginalToushirouWanjieReactions=p=>pack.is("reactions",p);
