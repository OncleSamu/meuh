// La roulette du Trèfle d'or (1.280) : la cuve qui ne bouge pas, le plateau qui tourne, la lumière posée dessus.
// Trois dessins superposés, pour que les reflets restent en place pendant que le plateau tourne.
import { WHEEL } from '../../data/casino.js';
import { colorOf, POCKET } from '../../systems/roulette.js';
import { O } from '../kit.js';

const rad = a => (a * Math.PI) / 180;
const X = (r, a) => (200 + r * Math.sin(rad(a))).toFixed(2);
const Y = (r, a) => (200 - r * Math.cos(rad(a))).toFixed(2);
const pt = (r, a) => `${X(r, a)} ${Y(r, a)}`;
const sector = (r0, r1, a0, a1) => `M${pt(r1, a0)} A${r1} ${r1} 0 0 1 ${pt(r1, a1)} L${pt(r0, a1)} A${r0} ${r0} 0 0 0 ${pt(r0, a0)}Z`;
const ring = (r, w, c, o = 1) => `<circle cx="200" cy="200" r="${r}" fill="none" stroke="${c}" stroke-width="${w}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const range = n => Array.from({ length: n }, (_, i) => i);
const wrap = (inner, cls) => `<svg class="${cls}" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;

const FACE = { rouge: ['#c02a30', '#8e1c24'], noir: ['#2c262c', '#171217'], vert: ['#2f8a4c', '#1d6234'] };
const GOLD = '#e9bd55',
    GOLD_D = '#a97722';

export const wheelBowl = () =>
    wrap(
        `<defs>
            <radialGradient id="cwWood" cx=".5" cy=".5" r=".5"><stop offset=".88" stop-color="#6e2f16"/><stop offset=".93" stop-color="#a3512a"/><stop offset=".965" stop-color="#8a3f1e"/><stop offset="1" stop-color="#4f1f0e"/></radialGradient>
            <radialGradient id="cwTrack" cx=".5" cy=".5" r=".5"><stop offset=".86" stop-color="#2e130a"/><stop offset=".94" stop-color="#5d2813"/><stop offset="1" stop-color="#7c3a1d"/></radialGradient>
            <radialGradient id="cwSlope" cx=".5" cy=".5" r=".5"><stop offset=".84" stop-color="#5a2510"/><stop offset=".93" stop-color="#a85a2c"/><stop offset="1" stop-color="#c67a40"/></radialGradient>
            <linearGradient id="cwGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".45" stop-color="${GOLD}"/><stop offset="1" stop-color="${GOLD_D}"/></linearGradient>
        </defs>
        <circle cx="200" cy="200" r="197" fill="url(#cwWood)" stroke="${O}" stroke-width="3"/>` +
            // le bord en marqueterie : seize lames et leurs filets clairs
            range(16)
                .map(i => `<path d="${sector(184, 194.5, i * 22.5 + 0.4, i * 22.5 + 22.1)}" fill="${i % 2 ? '#93471f' : '#a95a2b'}" opacity=".85"/>`)
                .join('') +
            range(32)
                .map(i => `<path d="M${pt(186, i * 11.25 + 3)} Q${pt(190, i * 11.25 + 6)} ${pt(193, i * 11.25 + 4)}" fill="none" stroke="#6b2d13" stroke-width=".8" opacity=".55"/>`)
                .join('') +
            ring(195, 1.4, 'url(#cwGold)') +
            ring(183, 2.2, 'url(#cwGold)') +
            // la piste de la bille
            `<circle cx="200" cy="200" r="181.6" fill="url(#cwTrack)"/>` +
            ring(177, 2.6, '#8f4a27', 0.5) +
            ring(163, 1.2, '#1d0b05', 0.8) +
            // la pente et ses huit losanges de laiton
            `<circle cx="200" cy="200" r="162" fill="url(#cwSlope)"/>` +
            ring(161.6, 1.6, 'url(#cwGold)') +
            range(8)
                .map(i => {
                    const a = i * 45 + 22.5,
                        long = i % 2;
                    return `<g transform="translate(${X(152, a)} ${Y(152, a)}) rotate(${a})"><path d="${long ? 'M0 -7.4 L3.6 0 L0 7.4 L-3.6 0Z' : 'M-9 0 L0 -3.6 L9 0 L0 3.6Z'}" transform="translate(1 1.6)" fill="#2e130a" opacity=".5"/><path d="${long ? 'M0 -7.4 L3.6 0 L0 7.4 L-3.6 0Z' : 'M-9 0 L0 -3.6 L9 0 L0 3.6Z'}" fill="url(#cwGold)" stroke="${O}" stroke-width="1"/><path d="${long ? 'M0 -7.4 L-3.6 0 L0 0Z' : 'M-9 0 L0 -3.6 L0 0Z'}" fill="#fff" opacity=".5"/></g>`;
                })
                .join('') +
            `<circle cx="200" cy="200" r="143.5" fill="#1a0a05"/>`,
        'cw-bowl',
    );

export const wheelRotor = () =>
    wrap(
        `<defs>
            <radialGradient id="cwCone" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#d28a4c"/><stop offset=".55" stop-color="#a3562a"/><stop offset="1" stop-color="#6a2d13"/></radialGradient>
            <linearGradient id="cwBrass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".5" stop-color="${GOLD}"/><stop offset="1" stop-color="${GOLD_D}"/></linearGradient>
            <radialGradient id="cwWell" cx=".5" cy=".5" r=".5"><stop offset=".78" stop-color="#000" stop-opacity=".5"/><stop offset=".88" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></radialGradient>
        </defs>
        <circle cx="200" cy="200" r="142" fill="url(#cwBrass)" stroke="${O}" stroke-width="1.6"/>` +
            WHEEL.map((n, i) => {
                const a0 = (i - 0.5) * POCKET,
                    a1 = (i + 0.5) * POCKET,
                    [c, d] = FACE[colorOf(n)];
                return `<path d="${sector(116.5, 139.4, a0, a1)}" fill="${c}"/><path d="${sector(92, 115, a0, a1)}" fill="${d}"/>`;
            }).join('') +
            // le fond des cases, creusé
            `<circle cx="200" cy="200" r="115" fill="url(#cwWell)"/>` +
            // les séparateurs de laiton
            range(37)
                .map(i => {
                    const a = (i + 0.5) * POCKET;
                    return `<path d="M${pt(92, a)} L${pt(115.5, a)}" stroke="#2a1408" stroke-width="3.2"/><path d="M${pt(92, a)} L${pt(115.5, a)}" stroke="#efca72" stroke-width="1.7"/><path d="M${pt(116, a)} L${pt(139.6, a)}" stroke="#e9c46c" stroke-width="1"/>`;
                })
                .join('') +
            ring(115.6, 2, 'url(#cwBrass)') +
            WHEEL.map(
                (n, i) =>
                    `<text x="200" y="77.4" text-anchor="middle" font-family="Nunito,system-ui,sans-serif" font-weight="900" font-size="15" fill="#fffaf0" transform="rotate(${(i * POCKET).toFixed(3)} 200 200)">${n}</text>`,
            ).join('') +
            // le cône de bois, en étoile de marqueterie
            `<circle cx="200" cy="200" r="92" fill="url(#cwCone)" stroke="${O}" stroke-width="1.6"/>` +
            range(8)
                .map(i => `<path d="M200 200 L${pt(84, i * 45)} L${pt(46, i * 45 + 22.5)}Z" fill="#e3ab6a" opacity=".5"/><path d="M200 200 L${pt(84, i * 45)} L${pt(46, i * 45 - 22.5)}Z" fill="#5a240e" opacity=".5"/>`)
                .join('') +
            ring(88, 1.6, 'url(#cwBrass)') +
            ring(44, 1.4, 'url(#cwBrass)', 0.8) +
            // le tourniquet : quatre bras de laiton
            range(4)
                .map(
                    i =>
                        `<g transform="rotate(${i * 90 + 45} 200 200)"><path d="M196.6 178 Q195.4 160 197.6 144 L202.4 144 Q204.6 160 203.4 178Z" fill="url(#cwBrass)" stroke="${O}" stroke-width="1.3"/><circle cx="200" cy="140" r="6.6" fill="url(#cwBrass)" stroke="${O}" stroke-width="1.4"/><circle cx="198" cy="138" r="2" fill="#fff" opacity=".75"/></g>`,
                )
                .join('') +
            `<circle cx="200" cy="200" r="27" fill="url(#cwBrass)" stroke="${O}" stroke-width="1.8"/>` +
            ring(21, 1.2, GOLD_D, 0.8) +
            // le trèfle d'or de la maison
            `<circle cx="200" cy="200" r="17" fill="#2f8a4c" stroke="${O}" stroke-width="1.4"/>
            <path d="M200 203 Q201 209 204 212 L196 212 Q199 209 200 203Z" fill="#fff0b8"/><circle cx="200" cy="193.6" r="4.9" fill="#fff0b8"/><circle cx="194.4" cy="201.4" r="4.9" fill="#fff0b8"/><circle cx="205.6" cy="201.4" r="4.9" fill="#fff0b8"/><circle cx="200" cy="199" r="2.6" fill="#fff0b8"/>`,
        'cw-rotor',
    );

// la lumière du lustre : elle ne tourne pas
export const wheelLight = () =>
    wrap(
        `<defs>
            <linearGradient id="cwLight" x1=".12" y1="0" x2=".88" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#1a0a05" stop-opacity="0"/><stop offset="1" stop-color="#1a0a05" stop-opacity=".36"/></linearGradient>
            <radialGradient id="cwDome" cx=".38" cy=".32" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1a0a05" stop-opacity=".3"/></radialGradient>
        </defs>
        <circle cx="200" cy="200" r="196" fill="url(#cwLight)"/>
        <circle cx="200" cy="200" r="90" fill="url(#cwDome)"/>
        <path d="${sector(166, 178, 296, 342)}" fill="#fff" opacity=".2"/>
        <path d="${sector(168, 175, 348, 356)}" fill="#fff" opacity=".18"/>
        <path d="${sector(119, 137, 300, 336)}" fill="#fff" opacity=".09"/>`,
        'cw-light',
    );
