// 1.58 : le sorgho, la haute culture de l'oasis. Debout, il fait de l'ombre aux cases voisines et abrite des bêtes du soleil de midi.
import { GD, L, P, youngExtra, mound } from '../kit.js';

// une panicule : un épi serré de petits grains ronds
const blade = (x, y, len, ang, c = '#6cc04a') =>
    `<g transform="translate(${x} ${y}) rotate(${ang})">` +
    P(`M0 0 Q${len * 0.35} ${-len * 0.2} ${len} ${-len * 0.02} Q${len * 0.4} ${len * 0.18} 0 0Z`, c, 1.2) +
    L(`M2 0 Q${len * 0.4} ${-len * 0.04} ${len * 0.9} -${len * 0.01}`, 0.8, 'rgba(40,70,30,.5)') +
    `</g>`;


youngExtra.sorghum = () =>
    mound() +
    blade(32, 56, 30, -100) +
    blade(32, 56, 28, -70) +
    blade(32, 56, 26, -125) +
    blade(32, 56, 24, -50, GD) +
    blade(32, 56, 22, -145, GD) +
    L('M32 56 L32 50', 1.4, GD);

