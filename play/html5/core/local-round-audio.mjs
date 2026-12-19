// Playback of independently admitted original UI cues, not synthesized speech.
export function createLocalRoundAudio(buffers, acceptedIds = [143, 150, 153, 156, 159, 165, 172]) {
  if (!buffers || !acceptedIds.every(id => buffers[id])) throw new TypeError("Original round AudioBuffers required");
  let context = null;
  let resuming = false;
  let queue = [];
  function emit(id) {
    if (context?.state !== "running") return;
    const source = context.createBufferSource(), gain = context.createGain();
    source.buffer = buffers[id];
    gain.gain.value = 0.7;
    source.connect(gain).connect(context.destination);
    source.onended = () => { source.disconnect(); gain.disconnect(); };
    source.start();
  }
  return {
    unlock() {
      const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
      if (!Audio || context) return;
      context = new Audio();
      resuming = true;
      void context.resume().then(() => { for (const id of queue) emit(id); }).catch(() => {})
        .finally(() => { resuming = false; queue = []; });
    },
    play(id) {
      if (!acceptedIds.includes(id)) return;
      if (resuming) queue.push(id);
      else emit(id);
    },
  };
}
