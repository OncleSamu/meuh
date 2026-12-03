// 1.193 : Décors vectoriels illustrés pour les cartes MeuhCG 2.0 (0 émoji, pur SVG léger).
// Mode standard (120×90 dans la fenêtre d'art) et mode Full Art (120×180 plein cadre de bord à bord sur toute la carte).

const BG_SCENES = {
    potager: `<svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><linearGradient id="tb-pot" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#9be3ff"/><stop offset="58%" stop-color="#eaf9c8"/><stop offset="100%" stop-color="#5db349"/></linearGradient></defs>
        <rect width="120" height="90" fill="url(#tb-pot)"/>
        <circle cx="96" cy="20" r="14" fill="#ffe478" opacity="0.9"/>
        <circle cx="96" cy="20" r="22" fill="#fff3b0" opacity="0.32"/>
        <path d="M-5 60 Q32 42 74 58 T128 52 L128 92 L-5 92 Z" fill="#7acc5a"/>
        <path d="M-5 72 Q42 58 84 72 T128 66 L128 92 L-5 92 Z" fill="#4f9e3a"/>
        <path d="M12 90 L38 64 M40 90 L58 64 M72 90 L80 66 M102 90 L98 66" stroke="#397a29" stroke-width="2" opacity="0.45"/>
    </svg>`,

    elevage: `<svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><linearGradient id="tb-elv" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#87d2f7"/><stop offset="56%" stop-color="#fff0c8"/><stop offset="100%" stop-color="#75b950"/></linearGradient></defs>
        <rect width="120" height="90" fill="url(#tb-elv)"/>
        <ellipse cx="26" cy="20" rx="18" ry="7" fill="#ffffff" opacity="0.72"/>
        <ellipse cx="90" cy="26" rx="14" ry="5.5" fill="#ffffff" opacity="0.65"/>
        <path d="M-5 58 Q45 46 125 60 L125 92 L-5 92 Z" fill="#82c95b"/>
        <path d="M-5 72 Q60 64 125 74 L125 92 L-5 92 Z" fill="#63ab42"/>
        <path d="M6 54 L6 70 M32 54 L32 70 M58 54 L58 70 M84 54 L84 70 M110 54 L110 70" stroke="#9e6432" stroke-width="3"/>
        <path d="M0 58 L120 58 M0 65 L120 65" stroke="#c68346" stroke-width="2.2"/>
    </svg>`,

    terroir: `<svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><radialGradient id="tb-ter" cx="50%" cy="42%" r="65%"><stop offset="0%" stop-color="#fff4c4"/><stop offset="52%" stop-color="#f2b857"/><stop offset="100%" stop-color="#8f4318"/></radialGradient></defs>
        <rect width="120" height="90" fill="url(#tb-ter)"/>
        <path d="M10 90 L10 38 Q60 2 110 38 L110 90" fill="none" stroke="#6b2e0e" stroke-width="6" opacity="0.32"/>
        <rect x="0" y="68" width="120" height="22" fill="#6e3616" opacity="0.72"/>
        <line x1="0" y1="68" x2="120" y2="68" stroke="#ffd87a" stroke-width="1.6" opacity="0.6"/>
        <circle cx="26" cy="24" r="2.2" fill="#fff7d6" opacity="0.75"/>
        <circle cx="94" cy="28" r="1.8" fill="#fff7d6" opacity="0.7"/>
        <circle cx="62" cy="14" r="2.5" fill="#fff7d6" opacity="0.65"/>
    </svg>`,

    horizons: `<svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><linearGradient id="tb-hor" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#22a5c9"/><stop offset="52%" stop-color="#9cf0e8"/><stop offset="53%" stop-color="#1982a8"/><stop offset="100%" stop-color="#0f4c70"/></linearGradient></defs>
        <rect width="120" height="90" fill="url(#tb-hor)"/>
        <circle cx="60" cy="48" r="20" fill="#ffe180" opacity="0.88"/>
        <path d="M0 54 Q20 49 40 54 T80 54 T120 54 L120 90 L0 90 Z" fill="#1b8bb0" opacity="0.65"/>
        <path d="M8 66 Q24 62 40 66 M72 74 Q92 70 112 74" stroke="#b6f7ff" stroke-width="2" fill="none" opacity="0.65"/>
        <path d="M-2 54 L22 38 L42 54 Z" fill="#176a75" opacity="0.65"/>
    </svg>`,

    atelier: `<svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><radialGradient id="tb-ate" cx="50%" cy="46%" r="68%"><stop offset="0%" stop-color="#c9ceff"/><stop offset="48%" stop-color="#5d62c4"/><stop offset="100%" stop-color="#252459"/></radialGradient></defs>
        <rect width="120" height="90" fill="url(#tb-ate)"/>
        <circle cx="24" cy="24" r="18" fill="none" stroke="#ffd269" stroke-width="4" stroke-dasharray="6 4" opacity="0.34"/>
        <circle cx="98" cy="64" r="22" fill="none" stroke="#a6b0ff" stroke-width="4" stroke-dasharray="7 5" opacity="0.3"/>
        <rect x="0" y="70" width="120" height="20" fill="#1d1b45" opacity="0.65"/>
        <circle cx="88" cy="22" r="2.2" fill="#ffe078" opacity="0.85"/>
        <circle cx="34" cy="62" r="1.8" fill="#ffe078" opacity="0.8"/>
    </svg>`,

    village: `<svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><linearGradient id="tb-vil" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ff9fb4"/><stop offset="52%" stop-color="#ffe1c9"/><stop offset="100%" stop-color="#b54363"/></linearGradient></defs>
        <rect width="120" height="90" fill="url(#tb-vil)"/>
        <path d="M0 18 Q30 30 60 20 T120 18" fill="none" stroke="#6e283b" stroke-width="1.6" opacity="0.5"/>
        <circle cx="24" cy="25" r="3.5" fill="#ffe478"/>
        <circle cx="60" cy="22" r="3.5" fill="#fff4b8"/>
        <circle cx="96" cy="25" r="3.5" fill="#ffe478"/>
        <path d="M-2 72 L16 54 L34 72 L34 90 L-2 90 Z M86 72 L104 52 L122 72 L122 90 L86 90 Z" fill="#822943" opacity="0.42"/>
        <rect x="0" y="72" width="120" height="18" fill="#7a2a42" opacity="0.55"/>
    </svg>`,

    asie: `<svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><linearGradient id="tb-asi" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffd1dc"/><stop offset="54%" stop-color="#fff3e6"/><stop offset="100%" stop-color="#a62b3a"/></linearGradient></defs>
        <rect width="120" height="90" fill="url(#tb-asi)"/>
        <circle cx="60" cy="40" r="22" fill="#e63946" opacity="0.72"/>
        <path d="M-4 66 Q32 52 68 66 T124 60 L124 92 L-4 92 Z" fill="#6b1f2b" opacity="0.55"/>
        <circle cx="20" cy="20" r="3" fill="#fff" opacity="0.78"/>
        <circle cx="98" cy="24" r="2.6" fill="#fff" opacity="0.75"/>
        <circle cx="84" cy="14" r="2" fill="#fff" opacity="0.7"/>
    </svg>`,

    profondeurs: `<svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><radialGradient id="tb-pro" cx="50%" cy="44%" r="68%"><stop offset="0%" stop-color="#c2b5ff"/><stop offset="50%" stop-color="#4e4099"/><stop offset="100%" stop-color="#1a1438"/></radialGradient></defs>
        <rect width="120" height="90" fill="url(#tb-pro)"/>
        <polygon points="8,90 22,52 34,90" fill="#8b7ef7" opacity="0.45"/>
        <polygon points="88,90 102,46 116,90" fill="#64d2ff" opacity="0.4"/>
        <circle cx="30" cy="22" r="2" fill="#fff" opacity="0.8"/>
        <circle cx="88" cy="18" r="2.5" fill="#ffe478" opacity="0.85"/>
        <circle cx="60" cy="14" r="1.8" fill="#a8f0ff" opacity="0.85"/>
    </svg>`,

    legendes: `<svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><radialGradient id="tb-leg" cx="50%" cy="44%" r="66%"><stop offset="0%" stop-color="#fff8d6"/><stop offset="44%" stop-color="#f299c2"/><stop offset="100%" stop-color="#431559"/></radialGradient></defs>
        <rect width="120" height="90" fill="url(#tb-leg)"/>
        <g stroke="#fff5c2" stroke-width="1.8" opacity="0.36">
            <line x1="60" y1="44" x2="60" y2="0"/><line x1="60" y1="44" x2="120" y2="10"/>
            <line x1="60" y1="44" x2="120" y2="76"/><line x1="60" y1="44" x2="0" y2="10"/>
            <line x1="60" y1="44" x2="0" y2="76"/>
        </g>
        <circle cx="24" cy="20" r="2.2" fill="#fff9d6"/>
        <circle cx="96" cy="24" r="2.6" fill="#fff9d6"/>
    </svg>`,
};

// Scènes Full Art portrait (120×180) couvrant 100 % de la carte de bord à bord, du ciel jusqu'au premier plan
const FULLART_SCENES = {
    potager: `<svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><linearGradient id="tbf-pot" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5cc5fa"/><stop offset="34%" stop-color="#e8fcc8"/><stop offset="56%" stop-color="#76c953"/><stop offset="100%" stop-color="#2c6e26"/></linearGradient></defs>
        <rect width="120" height="180" fill="url(#tbf-pot)"/>
        <circle cx="94" cy="26" r="16" fill="#ffe478" opacity="0.92"/>
        <circle cx="94" cy="26" r="28" fill="#fff6bd" opacity="0.3"/>
        <g stroke="#fff7c4" stroke-width="2" opacity="0.35">
            <line x1="94" y1="26" x2="30" y2="68"/><line x1="94" y1="26" x2="54" y2="88"/><line x1="94" y1="26" x2="118" y2="86"/>
        </g>
        <ellipse cx="28" cy="28" rx="19" ry="6.5" fill="#fff" opacity="0.72"/>
        <path d="M-8 72 Q34 52 78 68 T128 62 L128 184 L-8 184 Z" fill="#7acc5a"/>
        <path d="M-8 94 Q42 76 86 92 T128 86 L128 184 L-8 184 Z" fill="#51a33c"/>
        <path d="M-8 128 Q55 112 128 132 L128 184 L-8 184 Z" fill="#357a29"/>
        <path d="M6 180 L38 92 M34 180 L56 92 M70 180 L78 94 M104 180 L98 94" stroke="#22571a" stroke-width="2.4" opacity="0.42"/>
        <circle cx="18" cy="142" r="3" fill="#ffe478" opacity="0.85"/><circle cx="102" cy="136" r="2.8" fill="#ff9eb5" opacity="0.85"/><circle cx="52" cy="162" r="2.5" fill="#fff" opacity="0.75"/>
    </svg>`,

    elevage: `<svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><linearGradient id="tbf-elv" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5bb8f2"/><stop offset="34%" stop-color="#fff1c7"/><stop offset="56%" stop-color="#7ec752"/><stop offset="100%" stop-color="#3a7d2c"/></linearGradient></defs>
        <rect width="120" height="180" fill="url(#tbf-elv)"/>
        <circle cx="26" cy="24" r="14" fill="#ffe88a" opacity="0.88"/>
        <ellipse cx="86" cy="24" rx="22" ry="7.5" fill="#fff" opacity="0.78"/>
        <ellipse cx="44" cy="38" rx="15" ry="5.5" fill="#fff" opacity="0.62"/>
        <path d="M-8 68 Q48 54 128 70 L128 184 L-8 184 Z" fill="#89cf61"/>
        <path d="M-8 96 Q60 82 128 98 L128 184 L-8 184 Z" fill="#5fad41"/>
        <path d="M8 60 L8 88 M34 60 L34 88 M60 60 L60 88 M86 60 L86 88 M112 60 L112 88" stroke="#965b28" stroke-width="3.6"/>
        <path d="M0 67 L120 67 M0 78 L120 78" stroke="#cc8847" stroke-width="2.6"/>
        <path d="M-8 134 Q64 120 128 138 L128 184 L-8 184 Z" fill="#418a2e"/>
        <circle cx="22" cy="118" r="2.6" fill="#fff6b8"/><circle cx="96" cy="122" r="2.6" fill="#fff6b8"/><circle cx="62" cy="158" r="3" fill="#ffe169"/>
    </svg>`,

    terroir: `<svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><radialGradient id="tbf-ter" cx="50%" cy="38%" r="72%"><stop offset="0%" stop-color="#fff6cc"/><stop offset="48%" stop-color="#eda945"/><stop offset="100%" stop-color="#6b2b0d"/></radialGradient></defs>
        <rect width="120" height="180" fill="url(#tbf-ter)"/>
        <path d="M8 180 L8 58 Q60 4 112 58 L112 180" fill="none" stroke="#5c2308" stroke-width="8" opacity="0.34"/>
        <path d="M18 180 L18 66 Q60 22 102 66 L102 180" fill="none" stroke="#ffe194" stroke-width="1.6" opacity="0.45"/>
        <rect x="0" y="106" width="120" height="74" fill="#6b3212" opacity="0.78"/>
        <line x1="0" y1="106" x2="120" y2="106" stroke="#ffd87a" stroke-width="2.2" opacity="0.7"/>
        <line x1="0" y1="136" x2="120" y2="136" stroke="#421c07" stroke-width="1.8" opacity="0.45"/>
        <circle cx="24" cy="34" r="2.6" fill="#fff8d6" opacity="0.8"/><circle cx="96" cy="38" r="2.2" fill="#fff8d6" opacity="0.75"/><circle cx="60" cy="18" r="3" fill="#fff8d6" opacity="0.7"/>
    </svg>`,

    horizons: `<svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><linearGradient id="tbf-hor" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#178db8"/><stop offset="46%" stop-color="#9cf2eb"/><stop offset="48%" stop-color="#187fa6"/><stop offset="100%" stop-color="#0b3654"/></linearGradient></defs>
        <rect width="120" height="180" fill="url(#tbf-hor)"/>
        <circle cx="60" cy="76" r="26" fill="#ffe180" opacity="0.9"/>
        <path d="M-4 86 L24 58 L48 86 Z M84 86 L106 64 L124 86 Z" fill="#135d6b" opacity="0.62"/>
        <path d="M0 86 Q20 80 40 86 T80 86 T120 86 L120 180 L0 180 Z" fill="#1884ab" opacity="0.75"/>
        <path d="M0 122 Q30 114 60 122 T120 122 L120 180 L0 180 Z" fill="#105d82" opacity="0.82"/>
        <path d="M10 104 Q30 98 50 104 M66 138 Q88 132 110 138 M20 160 Q48 154 76 160" stroke="#b6f7ff" stroke-width="2.2" fill="none" opacity="0.65"/>
    </svg>`,

    atelier: `<svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><radialGradient id="tbf-ate" cx="50%" cy="38%" r="72%"><stop offset="0%" stop-color="#d4d8ff"/><stop offset="44%" stop-color="#595ec4"/><stop offset="100%" stop-color="#191640"/></radialGradient></defs>
        <rect width="120" height="180" fill="url(#tbf-ate)"/>
        <circle cx="22" cy="36" r="22" fill="none" stroke="#ffd269" stroke-width="4.5" stroke-dasharray="7 5" opacity="0.38"/>
        <circle cx="100" cy="96" r="26" fill="none" stroke="#a6b0ff" stroke-width="4.5" stroke-dasharray="8 5" opacity="0.34"/>
        <circle cx="28" cy="148" r="20" fill="none" stroke="#ffd269" stroke-width="4" stroke-dasharray="6 5" opacity="0.28"/>
        <rect x="0" y="114" width="120" height="66" fill="#161438" opacity="0.62"/>
        <circle cx="88" cy="28" r="2.6" fill="#ffe078" opacity="0.9"/><circle cx="38" cy="84" r="2.2" fill="#ffe078" opacity="0.85"/><circle cx="84" cy="152" r="2.4" fill="#99e2ff" opacity="0.8"/>
    </svg>`,

    village: `<svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><linearGradient id="tbf-vil" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f284a3"/><stop offset="46%" stop-color="#ffe4cf"/><stop offset="74%" stop-color="#c95172"/><stop offset="100%" stop-color="#691f38"/></linearGradient></defs>
        <rect width="120" height="180" fill="url(#tbf-vil)"/>
        <path d="M0 24 Q30 40 60 28 T120 24" fill="none" stroke="#6e283b" stroke-width="1.8" opacity="0.5"/>
        <circle cx="22" cy="33" r="4" fill="#ffe478"/><circle cx="60" cy="30" r="4" fill="#fff4b8"/><circle cx="98" cy="33" r="4" fill="#ffe478"/>
        <path d="M-4 114 L18 88 L40 114 L40 180 L-4 180 Z M80 114 L102 86 L124 114 L124 180 L80 180 Z" fill="#7d2540" opacity="0.48"/>
        <rect x="0" y="114" width="120" height="66" fill="#6b1f38" opacity="0.58"/>
    </svg>`,

    asie: `<svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><linearGradient id="tbf-asi" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffc7d6"/><stop offset="46%" stop-color="#fff4e8"/><stop offset="74%" stop-color="#ba3646"/><stop offset="100%" stop-color="#5e1622"/></linearGradient></defs>
        <rect width="120" height="180" fill="url(#tbf-asi)"/>
        <circle cx="60" cy="64" r="28" fill="#e63946" opacity="0.76"/>
        <path d="M-6 106 Q34 86 72 106 T126 98 L126 184 L-6 184 Z" fill="#6b1f2b" opacity="0.62"/>
        <path d="M-6 136 Q44 120 92 138 T126 132 L126 184 L-6 184 Z" fill="#47121b" opacity="0.7"/>
        <circle cx="18" cy="28" r="3.4" fill="#fff" opacity="0.82"/><circle cx="100" cy="36" r="3" fill="#fff" opacity="0.78"/><circle cx="84" cy="20" r="2.4" fill="#fff" opacity="0.72"/><circle cx="30" cy="146" r="2.6" fill="#ffd1dc" opacity="0.7"/>
    </svg>`,

    profondeurs: `<svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><radialGradient id="tbf-pro" cx="50%" cy="38%" r="72%"><stop offset="0%" stop-color="#cfc4ff"/><stop offset="46%" stop-color="#4e4099"/><stop offset="100%" stop-color="#130e2b"/></radialGradient></defs>
        <rect width="120" height="180" fill="url(#tbf-pro)"/>
        <polygon points="4,180 22,94 38,180" fill="#8b7ef7" opacity="0.46"/>
        <polygon points="84,180 102,84 118,180" fill="#64d2ff" opacity="0.42"/>
        <polygon points="44,180 62,124 80,180" fill="#b794ff" opacity="0.34"/>
        <circle cx="28" cy="30" r="2.4" fill="#fff" opacity="0.85"/><circle cx="92" cy="26" r="3" fill="#ffe478" opacity="0.9"/><circle cx="60" cy="18" r="2" fill="#a8f0ff" opacity="0.85"/>
    </svg>`,

    legendes: `<svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><radialGradient id="tbf-leg" cx="50%" cy="36%" r="72%"><stop offset="0%" stop-color="#fff8d6"/><stop offset="40%" stop-color="#f28ec0"/><stop offset="76%" stop-color="#5e2185"/><stop offset="100%" stop-color="#220a38"/></radialGradient></defs>
        <rect width="120" height="180" fill="url(#tbf-leg)"/>
        <g stroke="#fff5c2" stroke-width="2" opacity="0.38">
            <line x1="60" y1="64" x2="60" y2="0"/><line x1="60" y1="64" x2="120" y2="12"/>
            <line x1="60" y1="64" x2="120" y2="112"/><line x1="60" y1="64" x2="110" y2="180"/>
            <line x1="60" y1="64" x2="10" y2="180"/><line x1="60" y1="64" x2="0" y2="112"/>
            <line x1="60" y1="64" x2="0" y2="12"/>
        </g>
        <circle cx="22" cy="28" r="2.6" fill="#fff9d6"/><circle cx="98" cy="34" r="3" fill="#fff9d6"/><circle cx="26" cy="144" r="2.4" fill="#a8f0ff"/><circle cx="94" cy="152" r="2.8" fill="#ffe478"/>
    </svg>`,
};

export function tcgCardBackdrop(card, fullArt = false) {
    const map = fullArt ? FULLART_SCENES : BG_SCENES;
    if (!card) return map.potager;
    if (card.series === 'asie') return map.asie;
    if (card.series === 'profondeurs') return map.profondeurs;
    if (card.series === 'legendes' || card.rarity === 'S') return map.legendes;
    return map[card.family] || map.potager;
}
