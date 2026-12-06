/**
 * Sonido del cuaderno, generado aquí. No hay archivos de música.
 * Cada tema es una pieza original de ambiente (piano suave, rasgueo
 * o lo-fi), hecha con osciladores. No usa obras de terceros.
 * La licencia está en docs/musica.md.
 * La música no arranca sola: iOS solo deja sonar después de un toque.
 */

const CROSSFADE = 1.15;

/** Un tema por sitio. Las notas son Hz, el paso es el pulso en segundos. */
export const MUSIC = {
  menu: {
    pad: [196, 246.94, 293.66],
    notes: [392, 440, 493.88, 440, 392, 329.63, 349.23, 392],
    step: 2.5,
    wave: "sine",
    cutoff: 620,
    gain: 0.045,
  },
  diario: {
    pad: [174.61, 220, 261.63],
    notes: [349.23, 392, 440, 392, 349.23, 329.63, 293.66, 329.63],
    step: 2.15,
    wave: "triangle",
    cutoff: 700,
    gain: 0.04,
  },
  animales: {
    pad: [164.81, 196, 246.94],
    notes: [329.63, 392, 440, 392, 329.63, 293.66, 329.63, 349.23],
    step: 2.3,
    wave: "sine",
    cutoff: 680,
    gain: 0.042,
  },
  mar: {
    pad: [130.81, 164.81, 196],
    notes: [261.63, 329.63, 392, 329.63, 293.66, 261.63, 246.94, 293.66],
    step: 2.8,
    wave: "sine",
    cutoff: 540,
    gain: 0.04,
    haze: 0.012,
  },
  otono: {
    pad: [146.83, 174.61, 220],
    notes: [293.66, 349.23, 392, 440, 392, 349.23, 329.63, 293.66],
    step: 2.45,
    wave: "triangle",
    cutoff: 600,
    gain: 0.04,
  },
  navidad: {
    pad: [174.61, 220, 261.63],
    notes: [349.23, 440, 523.25, 440, 392, 349.23, 329.63, 392],
    step: 2.6,
    wave: "sine",
    cutoff: 740,
    gain: 0.038,
  },
  huerto: {
    pad: [174.61, 220, 261.63],
    notes: [329.63, 392, 440, 493.88, 440, 392, 349.23, 329.63],
    step: 2.35,
    wave: "triangle",
    cutoff: 640,
    gain: 0.04,
  },
  cielo: {
    pad: [196, 246.94, 311.13],
    notes: [392, 493.88, 440, 392, 349.23, 329.63, 349.23, 392],
    step: 2.7,
    wave: "sine",
    cutoff: 720,
    gain: 0.038,
  },
  bosque: {
    pad: [146.83, 174.61, 220],
    notes: [293.66, 329.63, 349.23, 392, 349.23, 329.63, 293.66, 261.63],
    step: 2.5,
    wave: "triangle",
    cutoff: 560,
    gain: 0.04,
  },
};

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
  let markerGain = null;
  let markerFilter = null;
  let bed = null;
  let queued = "menu";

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

  function musicLevel(spec) {
    return clamp(settings.volume, 0, 1) * 0.42 * (spec?.gain ? spec.gain / 0.042 : 1);
  }

  function fadeGain(gain, target, seconds) {
    if (!ctx || !gain) return;
    const now = ctx.currentTime;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(Math.max(0.0001, gain.value), now);
    gain.linearRampToValueAtTime(Math.max(0.0001, target), now + seconds);
  }

  function stopBed(item) {
    if (!item) return;
    window.clearInterval(item.timer);
    window.clearTimeout(item.stopTimer);
    for (const node of item.nodes) {
      try {
        node.stop();
      } catch {
        /* Ya estaba parado. */
      }
    }
    try {
      item.bus.disconnect();
    } catch {
      /* */
    }
  }

  function pluck(bus, freq, when, volume) {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, volume), when + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 1.35);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(when);
    osc.stop(when + 1.45);
  }

  function startBed(sceneId) {
    const spec = MUSIC[sceneId] || MUSIC.menu;
    const bus = ctx.createGain();
    bus.gain.value = 0.0001;
    bus.connect(out);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = spec.cutoff;
    filter.Q.value = 0.45;
    filter.connect(bus);
    const nodes = [];
    spec.pad.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      osc.type = spec.wave;
      osc.frequency.value = freq;
      osc.detune.value = (index - 1) * 6;
      const gain = ctx.createGain();
      gain.gain.value = 0.05;
      osc.connect(gain);
      gain.connect(filter);
      osc.start();
      nodes.push(osc);
    });
    if (spec.haze) {
      const haze = ctx.createBufferSource();
      haze.buffer = brownNoise(ctx, 3);
      haze.loop = true;
      const hazeGain = ctx.createGain();
      hazeGain.gain.value = spec.haze;
      const hazeFilter = ctx.createBiquadFilter();
      hazeFilter.type = "lowpass";
      hazeFilter.frequency.value = 400;
      haze.connect(hazeFilter);
      hazeFilter.connect(hazeGain);
      hazeGain.connect(bus);
      haze.start();
      nodes.push(haze);
    }
    let step = 0;
    const timer = window.setInterval(() => {
      if (!settings.music || !ctx) return;
      const note = spec.notes[step % spec.notes.length];
      step += 1;
      const freq = step % 7 === 0 ? note / 2 : note;
      pluck(bus, freq, ctx.currentTime + 0.02, 0.07);
    }, spec.step * 1000);
    return { id: sceneId, bus, nodes, timer, stopTimer: 0, spec };
  }

  function scene(id) {
    const nextId = MUSIC[id] ? id : "menu";
    queued = nextId;
    try {
      if (!ctx || !settings.music) return;
      if (bed?.id === nextId) return;
      const next = startBed(nextId);
      fadeGain(next.bus.gain, musicLevel(next.spec), CROSSFADE);
      const previous = bed;
      bed = next;
      if (previous) {
        fadeGain(previous.bus.gain, 0, CROSSFADE);
        previous.stopTimer = window.setTimeout(() => stopBed(previous), CROSSFADE * 1000 + 80);
      }
    } catch {
      /* Sin audio, el juego sigue. */
    }
  }

  function silenceBed() {
    if (!bed) return;
    const previous = bed;
    bed = null;
    fadeGain(previous.bus.gain, 0, 0.45);
    previous.stopTimer = window.setTimeout(() => stopBed(previous), 560);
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
        if (settings.music) scene(queued);
      } catch {
        /* Sin audio, el juego sigue. */
      }
    },
    scene,
    apply(next) {
      settings = { ...next };
      try {
        if (!ctx) return;
        if (!settings.music) {
          silenceBed();
          if (markerGain) markerGain.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
          return;
        }
        if (!bed) scene(queued);
        else fadeGain(bed.bus.gain, musicLevel(bed.spec), 0.25);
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
    playStar() {
      try {
        tone(880, 0, 0.2, 0.05);
        tone(1174.66, 0.09, 0.28, 0.045);
      } catch {
        /* */
      }
    },
  };
}
