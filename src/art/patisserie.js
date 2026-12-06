// 1.200 : Studio SVG Haute Pâtisserie — Double vue « Vitrine » et « En coupe » (strates internes visibles !)
// viewBox 0 0 140 130, 100 % vectoriel, zéro emoji.
import {
    PAT_BASE_BY_ID,
    PAT_CREAM_BY_ID,
    PAT_INSERT_BY_ID,
    PAT_GLAZE_COLOR_BY_ID,
} from '../data/patisserie.js';

function standSvg(standId) {
    switch (standId) {
        case 'dore':
            return `<ellipse cx="70" cy="108" rx="52" ry="11" fill="#d9aa3f" stroke="#7d5810" stroke-width="1.6"/>
                <ellipse cx="70" cy="106" rx="45" ry="7.5" fill="#f3d27a" stroke="#b58322" stroke-width="0.9"/>`;
        case 'marbre':
            return `<ellipse cx="70" cy="108" rx="53" ry="11" fill="#e6e4df" stroke="#8f8c84" stroke-width="1.5"/>
                <path d="M32 106 Q54 102 74 108 T112 106" fill="none" stroke="#b8b5ad" stroke-width="1.1" opacity="0.7"/>
                <path d="M44 111 Q68 106 96 112" fill="none" stroke="#c8c5bd" stroke-width="0.9" opacity="0.6"/>`;
        case 'bois':
            return `<ellipse cx="70" cy="111" rx="50" ry="10" fill="#7c522c" stroke="#4a2e14" stroke-width="1.6"/>
                <ellipse cx="70" cy="106" rx="50" ry="9.5" fill="#b4834e" stroke="#6a4422" stroke-width="1.3"/>
                <ellipse cx="70" cy="106" rx="34" ry="5.5" fill="none" stroke="#8e5e32" stroke-width="0.8" opacity="0.55"/>`;
        case 'pied':
            return `<path d="M58 112 L62 123 L78 123 L82 112 Z" fill="#efe9dc" stroke="#9e9280" stroke-width="1.4"/>
                <ellipse cx="70" cy="123" rx="22" ry="4.5" fill="#ded6c6" stroke="#8f8370" stroke-width="1.3"/>
                <ellipse cx="70" cy="107" rx="51" ry="10" fill="#fbf7ef" stroke="#a69b88" stroke-width="1.5"/>
                <ellipse cx="70" cy="105" rx="44" ry="7" fill="#ffffff" stroke="#d8d0c2" stroke-width="0.8"/>`;
        case 'cloche':
            return `<ellipse cx="70" cy="109" rx="52" ry="10.5" fill="#e8e2d5" stroke="#8d8270" stroke-width="1.5"/>
                <ellipse cx="70" cy="106.5" rx="46" ry="7.5" fill="#faf6ee"/>`;
        case 'porcelaine':
        default:
            return `<ellipse cx="70" cy="108" rx="52" ry="11" fill="#f7f4ec" stroke="#b4aba0" stroke-width="1.5"/>
                <ellipse cx="70" cy="106" rx="42" ry="7" fill="#ffffff" stroke="#d9d2c5" stroke-width="0.9"/>`;
    }
}

function clocheOverlaySvg() {
    return `<path d="M19 106 C19 42 36 16 70 16 C104 16 121 42 121 106" fill="rgba(225,245,255,0.16)" stroke="rgba(180,210,228,0.75)" stroke-width="1.6"/>
        <circle cx="70" cy="12.5" r="4.5" fill="rgba(235,248,255,0.65)" stroke="rgba(150,185,205,0.85)" stroke-width="1.3"/>
        <path d="M32 82 C32 48 44 28 60 23" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.55"/>`;
}

function decorsSvg(decors, topY, halfW, compact) {
    if (!decors || !decors.length) return '';
    let out = '';
    for (const d of decors.slice(0, 2)) {
        if (d === 'fruits') {
            const xs = [-0.55, 0, 0.55];
            out += xs
                .map(
                    (f, i) =>
                        `<circle cx="${(70 + f * halfW).toFixed(1)}" cy="${(topY + (i === 1 ? -1.5 : 1.5)).toFixed(1)}" r="${compact ? 4.2 : 5.0}" fill="${i === 1 ? '#d43548' : '#b82252'}" stroke="#691224" stroke-width="1"/>
                         <path d="M${(70 + f * halfW - 3).toFixed(1)} ${(topY + (i === 1 ? -5.5 : -2.5)).toFixed(1)} Q${(70 + f * halfW).toFixed(1)} ${(topY + (i === 1 ? -8.5 : -5.5)).toFixed(1)} ${(70 + f * halfW + 3).toFixed(1)} ${(topY + (i === 1 ? -5.5 : -2.5)).toFixed(1)}" fill="#4d8a3a"/>`,
                )
                .join('');
        } else if (d === 'macarons') {
            const pts = [
                [70 - halfW * 0.42, topY - 1, '#e89cb0', '#c46680'],
                [70 + halfW * 0.42, topY - 1, '#a4cc82', '#6e9a4c'],
            ];
            out += pts
                .map(
                    ([x, y, c1, c2]) =>
                        `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${x < 70 ? -12 : 12})">
                            <ellipse cx="0" cy="2" rx="7.5" ry="3.2" fill="${c1}" stroke="${c2}" stroke-width="1"/>
                            <rect x="-7" y="-1" width="14" height="2.6" rx="1" fill="#fff7e6"/>
                            <ellipse cx="0" cy="-2.2" rx="7.5" ry="3.2" fill="${c1}" stroke="${c2}" stroke-width="1"/>
                        </g>`,
                )
                .join('');
        } else if (d === 'copeaux') {
            out += `<path d="M${70 - halfW * 0.5} ${topY} C${70 - halfW * 0.2} ${topY - 9} ${70 + halfW * 0.2} ${topY - 9} ${70 + halfW * 0.48} ${topY}" fill="none" stroke="#452216" stroke-width="3.2" stroke-linecap="round"/>
                <path d="M${70 - halfW * 0.28} ${topY + 1} C${70} ${topY - 10} ${70 + halfW * 0.26} ${topY - 7} ${70 + halfW * 0.36} ${topY}" fill="none" stroke="#6c3a26" stroke-width="2.4" stroke-linecap="round"/>`;
        } else if (d === 'feuilleOr') {
            out += `<polygon points="${70 - 7},${topY - 1} ${70 - 1},${topY - 7} ${70 + 6},${topY - 2} ${70 + 2},${topY + 3}" fill="#f6d155" stroke="#b58316" stroke-width="0.9"/>
                <circle cx="${70 + halfW * 0.35}" cy="${topY}" r="2.1" fill="#ffe682"/>
                <circle cx="${70 - halfW * 0.35}" cy="${topY + 1}" r="1.8" fill="#f0c240"/>`;
        } else if (d === 'rosaces') {
            const xs = [-0.62, -0.22, 0.22, 0.62];
            out += xs
                .map(
                    f =>
                        `<path d="M${(70 + f * halfW - 5).toFixed(1)} ${topY + 2} Q${(70 + f * halfW).toFixed(1)} ${topY - 8} ${(70 + f * halfW + 5).toFixed(1)} ${topY + 2} Z" fill="#fffaf0" stroke="#d8ccb4" stroke-width="1"/>`,
                )
                .join('');
        } else if (d === 'choux') {
            const xs = [-0.52, 0, 0.52];
            out += xs
                .map(
                    (f, i) =>
                        `<circle cx="${(70 + f * halfW).toFixed(1)}" cy="${(topY + (i === 1 ? -2.5 : 0.5)).toFixed(1)}" r="5.6" fill="#dfb06a" stroke="#8e5d24" stroke-width="1.1"/>
                         <path d="M${(70 + f * halfW - 4.2).toFixed(1)} ${(topY + (i === 1 ? -4.5 : -1.5)).toFixed(1)} Q${(70 + f * halfW).toFixed(1)} ${(topY + (i === 1 ? -8.5 : -5.5)).toFixed(1)} ${(70 + f * halfW + 4.2).toFixed(1)} ${(topY + (i === 1 ? -4.5 : -1.5)).toFixed(1)}" fill="#b66018"/>`,
                )
                .join('');
        } else if (d === 'fleurs') {
            out += `<g transform="translate(${(70 - halfW * 0.32).toFixed(1)}, ${(topY - 1.5).toFixed(1)})">
                    <circle cx="0" cy="0" r="3" fill="#9a72c8"/><circle cx="4" cy="-2" r="2.8" fill="#b48ee0"/><circle cx="-4" cy="-2" r="2.8" fill="#825cb0"/><circle cx="0" cy="-4" r="2.5" fill="#cbb0ec"/>
                </g>
                <g transform="translate(${(70 + halfW * 0.34).toFixed(1)}, ${(topY - 1).toFixed(1)})">
                    <circle cx="0" cy="0" r="2.8" fill="#9a72c8"/><circle cx="3.5" cy="-2" r="2.5" fill="#b48ee0"/><circle cx="-3.5" cy="-2" r="2.5" fill="#825cb0"/>
                </g>`;
        } else if (d === 'epices') {
            out += `<path d="M62 ${topY} Q68 ${topY - 6} 74 ${topY - 1} M66 ${topY + 2} Q72 ${topY - 4} 79 ${topY + 1} M60 ${topY + 2} Q65 ${topY - 3} 70 ${topY + 1}" fill="none" stroke="#d94e1f" stroke-width="1.6" stroke-linecap="round"/>`;
        }
    }
    return out;
}

function glazeEffectsSvg(style, glz, x, y, w, h, isTarte = false) {
    if (isTarte) {
        const crustY = y + h * 0.45;
        if (style === 'miroir') {
            return `<path d="M${x + w * 0.25} ${crustY - 4} Q${x + w * 0.42} ${crustY - 11} ${x + w * 0.58} ${crustY - 9}" fill="none" stroke="${glz.shine}" stroke-width="2.2" stroke-linecap="round" opacity="0.55"/>`;
        }
        if (style === 'velours') {
            const pts = [
                [0.3, -3.5], [0.42, -7.2], [0.5, -5.5], [0.6, -7.0], [0.7, -3.5], [0.36, -5.2], [0.55, -8.5], [0.64, -4.5],
            ];
            return pts
                .map(([fx, dy]) => `<circle cx="${(x + w * fx).toFixed(1)}" cy="${(crustY + dy).toFixed(1)}" r="0.9" fill="${glz.shine}" opacity="0.45"/>`)
                .join('');
        }
        if (style === 'drip') {
            const n = 6;
            const step = (w - 8) / n;
            const sx = x + 4;
            let p = `M${sx} ${crustY} L${sx + w - 8} ${crustY} L${sx + w - 8} ${crustY + 4}`;
            for (let i = n; i >= 1; i--) {
                const cx = sx + (i - 0.5) * step;
                const drop = 5 + ((i * 5) % 8);
                p += ` Q${cx + step * 0.25} ${crustY + 3} ${cx} ${crustY + drop} Q${cx - step * 0.25} ${crustY + 3} ${sx + (i - 1) * step} ${crustY + 4}`;
            }
            p += ' Z';
            return `<path d="${p}" fill="${glz.dark}" opacity="0.9"/>`;
        }
        if (style === 'meringue') {
            const peaks = 5;
            const span = w - 14;
            const sx = x + 7;
            const step = span / peaks;
            let out = '';
            for (let i = 0; i < peaks; i++) {
                const px = sx + (i + 0.5) * step;
                const arch = Math.sin(((i + 0.5) / peaks) * Math.PI) * 6;
                const py = crustY - 1 - arch;
                out += `<path d="M${(px - step * 0.52).toFixed(1)} ${(py + 3).toFixed(1)} Q${px.toFixed(1)} ${(py - 9).toFixed(1)} ${(px + step * 0.52).toFixed(1)} ${(py + 3).toFixed(1)} Z" fill="#fffaf0" stroke="#d7c29e" stroke-width="1"/>
                    <path d="M${(px - 2.2).toFixed(1)} ${(py - 2).toFixed(1)} Q${px.toFixed(1)} ${(py - 8).toFixed(1)} ${(px + 2.2).toFixed(1)} ${(py - 2).toFixed(1)}" fill="none" stroke="#c88636" stroke-width="1.5" stroke-linecap="round" opacity="0.8"/>`;
            }
            return out;
        }
        return '';
    }
    if (style === 'miroir') {
        return `<ellipse cx="${x + w * 0.34}" cy="${y + 4}" rx="${w * 0.2}" ry="3.2" fill="${glz.shine}" opacity="0.58"/>
            <path d="M${x + 6} ${y + 9} L${x + 6} ${y + h - 8}" stroke="${glz.shine}" stroke-width="2.4" stroke-linecap="round" opacity="0.34"/>`;
    }
    if (style === 'velours') {
        let dots = '';
        for (let i = 0; i < 14; i++) {
            const dx = x + 6 + ((i * 19) % Math.max(10, Math.round(w - 12)));
            const dy = y + 6 + ((i * 11) % Math.max(8, Math.round(h - 12)));
            dots += `<circle cx="${dx}" cy="${dy}" r="0.9" fill="${glz.shine}" opacity="0.4"/>`;
        }
        return dots;
    }
    if (style === 'drip') {
        const n = Math.max(4, Math.round(w / 14));
        const step = w / n;
        let p = `M${x} ${y + 3} L${x + w} ${y + 3} L${x + w} ${y + 10}`;
        for (let i = n; i >= 1; i--) {
            const cx = x + (i - 0.5) * step;
            const drop = 11 + ((i * 7) % 14);
            p += ` Q${cx + step * 0.25} ${y + 8} ${cx} ${y + drop} Q${cx - step * 0.25} ${y + 8} ${x + (i - 1) * step} ${y + 9}`;
        }
        p += ' Z';
        return `<path d="${p}" fill="${glz.dark}" opacity="0.92"/>`;
    }
    if (style === 'meringue') {
        const peaks = 5;
        const step = w / peaks;
        let out = '';
        for (let i = 0; i < peaks; i++) {
            const px = x + (i + 0.5) * step;
            out += `<path d="M${(px - step * 0.52).toFixed(1)} ${y + 2} Q${px.toFixed(1)} ${y - 11} ${(px + step * 0.52).toFixed(1)} ${y + 2} Z" fill="#fffaf0" stroke="#d7c29e" stroke-width="1"/>
                <path d="M${(px - 2.5).toFixed(1)} ${y - 4} Q${px.toFixed(1)} ${y - 10} ${(px + 2.5).toFixed(1)} ${y - 4}" fill="none" stroke="#c88636" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>`;
        }
        return out;
    }
    return '';
}

// Rendu d'un bloc cylindrique / rectangulaire en mode Vitrine OU En Coupe
function cakeBlockSvg({ x, y, w, h, base, cream, ins1, ins2, glz, style, cut, isTarte = false }) {
    const rx = isTarte ? 4 : 6;
    if (cut || style === 'naked') {
        // Vue en coupe : toutes les couches internes superposées clairement !
        const baseH = Math.max(7, Math.round(h * 0.22));
        const bodyH = h - baseH;
        const shellW = cut ? 3.5 : 0;
        let layers = '';
        // Coque de glaçage en coupe (contour supérieur & latéral)
        if (cut && style !== 'naked') {
            layers += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${glz.fill}" stroke="${glz.dark}" stroke-width="1.4"/>`;
        }
        const ix = x + shellW;
        const iw = w - shellW * 2;
        const iy = y + (cut && style !== 'naked' ? 3.5 : 0);
        const ih = h - (cut && style !== 'naked' ? 3.5 : 0);
        // Crème / mousse principale
        layers += `<rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="${cut ? 2 : rx}" fill="${cream.col}" stroke="${cream.colDark}" stroke-width="1.1"/>`;
        // Biscuit de base en bas
        layers += `<rect x="${ix}" y="${y + h - baseH}" width="${iw}" height="${baseH}" rx="2" fill="${base.col}" stroke="${base.colDark}" stroke-width="1"/>`;
        // Insert 1 (bande centrale)
        if (ins1) {
            const h1 = Math.max(5, Math.round(bodyH * 0.22));
            const y1 = iy + Math.round(bodyH * 0.48);
            layers += `<rect x="${ix + (cut ? 3 : 0)}" y="${y1}" width="${iw - (cut ? 6 : 0)}" height="${h1}" rx="2.5" fill="${ins1.col}" opacity="0.95"/>`;
        }
        // Insert 2 (seconde bande plus haute)
        if (ins2) {
            const h2 = Math.max(4.5, Math.round(bodyH * 0.18));
            const y2 = iy + Math.round(bodyH * 0.2);
            layers += `<rect x="${ix + (cut ? 5 : 0)}" y="${y2}" width="${iw - (cut ? 10 : 0)}" height="${h2}" rx="2.5" fill="${ins2.col}" opacity="0.95"/>`;
        }
        // Si tarte, bords cannelés sablés
        if (isTarte) {
            layers += `<path d="M${x} ${y + h - baseH - 6} L${x + 4} ${y + h} L${x + w - 4} ${y + h} L${x + w} ${y + h - baseH - 6}" fill="none" stroke="${base.colDark}" stroke-width="3.2" stroke-linejoin="round"/>`;
        }
        if (style === 'meringue') {
            layers += glazeEffectsSvg('meringue', glz, x, y, w, h);
        }
        // Trait de tranche lumineux sur le bord gauche en mode coupe
        if (cut) {
            layers += `<line x1="${x + 2}" y1="${y + 4}" x2="${x + 2}" y2="${y + h - 3}" stroke="#ffffff" stroke-width="1" opacity="0.45"/>`;
        }
        return layers;
    }

    // Vue Vitrine (externe glacée)
    let out = '';
    if (isTarte) {
        // Fond de tarte sablé + dôme crémeux glacé
        const crustY = y + h * 0.45;
        out += `<path d="M${x + 3} ${crustY} Q${x + w / 2} ${y - 6} ${x + w - 3} ${crustY} Z" fill="${glz.fill}" stroke="${glz.dark}" stroke-width="1.3"/>`;
        out += `<path d="M${x} ${crustY} L${x + 5} ${y + h} L${x + w - 5} ${y + h} L${x + w} ${crustY} Z" fill="${base.col}" stroke="${base.colDark}" stroke-width="1.4"/>`;
        // Cannelures du fond de tarte
        for (let k = 1; k < 6; k++) {
            const lx = x + (w * k) / 6;
            out += `<line x1="${lx.toFixed(1)}" y1="${crustY + 2}" x2="${(lx + (k < 3 ? 1.5 : -1.5)).toFixed(1)}" y2="${y + h - 2}" stroke="${base.colDark}" stroke-width="1" opacity="0.5"/>`;
        }
    } else {
        out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${glz.fill}" stroke="${glz.dark}" stroke-width="1.5"/>`;
        out += `<ellipse cx="${x + w / 2}" cy="${y + 2}" rx="${w / 2 - 1}" ry="6" fill="${glz.fill}" stroke="${glz.dark}" stroke-width="1.1"/>`;
        // Fin liseré biscuit en bas
        out += `<rect x="${x + 2}" y="${y + h - 5}" width="${w - 4}" height="4" rx="1.5" fill="${base.col}" opacity="0.75"/>`;
    }
    out += glazeEffectsSvg(style, glz, x, y, w, h, isTarte);
    return out;
}

export function patisserieSvg(cfg = {}, size = 'md', opts = {}) {
    const compact = size === 'sm';
    const cut = !!opts.cut;
    const shape = cfg.shape || 'entremet';
    const base = PAT_BASE_BY_ID[cfg.base] || PAT_BASE_BY_ID.almond;
    const cream = PAT_CREAM_BY_ID[cfg.cream] || PAT_CREAM_BY_ID.vanilla;
    const insIds = Array.isArray(cfg.inserts) ? cfg.inserts.filter(Boolean) : [];
    const ins1 = insIds[0] ? PAT_INSERT_BY_ID[insIds[0]] : null;
    const ins2 = insIds[1] ? PAT_INSERT_BY_ID[insIds[1]] : null;
    const glz = PAT_GLAZE_COLOR_BY_ID[cfg.glazeCol] || PAT_GLAZE_COLOR_BY_ID.ivoire;
    const style = cfg.glazeStyle || 'miroir';
    const decors = Array.isArray(cfg.decors) ? cfg.decors : [];
    const stand = cfg.stand || 'porcelaine';

    let body = '';
    let topY = 50;
    let halfW = 34;

    if (shape === 'pieceMontee') {
        // 3 étages empilés !
        body += cakeBlockSvg({ x: 26, y: 78, w: 88, h: 28, base, cream, ins1, ins2, glz, style, cut });
        body += cakeBlockSvg({ x: 37, y: 51, w: 66, h: 27, base, cream, ins1, ins2, glz, style, cut });
        body += cakeBlockSvg({ x: 48, y: 27, w: 44, h: 24, base, cream, ins1, ins2, glz, style, cut });
        topY = 27;
        halfW = 18;
    } else if (shape === 'buche') {
        body += cakeBlockSvg({ x: 22, y: 60, w: 96, h: 45, base, cream, ins1, ins2, glz, style, cut });
        // Embout latéral en coupe ou spirale bûche
        if (!cut && style !== 'naked') {
            body += `<ellipse cx="114" cy="82" rx="6" ry="20" fill="${cream.col}" stroke="${glz.dark}" stroke-width="1.2"/>`;
            if (ins1) body += `<ellipse cx="114" cy="82" rx="3" ry="9" fill="${ins1.col}"/>`;
        }
        topY = 60;
        halfW = 38;
    } else if (shape === 'tarte') {
        body += cakeBlockSvg({ x: 24, y: 64, w: 92, h: 41, base, cream, ins1, ins2, glz, style, cut, isTarte: true });
        topY = cut || style === 'naked' ? 64 : 71;
        halfW = cut || style === 'naked' ? 36 : 24;
    } else if (shape === 'parisBrest') {
        if (cut) {
            body += cakeBlockSvg({ x: 28, y: 58, w: 84, h: 47, base, cream, ins1, ins2, glz, style, cut });
        } else {
            // Couronne de choux + cœur crème généreux
            body += `<rect x="26" y="76" width="88" height="26" rx="12" fill="${base.col}" stroke="${base.colDark}" stroke-width="1.5"/>`;
            body += `<rect x="24" y="65" width="92" height="16" rx="8" fill="${cream.col}" stroke="${cream.colDark}" stroke-width="1.2"/>`;
            if (ins1) body += `<rect x="30" y="70" width="80" height="5" rx="2.5" fill="${ins1.col}" opacity="0.88"/>`;
            body += `<rect x="28" y="54" width="84" height="16" rx="8" fill="${glz.fill}" stroke="${glz.dark}" stroke-width="1.4"/>`;
            body += glazeEffectsSvg(style, glz, 28, 54, 84, 24);
        }
        topY = cut ? 58 : 54;
        halfW = 34;
    } else if (shape === 'religieuse') {
        if (cut) {
            body += cakeBlockSvg({ x: 38, y: 62, w: 64, h: 44, base, cream, ins1, ins2, glz, style, cut });
            body += cakeBlockSvg({ x: 50, y: 34, w: 40, h: 28, base, cream, ins1, ins2, glz, style, cut });
        } else {
            // Gros chou inférieur
            body += `<ellipse cx="70" cy="86" rx="32" ry="21" fill="${base.col}" stroke="${base.colDark}" stroke-width="1.5"/>`;
            body += `<path d="M40 81 C42 64 98 64 100 81 Q88 86 70 84 Q52 86 40 81 Z" fill="${glz.fill}" stroke="${glz.dark}" stroke-width="1.3"/>`;
            // Collerette de crème
            for (let i = -3; i <= 3; i++) {
                body += `<circle cx="${70 + i * 7}" cy="64" r="5" fill="${cream.col}" stroke="${cream.colDark}" stroke-width="0.9"/>`;
            }
            // Petit chou supérieur
            body += `<ellipse cx="70" cy="49" rx="20" ry="15" fill="${base.col}" stroke="${base.colDark}" stroke-width="1.4"/>`;
            body += `<path d="M51 46 C53 33 87 33 89 46 Q78 50 70 48 Q62 50 51 46 Z" fill="${glz.fill}" stroke="${glz.dark}" stroke-width="1.2"/>`;
        }
        topY = cut ? 34 : 37;
        halfW = cut ? 16 : 12;
    } else if (shape === 'saintHonore') {
        body += cakeBlockSvg({ x: 26, y: 66, w: 88, h: 39, base, cream, ins1, ins2, glz, style, cut });
        if (!cut) {
            // Dôme de chantilly pochée + couronne de choux caramélisés
            body += `<path d="M40 66 C44 40 96 40 100 66 Z" fill="${cream.col}" stroke="${cream.colDark}" stroke-width="1.3"/>`;
            body += `<path d="M52 63 Q70 44 88 63" fill="none" stroke="${cream.colDark}" stroke-width="1" opacity="0.45"/>`;
            const cxs = [34, 52, 70, 88, 106];
            body += cxs
                .map(
                    cx =>
                        `<circle cx="${cx}" cy="66" r="7.5" fill="#dfa95a" stroke="#8a561e" stroke-width="1.2"/>
                         <path d="M${cx - 5.5} 63 Q${cx} 58 ${cx + 5.5} 63" fill="#b45814"/>`,
                )
                .join('');
        }
        topY = cut ? 66 : 49;
        halfW = cut ? 34 : 18;
    } else {
        // Entremets rond classique
        body += cakeBlockSvg({ x: 28, y: 54, w: 84, h: 52, base, cream, ins1, ins2, glz, style, cut });
        topY = 54;
        halfW = 34;
    }

    const decoHtml = decorsSvg(decors, topY, halfW, compact);
    const clocheHtml = stand === 'cloche' && !cut ? clocheOverlaySvg() : '';
    const cutBadge = cut
        ? `<g><rect x="86" y="8" width="46" height="15" rx="7.5" fill="rgba(42,26,18,0.78)"/><text x="109" y="18.2" text-anchor="middle" font-size="7.5" font-weight="800" fill="#f7e6c4" font-family="sans-serif">EN COUPE</text></g>`
        : '';

    const cls = `pat-svg pat-${size}`;
    return `<svg class="${cls}" viewBox="0 0 140 130" role="img" aria-label="Création pâtissière">${standSvg(stand)}${body}${decoHtml}${clocheHtml}${cutBadge}</svg>`;
}
