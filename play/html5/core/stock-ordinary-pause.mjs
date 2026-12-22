// FightUI uses the same original PauseDialog for ordinary and training games.
// This owner keeps the already verified menu resources alive across rounds.
import {loadOriginalStockPracticePause,isVerifiedOriginalStockPracticePause} from './original-stock-practice-pause.mjs';
import {loadOriginalStockPracticePauseAudio} from './original-stock-practice-pause-audio.mjs';
import {loadOriginalStockPracticeMoveList,isVerifiedOriginalStockPracticeMoveList} from './original-stock-practice-move-list.mjs';
import {loadOriginalStockPracticeTitleConfirm,isVerifiedOriginalStockPracticeTitleConfirm} from './original-stock-practice-title-confirm.mjs';
import {paintStockPracticePause} from './stock-practice-pause-paint.mjs';
import {paintStockPracticeTitleConfirm} from './stock-practice-title-confirm-paint.mjs';
import {createStockTrainingPauseController} from './stock-training-pause-controller.mjs';
import {createLocalRoundAudio} from './local-round-audio.mjs';

export async function loadStockOrdinaryPauseAssets(){
  const [pack,voices,moveListPack,confirmPack]=await Promise.all([
    loadOriginalStockPracticePause(),loadOriginalStockPracticePauseAudio(),
    loadOriginalStockPracticeMoveList(),loadOriginalStockPracticeTitleConfirm(),
  ]);
  const dispose=()=>{pack?.dispose();moveListPack?.dispose();confirmPack?.dispose();};
  if(!isVerifiedOriginalStockPracticePause(pack)||!voices||!isVerifiedOriginalStockPracticeMoveList(moveListPack)||
     !isVerifiedOriginalStockPracticeTitleConfirm(confirmPack)){dispose();return null;}
  return Object.freeze({pack,moveListPack,confirmPack,dispose,create: createStockTrainingPauseController,
    audio:getSfxGain=>createLocalRoundAudio(voices.audio,[223,224],{getSfxGain}),
    paint:paintStockPracticePause,paintConfirm:paintStockPracticeTitleConfirm});
}
