// FighterMcCtrler: normal living victim only, HitType.isHeavy; FighterVoiceCtrler
// checks the existing voice channel before Math.random() > 0.5. Timeline/J and
// effects use their own sounds and cannot acquire this reaction voice slot.
export function playCandidateGroundHurtVoice(contact,audio,id,random=Math.random){
 const hit=contact?.hitVO;
 if(contact?.target!=="p2"||contact.kind!=="hit"||!(contact.hpAfter>0)||hit?.hurtType!==0||
    ![6,3,5,7,8,9].includes(hit.hitType)||audio.isPlaying(id))return false;
 if(random()>.5)return false;
 audio.play(id);return true;
}
