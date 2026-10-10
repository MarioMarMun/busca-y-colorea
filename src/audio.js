/**
 * Sonido del cuaderno, todo generado aquí. Nada de archivos con copyright.
 * La música no arranca sola: iOS solo deja sonar después de un toque.
 */

const PAD = [196, 246.94, 293.66];
const NOTES = [392, 440, 493.88, 587.33, 659.25];

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function brownNoise(audio, seconds) {
  const length = Math.floor(audio.sampleRate * seconds);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  let brown = 0;
  for (let index = 0; index < length; index += 1) {
    const white = Math.random() * 2 - 1;
    brown = (brown + 0.02 * white) / 1.02;
    data[index] = brown * 2.2;
  }
  return buffer;
}

export function createAudio(initial) {
  let settings = { ...initial };
  let ctx = null;
  let out = null;
  let musicBus = null;
  let markerGain = null;
  let markerFilter = null;
  let musicTimer = 0;
  let musicLive = false;

  function ensure() {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    out = ctx.createGain();
    out.gain.value = 1;
    out.connect(ctx.destination);
    try {
      if (typeof window.__audioTap === "function") {
        const streamDest = ctx.createMediaStreamDestination();
        out.connect(streamDest);
        window.__audioTap(streamDest.stream);
      }
    } catch {
      /* Grabar el audio es opcional. */
    }

    musicBus = ctx.createGain();
    musicBus.gain.value = 0;
    musicBus.connect(out);

    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 680;
    padFilter.Q.value = 0.4;
    padFilter.connect(musicBus);

    PAD.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = freq;
      osc.detune.value = (index - 1) * 7;
      const gain = ctx.createGain();
      gain.gain.value = 0.055;
      osc.connect(gain);
      gain.connect(padFilter);
      osc.start();
    });

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.06;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 80;
    lfo.connect(lfoGain);
    lfoGain.connect(padFilter.frequency);
    lfo.start();

    markerFilter = ctx.createBiquadFilter();
    markerFilter.type = "bandpass";
    markerFilter.frequency.value = 780;
    markerFilter.Q.value = 0.55;
    markerGain = ctx.createGain();
    markerGain.gain.value = 0;
    markerFilter.connect(markerGain);
    markerGain.connect(out);

    const noise = ctx.createBufferSource();
    noise.buffer = brownNoise(ctx, 2);
    noise.loop = true;
    noise.connect(markerFilter);
    noise.start();
    return ctx;
  }

  function musicLevel() {
    return clamp(settings.volume, 0, 1) * 0.42;
  }

  function fadeMusic(on) {
    if (!musicBus || !ctx) return;
    const now = ctx.currentTime;
    const target = on && settings.music ? musicLevel() : 0;
    musicBus.gain.cancelScheduledValues(now);
    musicBus.gain.setValueAtTime(Math.max(0.0001, musicBus.gain.value), now);
    musicBus.gain.linearRampToValueAtTime(Math.max(0.0001, target), now + 0.45);
  }

  function pluck(freq, when, volume) {
    if (!ctx || !musicBus) return;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, volume), when + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 1.15);
    osc.connect(gain);
    gain.connect(musicBus);
    osc.start(when);
    osc.stop(when + 1.2);
  }

  function scheduleMelody() {
    window.clearInterval(musicTimer);
    if (!settings.music || !ctx) {
      musicLive = false;
      return;
    }
    musicLive = true;
    musicTimer = window.setInterval(() => {
      if (!settings.music || !ctx) return;
      const note = NOTES[Math.floor(Math.random() * NOTES.length)];
      const freq = Math.random() < 0.22 ? note / 2 : note;
      pluck(freq, ctx.currentTime + 0.02, 0.09);
    }, 1900);
  }

  function tone(freq, delay, length, peak) {
    if (!ctx || !settings.sounds) return;
    const when = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(peak, when + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + length);
    osc.connect(gain);
    gain.connect(out);
    osc.start(when);
    osc.stop(when + length + 0.02);
  }

  return {
    unlock() {
      try {
        const audio = ensure();
        if (!audio) return;
        if (audio.state === "suspended") audio.resume();
        if (settings.music) {
          fadeMusic(true);
          if (!musicLive) scheduleMelody();
        }
      } catch {
        /* Sin audio, el juego sigue. */
      }
    },
    apply(next) {
      settings = { ...next };
      try {
        if (!ctx) return;
        fadeMusic(settings.music);
        if (settings.music && !musicLive) scheduleMelody();
        if (!settings.music) {
          window.clearInterval(musicTimer);
          musicLive = false;
        }
        if (!settings.sounds && markerGain) {
          markerGain.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
        }
      } catch {
        /* El volumen se guarda igual. */
      }
    },
    markerMove(speed) {
      try {
        if (!ctx || !settings.sounds || !markerGain) return;
        const amount = clamp(speed, 0, 1.5);
        const gain = 0.012 + amount * 0.05;
        markerGain.gain.setTargetAtTime(gain, ctx.currentTime, 0.045);
        markerFilter.frequency.setTargetAtTime(480 + amount * 760, ctx.currentTime, 0.07);
      } catch {
        /* Un fallo de audio no corta el trazo. */
      }
    },
    markerEnd() {
      try {
        if (!ctx || !markerGain) return;
        markerGain.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
      } catch {
        /* Nada que pintar en silencio. */
      }
    },
    playLetter() {
      try {
        tone(700 + Math.random() * 70, 0, 0.16, 0.07);
      } catch {
        /* */
      }
    },
    playWord() {
      try {
        tone(523.25, 0, 0.22, 0.07);
        tone(783.99, 0.08, 0.28, 0.06);
      } catch {
        /* */
      }
    },
    playWin() {
      try {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) => {
          tone(freq, index * 0.11, 0.34, 0.065);
        });
      } catch {
        /* */
      }
    },
  };
}
