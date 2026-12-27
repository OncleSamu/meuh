// Les dés du casino (1.286) : des cubes à six faces, en rouge pour le craps, en ivoire pour le yams.
import { O, SHADOW, ui } from '../kit.js';

const PIPS = {
    1: [[0, 0]],
    2: [[-1, -1], [1, 1]],
    3: [[-1, -1], [0, 0], [1, 1]],
    4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
    6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};
const LOOK = { rouge: { body: '#c8303a', dark: '#a3212d', pip: '#fff7e6' }, ivoire: { body: '#fffaf0', dark: '#efe0c0', pip: O } };
// une face de 40 × 40
export const dieFace = (v, look = 'ivoire') => {
    const l = LOOK[look];
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="1.4" y="1.4" width="37.2" height="37.2" rx="7" fill="${l.body}" stroke="${O}" stroke-width="2.6"/><path d="M4 30 Q20 38 36 30 V33 Q36 36.4 32 36.4 H8 Q4 36.4 4 33Z" fill="${l.dark}"/><path d="M5.4 9 Q5.8 5.6 9.4 5.2" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>${PIPS[v]
        .map(([x, y]) => `<circle cx="${20 + x * 9.6}" cy="${19.4 + y * 9.6}" r="${v === 1 ? 5 : 3.7}" fill="${v === 1 && look === 'ivoire' ? '#c8303a' : l.pip}"/>`)
        .join('')}</svg>`;
};
// le cube entier ; la face v regarde vers nous
const TURN = { 1: [0, 0], 2: [-90, 0], 3: [0, -90], 4: [0, 90], 5: [90, 0], 6: [0, 180] };
export const cubeHtml = (v, look) => `<div class="de-cube" style="--rx:${TURN[v][0]}deg;--ry:${TURN[v][1]}deg">${[1, 2, 3, 4, 5, 6].map(n => `<i class="de-f${n}">${dieFace(n, look)}</i>`).join('')}</div>`;

const at = (v, look, x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s}) translate(-20 -20)">${dieFace(v, look).replace(/<\/?svg[^>]*>/g, '')}</g>`;
Object.assign(ui, {
    casCraps: () => SHADOW(32, 59, 24, 3) + at(5, 'rouge', 22, 38, 0.84, -14) + at(2, 'rouge', 43, 24, 0.8, 16),
    casYams: () => SHADOW(32, 59, 25, 3) + at(6, 'ivoire', 32, 16, 0.6, 8) + at(6, 'ivoire', 17, 40, 0.68, -12) + at(6, 'ivoire', 46, 41, 0.68, 10),
});
