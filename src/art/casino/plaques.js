// Les plaques et les jetons du casino (1.280), vus de dessus : le tapis, le râtelier, la caisse.
import { CHIPS, REGULARS } from '../../data/casino.js';
import { C, E, HL, L, O, P, R, SHADOW, ui } from '../kit.js';

// un jeton de rayon r centré en (x, y) ; txt : ce qui est écrit dessus
export const chipAt = (x, y, r, { col, edge }, txt = '') => {
    const k = r / 12;
    const marks = [0, 60, 120, 180, 240, 300].map(a => `<path d="M-2.4 -11.4 L2.4 -11.4 L1.9 -8.2 L-1.9 -8.2Z" fill="${edge}" transform="rotate(${a})"/>`).join('');
    const s = String(txt);
    return `<g transform="translate(${x} ${y}) scale(${k.toFixed(3)})"><ellipse cx=".6" cy="2" rx="12" ry="11.6" fill="#0c2a18" opacity=".42"/><circle r="11.6" fill="${col}" stroke="${O}" stroke-width="1.3"/>${marks}<circle r="7.9" fill="${edge}" stroke="${O}" stroke-width=".8"/><circle r="6.9" fill="none" stroke="${col}" stroke-width=".8" stroke-dasharray="1.6 1.2"/>${
        s ? `<text y="${s.length > 3 ? 1.9 : s.length > 2 ? 2.3 : 2.9}" text-anchor="middle" font-family="Nunito,system-ui,sans-serif" font-weight="900" font-size="${s.length > 3 ? 5.2 : s.length > 2 ? 6.4 : 8.4}" fill="${O}">${s}</text>` : ''
    }<path d="M-8.6 -5.6 A10.3 10.3 0 0 1 -2 -10.1" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".6"/></g>`;
};
// le jeton uni d'un habitué
export const regularChip = (x, y, r, id) => {
    const c = REGULARS[id].col;
    return `<g transform="translate(${x} ${y}) scale(${(r / 12).toFixed(3)})"><ellipse cx=".6" cy="2" rx="12" ry="11.6" fill="#0c2a18" opacity=".36"/><circle r="11.4" fill="${c}" stroke="${O}" stroke-width="1.4"/><circle r="6.6" fill="#fff" opacity=".26"/><circle r="9" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 4" opacity=".75"/></g>`;
};

const stack = (x, y, n, c, e) =>
    Array.from({ length: n }, (_, i) => {
        const yy = y - i * 4.4;
        return P(`M${x - 11} ${yy - 4} L${x - 11} ${yy} A11 4.2 0 0 0 ${x + 11} ${yy} L${x + 11} ${yy - 4}Z`, c, 1.6) + L(`M${x - 6} ${yy - 0.4} L${x - 6} ${yy + 3} M${x + 1} ${yy + 0.6} L${x + 1} ${yy + 3.8} M${x + 7} ${yy - 1} L${x + 7} ${yy + 2.6}`, 1.8, e);
    }).join('') + E(x, y - n * 4.4 + 0.4, 11, 4.2, c, 0, 1.6) + E(x, y - n * 4.4 + 0.4, 6.6, 2.4, e, 0, 1);

Object.assign(ui, {
    casPlaques: () => SHADOW(32, 58, 25, 3) + stack(20, 53, 6, '#c8453a', '#fff3d6') + stack(45, 54, 4, '#3f8f4e', '#fff3d6') + stack(33, 57, 3, '#2f2a35', '#f2c14e') + HL(15, 28, 3, 1.1, -10, 0.6),
    casCaisse: () =>
        SHADOW(32, 59, 25, 3) +
        R(8, 34, 48, 23, 3, '#8e3a24', 2.2) +
        R(12, 38, 40, 15, 2, '#a85030', 1.4) +
        P('M12 34 L12 18 Q32 -2 52 18 L52 34Z', '#f7e8c4', 2.2) +
        L('M20 33 L20 13 M26 33 L26 9.4 M32 33 L32 8 M38 33 L38 9.4 M44 33 L44 13', 1.8, '#c9952a') +
        R(6, 32, 52, 5, 2, '#e9bd55', 2) +
        C(32, 45.5, 5, '#e9bd55', 1.5) +
        HL(18, 41, 4, 1.2, 0, 0.35),
});
for (const c of CHIPS) ui['casChip' + c.v] = () => chipAt(32, 32, 28, c, c.v);
