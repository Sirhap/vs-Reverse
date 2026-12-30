// FighterMcCtrler: normal living victim only, HitType.isHeavy; FighterVoiceCtrler
// checks the existing voice channel before Math.random() > 0.5. Timeline/J and
// effects use their own sounds and cannot acquire this reaction voice slot.
export function playCandidateGroundHurtVoice(contact,audio,id,random=Math.random,target="p2"){
 const hit=contact?.hitVO,ids=Array.isArray(id)?id:[id];
 if(contact?.target!==target||contact.kind!=="hit"||!(contact.hpAfter>0)||hit?.hurtType!==0||
    ![6,3,5,7,8,9].includes(hit.hitType)||!ids.length||ids.some(n=>audio.isPlaying(n)))return false;
 if(random()>.5)return false;
 // KyoRandom.getRandomInArray consumes a second draw only for multiple voices.
 audio.play(ids.length>1?ids[Math.floor(random()*ids.length)]:ids[0]);return true;
}
