// Le son : effets synthétisés et musique générative (une ambiance par saison).
import { state } from '../core/state.js';
import { on } from '../core/bus.js';
import { season, isNight } from '../systems/world.js';
import { tip } from '../systems/tips.js';

export const SoundEngine = (() => {
    let ctx = null,
        master,
        sfxBus,
        musicBus,
        noiseBuf,
        timer = null,
        nextT = 0,
        step = 0,
        melIdx = 5;
    const midi = n => 440 * Math.pow(2, (n - 69) / 12);
    // Une ambiance par saison : tonalité, accords, tempo et timbre de la mélodie
    const penta = (root, steps) => {
        const out = [];
        for (let n = root; n <= root + 26; n++) if (steps.includes((n - root) % 12)) out.push(n);
        return out;
    };
    const STYLES = {
        printemps: {
            root: 60,
            scale: [0, 2, 4, 7, 9],
            chords: [
                [0, 4, 7],
                [9, 12, 16],
                [5, 9, 12],
                [7, 11, 14],
            ],
            bpm: 84,
            lead: 'triangle',
            busy: 0.62,
        },
        ete: {
            root: 67,
            scale: [0, 2, 4, 7, 9],
            chords: [
                [0, 4, 7],
                [5, 9, 12],
                [7, 11, 14],
                [0, 4, 7],
            ],
            bpm: 100,
            lead: 'square',
            busy: 0.7,
        },
        automne: {
            root: 57,
            scale: [0, 3, 5, 7, 10],
            chords: [
                [0, 3, 7],
                [8, 12, 15],
                [3, 7, 10],
                [10, 14, 17],
            ],
            bpm: 76,
            lead: 'triangle',
            busy: 0.5,
        },
        hiver: {
            root: 62,
            scale: [0, 2, 4, 7, 9],
            chords: [
                [0, 3, 7],
                [10, 14, 17],
                [3, 7, 10],
                [5, 9, 12],
            ],
            bpm: 66,
            lead: 'sine',
            busy: 0.42,
        },
    };
    let style = STYLES.printemps,
        PENTA = penta(style.root, style.scale),
        EIGHTH = 60 / style.bpm / 2;
    function pickStyle() {
        const id = season().id;
        const s = STYLES[id] || STYLES.printemps;
        if (s === style) return;
        style = s;
        PENTA = penta(s.root, s.scale);
        EIGHTH = 60 / s.bpm / 2;
        melIdx = Math.min(melIdx, PENTA.length - 1);
    }
    const vol = k => (state.settings[k] === undefined ? (k === 'ambVol' ? 0.6 : 0.8) : state.settings[k]);

    function init() {
        if (ctx) return true;
        try {
            ctx = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            return false;
        }
        master = ctx.createGain();
        master.gain.value = 0.8;
        master.connect(ctx.destination);
        sfxBus = ctx.createGain();
        sfxBus.gain.value = state.settings.sfx ? vol('sfxVol') : 0;
        sfxBus.connect(master);
        musicBus = ctx.createGain();
        musicBus.gain.value = 0;
        musicBus.connect(master);
        noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        return true;
    }
    function tone(freq, t, dur, { type = 'sine', vol = 0.2, attack = 0.006, bus = sfxBus, glide = null } = {}) {
        const o = ctx.createOscillator(),
            g = ctx.createGain();
        o.type = type;
        o.frequency.setValueAtTime(freq, t);
        if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + attack);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g);
        g.connect(bus);
        o.start(t);
        o.stop(t + dur + 0.05);
    }
    function noise(t, dur, { vol = 0.2, freq = 800, q = 1, type = 'lowpass' } = {}) {
        const s = ctx.createBufferSource();
        s.buffer = noiseBuf;
        const f = ctx.createBiquadFilter();
        f.type = type;
        f.frequency.value = freq;
        f.Q.value = q;
        const g = ctx.createGain();
        g.gain.setValueAtTime(vol, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        s.connect(f);
        f.connect(g);
        g.connect(sfxBus);
        s.start(t);
        s.stop(t + dur + 0.02);
    }
    function play(name) {
        if (!ctx || !state.settings.sfx) return;
        const t = ctx.currentTime;
        switch (name) {
            case 'plow':
                noise(t, 0.13, { vol: 0.4, freq: 450 });
                tone(150, t, 0.1, { type: 'triangle', vol: 0.14, glide: 60 });
                break;
            case 'plant':
                tone(500, t, 0.12, { type: 'triangle', vol: 0.14, glide: 760 });
                break;
            case 'water':
                noise(t, 0.28, { vol: 0.14, freq: 2400, type: 'bandpass', q: 2 });
                tone(680, t, 0.16, { vol: 0.06, glide: 1150 });
                break;
            case 'harvest':
                tone(660, t, 0.12, { type: 'triangle', vol: 0.16 });
                tone(990, t + 0.07, 0.2, { type: 'triangle', vol: 0.14 });
                break;
            case 'coin':
                tone(1320 + Math.random() * 120, t, 0.09, { type: 'square', vol: 0.035 });
                tone(1980 + Math.random() * 120, t + 0.04, 0.18, { vol: 0.07 });
                break;
            case 'chop':
                noise(t, 0.09, { vol: 0.45, freq: 900, type: 'bandpass', q: 1.2 });
                tone(180, t, 0.08, { type: 'triangle', vol: 0.15, glide: 110 });
                break;
            case 'rock':
                noise(t, 0.08, { vol: 0.4, freq: 2600, type: 'bandpass', q: 3 });
                tone(1400, t, 0.05, { type: 'square', vol: 0.03, glide: 900 });
                break;
            case 'splash':
                noise(t, 0.35, { vol: 0.25, freq: 1200, type: 'bandpass', q: 0.8 });
                tone(300, t, 0.15, { vol: 0.05, glide: 700 });
                break;
            case 'reel':
                [600, 700, 800].forEach((f, i) => tone(f, t + i * 0.05, 0.06, { type: 'square', vol: 0.03 }));
                break;
            case 'pop':
                tone(880, t, 0.09, { vol: 0.07, glide: 1320 });
                break;
            case 'click':
                tone(440, t, 0.05, { type: 'triangle', vol: 0.08 });
                break;
            case 'error':
                tone(190, t, 0.16, { type: 'square', vol: 0.05, glide: 120 });
                break;
            case 'buy':
                tone(523, t, 0.1, { type: 'triangle', vol: 0.12 });
                tone(784, t + 0.08, 0.18, { type: 'triangle', vol: 0.12 });
                break;
            case 'feed':
                noise(t, 0.1, { vol: 0.2, freq: 1500, type: 'bandpass', q: 1.5 });
                tone(300, t + 0.05, 0.1, { type: 'triangle', vol: 0.1, glide: 420 });
                break;
            case 'machine':
                noise(t, 0.2, { vol: 0.15, freq: 300 });
                tone(220, t, 0.2, { type: 'sawtooth', vol: 0.03, glide: 330 });
                break;
            case 'level':
                [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, t + i * 0.085, 0.4, { type: 'triangle', vol: 0.13 }));
                break;
            // 1.280 : le casino. La bille roule sur le bois de plus en plus lentement, frappe un losange, saute de case en case.
            case 'chip':
                tone(2100, t, 0.05, { type: 'triangle', vol: 0.1, glide: 1500 });
                noise(t, 0.03, { vol: 0.16, freq: 3800, type: 'bandpass', q: 2.4 });
                break;
            case 'chips':
                [0, 0.05, 0.095, 0.15].forEach((d, i) => {
                    tone(1900 + i * 130, t + d, 0.05, { type: 'triangle', vol: 0.08, glide: 1400 });
                    noise(t + d, 0.03, { vol: 0.13, freq: 3600 + i * 200, type: 'bandpass', q: 2.4 });
                });
                break;
            // 1.281 : une carte qui glisse sur le tapis, le paquet qu'on bat, la main frappée sur la table
            case 'card':
                noise(t, 0.09, { vol: 0.13, freq: 2300, type: 'bandpass', q: 0.9 });
                noise(t + 0.075, 0.03, { vol: 0.15, freq: 900, type: 'bandpass', q: 1.4 });
                break;
            case 'shuffle':
                for (let k = 0; k < 13; k++) noise(t + k * 0.034, 0.03, { vol: 0.08 + (k % 3) * 0.02, freq: 1700 + k * 70, type: 'bandpass', q: 1.6 });
                noise(t + 0.52, 0.1, { vol: 0.14, freq: 1200, type: 'bandpass', q: 0.9 });
                break;
            case 'knock':
                [0, 0.11].forEach(d => {
                    tone(170, t + d, 0.06, { type: 'sine', vol: 0.16, glide: 110 });
                    noise(t + d, 0.03, { vol: 0.12, freq: 420, type: 'bandpass', q: 1.2 });
                });
                break;
            // 1.282 : les machines à sous. Le levier, le cliquetis des bandes, le cran qui les arrête, et les gains.
            case 'slPull':
                noise(t, 0.12, { vol: 0.14, freq: 700, type: 'bandpass', q: 1.2 });
                tone(150, t + 0.09, 0.09, { type: 'square', vol: 0.05, glide: 80 });
                noise(t + 0.12, 0.05, { vol: 0.2, freq: 1500, type: 'bandpass', q: 1.6 });
                break;
            case 'slTick':
                noise(t, 0.016, { vol: 0.045, freq: 2600, type: 'bandpass', q: 3 });
                break;
            case 'slStop':
                tone(190, t, 0.07, { type: 'triangle', vol: 0.16, glide: 95 });
                noise(t, 0.035, { vol: 0.17, freq: 1100, type: 'bandpass', q: 1.5 });
                break;
            case 'slHot':
                for (let k = 0; k < 9; k++) tone(330 + k * 36, t + 0.05 + k * 0.12, 0.09, { type: 'triangle', vol: 0.055 });
                break;
            case 'slCoin':
                tone(1500, t, 0.05, { type: 'triangle', vol: 0.05 });
                tone(2250, t + 0.018, 0.05, { type: 'sine', vol: 0.04 });
                break;
            case 'slNone':
                break;
            case 'slWin':
                [76, 79, 84].forEach((n, k) => tone(midi(n), t + k * 0.075, 0.16, { type: 'triangle', vol: 0.12 }));
                break;
            // 1.286 : les dés qu'on lance
            case 'dice':
                for (let k = 0; k < 5; k++) noise(t + k * 0.05, 0.03, { vol: 0.09, freq: 1500 + (k % 2) * 500, type: 'bandpass', q: 2 });
                [0.42, 0.56, 0.68, 0.78, 0.86].forEach((d, k) => noise(t + d, 0.035, { vol: 0.2 - k * 0.03, freq: 700 + k * 130, type: 'bandpass', q: 1.8 }));
                break;
            // 1.285 : la cloche du départ, le galop
            case 'hpBell':
                [0, 0.17, 0.34].forEach(d => {
                    tone(1245, t + d, 0.5, { type: 'triangle', vol: 0.12 });
                    tone(3110, t + d, 0.25, { vol: 0.03 });
                });
                break;
            case 'hpHoof':
                [0, 0.09, 0.17].forEach((d, k) => noise(t + d, 0.045, { vol: 0.11 + k * 0.03, freq: 240 + k * 50, type: 'bandpass', q: 1.6 }));
                break;
            case 'slFree':
                [67, 71, 74, 79, 83, 86].forEach((n, k) => tone(midi(n), t + k * 0.1, 0.3, { type: 'triangle', vol: 0.13 }));
                [79, 83, 86, 91].forEach(n => tone(midi(n), t + 0.66, 0.7, { type: 'triangle', vol: 0.07 }));
                break;
            case 'slJack':
                for (let k = 0; k < 14; k++) tone(k % 2 ? 1568 : 1318, t + k * 0.11, 0.12, { type: 'square', vol: 0.05 });
                [60, 64, 67, 72, 76, 79, 84].forEach((n, k) => tone(midi(n), t + 0.1 + k * 0.13, 0.5, { type: 'triangle', vol: 0.13 }));
                [72, 76, 79, 84].forEach(n => tone(midi(n), t + 1.15, 1.2, { type: 'triangle', vol: 0.08 }));
                break;
            case 'rlRoll':
                for (let d = 0, k = 0; d < 6.1; k++) {
                    const u = d / 6.1;
                    noise(t + d, 0.16, { vol: 0.055 * (1 - u * 0.55), freq: 1150 - 620 * u + (k % 2) * 60, type: 'bandpass', q: 1.5 });
                    d += 0.075 + 0.05 * u;
                }
                break;
            case 'rlTap':
                tone(1650, t, 0.06, { type: 'square', vol: 0.035, glide: 900 });
                noise(t, 0.04, { vol: 0.24, freq: 2600, type: 'bandpass', q: 2 });
                break;
            case 'rlHop':
                tone(980, t, 0.05, { type: 'triangle', vol: 0.12, glide: 620 });
                noise(t, 0.035, { vol: 0.2, freq: 1900, type: 'bandpass', q: 1.8 });
                break;
            case 'rlWin':
                [659, 784, 988, 1319].forEach((f, i) => tone(f, t + i * 0.08, 0.32, { type: 'triangle', vol: 0.12 }));
                break;
            case 'rlBig':
                [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => tone(f, t + i * 0.08, 0.5, { type: 'triangle', vol: 0.12 }));
                [0, 0.12, 0.2, 0.32, 0.4, 0.55].forEach(d => noise(t + 0.4 + d, 0.03, { vol: 0.14, freq: 3900, type: 'bandpass', q: 2.4 }));
                break;
            case 'rlLose':
                tone(330, t, 0.22, { type: 'triangle', vol: 0.07, glide: 262 });
                break;
            case 'tcgTear':
                noise(t, 0.22, { vol: 0.26, freq: 2400, type: 'bandpass', q: 1.2 });
                noise(t + 0.09, 0.14, { vol: 0.22, freq: 3600, type: 'highpass', q: 0.9 });
                tone(520, t + 0.05, 0.12, { type: 'triangle', vol: 0.07, glide: 980 });
                break;
            case 'tcgFlip':
                noise(t, 0.05, { vol: 0.14, freq: 2800, type: 'bandpass', q: 1.8 });
                tone(660, t, 0.06, { type: 'triangle', vol: 0.09, glide: 990 });
                break;
            case 'tcgRare':
                [659, 880, 1047, 1319, 1760, 2093].forEach((f, i) => tone(f, t + i * 0.055, 0.36, { type: 'sine', vol: 0.11 }));
                break;
            case 'tcgWin':
                [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.06, 0.22, { type: 'triangle', vol: 0.11 }));
                break;
            case 'tcgSnap':
                tone(130, t, 0.22, { type: 'sawtooth', vol: 0.12, glide: 65 });
                noise(t, 0.09, { vol: 0.22, freq: 1400, type: 'bandpass', q: 1.4 });
                [440, 659, 880].forEach((f, i) => tone(f, t + 0.06 + i * 0.04, 0.18, { type: 'triangle', vol: 0.11 }));
                break;
            case 'tcgSecret':
                [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => tone(f, t + i * 0.055, 0.45, { type: 'sine', vol: 0.12 }));
                tone(262, t, 0.42, { type: 'triangle', vol: 0.1, glide: 523 });
                break;
            case 'tcgCombo':
                [587, 740, 880, 1175].forEach((f, i) => tone(f, t + i * 0.045, 0.16, { type: 'triangle', vol: 0.1 }));
                break;
            case 'tcgRetreat':
                [440, 349, 294].forEach((f, i) => tone(f, t + i * 0.065, 0.16, { type: 'triangle', vol: 0.08 }));
                break;
            case 'chicken':
            case 'quail':
                tone(900, t, 0.06, { type: 'square', vol: 0.04, glide: 1300 });
                tone(1000, t + 0.09, 0.07, { type: 'square', vol: 0.04, glide: 1400 });
                break;
            case 'sheep':
            case 'ewe':
            case 'barbarySheep':
                tone(420, t, 0.35, { type: 'sawtooth', vol: 0.04, glide: 380 });
                break;
            case 'cow':
            case 'zebu':
                tone(160, t, 0.5, { type: 'sawtooth', vol: 0.05, glide: 120 });
                break;
            case 'pigeon':
                tone(300, t, 0.14, { type: 'sine', vol: 0.07, glide: 340 });
                tone(320, t + 0.17, 0.2, { type: 'sine', vol: 0.07, glide: 280 });
                break;
            case 'guinea':
                [0, 0.07, 0.14, 0.21].forEach(d => tone(1250, t + d, 0.05, { type: 'square', vol: 0.035, glide: 1500 }));
                break;
            case 'pheasant':
                tone(700, t, 0.1, { type: 'sawtooth', vol: 0.04, glide: 1100 });
                tone(1100, t + 0.14, 0.08, { type: 'square', vol: 0.04, glide: 900 });
                break;
            case 'ostrich':
                tone(90, t, 0.4, { type: 'sine', vol: 0.12, glide: 70 });
                tone(110, t + 0.45, 0.3, { type: 'sine', vol: 0.1, glide: 80 });
                break;
            case 'reindeer':
                tone(240, t, 0.2, { type: 'sawtooth', vol: 0.04, glide: 200 });
                tone(200, t + 0.2, 0.2, { type: 'sawtooth', vol: 0.035, glide: 170 });
                break;
            case 'muskox':
                tone(110, t, 0.45, { type: 'sawtooth', vol: 0.05, glide: 85 });
                break;
            case 'ptarmigan':
                [0, 0.06, 0.12].forEach(d => tone(600, t + d, 0.05, { type: 'square', vol: 0.035, glide: 750 }));
                break;
            case 'sika':
                tone(540, t, 0.24, { type: 'triangle', vol: 0.06, glide: 740 });
                tone(680, t + 0.18, 0.18, { type: 'triangle', vol: 0.05, glide: 520 });
                break;
            case 'flamingo':
                tone(420, t, 0.14, { type: 'sawtooth', vol: 0.045, glide: 340 });
                tone(400, t + 0.18, 0.18, { type: 'sawtooth', vol: 0.045, glide: 300 });
                break;
            case 'coconutCrab':
                [0, 0.09, 0.24].forEach(d => tone(1500, t + d, 0.03, { type: 'square', vol: 0.04, glide: 900 }));
                break;
            case 'pearlOyster':
                tone(300, t, 0.07, { type: 'sine', vol: 0.09, glide: 620 });
                tone(1250, t + 0.12, 0.2, { type: 'triangle', vol: 0.04, glide: 1500 });
                break;
            case 'silkworm':
                noise(t, 0.12, { vol: 0.08, freq: 3200, type: 'bandpass', q: 3 });
                break;
            case 'silkie':
                tone(960, t, 0.05, { type: 'triangle', vol: 0.05, glide: 1220 });
                tone(1060, t + 0.08, 0.06, { type: 'triangle', vol: 0.045, glide: 1320 });
                break;
            case 'dromedary':
                tone(140, t, 0.3, { type: 'sawtooth', vol: 0.05, glide: 200 });
                tone(180, t + 0.25, 0.35, { type: 'sawtooth', vol: 0.045, glide: 110 });
                break;
            case 'yak':
                tone(120, t, 0.35, { type: 'sawtooth', vol: 0.05, glide: 90 });
                tone(100, t + 0.2, 0.3, { type: 'sawtooth', vol: 0.04, glide: 80 });
                break;
            case 'bark':
                tone(520, t, 0.07, { type: 'square', vol: 0.05, glide: 300 });
                tone(560, t + 0.13, 0.08, { type: 'square', vol: 0.05, glide: 320 });
                break;
            case 'caw':
                tone(900, t, 0.16, { type: 'sawtooth', vol: 0.05, glide: 500 });
                tone(850, t + 0.2, 0.18, { type: 'sawtooth', vol: 0.05, glide: 450 });
                break;
            case 'horn':
                tone(392, t, 0.18, { type: 'square', vol: 0.05 });
                tone(392, t + 0.24, 0.3, { type: 'square', vol: 0.05 });
                tone(494, t + 0.24, 0.3, { type: 'square', vol: 0.03 });
                break;
            case 'thunder':
                noise(t, 1.6, { vol: 0.5, freq: 160 });
                noise(t + 0.1, 1.1, { vol: 0.25, freq: 420 });
                break;
            case 'load':
                noise(t, 0.12, { vol: 0.35, freq: 300 });
                tone(110, t, 0.14, { type: 'triangle', vol: 0.2, glide: 70 });
                break;
            case 'golden':
                [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, t + i * 0.06, 0.3, { type: 'triangle', vol: 0.1 }));
                break;
            case 'duck':
                tone(520, t, 0.12, { type: 'square', vol: 0.05, glide: 300 });
                tone(500, t + 0.16, 0.12, { type: 'square', vol: 0.05, glide: 290 });
                break;
            case 'rabbit':
                tone(1400, t, 0.05, { vol: 0.05, glide: 1900 });
                tone(1500, t + 0.08, 0.05, { vol: 0.04, glide: 2000 });
                break;
            case 'goat':
            case 'mohairGoat':
                [0, 0.06, 0.12, 0.18, 0.24].forEach((d, i) => tone(i % 2 ? 340 : 380, t + d, 0.09, { type: 'sawtooth', vol: 0.035 }));
                break;
            case 'pig':
                noise(t, 0.18, { vol: 0.18, freq: 600, type: 'bandpass', q: 4 });
                tone(260, t, 0.16, { type: 'square', vol: 0.03, glide: 200 });
                break;
            case 'confSnip':
                noise(t, 0.045, { vol: 0.3, freq: 3800, type: 'bandpass', q: 3 });
                tone(1850, t, 0.04, { type: 'triangle', vol: 0.09, glide: 1100 });
                break;
            case 'confSizzle':
                noise(t, 0.28, { vol: 0.26, freq: 3200, type: 'highpass', q: 1 });
                tone(420, t, 0.18, { type: 'sine', vol: 0.07, glide: 680 });
                break;
        }
    }
    function schedule() {
        if (!ctx || ctx.state !== 'running') return;
        while (nextT < ctx.currentTime + 0.4) {
            // la saison change l'ambiance au début de chaque cycle d'accords
            if (step % 32 === 0) pickStyle();
            const bar = Math.floor(step / 8) % 4,
                beat = step % 8,
                ch = style.chords[bar],
                root = style.root,
                bass = root - 24 - (root > 62 ? 12 : 0);
            if (beat === 0) {
                ch.forEach(n => tone(midi(root + n), nextT, EIGHTH * 8 * 0.98, { vol: 0.028, attack: 0.35, bus: musicBus }));
                tone(midi(bass + ch[0]), nextT, EIGHTH * 3.5, { type: 'triangle', vol: 0.1, bus: musicBus });
            }
            if (beat === 4) tone(midi(bass + 7 + ch[0]), nextT, EIGHTH * 3, { type: 'triangle', vol: 0.07, bus: musicBus });
            if (Math.random() < (beat % 2 === 0 ? style.busy : style.busy * 0.45)) {
                melIdx = Math.max(0, Math.min(PENTA.length - 1, melIdx + Math.round((Math.random() - 0.5) * 3.4)));
                if (beat === 0) {
                    // se pose sur une note de l'accord
                    let best = melIdx,
                        bd = 99;
                    PENTA.forEach((n, i) => {
                        if (ch.map(c => (root + c) % 12).includes(n % 12) && Math.abs(i - melIdx) < bd) {
                            bd = Math.abs(i - melIdx);
                            best = i;
                        }
                    });
                    melIdx = best;
                }
                tone(midi(PENTA[melIdx]), nextT, EIGHTH * 1.7, { type: style.lead, vol: style.lead === 'square' ? 0.018 : 0.045, bus: musicBus });
            }
            nextT += EIGHTH;
            step++;
        }
    }
    // ---------------- 1.75 : l'ambiance (synthétisée, comme la musique) ----------------
    // des « nappes » de bruit filtré qui montent et descendent (pluie, vent, vagues) et de petits sons posés au hasard
    // (oiseaux le jour, grillons les nuits d'été, chouette, mouettes à l'île, clochettes à l'oasis)
    let ambBus = null,
        ambTimer = null,
        ambNoise = null,
        placeOf = () => 'farm';
    const beds = {};
    function bed(id, { type = 'lowpass', freq = 600, q = 0.7, lfo = 0, lfoDepth = 0 }) {
        if (beds[id]) return beds[id];
        const s = ctx.createBufferSource();
        s.buffer = ambNoise;
        s.loop = true;
        const f = ctx.createBiquadFilter();
        f.type = type;
        f.frequency.value = freq;
        f.Q.value = q;
        const g = ctx.createGain();
        g.gain.value = 0;
        s.connect(f);
        f.connect(g);
        g.connect(ambBus);
        if (lfo) {
            // le souffle qui va et vient (vent, vagues)
            const o = ctx.createOscillator(),
                og = ctx.createGain();
            o.frequency.value = lfo;
            og.gain.value = lfoDepth;
            o.connect(og);
            og.connect(f.frequency);
            o.start();
        }
        s.start();
        return (beds[id] = g);
    }
    const BEDS = {
        rain: { type: 'bandpass', freq: 1900, q: 0.45 },
        wind: { type: 'lowpass', freq: 380, q: 1.4, lfo: 0.09, lfoDepth: 220 },
        sea: { type: 'lowpass', freq: 520, q: 0.8, lfo: 0.11, lfoDepth: 300 },
        brook: { type: 'bandpass', freq: 1500, q: 1.2, lfo: 0.7, lfoDepth: 400 },
    };
    function chirp(t) {
        const f = 2600 + Math.random() * 1600,
            n = 2 + Math.floor(Math.random() * 3);
        for (let k = 0; k < n; k++) tone(f * (1 + Math.random() * 0.12), t + k * 0.11, 0.07, { vol: 0.11, glide: f * 1.35, bus: ambBus });
    }
    function cricket(t) {
        for (let k = 0; k < 6; k++) tone(4400, t + k * 0.045, 0.025, { type: 'triangle', vol: 0.035, bus: ambBus });
    }
    function owl(t) {
        tone(410, t, 0.35, { vol: 0.12, attack: 0.08, glide: 380, bus: ambBus });
        tone(400, t + 0.55, 0.5, { vol: 0.1, attack: 0.1, glide: 360, bus: ambBus });
    }
    function gull(t) {
        tone(1500, t, 0.22, { type: 'triangle', vol: 0.07, glide: 1100, bus: ambBus });
        tone(1450, t + 0.28, 0.18, { type: 'triangle', vol: 0.055, glide: 1050, bus: ambBus });
    }
    function bell(t) {
        const f = 1300 + Math.random() * 400;
        tone(f, t, 0.9, { vol: 0.05, attack: 0.004, bus: ambBus });
        tone(f * 2.7, t, 0.4, { vol: 0.015, attack: 0.004, bus: ambBus });
    }
    // ce que l'on entend ici et maintenant
    function ambMix() {
        const place = placeOf();
        const w = state.weather,
            s = season().id,
            night = isNight();
        const wet = w === 'rain' || w === 'storm';
        const mix = { rain: wet ? (w === 'storm' ? 0.22 : 0.15) : 0, wind: 0.04, sea: 0, brook: 0, ev: [] };
        if (place === 'nord') {
            mix.wind = 0.13;
            if (!night) mix.ev.push([bell, 0.01]);
        } else if (place === 'isle') {
            mix.sea = 0.11;
            if (!night) mix.ev.push([gull, 0.035]);
        } else if (place === 'oasis') {
            mix.wind = 0.07;
            if (!night) mix.ev.push([bell, 0.03]);
        } else if (place === 'asie') {
            mix.brook = 0.08;
            mix.wind = 0.03;
            if (!night) mix.ev.push([bell, 0.025]);
        } else {
            if (place === 'pond') mix.brook = 0.1;
            if (w === 'snow' || s === 'hiver') mix.wind = Math.max(mix.wind, 0.16);
            if (!wet && !night && s !== 'hiver') mix.ev.push([chirp, s === 'printemps' ? 0.09 : 0.05]);
            if (night && s === 'ete') mix.ev.push([cricket, 0.35]);
            if (night) mix.ev.push([owl, 0.008]);
        }
        return mix;
    }
    function ambTick() {
        if (!ctx || ctx.state !== 'running') return;
        const m = ambMix();
        for (const [id, o] of Object.entries(BEDS)) {
            const target = m[id] || 0;
            if (!target && !beds[id]) continue;
            bed(id, o).gain.setTargetAtTime(target, ctx.currentTime, 1.2);
        }
        for (const [fn, p] of m.ev) if (Math.random() < p) fn(ctx.currentTime + Math.random() * 0.2);
    }
    function startAmb() {
        if (!ctx || ambTimer) return;
        if (!ambBus) {
            ambBus = ctx.createGain();
            ambBus.gain.value = 0;
            ambBus.connect(master);
            ambNoise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
            const d = ambNoise.getChannelData(0);
            // un bruit « rose » (plus doux que le blanc) : la pluie et le vent sonnent moins comme une radio mal réglée
            let b0 = 0,
                b1 = 0,
                b2 = 0;
            for (let i = 0; i < d.length; i++) {
                const x = Math.random() * 2 - 1;
                b0 = 0.997 * b0 + x * 0.029591;
                b1 = 0.985 * b1 + x * 0.032534;
                b2 = 0.95 * b2 + x * 0.048056;
                d[i] = (b0 + b1 + b2 + x * 0.05) * 2.2;
            }
        }
        ambBus.gain.setTargetAtTime(vol('ambVol'), ctx.currentTime, 0.8);
        ambTick();
        ambTimer = setInterval(ambTick, 400);
    }
    function stopAmb() {
        if (!ctx || !ambBus) return;
        ambBus.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
        clearInterval(ambTimer);
        ambTimer = null;
    }
    function startMusic() {
        if (!ctx || timer) return;
        nextT = ctx.currentTime + 0.15;
        pickStyle();
        musicBus.gain.setTargetAtTime(vol('musicVol'), ctx.currentTime, 0.6);
        timer = setInterval(schedule, 100);
    }
    function stopMusic() {
        if (!ctx) return;
        musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
        clearInterval(timer);
        timer = null;
    }
    let wasMusic = false,
        wasAmb = false;
    return {
        unlock() {
            if (!init()) return false;
            if (ctx.state === 'suspended') ctx.resume();
            if (state.settings.music) startMusic();
            if (state.settings.ambience !== false && !ambTimer) {
                startAmb();
                tip('ambience');
            }
            return ctx.state === 'running';
        },
        setAmbience(on) {
            if (!ctx) return;
            on ? startAmb() : stopAmb();
        },
        // l'endroit où l'on est (farm, pond, isle, oasis, nord), donné par l'interface
        setPlace(fn) {
            placeOf = fn;
        },
        play,
        setMusic(on) {
            if (!ctx) return;
            on ? startMusic() : stopMusic();
        },
        setSfx(on) {
            if (ctx) sfxBus.gain.value = on ? vol('sfxVol') : 0;
        },
        // volumes séparés (réglages)
        setVolumes() {
            if (!ctx) return;
            sfxBus.gain.value = state.settings.sfx ? vol('sfxVol') : 0;
            if (timer) musicBus.gain.setTargetAtTime(vol('musicVol'), ctx.currentTime, 0.1);
            if (ambTimer) ambBus.gain.setTargetAtTime(vol('ambVol'), ctx.currentTime, 0.1);
        },
        suspend() {
            if (!ctx) return;
            wasMusic = !!timer;
            wasAmb = !!ambTimer;
            if (timer) {
                clearInterval(timer);
                timer = null;
            }
            if (ambTimer) {
                clearInterval(ambTimer);
                ambTimer = null;
            }
            if (ctx.state === 'running') ctx.suspend();
        },
        resume() {
            if (!ctx) return;
            const restart = () => {
                if (wasMusic && state.settings.music && !timer) {
                    nextT = ctx.currentTime + 0.15;
                    timer = setInterval(schedule, 100);
                }
                if (wasAmb && state.settings.ambience !== false && !ambTimer) {
                    ambTick();
                    ambTimer = setInterval(ambTick, 400);
                }
                wasMusic = wasAmb = false;
            };
            if (ctx.state === 'suspended') ctx.resume().then(restart, () => {});
            else restart();
        },
    };
})();

// les règles annoncent les sons et les vibrations, l'interface les joue
export function setupSound() {
    on('sfx', name => SoundEngine.play(name));
    on('buzz', ms => {
        if (state.settings.haptics && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive))
            try {
                navigator.vibrate(ms || 8);
            } catch {
                // vibration refusée
            }
    });
    // le premier geste débloque le son (règle des navigateurs)
    const unlock = () => {
        if (SoundEngine.unlock()) {
            window.removeEventListener('pointerdown', unlock);
            window.removeEventListener('keydown', unlock);
        }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock);
    document.addEventListener('visibilitychange', () => (document.hidden ? SoundEngine.suspend() : SoundEngine.resume()));
}
