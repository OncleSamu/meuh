// Le trait et les petites pièces (soleil, nuage, sapin, maison...) partagés par tous les décors de cartes MeuhCG.

export const K = '#5b3d28';
export const p = (d, fill, w = 1.6) => `<path d="${d}" fill="${fill}" stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
export const l = (d, c = K, w = 1.6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
export const f = (d, fill, o = 1) => `<path d="${d}" fill="${fill}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
export const c = (x, y, r, fill, w = 1.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${w ? ` stroke="${K}" stroke-width="${w}"` : ''}/>`;
export const at = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
export const sky = fill => `<rect x="-4" y="-60" width="128" height="220" fill="${fill}"/>`;
export const ground = (d, fill) => p(`M-6 ${d} L126 160 L-6 160Z`, fill);

export const sun = (x, y) => c(x, y, 9, '#ffd95c') + l(`M${x - 14} ${y}h-3M${x + 14} ${y}h3M${x} ${y - 14}v-3M${x} ${y + 14}v3M${x - 10} ${y - 10}l-2 -2M${x + 10} ${y - 10}l2 -2M${x - 10} ${y + 10}l-2 2M${x + 10} ${y + 10}l2 2`, '#eeb63a', 2);
export const cloud = (x, y, s = 1) => at(x, y, s, p('M-13 5C-19 5 -19 -3 -12 -3C-11 -10 -1 -11 1 -5C6 -9 13 -5 11 0C17 0 17 5 12 5Z', '#fffdf6', 1.4));
export const bush = (x, y, s, fill) => at(x, y, s, p('M-14 8C-20 2 -14 -6 -8 -4C-6 -12 6 -12 8 -4C15 -6 19 2 14 8Z', fill));
export const tree = (x, y, s, leaf, fruit) =>
    at(x, y, s, p('M-3 0L-2 -14H2L3 0Z', '#a56f3f') + p('M-13 -14C-19 -20 -14 -29 -8 -28C-6 -36 6 -36 8 -28C15 -29 19 -20 13 -14C8 -10 -8 -10 -13 -14Z', leaf) + (fruit ? c(-7, -20, 2.4, fruit, 1) + c(5, -25, 2.4, fruit, 1) + c(7, -17, 2.4, fruit, 1) : ''));
export const fir = (x, y, s, leaf, snow) =>
    at(x, y, s, p('M-2 0V-6H2V0Z', '#8a5a35') + p('M-12 -5L-5 -15H-9L-3 -24H-6L0 -34L6 -24H3L9 -15H5L12 -5Z', leaf) + (snow ? f('M-5 -25L0 -33L5 -25Q2 -27 0 -24Q-2 -27 -5 -25ZM-8 -15.6L-3 -23Q0 -20 3 -23L8 -15.6Q3 -18 0 -15Q-3 -18 -8 -15.6Z', '#fff') : ''));
export const palm = (x, y, s, flip = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})">${p('M-3 0Q-1 -16 4 -27L8 -26Q3 -14 4 0Z', '#c48a4c')}${p('M6 -27Q-4 -37 -14 -26Q-5 -29 4 -25Q-6 -24 -8 -14Q0 -22 7 -24Q13 -21 16 -12Q18 -22 9 -26Q18 -29 24 -22Q20 -36 6 -27Z', '#5fb25a')}</g>`;
export const house = (x, y, s, wall, roof) =>
    at(x, y, s, p('M-13 0V-16H13V0Z', wall) + p('M-17 -15L0 -30L17 -15Z', roof) + p('M-4 0V-10H4V0Z', '#a4683a') + p('M-10.5 -12H-6V-7H-10.500ZM6 -12H10.500V-7H6Z', '#ffe9a3', 1.2));
export const lantern = (x, y, fill) => l(`M${x} ${y - 6}v2`) + p(`M${x - 4} ${y - 4}h8q3 5 0 10h-8q-3 -5 0 -10Z`, fill, 1.4);
export const star = (x, y, r, fill = '#fff2b8') => f(`M${x} ${y - r}Q${x + r * 0.2} ${y - r * 0.2} ${x + r} ${y}Q${x + r * 0.2} ${y + r * 0.2} ${x} ${y + r}Q${x - r * 0.2} ${y + r * 0.2} ${x - r} ${y}Q${x - r * 0.2} ${y - r * 0.2} ${x} ${y - r}Z`, fill);
export const tuft = (x, y, col) => l(`M${x - 3} ${y - 4}L${x} ${y}L${x} ${y - 6}M${x} ${y}L${x + 3} ${y - 4}`, col, 1.5);
export const flower = (x, y, col) => c(x, y, 2.3, col, 1) + c(x, y, 0.8, '#ffe28a', 0);
export const stars = (list, fill) => list.map(([x, y, r]) => star(x, y, r, fill)).join('');
export const rays = (n, fill, o = 1, x = 60, y = 46) =>
    Array.from({ length: n }, (_, i) => `<path d="M${x} ${y}L${x - 170 / n} ${y - 170}H${x + 170 / n}Z" fill="${fill}" opacity="${o}" transform="rotate(${(360 / n) * i} ${x} ${y})"/>`).join('');
