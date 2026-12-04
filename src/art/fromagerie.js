// 1.195 : Générateur SVG sur mesure de La Fromagerie d’Artisan (0 émoji, 100 % vectoriel).
// Compose en direct le plateau/support (5 styles), la forme (6 moules), la croûte & texture (6 affinages),
// la pâte nuancée (11 laits), les yeux 3D / veines bleues / ligne de cendre, les inclusions & garnitures
// des 20 cœurs de terroir, les 5 sceaux héraldiques et l'éclat Maître Affineur / Grand Classique.
import {
    FROMAGE_BOARD_BY_ID,
    FROMAGE_HEART_BY_ID,
    FROMAGE_MILK_BY_ID,
    FROMAGE_RIND_BY_ID,
    FROMAGE_SEAL_BY_ID,
} from '../data/fromagerie.js';

let _svgSeq = 1;

function boardLayer(boardId, uid) {
    if (boardId === 'ardoise') {
        return `<g>
            <ellipse cx="55" cy="95" rx="45" ry="8.5" fill="#12161e" opacity="0.28"/>
            <polygon points="8,84 20,73 96,72 103,85 89,95 13,94" fill="#323947" stroke="#1e242e" stroke-width="2" stroke-linejoin="round"/>
            <polygon points="10,81 21,72 94,71 100,82 88,91 14,90" fill="url(#fr-b-${uid})"/>
            <path d="M16 89 L88 90 L99 82" fill="none" stroke="#222833" stroke-width="1.4" opacity="0.6"/>
            <path d="M22 76 L52 75 M66 85 L88 83 M25 84 L40 85" stroke="#8b9ab2" stroke-width="1.2" opacity="0.45" stroke-linecap="round"/>
        </g>`;
    }
    if (boardId === 'feuille') {
        return `<g>
            <ellipse cx="55" cy="95" rx="43" ry="8" fill="#183314" opacity="0.24"/>
            <path d="M10 85 Q18 72 34 70 Q44 66 58 68 Q75 67 88 74 Q99 78 102 84 Q92 94 74 96 Q54 98 32 95 Q18 93 10 85 Z" fill="url(#fr-b-${uid})" stroke="#1f4d1a" stroke-width="2" stroke-linejoin="round"/>
            <path d="M14 84 Q55 77 98 84" fill="none" stroke="#8bd478" stroke-width="1.9" opacity="0.8" stroke-linecap="round"/>
            <path d="M32 82 L24 75 M48 80 L42 72 M66 80 L63 72 M82 82 L88 77 M38 84 L30 92 M58 84 L55 93 M76 85 L82 92" stroke="#265e20" stroke-width="1.4" opacity="0.55" stroke-linecap="round"/>
            <path d="M4 88 Q9 85 13 85" fill="none" stroke="#3c6e2f" stroke-width="2.6" stroke-linecap="round"/>
        </g>`;
    }
    if (boardId === 'or') {
        return `<g>
            <ellipse cx="55" cy="96" rx="45" ry="8.5" fill="#422a08" opacity="0.28"/>
            <ellipse cx="55" cy="87.5" rx="45" ry="12.5" fill="#b87810" stroke="#5c3804" stroke-width="2"/>
            <ellipse cx="55" cy="84.5" rx="42" ry="10.2" fill="url(#fr-b-${uid})"/>
            <ellipse cx="55" cy="84" rx="35" ry="7.6" fill="#fff0b8" stroke="#d49218" stroke-width="1.2" stroke-dasharray="3.5 2"/>
            <path d="M18 87 Q55 96.5 92 87" fill="none" stroke="#fff8db" stroke-width="1.8" opacity="0.82" stroke-linecap="round"/>
            <g transform="translate(17,85)">
                <path d="M-7 -3 Q-2 -6 0 -1 Q-4 2 -8 1 Z" fill="#c72b3e" stroke="#5e111b" stroke-width="1.2"/>
                <path d="M7 -2 Q2 -6 0 -1 Q4 2 8 1 Z" fill="#d9384c" stroke="#5e111b" stroke-width="1.2"/>
                <path d="M-1 0 L-5 7 L-2 6 L0 2 M1 0 L4 7 L1 6 L0 2" fill="#b52032" stroke="#5e111b" stroke-width="1"/>
                <circle cx="0" cy="-1" r="2.2" fill="#ffe173" stroke="#6b4304" stroke-width="1"/>
            </g>
        </g>`;
    }
    if (boardId === 'cloche') {
        return `<g>
            <ellipse cx="55" cy="96" rx="44" ry="8" fill="#2b190c" opacity="0.26"/>
            <ellipse cx="55" cy="88" rx="43" ry="11.5" fill="#6b3e1d" stroke="#361c0a" stroke-width="2"/>
            <ellipse cx="55" cy="85" rx="40.5" ry="9.5" fill="url(#fr-b-${uid})"/>
            <ellipse cx="55" cy="84.5" rx="36" ry="7.6" fill="none" stroke="#e8c37a" stroke-width="1.4" opacity="0.8"/>
        </g>`;
    }
    // planche de chêne avec poignée & petit couteau à fromage
    return `<g>
        <ellipse cx="53" cy="95" rx="44" ry="8.5" fill="#3a2210" opacity="0.24"/>
        <path d="M89 81.5 L103 81.5 C106.5 81.5 106.5 87.5 103 87.5 L89 87.5 Z" fill="#9c602e" stroke="#472811" stroke-width="1.8"/>
        <circle cx="100.5" cy="84.5" r="1.7" fill="#472811"/>
        <ellipse cx="50" cy="86.5" rx="42" ry="11.8" fill="#8f5425" stroke="#472811" stroke-width="2"/>
        <ellipse cx="50" cy="83.5" rx="40.2" ry="9.8" fill="url(#fr-b-${uid})"/>
        <path d="M18 83 Q50 78.5 80 83 M25 87.5 Q52 84 76 87.5 M34 80 Q50 78 66 80" fill="none" stroke="#995d2c" stroke-width="1.15" opacity="0.52" stroke-linecap="round"/>
        <g transform="translate(17,90) rotate(-14)">
            <rect x="-8" y="-1.8" width="9" height="3.6" rx="1.5" fill="#6e3c1b" stroke="#331a09" stroke-width="1.1"/>
            <path d="M1 -1.5 L15 -2.2 L17 0.2 L13 2 L1 1.5 Z" fill="#e5ebf2" stroke="#475569" stroke-width="1.1" stroke-linejoin="round"/>
            <circle cx="10.5" cy="0" r="0.9" fill="#94a3b8"/>
        </g>
    </g>`;
}

function rindSurfaceTexture(rindId, cx, cy, rx, ry) {
    if (rindId === 'fleurie') {
        return `<g fill="#ffffff" opacity="0.65">
            <circle cx="${cx - rx * 0.45}" cy="${cy - ry * 0.25}" r="1.4"/>
            <circle cx="${cx - rx * 0.15}" cy="${cy - ry * 0.45}" r="1.2"/>
            <circle cx="${cx + rx * 0.2}" cy="${cy - ry * 0.3}" r="1.5"/>
            <circle cx="${cx - rx * 0.55}" cy="${cy + ry * 0.15}" r="1.1"/>
            <circle cx="${cx - rx * 0.25}" cy="${cy + ry * 0.2}" r="1.3"/>
        </g>`;
    }
    if (rindId === 'cendree') {
        return `<g fill="#23272e" opacity="0.42">
            <circle cx="${cx - rx * 0.48}" cy="${cy - ry * 0.2}" r="1.2"/>
            <circle cx="${cx - rx * 0.22}" cy="${cy - ry * 0.35}" r="1.0"/>
            <circle cx="${cx + rx * 0.12}" cy="${cy - ry * 0.28}" r="1.3"/>
            <circle cx="${cx - rx * 0.38}" cy="${cy + ry * 0.18}" r="1.1"/>
            <circle cx="${cx - rx * 0.08}" cy="${cy + ry * 0.12}" r="0.9"/>
            <circle cx="${cx + rx * 0.34}" cy="${cy - ry * 0.1}" r="1.0"/>
        </g>`;
    }
    if (rindId === 'lavee_vin') {
        return `<path d="M${cx - rx * 0.55} ${cy - ry * 0.15} Q${cx - rx * 0.1} ${cy - ry * 0.52} ${cx + rx * 0.35} ${cy - ry * 0.2}" fill="none" stroke="#f0a8b8" stroke-width="2.2" opacity="0.52" stroke-linecap="round"/>`;
    }
    if (rindId === 'lavee_biere') {
        return `<g fill="none" stroke="#ffd28a" opacity="0.48" stroke-linecap="round">
            <path d="M${cx - rx * 0.52} ${cy - ry * 0.22} Q${cx - rx * 0.12} ${cy - ry * 0.48} ${cx + rx * 0.3} ${cy - ry * 0.25}" stroke-width="2"/>
            <path d="M${cx - rx * 0.4} ${cy + ry * 0.08} Q${cx - rx * 0.05} ${cy - ry * 0.08} ${cx + rx * 0.25} ${cy + ry * 0.05}" stroke-width="1.2"/>
        </g>`;
    }
    return '';
}

function pasteDetails(rindId, heart, cx, cy, w, h) {
    let out = '';
    // Yeux 3D pour Pâte pressée cuite
    if (rindId === 'pressee') {
        const eyes = [
            [cx - w * 0.22, cy - h * 0.14, 3.3],
            [cx + w * 0.17, cy + h * 0.13, 2.7],
            [cx - w * 0.05, cy + h * 0.22, 2.1],
            [cx + w * 0.25, cy - h * 0.18, 2.0],
        ];
        out += `<g>${eyes
            .map(
                ([ex, ey, r]) =>
                    `<circle cx="${ex}" cy="${ey}" r="${r}" fill="#c4831f" opacity="0.62"/><circle cx="${ex + r * 0.22}" cy="${ey + r * 0.22}" r="${r * 0.72}" fill="#e6b14c" opacity="0.55"/>`,
            )
            .join('')}</g>`;
    }
    // Veines bleu-vert organiques pour Pâte persillée (Bleu)
    if (rindId === 'persillee') {
        out += `<g fill="none" stroke="#225f5c" stroke-linecap="round" opacity="0.78">
            <path d="M${cx - w * 0.32} ${cy - h * 0.22} Q${cx - w * 0.08} ${cy - h * 0.04} ${cx - w * 0.18} ${cy + h * 0.22}" stroke-width="2.2"/>
            <path d="M${cx + w * 0.06} ${cy - h * 0.26} Q${cx + w * 0.18} ${cy} ${cx + w * 0.04} ${cy + h * 0.26}" stroke-width="2"/>
            <path d="M${cx - w * 0.15} ${cy + h * 0.04} Q${cx} ${cy - h * 0.06} ${cx + w * 0.2} ${cy - h * 0.03}" stroke-width="1.6"/>
            <path d="M${cx - w * 0.02} ${cy - h * 0.14} L${cx - w * 0.18} ${cy - h * 0.06}" stroke-width="1.3"/>
            <circle cx="${cx + w * 0.23}" cy="${cy + h * 0.13}" r="1.6" fill="#225f5c" stroke="none"/>
            <circle cx="${cx - w * 0.25}" cy="${cy + h * 0.14}" r="1.4" fill="#225f5c" stroke="none"/>
        </g>`;
    }
    // Ligne de cendre centrale signature pour Croûte cendrée
    if (rindId === 'cendree') {
        out += `<path d="M${cx - w * 0.42} ${cy + 0.5} Q${cx} ${cy + 2.8} ${cx + w * 0.42} ${cy - 0.8}" fill="none" stroke="#262b33" stroke-width="2.5" stroke-dasharray="4.5 1.4" opacity="0.88"/>`;
    }
    // Inclusions du cœur dans la pâte coupée
    if (heart) {
        if (heart.style === 'truffle') {
            out += `<g fill="${heart.col}">
                <ellipse cx="${cx - w * 0.2}" cy="${cy - h * 0.08}" rx="3.6" ry="1.8" transform="rotate(-18 ${cx - w * 0.2} ${cy - h * 0.08})"/>
                <ellipse cx="${cx + w * 0.12}" cy="${cy + h * 0.12}" rx="3.4" ry="1.6" transform="rotate(14 ${cx + w * 0.12} ${cy + h * 0.12})"/>
                <ellipse cx="${cx + w * 0.02}" cy="${cy - h * 0.17}" rx="2.6" ry="1.3"/>
                <circle cx="${cx - w * 0.08}" cy="${cy + h * 0.2}" r="1.7"/>
            </g>`;
        } else if (heart.style === 'nut') {
            out += `<g>
                <ellipse cx="${cx - w * 0.18}" cy="${cy - h * 0.08}" rx="3.4" ry="2.2" fill="${heart.col2}" stroke="${heart.col}" stroke-width="1.15"/>
                <ellipse cx="${cx + w * 0.16}" cy="${cy + h * 0.1}" rx="3.1" ry="2.0" fill="${heart.col2}" stroke="${heart.col}" stroke-width="1.15"/>
                <circle cx="${cx + w * 0.02}" cy="${cy + h * 0.19}" r="1.8" fill="${heart.col}"/>
            </g>`;
        } else if (heart.style === 'herb' || heart.style === 'flower') {
            out += `<g fill="${heart.col}">
                <ellipse cx="${cx - w * 0.2}" cy="${cy - h * 0.06}" rx="2.5" ry="1.15" transform="rotate(-30 ${cx - w * 0.2} ${cy - h * 0.06})"/>
                <ellipse cx="${cx + w * 0.15}" cy="${cy - h * 0.14}" rx="2.3" ry="1.05" transform="rotate(24 ${cx + w * 0.15} ${cy - h * 0.14})"/>
                <ellipse cx="${cx + w * 0.06}" cy="${cy + h * 0.14}" rx="2.6" ry="1.15" transform="rotate(-12 ${cx + w * 0.06} ${cy + h * 0.14})"/>
                <circle cx="${cx - w * 0.06}" cy="${cy + h * 0.16}" r="1.5" fill="${heart.col2}"/>
            </g>`;
        } else if (heart.style === 'berry' || heart.style === 'citrus') {
            out += `<g>
                <circle cx="${cx - w * 0.18}" cy="${cy - h * 0.06}" r="2.7" fill="${heart.col}"/>
                <circle cx="${cx + w * 0.14}" cy="${cy + h * 0.12}" r="2.5" fill="${heart.col}"/>
                <circle cx="${cx + w * 0.04}" cy="${cy - h * 0.14}" r="1.9" fill="${heart.col2}"/>
            </g>`;
        } else if (heart.style === 'spice') {
            out += `<g fill="${heart.col}">
                <circle cx="${cx - w * 0.24}" cy="${cy - h * 0.1}" r="1.6"/>
                <circle cx="${cx - w * 0.06}" cy="${cy + h * 0.08}" r="1.7"/>
                <circle cx="${cx + w * 0.14}" cy="${cy - h * 0.12}" r="1.5"/>
                <circle cx="${cx + w * 0.22}" cy="${cy + h * 0.14}" r="1.6"/>
                <circle cx="${cx + w * 0.02}" cy="${cy - h * 0.02}" r="1.4" fill="${heart.col2}"/>
            </g>`;
        } else if (heart.style === 'honey') {
            out += `<path d="M${cx - w * 0.22} ${cy - h * 0.24} Q${cx - w * 0.06} ${cy} ${cx - w * 0.12} ${cy + h * 0.16} M${cx + w * 0.1} ${cy - h * 0.24} Q${cx + w * 0.18} ${cy - h * 0.04} ${cx + w * 0.14} ${cy + h * 0.1}" fill="none" stroke="${heart.col}" stroke-width="2.7" stroke-linecap="round" opacity="0.88"/>`;
        }
    }
    return out;
}

function topGarnish(heart, tx, ty) {
    if (!heart) return '';
    if (heart.style === 'truffle') {
        return `<g transform="translate(${tx},${ty})">
            <ellipse cx="-3" cy="1" rx="9" ry="4.6" fill="#29211e" stroke="#120d0b" stroke-width="1.3"/>
            <ellipse cx="4" cy="2.5" rx="6.5" ry="3.4" fill="#3a2f2a" stroke="#120d0b" stroke-width="1.1"/>
            <path d="M-8 1 Q-3 -1.6 2 1 M-5 3 Q-1 1.4 3 2.5 M2 2 Q5 1 8 2.5" fill="none" stroke="#9e897d" stroke-width="1" opacity="0.72"/>
        </g>`;
    }
    if (heart.style === 'nut') {
        return `<g transform="translate(${tx},${ty})">
            <ellipse cx="-3.5" cy="1" rx="6.2" ry="4.4" fill="${heart.col}" stroke="#3d220e" stroke-width="1.3"/>
            <ellipse cx="4.5" cy="2" rx="5.2" ry="3.6" fill="${heart.col2}" stroke="#3d220e" stroke-width="1.2"/>
            <path d="M-7 1 Q-3.5 -0.8 0 1 M2 2 L7 2" stroke="#3d220e" stroke-width="1" fill="none"/>
            <circle cx="-5" cy="-0.6" r="1.1" fill="#fff" opacity="0.45"/>
        </g>`;
    }
    if (heart.style === 'herb') {
        return `<g transform="translate(${tx},${ty})">
            <path d="M-9 4 Q0 -1 10 -3.5" fill="none" stroke="#285921" stroke-width="1.6" stroke-linecap="round"/>
            <ellipse cx="-4.5" cy="0" rx="4.5" ry="2.3" transform="rotate(-28 -4.5 0)" fill="${heart.col}" stroke="#1f4519" stroke-width="1"/>
            <ellipse cx="3" cy="-2.2" rx="4.4" ry="2.2" transform="rotate(18 3 -2.2)" fill="${heart.col2}" stroke="#1f4519" stroke-width="1"/>
            <ellipse cx="7.5" cy="2" rx="3.8" ry="2" transform="rotate(-12 7.5 2)" fill="${heart.col}" stroke="#1f4519" stroke-width="1"/>
        </g>`;
    }
    if (heart.style === 'flower') {
        return `<g transform="translate(${tx},${ty})">
            <path d="M-9 3.5 Q0 0 9 -2.5" fill="none" stroke="#456e35" stroke-width="1.6" stroke-linecap="round"/>
            <circle cx="-3.5" cy="-1" r="2.9" fill="${heart.col}"/><circle cx="2" cy="-2.8" r="2.9" fill="${heart.col2}"/>
            <circle cx="7" cy="-1.2" r="2.6" fill="${heart.col}"/><circle cx="1.5" cy="1.6" r="2.3" fill="${heart.col}"/>
            <circle cx="2" cy="-2.8" r="1" fill="#fff" opacity="0.55"/>
        </g>`;
    }
    if (heart.style === 'berry') {
        return `<g transform="translate(${tx},${ty})">
            <circle cx="-4.2" cy="1.2" r="4.2" fill="${heart.col}" stroke="#4a0f1f" stroke-width="1.2"/>
            <circle cx="3.8" cy="1.6" r="3.8" fill="${heart.col}" stroke="#4a0f1f" stroke-width="1.2"/>
            <circle cx="0" cy="-2.6" r="3.5" fill="${heart.col2}" stroke="#4a0f1f" stroke-width="1.1"/>
            <circle cx="-5.3" cy="-0.2" r="1.1" fill="#fff" opacity="0.75"/>
            <circle cx="2.7" cy="0.3" r="0.9" fill="#fff" opacity="0.65"/>
        </g>`;
    }
    if (heart.style === 'honey') {
        return `<g transform="translate(${tx},${ty})">
            <path d="M-13 1 Q-4 -4.2 4.5 0 Q10.5 3.2 14 -1 Q11.5 5.2 6.2 5.2 Q2 5.2 0 10 Q-2.2 5.2 -7.5 4.2 Q-13 4.2 -13 1 Z" fill="${heart.col}" stroke="#8c5404" stroke-width="1.2" opacity="0.94"/>
            <path d="M-8 0.3 Q-1 -1.8 6 0.4" fill="none" stroke="${heart.col2}" stroke-width="1.7" stroke-linecap="round"/>
        </g>`;
    }
    if (heart.style === 'citrus') {
        return `<g transform="translate(${tx},${ty})">
            <path d="M-8.5 3.2 A8.5 8.5 0 0 1 8.5 3.2 Z" fill="${heart.col}" stroke="#7a5e00" stroke-width="1.25"/>
            <path d="M-6.3 2.2 A6.3 6.3 0 0 1 6.3 2.2 Z" fill="${heart.col2}"/>
            <path d="M0 2.2 L0 -3.2 M0 2.2 L-4.2 -1.2 M0 2.2 L4.2 -1.2" stroke="${heart.col}" stroke-width="1.05"/>
        </g>`;
    }
    // spice (safran, espelette, cumin, curcuma)
    return `<g transform="translate(${tx},${ty})">
        <path d="M-7 1 Q-2 -3 3 0 M-3 3 Q2 -1 7 1.5" fill="none" stroke="${heart.col}" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="-6" cy="1.2" r="2.2" fill="${heart.col}"/><circle cx="0" cy="-1.6" r="2.5" fill="${heart.col}"/>
        <circle cx="5.8" cy="1.1" r="2.1" fill="${heart.col2}"/><circle cx="-1" cy="2.6" r="1.9" fill="${heart.col2}"/>
        <circle cx="3.2" cy="-2.2" r="1.6" fill="${heart.col}"/>
    </g>`;
}

function sealEmblem(sealId, accent) {
    if (sealId === 'vallee') {
        // Feuille botanique de la vallée
        return `<path d="M0 4.2 Q-4.2 1 -2.8 -2.8 Q0 -4.8 3.2 -2.2 Q4.2 1.2 0 4.2 Z" fill="${accent}"/><path d="M0 4 L0 -2.2" stroke="#1e592d" stroke-width="1" stroke-linecap="round"/>`;
    }
    if (sealId === 'alpage') {
        // Sommets alpins
        return `<polygon points="-5,3 -1.2,-3.5 1.8,0.5 3.4,-2 5.4,3" fill="${accent}"/>`;
    }
    if (sealId === 'abbaye') {
        // Croix d'abbaye
        return `<path d="M0 -4.2 L0 4.2 M-3.8 -0.8 L3.8 -0.8" stroke="${accent}" stroke-width="2.1" stroke-linecap="round"/>`;
    }
    if (sealId === 'royal') {
        // Couronne royale 3 pointes
        return `<polygon points="-4.6,3 -4.6,-1.6 -2,0.5 0,-3.6 2,0.5 4.6,-1.6 4.6,3" fill="${accent}"/>`;
    }
    // Cachet terroir (étoile / épi)
    return `<polygon points="0,-4.4 1.3,-1.3 4.5,-1.3 1.9,0.8 2.8,4 0,2 -2.8,4 -1.9,0.8 -4.5,-1.3 -1.3,-1.3" fill="${accent}"/>`;
}

function sealLayer(seal) {
    if (!seal) return '';
    return `<g transform="translate(87,77)">
        <circle cx="0" cy="1.2" r="9.4" fill="#1f1208" opacity="0.22"/>
        <circle cx="0" cy="0" r="9.2" fill="${seal.col}" stroke="#2e1b0d" stroke-width="1.6"/>
        <circle cx="0" cy="0" r="6.7" fill="none" stroke="${seal.accent}" stroke-width="1.05" stroke-dasharray="2.1 1.4"/>
        ${sealEmblem(seal.id, seal.accent)}
    </g>`;
}

function prestigeGlow(spec) {
    if (!spec?.classic && !spec?.cared) return '';
    const col = spec.classic ? '#ffdf6b' : '#fff2b2';
    return `<g fill="${col}" opacity="0.9">
        <path d="M18 24 L19.6 28.4 L24 30 L19.6 31.6 L18 36 L16.4 31.6 L12 30 L16.4 28.4 Z"/>
        <path d="M90 22 L91.2 25 L94 26 L91.2 27 L90 30 L88.8 27 L86 26 L88.8 25 Z" opacity="0.82"/>
    </g>`;
}

function cheeseBody(shapeId, milk, rind, heart, uid) {
    const shade = milk.pasteShade;
    const rc = rind.col;
    const rcd = rind.colDark;
    const ink = '#3b2414';
    const rGrad = `url(#fr-r-${uid})`;
    const pGrad = `url(#fr-p-${uid})`;

    if (shapeId === 'buche') {
        return `<g>
            <path d="M21 44 C13 48 13 71 23 76 L74 81 C85 79 89 55 77 46 Z" fill="${rGrad}" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M25 51 L64 54 M23 61 L61 64 M27 69 L60 72" stroke="${rcd}" stroke-width="1.35" opacity="0.45" stroke-linecap="round"/>
            ${rindSurfaceTexture(rind.id, 46, 56, 24, 12)}
            <ellipse cx="75" cy="63.5" rx="12" ry="17" fill="${rcd}" stroke="${ink}" stroke-width="2.2"/>
            <ellipse cx="75" cy="63.5" rx="9.3" ry="14.2" fill="${pGrad}"/>
            <ellipse cx="75" cy="63.5" rx="7.2" ry="11.5" fill="${shade}" opacity="0.28"/>
            ${pasteDetails(rind.id, heart, 75, 63.5, 16, 22)}
            ${topGarnish(heart, 45, 43)}
        </g>`;
    }

    if (shapeId === 'pyramide') {
        return `<g>
            <polygon points="35,29 75,29 89,78 21,78" fill="${rGrad}" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
            <polygon points="55,29 75,29 89,78 55,78" fill="${rcd}" opacity="0.32"/>
            <ellipse cx="55" cy="29" rx="20" ry="5.8" fill="${rc}" stroke="${ink}" stroke-width="2"/>
            ${rindSurfaceTexture(rind.id, 43, 52, 16, 18)}
            <polygon points="56,33 74,31 87,78 56,82.5" fill="${pGrad}" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>
            <polygon points="56,33 65,32 65,81 56,82.5" fill="${shade}" opacity="0.3"/>
            ${pasteDetails(rind.id, heart, 70, 59, 22, 34)}
            <path d="M21 78 Q55 86.5 89 78" fill="none" stroke="${ink}" stroke-width="2.2"/>
            ${topGarnish(heart, 53, 27)}
        </g>`;
    }

    if (shapeId === 'coeur') {
        return `<g>
            <path d="M55 84 C25 71 15 54 20 40 C24 30 39 29 55 42 C71 29 86 30 90 40 C95 54 85 71 55 84 Z" fill="${rcd}" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M55 77 C27 65 18 49 22 37 C26 28 40 27 55 39 C70 27 84 28 88 37 C92 49 83 65 55 77 Z" fill="${rGrad}" stroke="${ink}" stroke-width="2"/>
            ${rindSurfaceTexture(rind.id, 40, 48, 16, 12)}
            <path d="M55 41 C68 31 81 33 84 41 C87 50 79 63 55 73 Z" fill="${pGrad}" stroke="${ink}" stroke-width="1.8"/>
            <path d="M55 41 C63 35 72 37 74 44 C76 50 70 59 55 68 Z" fill="${shade}" opacity="0.26"/>
            ${pasteDetails(rind.id, heart, 67, 52, 20, 22)}
            <path d="M29 41 Q38 34 47 40" fill="none" stroke="#fff" stroke-width="2.2" opacity="0.58" stroke-linecap="round"/>
            ${topGarnish(heart, 42, 43)}
        </g>`;
    }

    if (shapeId === 'etoile') {
        return `<g>
            <path d="M55 24 L65 34 L80 32 L82 47 L93 58 L82 69 L79 81 L64 81 L55 88 L46 81 L31 81 L28 69 L17 58 L28 47 L30 32 L45 34 Z" fill="${rcd}" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M55 20 L64 30 L78 28 L80 42 L90 52 L80 62 L77 74 L63 74 L55 81 L47 74 L33 74 L30 62 L20 52 L30 42 L32 28 L46 30 Z" fill="${rGrad}" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>
            ${rindSurfaceTexture(rind.id, 46, 48, 22, 16)}
            <polygon points="55,50 87,52 77,74 55,81" fill="${pGrad}" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/>
            ${pasteDetails(rind.id, heart, 68, 63, 22, 20)}
            <circle cx="55" cy="50" r="14.5" fill="none" stroke="${rcd}" stroke-width="1.4" stroke-dasharray="3 2" opacity="0.55"/>
            ${topGarnish(heart, 51, 41)}
        </g>`;
    }

    if (shapeId === 'tomme') {
        // Tomme fermière : plus compacte, haute et bombée en dôme (rx=33, ry=14, H=22),
        // entamée proprement (68°, θ1=20° → θ2=88°) en vrai ordre 3D arrière → avant
        // Centre dessus bombé (55,46.5), bords (55,51), dessous (55,73) ; A(20°)=(86.0,55.8) ; B(88°)=(56.2,65.0)
        const pastePoly = 'M55 46.5 Q71 49 86 55.8 L86 77.8 L55 71.5 Z';
        return `<g>
            <defs><clipPath id="fr-cp-${uid}"><path d="${pastePoly}"/></clipPath></defs>
            <!-- Petite croûte droite visible entre 0° et 20° -->
            <path d="M86 55.8 L86 77.8 A33 14 0 0 0 88 73 C89.2 66 89.2 58 88 51 A33 14 0 0 1 86 55.8 Z" fill="${rcd}" stroke="${ink}" stroke-width="2.1" stroke-linejoin="round"/>
            <!-- Paroi intérieure coupée (pâte visible face arrière-droite) -->
            <path d="${pastePoly}" fill="${pGrad}" stroke="${ink}" stroke-width="1.9" stroke-linejoin="round"/>
            <g clip-path="url(#fr-cp-${uid})">
                <path d="M55 46.5 Q71 49 86 55.8 L86 59.8 Q71 53 55 50.5 Z" fill="${shade}" opacity="0.25"/>
                ${pasteDetails(rind.id, heart, 72, 63, 26, 20)}
            </g>
            <!-- Croûte extérieure bombée avant-gauche (180° → 88°) -->
            <path d="M22 51 C20.2 59 20.2 66 22 73 A33 14 0 0 0 56.2 87 L56.2 65 A33 14 0 0 1 22 51 Z" fill="${rcd}" stroke="${ink}" stroke-width="2.1" stroke-linejoin="round"/>
            <path d="M25 56 C25 65 37 72 53 73" fill="none" stroke="${rc}" stroke-width="2.2" opacity="0.32" stroke-linecap="round"/>
            <!-- Dessus bombé en dôme (Pac-Man 292° dessiné au-dessus des parois : zéro fuite) -->
            <path d="M55 46.5 L56.2 65 A33 14 0 1 1 86 55.8 Q71 49 55 46.5 Z" fill="${rGrad}" stroke="${ink}" stroke-width="2.1" stroke-linejoin="round"/>
            ${rindSurfaceTexture(rind.id, 46, 48, 22, 9.5)}
            <path d="M28 47 Q43 37.5 67 41.5" fill="none" stroke="#fff" stroke-width="2.1" opacity="0.48" stroke-linecap="round"/>
            ${topGarnish(heart, 44, 43)}
        </g>`;
    }

    // Grande Meule alpine (par défaut) : large meule plate (rx=40, ry=14.8, H=21)
    // avec vraie découpe en V réaliste de 72° (θ1=22° → θ2=96°) révélant les 2 faces de pâte en 3D
    // Centre dessus (54,48), dessous (54,69) ; A(22°)=(91.1,53.5) ; B(96°)=(49.8,62.7) ; droite(0°)=(94,48) ; gauche(180°)=(14,48)
    const meuleRightWall = 'M54 48 L91.1 53.5 L91.1 74.5 L54 69 Z';
    return `<g>
        <defs><clipPath id="fr-cp-${uid}"><path d="${meuleRightWall}"/></clipPath></defs>
        <!-- Petite croûte droite visible entre 0° et 22° -->
        <path d="M91.1 53.5 L91.1 74.5 A40 14.8 0 0 0 94 69 L94 48 A40 14.8 0 0 1 91.1 53.5 Z" fill="${rcd}" stroke="${ink}" stroke-width="2.1" stroke-linejoin="round"/>
        <!-- Face intérieure coupée droite (pâte lumineuse) -->
        <path d="${meuleRightWall}" fill="${pGrad}" stroke="${ink}" stroke-width="1.9" stroke-linejoin="round"/>
        <g clip-path="url(#fr-cp-${uid})">
            ${pasteDetails(rind.id, heart, 73, 61.5, 32, 20)}
        </g>
        <!-- Face intérieure coupée gauche (pâte ombrée vers le centre) -->
        <polygon points="54,48 49.8,62.7 49.8,83.7 54,69" fill="${shade}" stroke="${ink}" stroke-width="1.9" stroke-linejoin="round"/>
        <!-- Croûte extérieure courbe avant-gauche (180° → 96°) -->
        <path d="M14 48 L14 69 A40 14.8 0 0 0 49.8 83.7 L49.8 62.7 A40 14.8 0 0 1 14 48 Z" fill="${rcd}" stroke="${ink}" stroke-width="2.1" stroke-linejoin="round"/>
        <!-- Dessus de la meule (Pac-Man 286° : de B(96°) horaire jusqu'à A(22°)) -->
        <path d="M54 48 L49.8 62.7 A40 14.8 0 1 1 91.1 53.5 Z" fill="${rGrad}" stroke="${ink}" stroke-width="2.1" stroke-linejoin="round"/>
        <!-- Cercle gravé d'affinage sur le plateau supérieur -->
        <path d="M51 58.6 A33 11.2 0 1 1 85.2 52" fill="none" stroke="${rcd}" stroke-width="1.3" opacity="0.48"/>
        ${rindSurfaceTexture(rind.id, 48, 44, 28, 10)}
        <path d="M22 44 Q40 35.5 66 38.5" fill="none" stroke="#fff" stroke-width="2.2" opacity="0.48" stroke-linecap="round"/>
        ${topGarnish(heart, 45, 42)}
    </g>`;
}

function clocheOverlay(boardId) {
    if (boardId !== 'cloche') return '';
    return `<g pointer-events="none">
        <path d="M14 81 C14 23 29 13 55 13 C81 13 96 23 96 81 Z" fill="rgba(216,243,255,0.22)" stroke="#6fb0d6" stroke-width="2"/>
        <path d="M24 68 C24 33 35 22 46 19.5" fill="none" stroke="#ffffff" stroke-width="3.4" opacity="0.7" stroke-linecap="round"/>
        <path d="M84 42 C87 52 88 64 88 73" fill="none" stroke="#ffffff" stroke-width="1.8" opacity="0.45" stroke-linecap="round"/>
        <ellipse cx="55" cy="80.5" rx="40.5" ry="5.2" fill="none" stroke="#bce6ff" stroke-width="1.5" opacity="0.72"/>
        <circle cx="55" cy="10" r="5.2" fill="#dff4ff" stroke="#5391b8" stroke-width="1.8"/>
        <circle cx="53.3" cy="8.4" r="1.6" fill="#ffffff"/>
    </g>`;
}

function boardGradientStops(boardId) {
    if (boardId === 'ardoise') return '<stop offset="0%" stop-color="#69778c"/><stop offset="100%" stop-color="#434d5e"/>';
    if (boardId === 'feuille') return '<stop offset="0%" stop-color="#63b054"/><stop offset="100%" stop-color="#38752f"/>';
    if (boardId === 'or') return '<stop offset="0%" stop-color="#ffe787"/><stop offset="100%" stop-color="#d99a1c"/>';
    if (boardId === 'cloche') return '<stop offset="0%" stop-color="#a86a38"/><stop offset="100%" stop-color="#70401d"/>';
    return '<stop offset="0%" stop-color="#dea062"/><stop offset="100%" stop-color="#b5743c"/>';
}

export function fromageSvg(spec, size = 'md') {
    const uid = _svgSeq++;
    const milk = FROMAGE_MILK_BY_ID[spec?.milk] || FROMAGE_MILK_BY_ID.milk;
    const rind = FROMAGE_RIND_BY_ID[spec?.rind] || FROMAGE_RIND_BY_ID.fleurie;
    const heart = spec?.heart ? FROMAGE_HEART_BY_ID[spec.heart] || null : null;
    const shapeId = spec?.shape || 'meule';
    const boardId = (FROMAGE_BOARD_BY_ID[spec?.board] && spec.board) || 'planche';
    const seal = FROMAGE_SEAL_BY_ID[spec?.seal] || FROMAGE_SEAL_BY_ID.vallee;
    const cls = size === 'lg' ? 'fm-svg lg' : size === 'sm' ? 'fm-svg sm' : 'fm-svg';
    return `<svg class="${cls}" viewBox="0 0 110 105" aria-hidden="true">
        <defs>
            <linearGradient id="fr-r-${uid}" x1="0" y1="0" x2="0.3" y2="1">
                <stop offset="0%" stop-color="${rind.col}"/>
                <stop offset="100%" stop-color="${rind.colDark}"/>
            </linearGradient>
            <linearGradient id="fr-p-${uid}" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="${milk.paste}"/>
                <stop offset="100%" stop-color="${milk.pasteShade}"/>
            </linearGradient>
            <linearGradient id="fr-b-${uid}" x1="0" y1="0" x2="0" y2="1">
                ${boardGradientStops(boardId)}
            </linearGradient>
        </defs>
        ${prestigeGlow(spec)}
        ${boardLayer(boardId, uid)}
        ${cheeseBody(shapeId, milk, rind, heart, uid)}
        ${sealLayer(seal)}
        ${clocheOverlay(boardId)}
    </svg>`;
}
