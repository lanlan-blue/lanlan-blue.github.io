// Stillfolio Radio. Three original scores, rendered locally by the Web Audio API.
// Row format: bass note, four chord tones, two melodic phrases in eighth notes.
// A dot lets the previous note ring out. Pitches are MIDI note numbers.
(() => {
  'use strict';
  const tracks = [
    { id: 'pines', title: ['风在松间', 'Through the Pines'], bpm: 78 },
    { id: 'lamp', title: ['一盏橙光', 'Lamplight'], bpm: 72 },
    { id: 'alpine', title: ['雪线以北', 'Beyond the Snowline'], bpm: 58 },
  ];
  const scores = {
    // G major, 3/4. Six plucked strings rocking back and forth.
    pines: [
      [43, [55, 59, 62, 69], '71 . . 69 67 .', '79 . . . 76 74'],
      [38, [54, 57, 62, 64], '69 . . . . .', '76 . . 74 69 .'],
      [40, [55, 59, 62, 66], '67 . 71 . 74 .', '71 . . 69 67 .'],
      [35, [54, 57, 62, 66], '78 . . 74 71 .', '66 . . . 62 66'],
      [36, [55, 59, 64, 67], '76 . . 74 71 .', '67 . . 71 76 .'],
      [43, [55, 59, 62, 67], '74 . . . 67 .', '74 . . . 79 .'],
      [33, [52, 55, 60, 64], '69 . 72 . 71 .', '76 . . 74 72 .'],
      [38, [54, 57, 62, 64], '69 . . . . 74', '69 . . . . .'],
    ],
    // F major, 4/4. Rhodes-like chords, brushed percussion and a walking bass.
    lamp: [
      [41, [52, 55, 57, 60], '72 . . 69 . 67 65 .', '. 69 72 . 76 . . .'],
      [40, [50, 55, 58, 62], '. . 67 . 70 . 74 .', '74 . . 70 . 67 . .'],
      [33, [52, 55, 58, 61], '76 . . . 73 . . 69', '69 . . 70 73 . 76 .'],
      [38, [53, 57, 60, 64], '. 72 . 69 . . . .', '77 . . . 76 . 72 .'],
      [34, [53, 57, 60, 62], '65 . 69 . . 72 74 .', '74 . . 72 69 . 65 .'],
      [35, [53, 57, 62, 67], '79 . . . . 77 . .', '67 . . 69 . 74 . .'],
      [36, [52, 57, 60, 65], '76 . . 72 . . 69 .', '72 . . . 69 . 65 .'],
      [36, [52, 55, 58, 62], '67 . . . . . . .', '67 . . 64 . . . .'],
    ],
    // D major, 4/4. Swelling strings, distant echoes and struck glass.
    alpine: [
      [38, [54, 57, 61, 64], '76 . . . . . 81 .', '69 . . . . . . .'],
      [45, [52, 56, 61, 64], '. . 80 . . . . .', '73 . . . 76 . . .'],
      [47, [54, 57, 61, 62], '78 . . . . 74 . .', '78 . . . . 81 . .'],
      [43, [55, 59, 62, 66], '71 . . . . . . .', '83 . . . . . . .'],
      [40, [55, 59, 62, 66], '. . 71 . 76 . . .', '79 . . . . . 78 .'],
      [47, [54, 57, 61, 62], '74 . . . . . . .', '. . 74 . . . . .'],
      [43, [55, 59, 62, 69], '. . 69 . 74 . . .', '71 . . . 74 . . .'],
      [45, [52, 57, 59, 62], '71 . . . . . . .', '76 . . . . . . .'],
    ],
  };

  function build(ctx, track) {
    const { id, bpm } = track;
    const dt = 60 / bpm;
    const meter = id === 'pines' ? 3 : 4;
    const score = scores[id];
    const mix = ctx.createGain();
    const master = ctx.createGain();
    master.gain.value = 0;
    mix.connect(master).connect(ctx.destination);

    // A short stereo room impulse. Only alpine has a long mountain reflection.
    const size = Math.floor(ctx.sampleRate * (id === 'alpine' ? 3.1 : 1.5));
    const impulse = ctx.createBuffer(2, size, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      let last = 0;
      const channel = impulse.getChannelData(c);
      for (let i = 0; i < size; i++) {
        last = 0.69 * last + 0.31 * (Math.random() * 2 - 1);
        channel[i] = last * Math.exp((-6.1 * i) / size);
      }
    }
    const room = ctx.createConvolver(),
      wet = ctx.createGain();
    room.buffer = impulse;
    wet.gain.value = id === 'alpine' ? 0.7 : 0.25;
    mix.connect(room).connect(wet).connect(master);
    const echo = ctx.createDelay(2),
      echoLevel = ctx.createGain();
    echo.delayTime.value = dt * 1.5;
    echoLevel.gain.value = 0.22;
    echo.connect(echoLevel).connect(mix);

    function wave(partials) {
      return ctx.createPeriodicWave(new Float32Array(partials.length), Float32Array.from(partials));
    }
    const strings = wave([0, 1, 0.31, 0.16, 0.11, 0.04, 0.05, 0.02]);
    const keys = wave([0, 1, 0.12, 0.065, 0.01, 0.048]);
    const velvet = wave([0, 1, 0.19, 0.08]);
    const glass = wave([0, 1, 0.045, 0.06, 0, 0.025]);
    const pure = wave([0, 1]);
    const brush = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.22), ctx.sampleRate);
    const noise = brush.getChannelData(0);
    for (let i = 0; i < noise.length; i++)
      noise[i] = (Math.random() * 2 - 1) * Math.exp((-7 * i) / noise.length);

    function tone(key, when, length, amp, timbre, pan = 0, attack = 0.018, detune = 0) {
      const src = ctx.createOscillator(),
        env = ctx.createGain(),
        pos = ctx.createStereoPanner();
      src.setPeriodicWave(timbre);
      src.frequency.value = 440 * 2 ** ((key - 69 + detune / 100) / 12);
      pos.pan.value = pan;
      const peak = when + attack;
      env.gain.setValueAtTime(0, when);
      env.gain.linearRampToValueAtTime(amp, peak);
      env.gain.exponentialRampToValueAtTime(amp * 0.36, peak + (length - attack) * 0.31);
      env.gain.exponentialRampToValueAtTime(0.00005, when + length);
      src.connect(env).connect(pos).connect(mix);
      if (timbre === glass) pos.connect(echo);
      src.start(when);
      src.stop(when + length + 0.015);
    }
    function brushHit(when, amp) {
      const src = ctx.createBufferSource(),
        gain = ctx.createGain();
      src.buffer = brush;
      gain.gain.value = amp;
      src.connect(gain).connect(mix);
      src.start(when);
    }
    function arrange(n, t) {
      const bar = Math.floor(n / meter);
      const count = n % meter;
      const section = Math.floor(bar / score.length) % 4;
      const [bass, chord, a, b] = score[bar % score.length];
      const notes = (section % 2 ? b : a).split(' ');
      const after = t + dt * (id === 'lamp' ? 0.58 : 0.5);
      const late = section > 1;
      if (!count) tone(bass, t, dt * (meter + 0.3), 0.145, velvet, 0, id === 'alpine' ? 0.62 : 0.035);
      if (id === 'pines') {
        const pattern = late ? [2, 1, 0, 1, 3, 2] : [0, 1, 3, 2, 1, 2];
        tone(chord[pattern[count * 2]], t, 1.65, 0.065, strings, -0.23, 0.009);
        tone(chord[pattern[count * 2 + 1]], after + 0.009, 1.44, 0.052, strings, 0.2, 0.012);
        if (count === 1) tone(bass + 12, t, 1.45, 0.049, velvet);
      } else if (id === 'lamp') {
        if (count === 0 || count === 2) {
          const chordAt = count === 0 ? t : after;
          chord.forEach((k, i) =>
            tone(k, chordAt + 0.014 * i, 2.5, count === 0 ? 0.053 : 0.035, keys, -0.3 + i * 0.16),
          );
        }
        if (count === 2) tone(bass + 7, t, 1.18, 0.093, velvet);
        if (count === 3 && bar % 2) {
          const nextBass = score[(bar + 1) % score.length][0];
          tone(nextBass - 1, after, 0.52, 0.065, velvet);
        }
        if (bar % 8 !== 7) {
          brushHit(after, late ? 0.023 : 0.015);
          if (count % 2) brushHit(t + 0.027, 0.032);
          else tone(34, t, 0.31, 0.079, pure);
        }
      } else {
        if (!count)
          chord.forEach((k, i) => {
            tone(k, t, dt * 6.4, 0.056, velvet, -0.42, 1.19, -3);
            tone(k, t + i * 0.12, dt * 6.6, 0.041, pure, 0.42, 1.35, 4);
          });
        if (late && count % 2) tone(chord[count] + 12, after, 3.4, 0.028, glass, -0.4, 0.04);
      }
      for (let i = 0; i < 2; i++) {
        const key = Number(notes[count * 2 + i]);
        if (!key) continue;
        const at = (i ? after : t) + 0.021;
        const level = (i ? 0.093 : 0.116) * (bar % 4 === 3 ? 0.85 : 1);
        if (id === 'alpine') {
          tone(key, at, 4.9, level * 0.86, glass, 0.07, 0.063);
          tone(key + 12, at, 1.18, level * 0.13, pure, -0.18, 0.018, 5);
        } else {
          tone(key, at, 2.56, level, id === 'pines' ? keys : velvet, 0.09);
          tone(key + 12, at, 0.42, level * 0.2, pure, 0.2, 0.009);
          if (late && count === 0) tone(key - 12, at, 2.46, level * 0.4, keys, -0.2);
        }
      }
    }

    let next = 0,
      counter = 0,
      timer;
    function pump() {
      if (next < ctx.currentTime) next = ctx.currentTime + 0.035;
      while (next < ctx.currentTime + 0.3) {
        arrange(counter++, next);
        next += dt;
      }
    }
    return {
      id,
      ctx,
      level(value) {
        // Swelling chords have longer overlapping tails than the plucked arrangements.
        const trim = id === 'alpine' ? 0.57 : 0.82;
        master.gain.setTargetAtTime(value * trim, ctx.currentTime, 0.055);
      },
      start() {
        pump();
        timer = setInterval(pump, 90);
      },
      dispose() {
        clearInterval(timer);
        master.gain.setTargetAtTime(0, ctx.currentTime, 0.019);
        setTimeout(() => ctx.close().catch(() => {}), 150);
      },
    };
  }

  let session = null;
  let volume = 0.65;
  function stop() {
    session?.dispose();
    session = null;
  }
  function visibility() {
    if (!session) return;
    const { ctx } = session;
    const change = document.hidden ? ctx.suspend() : ctx.resume();
    change.catch(() => {});
  }
  document.addEventListener('visibilitychange', visibility);
  // A page kept in the back-forward cache will receive visibilitychange on return.
  window.addEventListener('pagehide', (event) => {
    if (!event.persisted) stop();
  });
  window.Radio = {
    tracks,
    get current() {
      return session?.id ?? null;
    },
    get volume() {
      return volume;
    },
    set volume(value) {
      if (!Number.isFinite(Number(value))) return;
      volume = Math.max(0, Math.min(1, Number(value)));
      session?.level(volume);
    },
    stop,
    async play(which) {
      const track = tracks.find((item, i) => item.id === which || i === which);
      if (!track) return false;
      if (session?.id === track.id) return true;
      stop();
      let fresh;
      try {
        const Context = window.AudioContext || window.webkitAudioContext;
        fresh = session = build(new Context(), track);
        await fresh.ctx.resume();
        if (session !== fresh) return false;
        fresh.level(volume);
        fresh.start();
        if (document.hidden) visibility();
        return true;
      } catch {
        if (session === fresh) stop();
        return false;
      }
    },
  };
})();
