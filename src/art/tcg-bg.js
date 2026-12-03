// 1.193 : Décors vectoriels illustrés pour les cartes MeuhCG 2.0 (0 émoji, pur SVG léger).
// Donne une vraie scène miniature derrière chaque illustration selon la famille et la série.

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

export function tcgCardBackdrop(card) {
    if (!card) return BG_SCENES.potager;
    if (card.series === 'asie') return BG_SCENES.asie;
    if (card.series === 'profondeurs') return BG_SCENES.profondeurs;
    if (card.series === 'legendes' || card.rarity === 'S') return BG_SCENES.legendes;
    return BG_SCENES[card.family] || BG_SCENES.potager;
}
