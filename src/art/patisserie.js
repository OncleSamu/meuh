// 1.200 : Studio SVG Haute Pâtisserie — 3 architectures emblématiques (Entremets, Tarte, Pièce montée)
// Double vue « Vitrine » et « En coupe », 7 couches toutes visibles en direct sur le sprite,
// 100 % vectoriel avec gradients uniques par SVG, zéro emoji, zéro décor flottant.
import {
    PAT_BASE_BY_ID,
    PAT_CREAM_BY_ID,
    PAT_INSERT_BY_ID,
    PAT_GLAZE_COLOR_BY_ID,
} from '../data/patisserie.js';

let _patSvgSeq = 1;

// ---------------- Présentoirs artisanaux (qualité Fromagerie) ----------------
function standDefs(standId, uid) {
    if (standId === 'dore') {
        return `<linearGradient id="pat-st-${uid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fff0a8"/><stop offset="48%" stop-color="#eab83e"/><stop offset="100%" stop-color="#b57a12"/>
        </linearGradient>`;
    }
    if (standId === 'marbre') {
        return `<linearGradient id="pat-st-${uid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#f7f5f0"/><stop offset="55%" stop-color="#e3dfd6"/><stop offset="100%" stop-color="#c9c3b8"/>
        </linearGradient>`;
    }
    if (standId === 'bois') {
        return `<linearGradient id="pat-st-${uid}" x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stop-color="#d6a062"/><stop offset="52%" stop-color="#ba8044"/><stop offset="100%" stop-color="#8c5624"/>
        </linearGradient>`;
    }
    if (standId === 'pied') {
        return `<linearGradient id="pat-st-${uid}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#fffdf8"/><stop offset="55%" stop-color="#f0e7d6"/><stop offset="100%" stop-color="#cfc2ab"/>
        </linearGradient>`;
    }
    if (standId === 'cloche') {
        return `<linearGradient id="pat-st-${uid}" x1="0" y1="0" x2="1" y2="0.5">
            <stop offset="0%" stop-color="#8f552b"/><stop offset="50%" stop-color="#6b3a19"/><stop offset="100%" stop-color="#47230d"/>
        </linearGradient>
        <linearGradient id="pat-gl-${uid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.34"/>
            <stop offset="45%" stop-color="#dcf2ff" stop-opacity="0.14"/>
            <stop offset="100%" stop-color="#9cc6e0" stop-opacity="0.22"/>
        </linearGradient>`;
    }
    return `<linearGradient id="pat-st-${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff"/><stop offset="65%" stop-color="#f5efe2"/><stop offset="100%" stop-color="#dfd5c2"/>
    </linearGradient>`;
}

function standLayer(standId, uid) {
    if (standId === 'dore') {
        return `<g>
            <ellipse cx="65" cy="110" rx="52" ry="9.5" fill="#3d2608" opacity="0.26"/>
            <ellipse cx="65" cy="103" rx="52" ry="13.5" fill="#9c640c" stroke="#4f2f04" stroke-width="1.9"/>
            <ellipse cx="65" cy="100" rx="49.5" ry="11.2" fill="url(#pat-st-${uid})"/>
            <ellipse cx="65" cy="99.5" rx="42" ry="8.4" fill="#fff5cc" stroke="#c98b18" stroke-width="1.2" stroke-dasharray="3.5 2"/>
            <path d="M22 103.5 Q65 112.5 108 103.5" fill="none" stroke="#fff9df" stroke-width="1.6" opacity="0.82" stroke-linecap="round"/>
            <g transform="translate(20,101)">
                <path d="M-7.5 -3 Q-2 -6.5 0 -1 Q-4 2.5 -8.5 1 Z" fill="#c9293f" stroke="#5c101b" stroke-width="1.15"/>
                <path d="M7.5 -2 Q2 -6.5 0 -1 Q4 2.5 8.5 1 Z" fill="#de3a50" stroke="#5c101b" stroke-width="1.15"/>
                <path d="M-1 0 L-5 7.5 L-2 6 L0 2 M1 0 L4.5 7.5 L1.5 6 L0 2" fill="#ad1c30" stroke="#5c101b" stroke-width="1"/>
                <circle cx="0" cy="-1" r="2.2" fill="#ffe278" stroke="#6b4304" stroke-width="1"/>
            </g>
        </g>`;
    }
    if (standId === 'marbre') {
        return `<g>
            <ellipse cx="65" cy="110" rx="52" ry="9" fill="#23201b" opacity="0.24"/>
            <ellipse cx="65" cy="103.5" rx="51.5" ry="13" fill="#b3ada2" stroke="#5e5950" stroke-width="1.9"/>
            <ellipse cx="65" cy="100" rx="50" ry="11" fill="url(#pat-st-${uid})"/>
            <path d="M26 98 Q46 94 64 100 T104 98" fill="none" stroke="#a69f92" stroke-width="1.25" opacity="0.65" stroke-linecap="round"/>
            <path d="M36 105 Q58 100 88 106" fill="none" stroke="#c4a668" stroke-width="1.05" opacity="0.55" stroke-linecap="round"/>
            <path d="M22 96 Q44 91 68 92" fill="none" stroke="#ffffff" stroke-width="1.6" opacity="0.7" stroke-linecap="round"/>
        </g>`;
    }
    if (standId === 'bois') {
        return `<g>
            <ellipse cx="65" cy="111" rx="51" ry="9" fill="#2e1a0a" opacity="0.26"/>
            <ellipse cx="65" cy="104.5" rx="50.5" ry="12.5" fill="#6b3d19" stroke="#3b1f0a" stroke-width="2"/>
            <ellipse cx="65" cy="100" rx="49" ry="10.8" fill="url(#pat-st-${uid})" stroke="#542e11" stroke-width="1.3"/>
            <ellipse cx="65" cy="100" rx="37" ry="7.4" fill="none" stroke="#854f22" stroke-width="1" opacity="0.45"/>
            <ellipse cx="65" cy="100" rx="23" ry="4.4" fill="none" stroke="#854f22" stroke-width="0.9" opacity="0.38"/>
            <g transform="translate(104,106) rotate(22)">
                <rect x="-2" y="-1.5" width="11" height="3.2" rx="1.4" fill="#6b3a17" stroke="#2e1607" stroke-width="1"/>
                <path d="M-2 -1.2 L-13 -3 L-15 0.5 L-11 2.4 L-2 1.2 Z" fill="#e8eef5" stroke="#4c5b6e" stroke-width="1" stroke-linejoin="round"/>
            </g>
        </g>`;
    }
    if (standId === 'pied') {
        return `<g>
            <ellipse cx="65" cy="119.5" rx="26" ry="4.6" fill="#2b2114" opacity="0.22"/>
            <ellipse cx="65" cy="118" rx="24" ry="4.6" fill="#d4c7b0" stroke="#6e604b" stroke-width="1.6"/>
            <path d="M56 105 C57 111 55 115 51 117.5 L79 117.5 C75 115 73 111 74 105 Z" fill="url(#pat-st-${uid})" stroke="#6e604b" stroke-width="1.6" stroke-linejoin="round"/>
            <ellipse cx="65" cy="109" rx="9" ry="2.3" fill="#fffaf0" stroke="#998b73" stroke-width="1"/>
            <ellipse cx="65" cy="101.5" rx="51" ry="11.5" fill="#d8ccb6" stroke="#6e604b" stroke-width="1.8"/>
            <ellipse cx="65" cy="99" rx="49" ry="9.8" fill="url(#pat-st-${uid})"/>
            <ellipse cx="65" cy="98.8" rx="43" ry="7.6" fill="none" stroke="#d4a238" stroke-width="1.2" opacity="0.82"/>
        </g>`;
    }
    if (standId === 'cloche') {
        return `<g>
            <ellipse cx="65" cy="110.5" rx="51" ry="9" fill="#261408" opacity="0.28"/>
            <ellipse cx="65" cy="103.5" rx="50" ry="12.5" fill="#522b10" stroke="#2c1506" stroke-width="2"/>
            <ellipse cx="65" cy="100" rx="48" ry="10.4" fill="url(#pat-st-${uid})"/>
            <ellipse cx="65" cy="99.5" rx="44" ry="8.5" fill="none" stroke="#ebc46e" stroke-width="1.4" opacity="0.88"/>
        </g>`;
    }
    // porcelaine bord or (par défaut)
    return `<g>
        <ellipse cx="65" cy="110" rx="52" ry="9.2" fill="#3a2816" opacity="0.22"/>
        <ellipse cx="65" cy="103" rx="51.5" ry="13" fill="#d6cbb8" stroke="#7d705d" stroke-width="1.8"/>
        <ellipse cx="65" cy="100" rx="49.5" ry="11" fill="url(#pat-st-${uid})"/>
        <ellipse cx="65" cy="99.5" rx="45.5" ry="9.4" fill="none" stroke="#d9a432" stroke-width="1.5"/>
        <ellipse cx="65" cy="99.5" rx="39.5" ry="7.2" fill="none" stroke="#e6c36e" stroke-width="0.9" opacity="0.78"/>
        <path d="M26 104 Q65 111.5 104 104" fill="none" stroke="#ffffff" stroke-width="1.5" opacity="0.7" stroke-linecap="round"/>
    </g>`;
}

function clocheOverlaySvg(uid, cut) {
    if (cut) {
        // En coupe, discret contour verre arrière pour ne jamais voiler les strates
        return `<path d="M19 99 C19 36 34 14 65 14 C96 14 111 36 111 99" fill="none" stroke="#b9d9ee" stroke-width="1.4" stroke-dasharray="4 3" opacity="0.55"/>`;
    }
    return `<g>
        <path d="M17 100 C17 34 33 13 65 13 C97 13 113 34 113 100 Q65 109 17 100 Z" fill="url(#pat-gl-${uid})" stroke="#9cc1d9" stroke-width="1.7"/>
        <ellipse cx="65" cy="10.2" rx="5.2" ry="4" fill="#eef8ff" stroke="#7fa6bf" stroke-width="1.4"/>
        <circle cx="63.5" cy="9" r="1.4" fill="#ffffff"/>
        <path d="M27 84 C27 48 38 26 54 20" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" opacity="0.68"/>
        <path d="M35 88 C35 60 42 40 53 31" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity="0.4"/>
        <path d="M101 82 C101 58 96 38 87 28" fill="none" stroke="#d8f0ff" stroke-width="1.5" stroke-linecap="round" opacity="0.45"/>
    </g>`;
}

// ---------------- Décors du dessus (ancrés sur la surface exacte yAt(dx)) ----------------
function drawOneDecor(id, cx, halfW, yAt, slotIdx, compact) {
    const s = compact ? 0.88 : 1;
    // Si 2 décors sont posés ensemble, on décale légèrement le 2e pour qu'aucun ne recouvre l'autre
    const spread = slotIdx === 0 ? 1 : 0.72;
    const hw = Math.max(12, halfW * spread);

    if (id === 'fruits') {
        const pts = slotIdx === 0 ? [-0.62, 0, 0.62] : [-0.42, 0.42];
        return pts
            .map((f, i) => {
                const dx = f * hw;
                const x = cx + dx;
                const y = yAt(dx) - 2.2 * s;
                const r = (i === 1 ? 5.2 : 4.5) * s;
                const fill = i === 1 ? '#dc2c44' : i === 0 ? '#b81d4e' : '#3e3085';
                const stroke = i === 2 ? '#1e154a' : '#5e0c1e';
                return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})">
                    <ellipse cx="0" cy="${(r * 0.75).toFixed(1)}" rx="${(r * 0.95).toFixed(1)}" ry="${(r * 0.35).toFixed(1)}" fill="#2a1208" opacity="0.22"/>
                    <path d="M${(-r * 0.85).toFixed(1)} ${(-r * 0.5).toFixed(1)} Q${(-r * 0.2).toFixed(1)} ${(-r * 1.4).toFixed(1)} 0 ${(-r * 0.6).toFixed(1)} Q${(r * 0.35).toFixed(1)} ${(-r * 1.35).toFixed(1)} ${(r * 0.9).toFixed(1)} ${(-r * 0.45).toFixed(1)} Z" fill="#3f8232" stroke="#1e4716" stroke-width="0.8"/>
                    <circle cx="0" cy="0" r="${r.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="1.15"/>
                    <circle cx="${(-r * 0.34).toFixed(1)}" cy="${(-r * 0.34).toFixed(1)}" r="${(r * 0.28).toFixed(1)}" fill="#ffffff" opacity="0.72"/>
                </g>`;
            })
            .join('');
    }
    if (id === 'macarons') {
        const items = [
            [-0.46, '#ef9bb2', '#b8506e', '#fff7e6', -14],
            [0.46, '#96cc6e', '#517d31', '#fff5dc', 14],
        ];
        return items
            .map(([f, c1, c2, mid, rot]) => {
                const dx = f * hw;
                const x = cx + dx;
                const y = yAt(dx) - 3.6 * s;
                return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rot}) scale(${s})">
                    <ellipse cx="0" cy="4.4" rx="7.2" ry="2.2" fill="#2a1408" opacity="0.22"/>
                    <ellipse cx="0" cy="2.6" rx="7.4" ry="3.1" fill="${c1}" stroke="${c2}" stroke-width="1.15"/>
                    <rect x="-7" y="-0.6" width="14" height="2.8" rx="1.2" fill="${mid}" stroke="${c2}" stroke-width="0.7"/>
                    <ellipse cx="0" cy="-2.2" rx="7.4" ry="3.2" fill="${c1}" stroke="${c2}" stroke-width="1.15"/>
                    <path d="M-4.2 -3.3 Q0 -4.8 4.2 -3.3" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.65" stroke-linecap="round"/>
                </g>`;
            })
            .join('');
    }
    if (id === 'copeaux') {
        const x = cx + (slotIdx === 0 ? 0 : 4);
        const y = yAt(0);
        return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${s})">
            <path d="M${(-hw * 0.6).toFixed(1)} 1 C${(-hw * 0.3).toFixed(1)} -9 ${(hw * 0.22).toFixed(1)} -10 ${(hw * 0.56).toFixed(1)} 0" fill="none" stroke="#36180d" stroke-width="4.4" stroke-linecap="round"/>
            <path d="M${(-hw * 0.6).toFixed(1)} 1 C${(-hw * 0.3).toFixed(1)} -9 ${(hw * 0.22).toFixed(1)} -10 ${(hw * 0.56).toFixed(1)} 0" fill="none" stroke="#6e3a24" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M${(-hw * 0.32).toFixed(1)} 2 C0 -7 ${(hw * 0.28).toFixed(1)} -5 ${(hw * 0.42).toFixed(1)} 2" fill="none" stroke="#4d2515" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M${(-hw * 0.28).toFixed(1)} 0.5 C-2 -5.5 ${(hw * 0.18).toFixed(1)} -4.5 ${(hw * 0.32).toFixed(1)} 0.5" fill="none" stroke="#a66848" stroke-width="1.1" opacity="0.75" stroke-linecap="round"/>
        </g>`;
    }
    if (id === 'feuilleOr') {
        const y0 = yAt(0);
        const yL = yAt(-hw * 0.42);
        const yR = yAt(hw * 0.44);
        return `<g>
            <polygon points="${(cx - 7.5 * s).toFixed(1)},${(y0 + 1).toFixed(1)} ${(cx - 1.5 * s).toFixed(1)},${(y0 - 9.5 * s).toFixed(1)} ${(cx + 7.5 * s).toFixed(1)},${(y0 - 2.5 * s).toFixed(1)} ${(cx + 2.5 * s).toFixed(1)},${(y0 + 2.5 * s).toFixed(1)}" fill="#f7ce46" stroke="#99680b" stroke-width="1.15" stroke-linejoin="round"/>
            <polygon points="${(cx - 4.5 * s).toFixed(1)},${(y0 - 1.5 * s).toFixed(1)} ${(cx - 1 * s).toFixed(1)},${(y0 - 7.2 * s).toFixed(1)} ${(cx + 3.8 * s).toFixed(1)},${(y0 - 2.6 * s).toFixed(1)}" fill="#fff4b3" opacity="0.78"/>
            <polygon points="${(cx + hw * 0.44 - 3).toFixed(1)},${(yR + 1).toFixed(1)} ${(cx + hw * 0.44).toFixed(1)},${(yR - 3).toFixed(1)} ${(cx + hw * 0.44 + 3.5).toFixed(1)},${(yR + 0.5).toFixed(1)}" fill="#f7ce46" stroke="#99680b" stroke-width="0.8"/>
            <polygon points="${(cx - hw * 0.42 - 2.5).toFixed(1)},${(yL + 1).toFixed(1)} ${(cx - hw * 0.42 + 0.5).toFixed(1)},${(yL - 2.5).toFixed(1)} ${(cx - hw * 0.42 + 3).toFixed(1)},${(yL + 1.2).toFixed(1)}" fill="#ffe680" stroke="#99680b" stroke-width="0.8"/>
        </g>`;
    }
    if (id === 'rosaces') {
        const pts = [-0.66, -0.22, 0.22, 0.66];
        return pts
            .map(f => {
                const dx = f * hw;
                const x = cx + dx;
                const y = yAt(dx);
                return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${s})">
                    <path d="M-5.5 2 C-5.5 -2.5 -2.5 -4.5 0 -8.5 C2.5 -4.5 5.5 -2.5 5.5 2 Q0 4.2 -5.5 2 Z" fill="#fffaf0" stroke="#bfa986" stroke-width="1.15" stroke-linejoin="round"/>
                    <path d="M-3 1.4 Q0 -4.8 3 1.4 M0 -7.2 L0 2.2" fill="none" stroke="#dfd0b4" stroke-width="0.95" stroke-linecap="round"/>
                </g>`;
            })
            .join('');
    }
    if (id === 'choux') {
        const pts = slotIdx === 0 ? [-0.56, 0, 0.56] : [-0.42, 0.42];
        return pts
            .map((f, i) => {
                const dx = f * hw;
                const x = cx + dx;
                const y = yAt(dx) - (i === 1 ? 4.2 : 3.2) * s;
                const r = (i === 1 ? 5.8 : 5.1) * s;
                return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})">
                    <ellipse cx="0" cy="${(r * 0.72).toFixed(1)}" rx="${(r * 0.9).toFixed(1)}" ry="${(r * 0.32).toFixed(1)}" fill="#3b1f09" opacity="0.24"/>
                    <circle cx="0" cy="0" r="${r.toFixed(1)}" fill="#e3ae62" stroke="#7d4a18" stroke-width="1.2"/>
                    <path d="M${(-r * 0.84).toFixed(1)} ${(-r * 0.22).toFixed(1)} Q0 ${(-r * 1.2).toFixed(1)} ${(r * 0.84).toFixed(1)} ${(-r * 0.22).toFixed(1)} Q0 ${(r * 0.12).toFixed(1)} ${(-r * 0.84).toFixed(1)} ${(-r * 0.22).toFixed(1)} Z" fill="#b85912" stroke="#6e3006" stroke-width="0.8"/>
                    <path d="M${(-r * 0.35).toFixed(1)} ${(-r * 0.52).toFixed(1)} Q0 ${(-r * 0.78).toFixed(1)} ${(r * 0.32).toFixed(1)} ${(-r * 0.5).toFixed(1)}" fill="none" stroke="#ffd89e" stroke-width="1.15" opacity="0.75" stroke-linecap="round"/>
                </g>`;
            })
            .join('');
    }
    if (id === 'fleurs') {
        const pts = [-0.4, 0.4];
        return pts
            .map((f, idx) => {
                const dx = f * hw;
                const x = cx + dx;
                const y = yAt(dx) - 2 * s;
                return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${idx === 0 ? -10 : 10}) scale(${s})">
                    <path d="M-7 2 Q0 -1 7 -2.5" fill="none" stroke="#477336" stroke-width="1.4" stroke-linecap="round"/>
                    <circle cx="-3.5" cy="-0.8" r="2.9" fill="#9a6fd1" stroke="#533282" stroke-width="0.85"/>
                    <circle cx="0.5" cy="-3.4" r="3" fill="#ba94eb" stroke="#533282" stroke-width="0.85"/>
                    <circle cx="4" cy="-1.2" r="2.7" fill="#8256bd" stroke="#533282" stroke-width="0.85"/>
                    <circle cx="0.5" cy="-0.5" r="1.3" fill="#ffe785"/>
                </g>`;
            })
            .join('');
    }
    if (id === 'epices') {
        const y0 = yAt(0);
        return `<g transform="translate(${cx},${y0.toFixed(1)}) scale(${s})">
            <path d="M-11 1.5 Q-4 -6.5 3 -0.5 M-6 2.5 Q1 -5.5 9 0.5 M-2 2 Q5 -5 12 1" fill="none" stroke="#d94216" stroke-width="2" stroke-linecap="round"/>
            <path d="M-9 0.5 Q-3 -5 2 -0.5 M-4 1.8 Q2 -4 8 0.5" fill="none" stroke="#ff9640" stroke-width="0.9" stroke-linecap="round" opacity="0.85"/>
        </g>`;
    }
    return '';
}

function decorsSvg(decors, cx, halfW, yAt, compact) {
    if (!decors || !decors.length) return '';
    return decors
        .slice(0, 2)
        .map((id, i) => drawOneDecor(id, cx, halfW, yAt, i, compact))
        .join('');
}

// ---------------- Petits éléments 3D réutilisables (perles de crème, inserts, effets glaçage) ----------------
function creamPearlsArc(cx, y, rx, count, cream, r = 3.1) {
    let out = '';
    for (let i = 0; i < count; i++) {
        const t = count === 1 ? 0.5 : i / (count - 1);
        const ang = Math.PI * 0.1 + t * Math.PI * 0.8; // arc avant uniquement (de droite à gauche)
        const px = cx + Math.cos(ang) * rx;
        const py = y + Math.sin(ang) * (rx * 0.24);
        out += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r}" fill="${cream.col}" stroke="${cream.colDark}" stroke-width="0.95"/>
            <circle cx="${(px - r * 0.32).toFixed(1)}" cy="${(py - r * 0.32).toFixed(1)}" r="${(r * 0.3).toFixed(1)}" fill="#ffffff" opacity="0.58"/>`;
    }
    return out;
}

function veloursDots(x, y, w, h, shine, clipId, count = 18) {
    let dots = `<g clip-path="url(#${clipId})">`;
    for (let i = 0; i < count; i++) {
        const fx = ((i * 29 + 11) % 86) / 100 + 0.07;
        const fy = ((i * 43 + 7) % 82) / 100 + 0.09;
        const dx = x + w * fx;
        const dy = y + h * fy;
        dots += `<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="${i % 3 === 0 ? 1.1 : 0.8}" fill="${shine}" opacity="${i % 2 === 0 ? 0.45 : 0.3}"/>`;
    }
    dots += '</g>';
    return dots;
}

function dripOverlay(x, y, w, h, ry, glz) {
    const n = Math.max(4, Math.round(w / 12));
    const step = w / n;
    let p = `M${x} ${y} A${(w / 2).toFixed(1)} ${ry} 0 0 1 ${x + w} ${y} L${x + w} ${y + 6}`;
    const hiDots = [];
    for (let i = n; i >= 1; i--) {
        const tipX = x + (i - 0.5) * step;
        const drop = Math.min(h - 7, 10 + ((i * 7 + Math.round(w)) % 13));
        const baseY = y + ry * 0.45 + 4;
        const tipY = y + ry * 0.45 + drop;
        p += ` Q${(tipX + step * 0.24).toFixed(1)} ${baseY.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)} Q${(tipX - step * 0.24).toFixed(1)} ${baseY.toFixed(1)} ${(x + (i - 1) * step).toFixed(1)} ${baseY.toFixed(1)}`;
        hiDots.push(`<circle cx="${(tipX - 1.1).toFixed(1)}" cy="${(tipY - 2.3).toFixed(1)}" r="1.05" fill="${glz.shine}" opacity="0.72"/>`);
    }
    p += ' Z';
    return `<path d="${p}" fill="${glz.fill}" stroke="${glz.dark}" stroke-width="1.25" stroke-linejoin="round"/>${hiDots.join('')}`;
}

function meringueCrown(cx, y, rx, peaks, ry = 5) {
    let out = '';
    for (let i = 0; i < peaks; i++) {
        const t = (i + 0.5) / peaks;
        const dx = (t - 0.5) * (rx * 1.88);
        const px = cx + dx;
        const curve = Math.cos(((t - 0.5) * Math.PI) / 1.15);
        const py = y + 2 - curve * ry * 0.35;
        const w = (rx * 2) / peaks * 0.56;
        const h = 9.5 + curve * 3.5;
        out += `<path d="M${(px - w).toFixed(1)} ${(py + 2).toFixed(1)} Q${px.toFixed(1)} ${(py - h).toFixed(1)} ${(px + w).toFixed(1)} ${(py + 2).toFixed(1)} Q${px.toFixed(1)} ${(py + 4).toFixed(1)} ${(px - w).toFixed(1)} ${(py + 2).toFixed(1)} Z" fill="#fffaf0" stroke="#c9b18a" stroke-width="1.15"/>
            <path d="M${(px - w * 0.38).toFixed(1)} ${(py - h * 0.26).toFixed(1)} Q${px.toFixed(1)} ${(py - h * 0.88).toFixed(1)} ${(px + w * 0.38).toFixed(1)} ${(py - h * 0.26).toFixed(1)}" fill="none" stroke="#c47a27" stroke-width="1.8" stroke-linecap="round" opacity="0.88"/>`;
    }
    return out;
}

function cutGlazeAccent(style, glz, cx, topY, rx, ry) {
    if (style === 'miroir') {
        return `<path d="M${(cx - rx * 0.62).toFixed(1)} ${(topY - ry * 0.25).toFixed(1)} Q${(cx - rx * 0.1).toFixed(1)} ${(topY - ry * 0.78).toFixed(1)} ${(cx + rx * 0.38).toFixed(1)} ${(topY - ry * 0.42).toFixed(1)}" fill="none" stroke="${glz.shine}" stroke-width="2.2" stroke-linecap="round" opacity="0.78"/>`;
    }
    if (style === 'velours') {
        const pts = [-0.55, -0.28, 0, 0.28, 0.55];
        return `<g fill="${glz.shine}" opacity="0.55">${pts
            .map((f, i) => `<circle cx="${(cx + f * rx).toFixed(1)}" cy="${(topY + (i % 2 === 0 ? -ry * 0.25 : ry * 0.2)).toFixed(1)}" r="1"/>`)
            .join('')}</g>`;
    }
    if (style === 'drip') {
        const lx = cx - rx;
        const rx2 = cx + rx;
        return `<path d="M${lx.toFixed(1)} ${topY} Q${(lx + 4).toFixed(1)} ${topY + 12} ${(lx + 7).toFixed(1)} ${topY + 3} M${rx2.toFixed(1)} ${topY} Q${(rx2 - 4).toFixed(1)} ${topY + 11} ${(rx2 - 7).toFixed(1)} ${topY + 3}" fill="none" stroke="${glz.dark}" stroke-width="2.6" stroke-linecap="round"/>`;
    }
    return '';
}

// ---------------- Architecture 1 : Entremets Royal (3D cylindre haute couture) ----------------
function renderEntremet({ uid, base, cream, ins1, ins2, glz, style, cut }) {
    const cx = 65;
    const x = 26;
    const w = 78;
    const rx = 39;
    const topY = 50;
    const botY = 98;
    const h = botY - topY;
    const ry = 10;

    if (cut) {
        // Vue En Coupe 3D : toutes les strates nettes avec perspective supérieure
        const baseH = 11;
        const shell = style === 'naked' ? 0 : 4;
        const ix = x + shell;
        const iw = w - shell * 2;
        const iy = topY + shell;
        const ih = h - shell;
        let out = '';
        // Coque extérieure de glaçage en coupe
        if (style !== 'naked') {
            out += `<path d="M${x} ${topY} A${rx} ${ry} 0 0 1 ${x + w} ${topY} L${x + w} ${botY} A${rx} 7 0 0 1 ${x} ${botY} Z" fill="url(#pat-gz-${uid})" stroke="${glz.dark}" stroke-width="1.6"/>`;
        }
        // Tranche frontale (crème principale)
        out += `<rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="3" fill="${cream.col}" stroke="${cream.colDark}" stroke-width="1.25"/>`;
        // Biscuit de base (épais, texturé)
        out += `<rect x="${ix}" y="${botY - baseH}" width="${iw}" height="${baseH}" rx="2" fill="${base.col}" stroke="${base.colDark}" stroke-width="1.15"/>`;
        out += `<g fill="${base.colDark}" opacity="0.45"><circle cx="${ix + 10}" cy="${botY - 5.5}" r="1.1"/><circle cx="${ix + 24}" cy="${botY - 4.5}" r="1.2"/><circle cx="${ix + 38}" cy="${botY - 6}" r="1.1"/><circle cx="${ix + 54}" cy="${botY - 5}" r="1.2"/><circle cx="${ix + iw - 9}" cy="${botY - 6}" r="1"/></g>`;
        // Insert 1 (bande gourmande centrale)
        if (ins1) {
            const y1 = iy + Math.round((ih - baseH) * 0.56);
            out += `<rect x="${ix + 3}" y="${y1}" width="${iw - 6}" height="8.5" rx="3" fill="${ins1.col}" stroke="${ins1.colDark}" stroke-width="0.9"/>`;
            out += `<path d="M${ix + 8} ${y1 + 2.5} L${ix + iw - 12} ${y1 + 2.5}" stroke="#ffffff" stroke-width="1" opacity="0.35" stroke-linecap="round"/>`;
        }
        // Insert 2 (seconde bande distincte au-dessus)
        if (ins2) {
            const y2 = iy + Math.round((ih - baseH) * 0.22);
            out += `<rect x="${ix + 5}" y="${y2}" width="${iw - 10}" height="7.5" rx="3" fill="${ins2.col}" stroke="${ins2.colDark}" stroke-width="0.9"/>`;
            out += `<path d="M${ix + 10} ${y2 + 2.2} L${ix + iw - 14} ${y2 + 2.2}" stroke="#ffffff" stroke-width="1" opacity="0.35" stroke-linecap="round"/>`;
        }
        // Tranche supérieure visible en perspective + finition du style de glaçage
        out += `<ellipse cx="${cx}" cy="${topY}" rx="${rx - 1}" ry="${ry - 1.5}" fill="${style === 'naked' ? glz.fill : `url(#pat-gzt-${uid})`}" stroke="${glz.dark}" stroke-width="1.35"/>`;
        out += cutGlazeAccent(style, glz, cx, topY, rx - 3, ry - 2);
        if (style === 'meringue') {
            out += meringueCrown(cx, topY, rx - 3, 6, 4);
        }
        // Reflet net de coupe au couteau
        out += `<line x1="${ix + 3}" y1="${iy + 3}" x2="${ix + 3}" y2="${botY - 3}" stroke="#ffffff" stroke-width="1.4" opacity="0.45"/>`;
        return {
            svg: out,
            halfW: 30,
            yAt: dx => topY + (dx / 38) * (dx / 38) * 2.5,
        };
    }

    // Vue Vitrine 3D : TOUTES les couches sont lisibles d'un coup d'œil !
    const clipId = `pat-cl-${uid}`;
    const bodyPath = `M${x} ${topY} L${x} ${botY - 5} A${rx} 8.5 0 0 0 ${x + w} ${botY - 5} L${x + w} ${topY} Z`;
    let out = `<defs><clipPath id="${clipId}"><path d="${bodyPath}"/><ellipse cx="${cx}" cy="${topY}" rx="${rx}" ry="${ry}"/></clipPath></defs>`;

    if (style === 'naked') {
        // Naked cake : strates de crème, biscuit et inserts directement exposées sur les flancs !
        out += `<path d="${bodyPath}" fill="${cream.col}" stroke="${cream.colDark}" stroke-width="1.6"/>`;
        // Strate biscuit milieu + socle biscuit bas
        out += `<path d="M${x + 1} ${botY - 12} A${rx} 8 0 0 0 ${x + w - 1} ${botY - 12} L${x + w - 1} ${botY - 5} A${rx} 8.5 0 0 1 ${x + 1} ${botY - 5} Z" fill="${base.col}" stroke="${base.colDark}" stroke-width="1.1"/>`;
        if (ins1) {
            out += `<path d="M${x + 1} ${topY + 26} A${rx} 7.5 0 0 0 ${x + w - 1} ${topY + 26} L${x + w - 1} ${topY + 32} A${rx} 7.5 0 0 1 ${x + 1} ${topY + 32} Z" fill="${ins1.col}" opacity="0.92"/>`;
        }
        if (ins2) {
            out += `<path d="M${x + 1} ${topY + 13} A${rx} 7 0 0 0 ${x + w - 1} ${topY + 13} L${x + w - 1} ${topY + 18.5} A${rx} 7 0 0 1 ${x + 1} ${topY + 18.5} Z" fill="${ins2.col}" opacity="0.92"/>`;
        }
        // Effet spatule crème semi-transparent
        out += `<path d="M${x + 6} ${topY + 8} Q${cx} ${topY + 14} ${x + w - 8} ${topY + 9}" fill="none" stroke="#ffffff" stroke-width="1.8" opacity="0.32"/>`;
        // Disque supérieur glacé
        out += `<ellipse cx="${cx}" cy="${topY}" rx="${rx}" ry="${ry}" fill="url(#pat-gzt-${uid})" stroke="${glz.dark}" stroke-width="1.5"/>`;
    } else if (style === 'drip') {
        // Drip cake : flancs crème bien visibles + coulées brillantes de glaçage
        out += `<path d="${bodyPath}" fill="${cream.col}" stroke="${cream.colDark}" stroke-width="1.6"/>`;
        // Socle biscuit visible en bas
        out += `<path d="M${x + 0.5} ${botY - 10} A${rx} 8 0 0 0 ${x + w - 0.5} ${botY - 10} L${x + w - 0.5} ${botY - 4} A${rx} 8.5 0 0 1 ${x + 0.5} ${botY - 4} Z" fill="${base.col}" stroke="${base.colDark}" stroke-width="1.2"/>`;
        // Nappage supérieur + coulées 3D
        out += dripOverlay(x, topY, w, h - 10, ry, glz);
        out += `<ellipse cx="${cx}" cy="${topY}" rx="${rx}" ry="${ry}" fill="url(#pat-gzt-${uid})" stroke="${glz.dark}" stroke-width="1.4"/>`;
    } else {
        // Miroir / Velours / Meringué : cylindre glacé 3D + socle biscuit net
        out += `<path d="${bodyPath}" fill="url(#pat-gz-${uid})" stroke="${glz.dark}" stroke-width="1.6"/>`;
        // Socle biscuit clairement visible autour de la base
        out += `<path d="M${x - 1} ${botY - 9.5} A${rx + 1} 8.2 0 0 0 ${x + w + 1} ${botY - 9.5} L${x + w + 1} ${botY - 3.5} A${rx + 1} 8.8 0 0 1 ${x - 1} ${botY - 3.5} Z" fill="${base.col}" stroke="${base.colDark}" stroke-width="1.35"/>`;
        out += `<g fill="${base.colDark}" opacity="0.42"><circle cx="${x + 12}" cy="${botY - 1.5}" r="1"/><circle cx="${x + 28}" cy="${botY + 1.5}" r="1.1"/><circle cx="${x + 48}" cy="${botY + 1.8}" r="1"/><circle cx="${x + 65}" cy="${botY - 1}" r="1.1"/></g>`;
        // Plateau supérieur glacé
        out += `<ellipse cx="${cx}" cy="${topY}" rx="${rx}" ry="${ry}" fill="url(#pat-gzt-${uid})" stroke="${glz.dark}" stroke-width="1.45"/>`;
        if (style === 'miroir') {
            out += `<path d="M${x + 11} ${topY - 2.5} Q${cx - 6} ${topY - 8.2} ${cx + 12} ${topY - 5.2}" fill="none" stroke="${glz.shine}" stroke-width="2.6" stroke-linecap="round" opacity="0.72"/>`;
            out += `<path d="M${x + 10} ${topY + 11} L${x + 10} ${botY - 15}" stroke="${glz.shine}" stroke-width="3.2" stroke-linecap="round" opacity="0.34"/>`;
        } else if (style === 'velours') {
            out += veloursDots(x, topY - ry, w, h + ry, glz.shine, clipId, 20);
        }
    }

    // Collerette de perles de CRÈME sur le rebord avant (rend la crème toujours visible en Vitrine !)
    if (style !== 'naked') {
        out += creamPearlsArc(cx, botY - 11.5, rx - 1.5, 9, cream, 3.0);
    }

    // INSERTS visibles en Vitrine : anneaux de coulis / gelée bijou sur le dessus !
    if (ins1) {
        out += `<ellipse cx="${cx}" cy="${topY}" rx="${rx - 10}" ry="${ry - 3.2}" fill="none" stroke="${ins1.col}" stroke-width="3.2" opacity="0.92"/>`;
        out += `<ellipse cx="${cx}" cy="${topY}" rx="${rx - 10}" ry="${ry - 3.2}" fill="none" stroke="${ins1.colDark}" stroke-width="0.9" opacity="0.5"/>`;
    }
    if (ins2) {
        out += `<ellipse cx="${cx}" cy="${topY}" rx="${rx - 19}" ry="${ry - 5.6}" fill="${ins2.col}" stroke="${ins2.colDark}" stroke-width="1" opacity="0.92"/>`;
        out += `<path d="M${cx - 10} ${topY - 1.5} Q${cx} ${topY - 3.6} ${cx + 9} ${topY - 1.5}" fill="none" stroke="#ffffff" stroke-width="1.1" opacity="0.45" stroke-linecap="round"/>`;
    }

    if (style === 'meringue') {
        out += meringueCrown(cx, topY, rx - 3, 6, 5);
    }

    return {
        svg: out,
        halfW: 30,
        yAt: dx => (style === 'meringue' ? topY - 4 : topY) + (dx / 38) * (dx / 38) * 3,
    };
}

// ---------------- Architecture 2 : Tarte Haute Couture (pâte cannelée + dôme sculpté) ----------------
function renderTarte({ uid, base, cream, ins1, ins2, glz, style, cut }) {
    const cx = 65;
    const x = 22;
    const w = 86;
    const rx = 43;
    const rimY = 76;
    const botY = 99;

    if (cut) {
        // Vue En Coupe : fond de tarte cannelé en U + crème + 1 ou 2 inserts + dôme glacé !
        let out = '';
        // Dôme glacé en coupe (au-dessus du bord)
        if (style !== 'naked') {
            out += `<path d="M${x + 6} ${rimY} Q${cx} 47 ${x + w - 6} ${rimY} Z" fill="url(#pat-gz-${uid})" stroke="${glz.dark}" stroke-width="1.5"/>`;
            out += `<path d="M${x + 11} ${rimY} Q${cx} 54 ${x + w - 11} ${rimY} Z" fill="${cream.col}" stroke="${cream.colDark}" stroke-width="1.1"/>`;
        } else {
            out += `<path d="M${x + 8} ${rimY} Q${cx} 53 ${x + w - 8} ${rimY} Z" fill="${cream.col}" stroke="${cream.colDark}" stroke-width="1.25"/>`;
        }
        // Coque de pâte sablée extérieure (U épais)
        out += `<path d="M${x} ${rimY} L${x + 6} ${botY} A${rx - 6} 6.5 0 0 0 ${x + w - 6} ${botY} L${x + w} ${rimY} Z" fill="${base.col}" stroke="${base.colDark}" stroke-width="1.7" stroke-linejoin="round"/>`;
        // Garniture crème dans le fond de tarte
        out += `<path d="M${x + 8} ${rimY} L${x + 12} ${botY - 6} L${x + w - 12} ${botY - 6} L${x + w - 8} ${rimY} Z" fill="${cream.col}" stroke="${cream.colDark}" stroke-width="1"/>`;
        // Insert 1 (couche dans le fond de tarte)
        if (ins1) {
            out += `<rect x="${x + 11}" y="${rimY + 4}" width="${w - 22}" height="7.5" rx="3" fill="${ins1.col}" stroke="${ins1.colDark}" stroke-width="0.9"/>`;
        }
        // Insert 2 (cœur fruité au centre du dôme)
        if (ins2) {
            out += `<ellipse cx="${cx}" cy="${rimY - 5}" rx="22" ry="4.5" fill="${ins2.col}" stroke="${ins2.colDark}" stroke-width="0.9"/>`;
        }
        if (style === 'meringue') {
            out += meringueCrown(cx, rimY - 7, 30, 5, 7);
        } else if (style === 'drip') {
            out += `<path d="M${cx - 24} ${rimY - 5} Q${cx - 16} ${rimY + 2} ${cx - 10} ${rimY - 6} Q${cx} ${rimY + 4} ${cx + 10} ${rimY - 6} Q${cx + 16} ${rimY + 2} ${cx + 24} ${rimY - 5}" fill="none" stroke="${glz.dark}" stroke-width="2.4" stroke-linecap="round"/>`;
        } else {
            out += cutGlazeAccent(style, glz, cx, rimY - 12, 20, 4.5);
        }
        // Trait net de coupe
        out += `<line x1="${x + 9}" y1="${rimY + 1}" x2="${x + 12}" y2="${botY - 5}" stroke="#ffffff" stroke-width="1.2" opacity="0.45"/>`;
        return {
            svg: out,
            halfW: 22,
            // la surface exacte du dôme coupé, pour que le décor soit posé dessus
            yAt: dx => (style === 'naked' ? 64.5 + 11.5 * (dx / 35) ** 2 : 61.5 + 14.5 * (dx / 37) ** 2),
        };
    }

    // Vue Vitrine 3D : Fond sablé cannelé + collerette de crème + dôme glacé + rubans d'inserts
    const clipId = `pat-tcl-${uid}`;
    const domePath = `M${x + 6} ${rimY} C${x + 8} 51 ${x + w - 8} 51 ${x + w - 6} ${rimY} Z`;
    let out = `<defs><clipPath id="${clipId}"><path d="${domePath}"/></clipPath></defs>`;

    // 1. Dôme supérieur (selon le style de glaçage)
    if (style === 'naked') {
        out += `<path d="${domePath}" fill="${cream.col}" stroke="${cream.colDark}" stroke-width="1.5"/>`;
        // Couronne de glaçage brillant au sommet du naked tart
        out += `<ellipse cx="${cx}" cy="66" rx="25" ry="6.5" fill="url(#pat-gzt-${uid})" stroke="${glz.dark}" stroke-width="1.15" opacity="0.92"/>`;
    } else if (style === 'drip') {
        out += `<path d="${domePath}" fill="${cream.col}" stroke="${cream.colDark}" stroke-width="1.5"/>`;
        // Calotte glacée + coulées sur le dôme
        out += `<path d="M${x + 10} 69 C${x + 14} 52 ${x + w - 14} 52 ${x + w - 10} 69 Q${cx + 22} 75 ${cx + 15} 70 Q${cx + 8} 77 ${cx} 71 Q${cx - 8} 77 ${cx - 16} 70 Q${cx - 24} 75 ${x + 10} 69 Z" fill="url(#pat-gz-${uid})" stroke="${glz.dark}" stroke-width="1.25"/>`;
        out += `<circle cx="${cx - 15}" cy="71.5" r="1" fill="${glz.shine}" opacity="0.72"/><circle cx="${cx}" cy="72.5" r="1.1" fill="${glz.shine}" opacity="0.75"/><circle cx="${cx + 15}" cy="71.5" r="1" fill="${glz.shine}" opacity="0.72"/>`;
    } else {
        out += `<path d="${domePath}" fill="url(#pat-gz-${uid})" stroke="${glz.dark}" stroke-width="1.55"/>`;
        if (style === 'miroir') {
            out += `<path d="M${x + 19} 68 Q${cx - 10} 56 ${cx + 10} 59" fill="none" stroke="${glz.shine}" stroke-width="2.8" stroke-linecap="round" opacity="0.72"/>`;
        } else if (style === 'velours') {
            out += veloursDots(x + 8, 54, w - 16, 22, glz.shine, clipId, 16);
        }
    }

    // 2. Inserts visibles en Vitrine sur le dôme (rubans bijou qui épousent le galbe du dôme !)
    if (ins1) {
        out += `<path d="M${x + 12} 72 Q${cx} 65 ${x + w - 12} 72" fill="none" stroke="${ins1.col}" stroke-width="4" stroke-linecap="round" opacity="0.94"/>`;
        out += `<path d="M${x + 14} 71.2 Q${cx} 64.5 ${x + w - 14} 71.2" fill="none" stroke="#ffffff" stroke-width="0.9" opacity="0.45" stroke-linecap="round"/>`;
    }
    if (ins2) {
        out += `<path d="M${x + 21} 64.5 Q${cx} 59 ${x + w - 21} 64.5" fill="none" stroke="${ins2.col}" stroke-width="3.4" stroke-linecap="round" opacity="0.94"/>`;
    }

    if (style === 'meringue') {
        out += meringueCrown(cx, 69, 31, 5, 8);
    }

    // 3. Fond de tarte sablé cannelé 3D (base biscuit)
    out += `<path d="M${x} ${rimY} L${x + 6} ${botY - 3} A${rx - 6} 7.5 0 0 0 ${x + w - 6} ${botY - 3} L${x + w} ${rimY} A${rx} 6 0 0 1 ${x} ${rimY} Z" fill="${base.col}" stroke="${base.colDark}" stroke-width="1.7" stroke-linejoin="round"/>`;
    // Cannelures sculptées du bord sablé
    const flutes = 9;
    for (let k = 0; k <= flutes; k++) {
        const t = k / flutes;
        const fx = x + 3 + (w - 6) * t;
        const bx = x + 8 + (w - 16) * t;
        const yOff = Math.sin(t * Math.PI) * 5.2;
        out += `<line x1="${fx.toFixed(1)}" y1="${(rimY + yOff * 0.7).toFixed(1)}" x2="${bx.toFixed(1)}" y2="${(botY - 2 + yOff * 0.8).toFixed(1)}" stroke="${base.colDark}" stroke-width="1.15" opacity="0.52" stroke-linecap="round"/>`;
    }
    // Rebord supérieur sablé lumineux
    out += `<path d="M${x + 1} ${rimY} A${rx} 6.2 0 0 0 ${x + w - 1} ${rimY}" fill="none" stroke="#fff3d4" stroke-width="1.3" opacity="0.55"/>`;

    // 4. Perles de CRÈME pochées tout autour de la bordure de tarte (crème toujours visible en Vitrine !)
    out += creamPearlsArc(cx, rimY - 1.5, rx - 4, 9, cream, 2.8);

    return {
        svg: out,
        halfW: 22,
        yAt: dx => (style === 'meringue' ? 54 : 58) + (dx / 28) * (dx / 28) * 10,
    };
}

// ---------------- Architecture 3 : Pièce Montée 3 Étages ----------------
function renderPieceMontee({ uid, base, cream, ins1, ins2, glz, style, cut }) {
    const cx = 65;
    const tiers = [
        { w: 80, topY: 75, botY: 98, ry: 7.5 },
        { w: 58, topY: 53, botY: 76, ry: 6.2 },
        { w: 38, topY: 33, botY: 54, ry: 5.0 },
    ];
    let out = '';

    if (cut) {
        // Coupe architecturale 3 étages : toutes les strates de chaque étage visibles !
        for (const t of tiers) {
            const x = cx - t.w / 2;
            const h = t.botY - t.topY;
            const shell = style === 'naked' ? 0 : 3;
            const baseH = 5.5;
            if (style !== 'naked') {
                out += `<rect x="${x}" y="${t.topY}" width="${t.w}" height="${h}" rx="3" fill="url(#pat-gz-${uid})" stroke="${glz.dark}" stroke-width="1.4"/>`;
            }
            out += `<rect x="${x + shell}" y="${t.topY + shell}" width="${t.w - shell * 2}" height="${h - shell}" rx="2" fill="${cream.col}" stroke="${cream.colDark}" stroke-width="1"/>`;
            out += `<rect x="${x + shell}" y="${t.botY - baseH}" width="${t.w - shell * 2}" height="${baseH}" rx="1.5" fill="${base.col}" stroke="${base.colDark}" stroke-width="0.95"/>`;
            if (ins1) {
                out += `<rect x="${x + shell + 2}" y="${t.topY + shell + Math.round((h - baseH) * 0.52)}" width="${t.w - shell * 2 - 4}" height="4" rx="2" fill="${ins1.col}"/>`;
            }
            if (ins2) {
                out += `<rect x="${x + shell + 3}" y="${t.topY + shell + Math.round((h - baseH) * 0.2)}" width="${t.w - shell * 2 - 6}" height="3.5" rx="1.7" fill="${ins2.col}"/>`;
            }
            out += `<ellipse cx="${cx}" cy="${t.topY}" rx="${t.w / 2 - 0.5}" ry="${t.ry * 0.7}" fill="${style === 'naked' ? glz.fill : `url(#pat-gzt-${uid})`}" stroke="${glz.dark}" stroke-width="1.15"/>`;
        }
        if (style === 'meringue') {
            out += meringueCrown(cx, 33, 17, 4, 3);
        } else {
            out += cutGlazeAccent(style, glz, cx, 33, 17, 3.5);
        }
        return {
            svg: out,
            halfW: 14,
            yAt: dx => (style === 'meringue' ? 29 : 33) + (dx / 18) * (dx / 18) * 1.5,
        };
    }

    // Vue Vitrine 3D : 3 étages empilés avec perles de crème, rubans d'inserts & glaçage
    tiers.forEach((t, idx) => {
        const x = cx - t.w / 2;
        const rx = t.w / 2;
        const h = t.botY - t.topY;
        const clipId = `pat-pm-${uid}-${idx}`;
        const bodyPath = `M${x} ${t.topY} L${x} ${t.botY - 3} A${rx} ${(t.ry * 0.85).toFixed(1)} 0 0 0 ${x + t.w} ${t.botY - 3} L${x + t.w} ${t.topY} Z`;

        out += `<defs><clipPath id="${clipId}"><path d="${bodyPath}"/></clipPath></defs>`;
        if (style === 'naked') {
            out += `<path d="${bodyPath}" fill="${cream.col}" stroke="${cream.colDark}" stroke-width="1.45"/>`;
            out += `<path d="M${x + 0.5} ${t.botY - 7.5} A${rx} ${(t.ry * 0.8).toFixed(1)} 0 0 0 ${x + t.w - 0.5} ${t.botY - 7.5} L${x + t.w - 0.5} ${t.botY - 3} A${rx} ${(t.ry * 0.85).toFixed(1)} 0 0 1 ${x + 0.5} ${t.botY - 3} Z" fill="${base.col}" stroke="${base.colDark}" stroke-width="1"/>`;
            if (ins1) {
                out += `<path d="M${x + 0.5} ${t.topY + h * 0.45} A${rx} ${(t.ry * 0.7).toFixed(1)} 0 0 0 ${x + t.w - 0.5} ${t.topY + h * 0.45} L${x + t.w - 0.5} ${t.topY + h * 0.6} A${rx} ${(t.ry * 0.7).toFixed(1)} 0 0 1 ${x + 0.5} ${t.topY + h * 0.6} Z" fill="${ins1.col}" opacity="0.92"/>`;
            }
            if (ins2) {
                out += `<path d="M${x + 0.5} ${t.topY + h * 0.22} A${rx} ${(t.ry * 0.7).toFixed(1)} 0 0 0 ${x + t.w - 0.5} ${t.topY + h * 0.22} L${x + t.w - 0.5} ${t.topY + h * 0.34} A${rx} ${(t.ry * 0.7).toFixed(1)} 0 0 1 ${x + 0.5} ${t.topY + h * 0.34} Z" fill="${ins2.col}" opacity="0.92"/>`;
            }
            out += `<ellipse cx="${cx}" cy="${t.topY}" rx="${rx}" ry="${t.ry}" fill="url(#pat-gzt-${uid})" stroke="${glz.dark}" stroke-width="1.35"/>`;
        } else if (style === 'drip') {
            out += `<path d="${bodyPath}" fill="${cream.col}" stroke="${cream.colDark}" stroke-width="1.45"/>`;
            out += `<path d="M${x + 0.5} ${t.botY - 6} A${rx} ${(t.ry * 0.8).toFixed(1)} 0 0 0 ${x + t.w - 0.5} ${t.botY - 6} L${x + t.w - 0.5} ${t.botY - 2.5} A${rx} ${(t.ry * 0.85).toFixed(1)} 0 0 1 ${x + 0.5} ${t.botY - 2.5} Z" fill="${base.col}" stroke="${base.colDark}" stroke-width="0.95"/>`;
            out += dripOverlay(x, t.topY, t.w, h - 4, t.ry, glz);
            out += `<ellipse cx="${cx}" cy="${t.topY}" rx="${rx}" ry="${t.ry}" fill="url(#pat-gzt-${uid})" stroke="${glz.dark}" stroke-width="1.3"/>`;
        } else {
            out += `<path d="${bodyPath}" fill="url(#pat-gz-${uid})" stroke="${glz.dark}" stroke-width="1.45"/>`;
            // Fin socle biscuit visible à la base de chaque étage
            out += `<path d="M${x} ${t.botY - 6.2} A${rx} ${(t.ry * 0.8).toFixed(1)} 0 0 0 ${x + t.w} ${t.botY - 6.2} L${x + t.w} ${t.botY - 2.5} A${rx} ${(t.ry * 0.85).toFixed(1)} 0 0 1 ${x} ${t.botY - 2.5} Z" fill="${base.col}" stroke="${base.colDark}" stroke-width="1"/>`;
            out += `<ellipse cx="${cx}" cy="${t.topY}" rx="${rx}" ry="${t.ry}" fill="url(#pat-gzt-${uid})" stroke="${glz.dark}" stroke-width="1.35"/>`;
            if (style === 'miroir') {
                out += `<path d="M${x + 7} ${t.topY + 6} L${x + 7} ${t.botY - 8}" stroke="${glz.shine}" stroke-width="2.4" stroke-linecap="round" opacity="0.34"/>`;
            } else if (style === 'velours') {
                out += veloursDots(x, t.topY, t.w, h, glz.shine, clipId, 10);
            }
        }

        // Rubans satin d'inserts en Vitrine sur les étages !
        if (ins1 && (idx === 0 || idx === 1)) {
            const ryBand = t.botY - 10;
            out += `<path d="M${x + 1} ${ryBand} A${rx} ${(t.ry * 0.72).toFixed(1)} 0 0 0 ${x + t.w - 1} ${ryBand}" fill="none" stroke="${ins1.col}" stroke-width="3.2" stroke-linecap="round"/>`;
        }
        if (ins2 && (idx === 1 || idx === 2)) {
            const ryBand = t.topY + h * 0.45;
            out += `<path d="M${x + 1} ${ryBand} A${rx} ${(t.ry * 0.7).toFixed(1)} 0 0 0 ${x + t.w - 1} ${ryBand}" fill="none" stroke="${ins2.col}" stroke-width="2.8" stroke-linecap="round"/>`;
        }

        // Perles de CRÈME pochées au pied de chaque étage (signature pièce montée !)
        out += creamPearlsArc(cx, t.botY - 6.8, rx - 1, idx === 0 ? 9 : idx === 1 ? 7 : 5, cream, idx === 2 ? 2.1 : 2.5);
    });

    if (style === 'meringue') {
        out += meringueCrown(cx, 33, 17, 4, 3);
    }

    return {
        svg: out,
        halfW: 15,
        yAt: dx => (style === 'meringue' ? 29 : 33) + (dx / 18) * (dx / 18) * 1.5,
    };
}

// ---------------- Assemblage final du sprite SVG ----------------
export function patisserieSvg(cfg = {}, size = 'md', opts = {}) {
    const uid = _patSvgSeq++;
    const compact = size === 'sm';
    const cut = !!opts.cut;
    const shape = cfg.shape === 'tarte' || cfg.shape === 'pieceMontee' ? cfg.shape : 'entremet';
    const base = PAT_BASE_BY_ID[cfg.base] || PAT_BASE_BY_ID.almond;
    const cream = PAT_CREAM_BY_ID[cfg.cream] || PAT_CREAM_BY_ID.vanilla;
    const rawIns = Array.isArray(cfg.inserts) ? cfg.inserts : cfg.insert ? [cfg.insert] : [];
    const insIds = rawIns.filter(Boolean);
    const ins1 = insIds[0] ? PAT_INSERT_BY_ID[insIds[0]] : null;
    const ins2 = insIds[1] ? PAT_INSERT_BY_ID[insIds[1]] : null;
    const glz = PAT_GLAZE_COLOR_BY_ID[cfg.glazeCol] || PAT_GLAZE_COLOR_BY_ID.ivoire;
    const style = cfg.glazeStyle || 'miroir';
    const decors = Array.isArray(cfg.decors) ? cfg.decors : [];
    const stand = cfg.stand || 'porcelaine';

    const defs = `<defs>
        ${standDefs(stand, uid)}
        <linearGradient id="pat-gz-${uid}" x1="0" y1="0" x2="1" y2="0.15">
            <stop offset="0%" stop-color="${glz.fill}"/>
            <stop offset="56%" stop-color="${glz.mid || glz.fill}"/>
            <stop offset="100%" stop-color="${glz.dark}"/>
        </linearGradient>
        <radialGradient id="pat-gzt-${uid}" cx="36%" cy="32%" r="72%">
            <stop offset="0%" stop-color="${glz.shine}" stop-opacity="0.92"/>
            <stop offset="32%" stop-color="${glz.fill}"/>
            <stop offset="100%" stop-color="${glz.mid || glz.dark}"/>
        </radialGradient>
    </defs>`;

    const ctx = { uid, base, cream, ins1, ins2, glz, style, cut };
    const built =
        shape === 'pieceMontee'
            ? renderPieceMontee(ctx)
            : shape === 'tarte'
              ? renderTarte(ctx)
              : renderEntremet(ctx);

    const decoHtml = decorsSvg(decors, 65, built.halfW, built.yAt, compact);
    const clocheHtml = stand === 'cloche' ? clocheOverlaySvg(uid, cut) : '';
    const sparkle =
        cfg.classic || cfg.cared
            ? `<g fill="#ffe169" stroke="#a6720c" stroke-width="0.6">
                <path d="M112 20 L114 25 L119 27 L114 29 L112 34 L110 29 L105 27 L110 25 Z"/>
                <path d="M18 32 L19.2 35 L22.2 36.2 L19.2 37.4 L18 40.4 L16.8 37.4 L13.8 36.2 L16.8 35 Z" opacity="0.85"/>
            </g>`
            : '';
    const cutBadge = cut
        ? `<g><rect x="79" y="6" width="46" height="14.5" rx="7.2" fill="#3a2618" opacity="0.88"/><text x="102" y="15.8" text-anchor="middle" font-size="7.2" font-weight="800" fill="#fce8b8" font-family="sans-serif">EN COUPE</text></g>`
        : '';

    const cls = `pat-svg fm-svg ${size}`;
    return `<svg class="${cls}" viewBox="0 0 130 124" role="img" aria-label="Création pâtissière">${defs}${standLayer(stand, uid)}${built.svg}${decoHtml}${clocheHtml}${sparkle}${cutBadge}</svg>`;
}
