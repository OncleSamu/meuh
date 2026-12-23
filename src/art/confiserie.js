// 1.178 : Dessins SVG vectoriels 100 % maison pour l'Atelier Confiserie (0 émoji).
// 9 silhouettes (Tablette, Truffe, Rocher, Papillote, Pavé, Pot, Berlingot, Sucette, Pastille) + icône UI confiserie.

import { artIds, bit, tone } from './garnir.js';
import { semer, teinte } from './morceaux.js';

const INK = '#3a2618';

// 1.218 : le papier et l'étiquette du pot portent la miniature de l'ingrédient : [x, y, taille], pour un ou deux
const IMAGES = {
    papillote: [[[32, 32, 20]], [[25, 32, 16], [39, 32, 16]]],
    pot: [[[32, 36, 15]], [[27, 36, 12], [37.5, 36, 12]]],
};
// ailleurs, l'ingrédient est dans la matière, en morceaux : [x, y, taille, angle]
const MORCEAUX = {
    tablette: [[23.5, 18, 1.12, -18], [40.5, 21, 1.12, 24], [32, 28.5, 1.12, 8], [22, 35, 1.12, 38], [42, 36, 1.12, -26], [31, 45.5, 1.12, -8], [44, 48, 0.8, 30], [20.5, 47.5, 0.8, -30], [32.5, 14, 0.75, 12]],
    truffe: [[32, 17.5, 1, -10], [24.5, 26, 0.95, 40], [39, 27, 0.95, -32], [32, 31.5, 0.85, 12], [17, 40, 0.95, -28], [25, 46.5, 0.9, 20], [47, 39.5, 0.95, 32], [38.5, 46, 0.9, -14]],
    rocher: [[27, 20, 1.15, -20], [38.5, 22.5, 1.1, 28], [22, 31, 1.1, 46], [33, 32, 1.2, -6], [41.8, 34, 1.1, -38], [26, 43, 1.1, 14], [38, 44, 1.1, -16]],
    pave: [[24, 30, 1, -24], [32, 22.5, 1, 10], [41, 29.5, 1, 26], [32.5, 36.5, 1, -8]],
    nougat: [[17, 43.5, 1, -18], [26.5, 45.5, 1, 22], [35.5, 42.5, 1, -8], [23, 25, 0.95, 16], [33, 30, 0.95, -20], [42.5, 23.5, 0.95, 8], [48, 34, 0.85, -56]],
    calisson: [[38, 21.4, 1.05, -10], [30.5, 22.8, 0.75, 24], [45.4, 20, 0.75, -24]],
    bouchee: [[28, 27.5, 0.95, -14], [37, 24.5, 0.95, 18], [18, 40, 0.95, 32], [27, 44, 0.85, -20], [38, 37, 0.95, 8], [46, 44, 0.9, -28]],
};

export function confUiIcon() {
    // Berlingot rayé rose + carré de chocolat brillant + caramel doré
    return (
        `<ellipse cx="32" cy="56" rx="22" ry="4" fill="${INK}" opacity=".16"/>` +
        // Carré de chocolat à gauche
        `<rect x="8" y="22" width="24" height="24" rx="4" fill="#5a311e" stroke="${INK}" stroke-width="2.4"/>` +
        `<rect x="13" y="27" width="14" height="14" rx="2" fill="#7a462c" stroke="${INK}" stroke-width="1.4"/>` +
        `<path d="M14 28 L20 28 L14 34Z" fill="#fff" opacity=".28"/>` +
        // Berlingot rayé à droite
        `<path d="M36 16 L54 24 L48 48 L28 42Z" fill="#f26a8d" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
        `<path d="M33 26 L51 32 M30 35 L49 41" stroke="#fff7e6" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M36 16 L54 24 L48 48 L28 42Z" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
        // Caramel papillote devant
        `<path d="M16 46 L10 42 L10 52 L16 48Z M44 46 L50 42 L50 52 L44 48Z" fill="#f5c451" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` +
        `<rect x="16" y="40" width="28" height="14" rx="5" fill="#d98324" stroke="${INK}" stroke-width="2.2"/>` +
        `<path d="M20 44 L36 44" stroke="#fff4d6" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>`
    );
}

export function confSvg(c = {}) {
    const shape = c.shape || (c.kind === 'caramel' ? 'papillote' : c.kind === 'berlingot' ? 'berlingot' : c.kind === 'nougat' ? 'nougat' : 'tablette');
    const col = c.baseCol || '#5a311e';
    const col2 = c.baseCol2 || '#3a1b0e';
    // 1.218 : chaque ingrédient apporte ses morceaux et sa couleur ; sans ingrédient, la teinte d'accent suffit
    const ids = artIds(c).slice(0, 3);
    const hue = IMAGES[shape] ? tone : teinte;
    const acc = ids.length ? hue(ids[0]) : c.accentCol || '#f5c842';
    const acc2 = ids[1] ? hue(ids[1]) : acc;
    const classic = !!c.classic;
    const mirror = !!c.mirror;
    let body = `<ellipse cx="32" cy="57" rx="20" ry="3.5" fill="${INK}" opacity=".16"/>`;

    if (shape === 'tablette') {
        body +=
            `<rect x="14" y="10" width="36" height="44" rx="5" fill="${col}" stroke="${INK}" stroke-width="2.6"/>` +
            `<rect x="18" y="14" width="12" height="11" rx="2" fill="${col2}" opacity=".45" stroke="${INK}" stroke-width="1.3"/>` +
            `<rect x="34" y="14" width="12" height="11" rx="2" fill="${col2}" opacity=".45" stroke="${INK}" stroke-width="1.3"/>` +
            `<rect x="18" y="28" width="12" height="11" rx="2" fill="${col2}" opacity=".45" stroke="${INK}" stroke-width="1.3"/>` +
            `<rect x="34" y="28" width="12" height="11" rx="2" fill="${col2}" opacity=".45" stroke="${INK}" stroke-width="1.3"/>` +
            (ids.length
                ? [18, 34].map(x => `<rect x="${x}" y="42" width="12" height="8" rx="2" fill="${col2}" opacity=".45" stroke="${INK}" stroke-width="1.3"/>`).join('')
                : `<rect x="18" y="42" width="28" height="8" rx="2" fill="${acc}" opacity=".9" stroke="${INK}" stroke-width="1.3"/>` +
                  `<circle cx="24" cy="19" r="2.2" fill="${acc}"/><circle cx="40" cy="33" r="2.2" fill="${acc}"/>`);
    } else if (shape === 'truffe') {
        body +=
            `<circle cx="23" cy="40" r="13" fill="${col2}" stroke="${INK}" stroke-width="2.4"/>` +
            `<circle cx="41" cy="40" r="13" fill="${col}" stroke="${INK}" stroke-width="2.4"/>` +
            `<circle cx="32" cy="25" r="14" fill="${col}" stroke="${INK}" stroke-width="2.5"/>` +
            (ids.length
                ? ''
                : `<path d="M23 23 Q32 16 41 23" fill="none" stroke="${acc}" stroke-width="3" stroke-linecap="round"/>` +
                  `<circle cx="27" cy="28" r="1.8" fill="${acc}"/><circle cx="36" cy="27" r="1.8" fill="${acc}"/><circle cx="32" cy="20" r="1.6" fill="#fff" opacity=".65"/>`);
    } else if (shape === 'rocher') {
        body +=
            `<path d="M16 48 Q12 34 20 22 Q28 12 38 16 Q50 22 49 38 Q48 50 32 51 Q18 51 16 48Z" fill="${col}" stroke="${INK}" stroke-width="2.6"/>` +
            (ids.length
                ? ''
                : ['24,25 29,22 28,28', '36,24 42,27 37,31', '25,38 31,35 30,42', '37,39 43,36 42,43']
                      .map(p => `<polygon points="${p}" fill="${acc}" stroke="${INK}" stroke-width="1.1"/>`)
                      .join('') + `<circle cx="32" cy="31" r="2.6" fill="${acc}" stroke="${INK}" stroke-width="1"/>`);
    } else if (shape === 'papillote') {
        body +=
            `<path d="M16 28 L6 19 L9 32 L6 45 L16 36Z" fill="${acc}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` +
            `<path d="M48 28 L58 19 L55 32 L58 45 L48 36Z" fill="${acc2}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` +
            `<rect x="15" y="19" width="34" height="26" rx="9" fill="${col}" stroke="${INK}" stroke-width="2.6"/>` +
            `<path d="M20 25 L44 25" stroke="#fff7e2" stroke-width="2.6" stroke-linecap="round" opacity=".65"/>` +
            `<path d="M24 38 L40 38" stroke="${acc}" stroke-width="2.6" stroke-linecap="round"/>`;
    } else if (shape === 'pave') {
        body +=
            `<polygon points="12,30 32,16 52,30 32,44" fill="${col}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` +
            `<polygon points="12,30 32,44 32,54 12,40" fill="${col2}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` +
            `<polygon points="52,30 32,44 32,54 52,40" fill="${col}" opacity=".85" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` +
            (ids.length ? '' : `<circle cx="28" cy="27" r="2.2" fill="#fffdf6"/><circle cx="36" cy="30" r="1.8" fill="#fffdf6"/><circle cx="32" cy="23" r="2" fill="${acc}"/>`);
    } else if (shape === 'pot') {
        body +=
            `<rect x="16" y="20" width="32" height="33" rx="8" fill="${col}" stroke="${INK}" stroke-width="2.6"/>` +
            `<rect x="19" y="12" width="26" height="8" rx="3" fill="${acc}" stroke="${INK}" stroke-width="2.4"/>` +
            `<rect x="21" y="29" width="22" height="14" rx="4" fill="#fff8e6" stroke="${INK}" stroke-width="1.6"/>` +
            `<circle cx="32" cy="36" r="4.2" fill="${acc}"/>` +
            `<path d="M21 23 L21 48" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".35"/>`;
    } else if (shape === 'sucette') {
        body +=
            `<path d="M32 39 L32 56" stroke="#f7eed9" stroke-width="4.5" stroke-linecap="round"/>` +
            `<path d="M32 39 L32 56" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" opacity=".5"/>` +
            `<circle cx="32" cy="25" r="17" fill="${col}" stroke="${INK}" stroke-width="2.6"/>` +
            `<path d="M32 25 C32 20 39 20 39 26 C39 33 25 34 24 25 C23 16 42 14 44 26" fill="none" stroke="${acc}" stroke-width="3.4" stroke-linecap="round"/>` +
            (ids[1] ? `<path d="M19 31 Q23 39 33 38.4 Q41 37.4 45 31" fill="none" stroke="${acc2}" stroke-width="3.4" stroke-linecap="round"/>` : '') +
            `<path d="M22 17 Q27 13 33 14" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>`;
    } else if (shape === 'pastille') {
        body +=
            `<circle cx="23" cy="39" r="12" fill="${acc}" stroke="${INK}" stroke-width="2.3"/>` +
            `<circle cx="41" cy="38" r="12" fill="${ids[1] ? acc2 : col2}" stroke="${INK}" stroke-width="2.3"/>` +
            `<circle cx="32" cy="24" r="13" fill="${col}" stroke="${INK}" stroke-width="2.5"/>` +
            `<circle cx="32" cy="24" r="7" fill="none" stroke="#fff8e8" stroke-width="2" stroke-dasharray="3 3"/>` +
            `<circle cx="27" cy="19" r="2.2" fill="#fff" opacity=".7"/>`;
    } else if (shape === 'nougat') {
        // Barre de nougat tranchée avec hostie fine, éclats d'amande et fruits/pistaches
        body +=
            `<polygon points="10,36 22,18 54,18 42,36" fill="${col}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
            `<polygon points="10,36 42,36 42,50 10,50" fill="${col}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
            `<polygon points="42,36 54,18 54,32 42,50" fill="${col2}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
            `<line x1="11" y1="38" x2="41" y2="38" stroke="#fffdf7" stroke-width="2"/>` +
            (ids.length
                ? ''
                : `<ellipse cx="20" cy="44" rx="4.2" ry="2.5" transform="rotate(-18 20 44)" fill="#f3e1ba" stroke="${INK}" stroke-width="1.2"/>` +
                  `<ellipse cx="33" cy="43" rx="3.8" ry="2.3" transform="rotate(14 33 43)" fill="${acc}" stroke="${INK}" stroke-width="1.2"/>` +
                  `<circle cx="27" cy="27" r="3" fill="${acc}" stroke="${INK}" stroke-width="1.1"/>` +
                  `<ellipse cx="39" cy="26" rx="3.8" ry="2.2" transform="rotate(-12 39 26)" fill="#f3e1ba" stroke="${INK}" stroke-width="1.1"/>` +
                  `<circle cx="48" cy="34" r="2.4" fill="${acc}" stroke="${INK}" stroke-width="1"/>`);
    } else if (shape === 'calisson') {
        // Deux calissons bien épais : la pâte de fruits sur le côté, le glaçage royal dessus, l'hostie dessous
        const calisson = (x, y, r, pate) =>
            `<g transform="translate(${x} ${y}) rotate(${r})">` +
            `<path d="M-19 0 L-19 6 Q-8 18 0 18 Q8 18 19 6 L19 0Z" fill="${pate}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
            `<path d="M-15.6 7.8 Q-7 15.6 0 15.6 Q7 15.6 15.6 7.8" fill="none" stroke="#fff3d6" stroke-width="1.6" stroke-linecap="round"/>` +
            `<path d="M-19 0 Q-8 -11 0 -11 Q8 -11 19 0 Q8 11 0 11 Q-8 11 -19 0Z" fill="#fffdf6" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
            `<path d="M-13 -1.4 Q-6 -7.6 1 -7.8" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>` +
            `<path d="M-13.4 1 Q-6 7.6 0 7.8 Q6 7.6 13.4 1" fill="none" stroke="#e6d6b4" stroke-width="1.4" stroke-linecap="round"/>` +
            '</g>';
        body +=
            calisson(25, 40, 10, ids.length ? acc2 : col2) +
            calisson(38, 22, -10, ids.length ? acc : col) +
            (ids.length ? '' : `<circle cx="38" cy="21.4" r="3" fill="${acc}" stroke="${INK}" stroke-width="1.2"/>`);
    } else if (shape === 'bouchee') {
        // Trois bouchées feuilletées de nougatine dorée aux éclats d'amandes
        body +=
            `<rect x="12" y="30" width="21" height="20" rx="5" fill="${col2}" stroke="${INK}" stroke-width="2.3"/>` +
            `<rect x="31" y="29" width="21" height="21" rx="5" fill="${col}" stroke="${INK}" stroke-width="2.3"/>` +
            `<rect x="21" y="14" width="22" height="20" rx="5" fill="${col}" stroke="${INK}" stroke-width="2.4"/>` +
            `<path d="M23 22 L41 22" stroke="${acc}" stroke-width="3" stroke-linecap="round"/>` +
            (ids.length
                ? ''
                : `<ellipse cx="28" cy="28" rx="3" ry="1.8" fill="#fff2cf" stroke="${INK}" stroke-width="1"/>` +
                  `<ellipse cx="37" cy="27" rx="2.6" ry="1.6" fill="#fff2cf" stroke="${INK}" stroke-width="1"/>` +
                  `<ellipse cx="41" cy="40" rx="3" ry="1.8" fill="${acc}" stroke="${INK}" stroke-width="1"/>`) +
            `<path d="M25 18 L35 18" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55"/>`;
    } else {
        // berlingot rayé bicolore
        body +=
            `<path d="M32 10 L52 38 Q53 48 42 50 L22 50 Q11 48 12 38Z" fill="${col}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
            `<path d="M22 25 L43 27 M15 43 L49 44" stroke="${acc}" stroke-width="3.6" stroke-linecap="round"/>` +
            `<path d="M17 34 L48 36" stroke="${acc2}" stroke-width="3.6" stroke-linecap="round"/>` +
            `<path d="M28 16 L36 16" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>` +
            `<path d="M32 10 L52 38 Q53 48 42 50 L22 50 Q11 48 12 38Z" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
    }

    if (ids.length && IMAGES[shape]) body += IMAGES[shape][Math.min(ids.length, 2) - 1].map(([x, y, z], k) => bit(ids[k], x, y, z)).join('');
    else if (ids.length && MORCEAUX[shape]) body += semer(ids, MORCEAUX[shape]);

    // Reflet miroir (3★ au mini-jeu)
    if (mirror) {
        body +=
            `<path d="M47 13 L49 17 L53 19 L49 21 L47 25 L45 21 L41 19 L45 17Z" fill="#fff7b8" stroke="${INK}" stroke-width="1.2"/>` +
            `<circle cx="16" cy="16" r="2.2" fill="#fff7b8"/>`;
    }
    // Bande / sceau doré pour les Grands Classiques
    if (classic) {
        body += `<circle cx="50" cy="48" r="8" fill="#f5b700" stroke="${INK}" stroke-width="2"/><path d="M50 43.5 L51.4 46.6 L54.8 47 L52.2 49.2 L53 52.5 L50 50.8 L47 52.5 L47.8 49.2 L45.2 47 L48.6 46.6Z" fill="#fff9d6"/>`;
    }

    return `<svg viewBox="0 0 64 64" class="spr conf-spr" aria-hidden="true">${body}</svg>`;
}
