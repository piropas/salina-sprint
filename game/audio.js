'use strict';

const rallyAudio = (() => {
  let context, engine, volume;
  let enabled = false;
  function toggle() {
    enabled = !enabled;
    if (enabled && !context) {
      context = new AudioContext();
      engine = context.createOscillator();
      volume = context.createGain();
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 230;
      engine.type = 'sawtooth';
      engine.connect(filter).connect(volume).connect(context.destination);
      volume.gain.value = 0;
      engine.start();
    }
    if (enabled) context.resume();
    else volume.gain.setTargetAtTime(0,context.currentTime,.04);
    return enabled;
  }
  function motor(speed,active) {
    if (!enabled) return;
    engine.frequency.setTargetAtTime(39+speed*.49,context.currentTime,.08);
    volume.gain.setTargetAtTime(active ? .017+speed*.00013 : 0,context.currentTime,.05);
  }
  function cue(notes) {
    if (!enabled) return;
    notes.forEach((note,i)=>{
      const time=context.currentTime+i*.085;
      const tone=context.createOscillator();
      const amp=context.createGain();
      tone.type='triangle';
      tone.frequency.value=note;
      amp.gain.setValueAtTime(.0001,time);
      amp.gain.exponentialRampToValueAtTime(.13,time+.019);
      amp.gain.exponentialRampToValueAtTime(.0001,time+.22);
      tone.connect(amp).connect(context.destination);
      tone.start(time);
      tone.stop(time+.23);
    });
  }
  return {toggle,motor,cue};
})();
