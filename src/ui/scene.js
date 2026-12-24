// Le décor : couleur du ciel selon l'heure et la météo, soleil et lune, nuit, saison, fêtes.
import { view } from '../core/view.js';
import { state } from '../core/state.js';
import { SKY, HOLIDAY_LVL } from '../data/world.js';
import { weather, season } from '../systems/world.js';
import { styleOf } from '../systems/style.js';
import { rareActive } from '../systems/surprises.js';
import { holidayNow } from '../systems/holidays.js';
import { byId } from './dom.js';

// 1.75 : clair par défaut ; « auto » suit le réglage du téléphone
const darkMq = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;
export const darkOn = () => {
    const t = state.settings.theme || 'light';
    return t === 'dark' || (t === 'auto' && !!(darkMq && darkMq.matches));
};
if (darkMq && darkMq.addEventListener) darkMq.addEventListener('change', () => updateScene());

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) =>
    '#' +
    hex(a)
        .map((v, i) =>
            Math.round(v + (hex(b)[i] - v) * t)
                .toString(16)
                .padStart(2, '0'),
        )
        .join('');

let lastBody = '';
let lastSky = '',
    lastTheme = '',
    fadeUntil = 0;

// 1.196 : décors météo/saison organiques (feuilles botaniques, pétales, papillons battant des ailes, flocons)
const LEAF_SHAPES = [
    // érable à 5 lobes + nervures
    (f, s) =>
        `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22V18M12 18L5.5 16.5L8 13L3 10.5L7.8 9L8.5 4.2L12 7.2L15.5 4.2L16.2 9L21 10.5L16 13L18.5 16.5Z" fill="${f}" stroke="#3a2618" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round"/><path d="M12 18V7.8M12 14L7.2 11.2M12 14L16.8 11.2" fill="none" stroke="${s}" stroke-width="1" stroke-linecap="round"/></svg>`,
    // chêne lobé
    (f, s) =>
        `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22V18.5C8.5 18.8 6.5 16.2 8.2 14C5.2 13 5.2 9.2 8.2 8.2C7 5.5 9.2 3 12 2C14.8 3 17 5.5 15.8 8.2C18.8 9.2 18.8 13 15.8 14C17.5 16.2 15.5 18.8 12 18.5Z" fill="${f}" stroke="#3a2618" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round"/><path d="M12 18.5V4.2M12 13.5L8.6 11M12 10.5L15.4 8.6" fill="none" stroke="${s}" stroke-width="1" stroke-linecap="round"/></svg>`,
    // bouleau en goutte
    (f, s) =>
        `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22V18C6.5 16.5 5 9.8 12 2.2C19 9.8 17.5 16.5 12 18Z" fill="${f}" stroke="#3a2618" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round"/><path d="M12 18V5M12 13.5L8.5 10.5M12 11.5L15.5 8.8" fill="none" stroke="${s}" stroke-width="1" stroke-linecap="round"/></svg>`,
    // châtaignier élancé
    (f, s) =>
        `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22V18.8C7.6 15.2 6.8 8 12 2.2C17.2 8 16.4 15.2 12 18.8Z" fill="${f}" stroke="#3a2618" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round"/><path d="M12 18.5V4.8M12 14.2L9 11.4M12 11.2L15 8.6" fill="none" stroke="${s}" stroke-width="1" stroke-linecap="round"/></svg>`,
];

const LEAF_COLS = [
    ['#e87a24', '#a84412'],
    ['#cc3c2c', '#821c16'],
    ['#f0b83a', '#b67a14'],
    ['#d85a22', '#942e0c'],
    ['#e6962c', '#a65c12'],
    ['#b8342a', '#761816'],
];

const PETAL_SHAPES = [
    // pétale de cerisier échancré
    (f, h) =>
        `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 18C4.5 14.5 2.8 8.5 5.6 4.2C7.1 2 9 2.4 10 4.6C11 2.4 12.9 2 14.4 4.2C17.2 8.5 15.5 14.5 10 18Z" fill="${f}" stroke="#d46886" stroke-width="1" stroke-linejoin="round"/><path d="M8.5 7.5C7.4 9.5 7.6 12.2 9.4 14.2" fill="none" stroke="${h}" stroke-width="1.1" stroke-linecap="round" opacity=".75"/></svg>`,
    // pétale de pommier courbé
    (f, h) =>
        `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 15C3 9 7.5 3.5 15 3.5C16.5 9.5 12 15.5 4 15Z" fill="${f}" stroke="#d46886" stroke-width="1" stroke-linejoin="round"/><path d="M7 12.5Q10.5 8.5 13.5 6" fill="none" stroke="${h}" stroke-width="1" stroke-linecap="round" opacity=".7"/></svg>`,
];

const PETAL_COLS = [
    ['#ffc4d6', '#fff2f7'],
    ['#ffadc6', '#ffe8f0'],
    ['#ffe0ea', '#ffffff'],
    ['#ff9eb9', '#ffe2ec'],
];

const BF_SPECIES = [
    ['#f68c24', '#d44c12', '#fff6d8'], // monarque
    ['#4aaef6', '#246cc4', '#e4f6ff'], // morpho azur
    ['#f8d842', '#d29c14', '#fffce0'], // citron
    ['#e4445c', '#981a32', '#ffd4dc'], // paon-du-jour
    ['#aa72e2', '#6a38a8', '#f2e4ff'], // améthyste
];

const butterflySvg = ([w, d, dot]) =>
    `<svg viewBox="0 0 32 28" aria-hidden="true">` +
    `<g class="bf-wl"><path d="M16 14C12 4 3 3 2.5 10.5C2 15 7.5 16.5 12.5 16C7.5 17 5 22 9.5 24C13 25.5 15.5 21 16 17Z" fill="${w}" stroke="#3a2618" stroke-width="1.35" stroke-linejoin="round"/><circle cx="7.5" cy="10.5" r="1.9" fill="${dot}" opacity=".85"/><circle cx="10.5" cy="20.5" r="1.3" fill="${d}" opacity=".65"/></g>` +
    `<g class="bf-wr"><path d="M16 14C20 4 29 3 29.5 10.5C30 15 24.5 16.5 19.5 16C24.5 17 27 22 22.5 24C19 25.5 16.5 21 16 17Z" fill="${w}" stroke="#3a2618" stroke-width="1.35" stroke-linejoin="round"/><circle cx="24.5" cy="10.5" r="1.9" fill="${dot}" opacity=".85"/><circle cx="21.5" cy="20.5" r="1.3" fill="${d}" opacity=".65"/></g>` +
    `<ellipse cx="16" cy="15.5" rx="1.6" ry="5.6" fill="#3a2618"/><path d="M15.4 10.2Q13.5 6 11.5 5.2M16.6 10.2Q18.5 6 20.5 5.2" fill="none" stroke="#3a2618" stroke-width="1.15" stroke-linecap="round"/></svg>`;

const SNOW_CRYSTAL =
    '<svg viewBox="0 0 20 20" aria-hidden="true"><g stroke="#ffffff" stroke-width="1.45" stroke-linecap="round" fill="none"><path d="M10 2V18M3.1 6L16.9 14M16.9 6L3.1 14"/><path d="M8.2 4.2L10 6L11.8 4.2M8.2 15.8L10 14L11.8 15.8M4.5 8.8L6.8 8.2L6.2 5.9M15.5 11.2L13.2 11.8L13.8 14.1" stroke-width="1.05"/></g></svg>';
const SNOW_PUFF =
    '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.2" fill="#ffffff" opacity=".88"/><circle cx="6.6" cy="6.6" r="1.8" fill="#e2f4ff" opacity=".8"/></svg>';

// Suite quasi-aléatoire déterministe (nombre d'or) : aucun alignement en grille
const goldenX = (i, salt = 0) => (((i * 0.6180339887 + salt) % 1) * 94 + 3).toFixed(1);

// 1.232 : les particules n'existent que pendant leur saison ou leur météo. Toutes présentes d'avance (près de 200 animations),
// elles occupaient le téléphone à chaque image, même invisibles.
const WX_FX = {
    // 18 feuilles d'automne botaniques à tailles, vitesses et balancements indépendants
    '.leaves': [
        18,
        i => {
            const [f, s] = LEAF_COLS[i % LEAF_COLS.length];
            const svg = LEAF_SHAPES[i % LEAF_SHAPES.length](f, s);
            const dur = (11.5 + ((i * 3.7) % 10.5)).toFixed(1);
            const del = -((i * 2.93) % Number(dur)).toFixed(1);
            const sd = (3.4 + ((i * 1.13) % 3.1)).toFixed(2);
            const sw = (i % 2 ? 1 : -1) * (20 + ((i * 11) % 32));
            const dx = 18 + ((i * 17) % 44);
            const sc = (0.7 + ((i * 0.19) % 0.52)).toFixed(2);
            const op = (0.58 + ((i * 0.13) % 0.36)).toFixed(2);
            return `<span class="wx-p" style="--x:${goldenX(i, 0.13)}%;--d:${dur}s;--del:${del}s;--dx:${dx}px;--op:${op}"><span class="wx-s" style="--sd:${sd}s;--sw:${sw}px;--sc:${sc}">${svg}</span></span>`;
        },
    ],
    // 22 pétales de printemps légers et virevoltants
    '.petals': [
        22,
        i => {
            const [f, h] = PETAL_COLS[i % PETAL_COLS.length];
            const svg = PETAL_SHAPES[i % PETAL_SHAPES.length](f, h);
            const dur = (12 + ((i * 4.1) % 11)).toFixed(1);
            const del = -((i * 3.17) % Number(dur)).toFixed(1);
            const sd = (2.8 + ((i * 0.97) % 2.8)).toFixed(2);
            const sw = (i % 2 ? 1 : -1) * (24 + ((i * 13) % 36));
            const dx = 28 + ((i * 19) % 52);
            const sc = (0.68 + ((i * 0.17) % 0.48)).toFixed(2);
            const op = (0.58 + ((i * 0.11) % 0.36)).toFixed(2);
            return `<span class="wx-p" style="--x:${goldenX(i, 0.47)}%;--d:${dur}s;--del:${del}s;--dx:${dx}px;--op:${op}"><span class="wx-s" style="--sd:${sd}s;--sw:${sw}px;--sc:${sc}">${svg}</span></span>`;
        },
    ],
    // 10 papillons qui traversent le ciel dans les deux sens en battant des ailes
    '.flutter': [
        10,
        i => {
            const svg = butterflySvg(BF_SPECIES[i % BF_SPECIES.length]);
            const dir = i % 2 ? 'rl' : 'lr';
            const y = (8 + ((i * 23.7) % 66)).toFixed(1);
            const dur = (14 + ((i * 3.9) % 10)).toFixed(1);
            const del = -((i * 3.41) % Number(dur)).toFixed(1);
            const bd = (2.3 + ((i * 0.71) % 1.9)).toFixed(2);
            const bh = 14 + ((i * 7) % 18);
            const fd = (0.32 + ((i * 0.05) % 0.16)).toFixed(2);
            const sc = (0.78 + ((i * 0.17) % 0.42)).toFixed(2);
            return `<span class="wx-bf ${dir}" style="--y:${y}%;--d:${dur}s;--del:${del}s"><span class="wx-bob" style="--bd:${bd}s;--bh:${bh}px;--fd:${fd}s;--sc:${sc}">${svg}</span></span>`;
        },
    ],
    // 18 flocons de premier plan (cristaux + boules douces) + 18 flocons lointains
    '.snow.s1': [
        18,
        i => {
            const svg = i % 2 === 0 ? SNOW_CRYSTAL : SNOW_PUFF;
            const dur = (10 + ((i * 2.7) % 8)).toFixed(1);
            const del = -((i * 2.13) % Number(dur)).toFixed(1);
            const sd = (3.6 + ((i * 0.89) % 2.8)).toFixed(2);
            const sw = (i % 2 ? 1 : -1) * (14 + ((i * 9) % 22));
            const dx = 16 + ((i * 11) % 30);
            const sc = (0.72 + ((i * 0.18) % 0.48)).toFixed(2);
            const op = (0.75 + ((i * 0.09) % 0.22)).toFixed(2);
            return `<span class="wx-p" style="--x:${goldenX(i, 0.29)}%;--d:${dur}s;--del:${del}s;--dx:${dx}px;--op:${op}"><span class="wx-s" style="--sd:${sd}s;--sw:${sw}px;--sc:${sc}">${svg}</span></span>`;
        },
    ],
    '.snow.s2': [
        18,
        i => {
            const dur = (17 + ((i * 3.3) % 10)).toFixed(1);
            const del = -((i * 3.29) % Number(dur)).toFixed(1);
            const sd = (4.8 + ((i * 1.07) % 3.2)).toFixed(2);
            const sw = (i % 2 ? 1 : -1) * (10 + ((i * 7) % 18));
            const dx = 22 + ((i * 13) % 34);
            const sc = (0.48 + ((i * 0.12) % 0.3)).toFixed(2);
            const op = (0.48 + ((i * 0.1) % 0.28)).toFixed(2);
            return `<span class="wx-p" style="--x:${goldenX(i, 0.71)}%;--d:${dur}s;--del:${del}s;--dx:${dx}px;--op:${op}"><span class="wx-s" style="--sd:${sd}s;--sw:${sw}px;--sc:${sc}">${SNOW_PUFF}</span></span>`;
        },
    ],
};
const WX_FADE = 1600; // un peu plus que le fondu de sortie (#weather > div, 1,5 s)
const wxOn = new Set();

function syncWeatherFx(seasonId, butterflies) {
    const w = byId('weather');
    if (!w) return;
    const want = {
        '.leaves': seasonId === 'automne',
        '.petals': seasonId === 'printemps',
        '.flutter': butterflies,
        '.snow.s1': state.weather === 'snow',
        '.snow.s2': state.weather === 'snow',
    };
    for (const [sel, on] of Object.entries(want)) {
        if (on === wxOn.has(sel)) continue;
        const el = w.querySelector(sel);
        if (!el) continue;
        if (on) {
            wxOn.add(sel);
            if (el.firstChild) continue; // encore là : le fondu de sortie n'était pas fini
            const [count, mk] = WX_FX[sel];
            el.innerHTML = Array.from({ length: count }, (_, i) => mk(i)).join('');
        } else {
            wxOn.delete(sel);
            setTimeout(() => !wxOn.has(sel) && el.replaceChildren(), WX_FADE);
        }
    }
}

export function updateScene() {
    const h = state.gameTimeMinutes / 60;
    let i = 0;
    while (i < SKY.length - 2 && h >= SKY[i + 1][0]) i++;
    const [h0, t0, b0] = SKY[i],
        [h1, t1, b1] = SKY[i + 1];
    const t = Math.min(1, Math.max(0, (h - h0) / (h1 - h0)));
    const scene = byId('scene');
    const g = weather().gray;
    const tint = c => (g > 0 ? mix(c, '#7d8894', g) : g < 0 ? mix(c, '#ffb46b', -g) : c);
    // Nuance saisonnière subtile en journée pour harmoniser le ciel avec le paysage
    const dayW = h < 5.5 || h >= 20.5 ? 0 : h < 7.5 ? (h - 5.5) / 2 : h > 18.5 ? (20.5 - h) / 2 : 1;
    const sId = season().id;
    const sTint = (c, isBot) => {
        if (dayW <= 0) return c;
        if (sId === 'hiver') return mix(c, isBot ? '#e6f4fd' : '#74b4e6', (isBot ? 0.28 : 0.16) * dayW);
        if (sId === 'automne') return mix(c, isBot ? '#fce6c2' : '#85b2d6', (isBot ? 0.22 : 0.1) * dayW);
        if (sId === 'printemps') return mix(c, isBot ? '#edf8ff' : '#73c6f2', (isBot ? 0.16 : 0.08) * dayW);
        return c;
    };
    // 1.44 : le ciel ne se repeint que s'il a changé ; un fondu seulement pour un vrai saut (la météo),
    // sinon le fondu tournerait sans arrêt et repeindrait tout l'écran à chaque image
    const top = tint(sTint(mix(t0, t1, t), false)),
        bot = tint(sTint(mix(b0, b1, t), true));
    if (top + bot !== lastSky) {
        const jump = lastSky && Math.max(...hex(top).map((v, k) => Math.abs(v - hex(lastSky.slice(0, 7))[k]))) > 12;
        if (jump) fadeUntil = Date.now() + 1300;
        scene.classList.toggle('sky-fade', Date.now() < fadeUntil);
        scene.style.setProperty('--sky-top', top);
        scene.style.setProperty('--sky-bot', bot);
        lastSky = top + bot;
    }
    const themeColor = darkOn() ? '#2a1f17' : mix(t0, t1, t);
    if (themeColor !== lastTheme) {
        lastTheme = themeColor;
        const meta = document.querySelector('meta[name=theme-color]');
        if (meta) meta.setAttribute('content', themeColor);
    }

    // obscurité : 0 le jour, 1 en pleine nuit
    let dark = 0;
    if (h < 5 || h >= 21) dark = 1;
    else if (h < 7) dark = 1 - (h - 5) / 2;
    else if (h >= 19) dark = (h - 19) / 2;
    const nightOp = (dark * 0.42).toFixed(3);
    const starsOp = dark.toFixed(2);
    const nightEl = byId('night');
    if (nightEl && nightEl._op !== nightOp) {
        nightEl._op = nightOp;
        nightEl.style.display = dark > 0 ? 'block' : 'none';
        nightEl.style.opacity = nightOp;
    }
    const starsEl = byId('stars');
    if (starsEl && starsEl._op !== starsOp) {
        starsEl._op = starsOp;
        starsEl.style.opacity = starsOp;
    }

    const W = innerWidth,
        H = innerHeight * 0.5;
    const arc = p => ({ x: Math.round(p * (W + 80) - 75), y: Math.round(H * 0.55 - Math.sin(p * Math.PI) * H * 0.45) });
    const sunP = (h - 5.5) / 15; // 5h30 → 20h30
    const sun = byId('sun'),
        moon = byId('moon');
    if (sunP >= 0 && sunP <= 1) {
        const a = arc(sunP);
        const tf = `translate3d(${a.x}px,${a.y}px,0)`;
        if (sun._tf !== tf) {
            sun._tf = tf;
            sun.style.transform = tf;
        }
    }
    const sunOp = sunP >= 0 && sunP <= 1 && g < 0.4 ? (g > 0.2 ? '0.5' : '1') : '0';
    if (sun._op !== sunOp) {
        sun._op = sunOp;
        sun.style.opacity = sunOp;
    }
    const moonP = ((h + 24 - 20) % 24) / 10; // 20h → 6h
    if (moonP >= 0 && moonP <= 1) {
        const a = arc(moonP);
        const tf = `translate3d(${a.x}px,${a.y}px,0)`;
        if (moon._tf !== tf) {
            moon._tf = tf;
            moon.style.transform = tf;
        }
        if (moon._op !== '1') {
            moon._op = '1';
            moon.style.opacity = '1';
        }
    } else if (moon._op !== '0') {
        moon._op = '0';
        moon.style.opacity = '0';
    }

    // classes de la page (sur <html>) : météo, saison, fête, papillons, style, confort
    const hol = holidayNow();
    const cls = [
        `w-${state.weather}`,
        `season-${season().id}`,
        hol && state.level >= HOLIDAY_LVL ? `hol-${hol}` : '',
        rareActive('butterflies') ? 'butterflies' : '',
        `fence-${styleOf('fence')}`,
        `path-${styleOf('path')}`,
        `ts-${state.settings.textSize || 0}`,
        state.settings.contrast ? 'contrast' : '',
        state.settings.calm ? 'calm' : '',
        // 1.75 : le thème sombre de l'interface (réglage, ou celui du téléphone)
        darkOn() ? 'dark' : '',
        h < 5.5 || h >= 20.5 ? 'night' : '',
        view.world,
    ]
        .filter(Boolean)
        .join(' ');
    if (cls !== lastBody) {
        lastBody = cls;
        syncWeatherFx(season().id, rareActive('butterflies'));
        document.documentElement.className = cls;
    }
    const barn = byId('hill-barn');
    const barnFill = styleOf('barn');
    if (barn && barn._fill !== barnFill) {
        barn._fill = barnFill;
        barn.setAttribute('fill', barnFill);
    }
}
