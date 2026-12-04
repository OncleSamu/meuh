// Les fonds des cartes du village, du hameau, du port, de l'alpage et du domaine.
export const MAP_BG = {
    village: `<svg class="vmap-bg" viewBox="0 0 160 110" preserveAspectRatio="none" aria-hidden="true">
    <rect width="160" height="110" fill="#9bd96f"/>
    <path d="M0 18 Q40 22 80 18 T160 20" stroke="#8b6a4a" stroke-width="2.4" fill="none" stroke-dasharray="1.2 2.4"/>
    <path d="M0 16 Q40 20 80 16 T160 18 M0 20 Q40 24 80 20 T160 22" stroke="#6d6457" stroke-width=".8" fill="none"/>
    <path d="M24 34 Q50 52 80 58 Q110 60 132 38 M80 58 L80 22 M80 58 Q60 75 42 76 M80 58 Q100 76 118 76" stroke="#f2d6a2" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M118 110 Q130 92 160 88 L160 110Z" fill="#5aa9e6"/>
    <path d="M128 102 Q136 97 146 98" stroke="#bfe6fb" stroke-width="1" fill="none"/>
    <g fill="#6cc04a"><circle cx="6" cy="60" r="5"/><circle cx="10" cy="98" r="6"/><circle cx="152" cy="56" r="5"/><circle cx="98" cy="100" r="4"/><circle cx="62" cy="98" r="5"/></g>
</svg>`,
    hamlet: `<svg class="vmap-bg" viewBox="0 0 160 110" preserveAspectRatio="none" aria-hidden="true">
    <rect width="160" height="110" fill="#a7d978"/>
    <path d="M0 62 Q30 50 60 60 Q90 70 120 58 Q140 50 160 54 L160 68 Q140 64 120 72 Q90 84 60 74 Q30 64 0 76Z" fill="#5aa9e6"/>
    <path d="M10 68 Q20 65 30 67 M96 72 Q106 69 116 70" stroke="#bfe6fb" stroke-width="1" fill="none"/>
    <path d="M36 0 Q34 30 34 60 M34 80 Q40 92 80 96 Q110 98 128 90 M80 96 L80 44 Q80 36 30 30 M80 44 Q110 40 130 36" stroke="#f2d6a2" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M0 18 Q20 6 46 14 Q70 2 100 10 Q130 0 160 12 L160 0 L0 0Z" fill="#8cc760"/>
    <g fill="#6cc04a"><circle cx="8" cy="40" r="5"/><circle cx="150" cy="96" r="6"/><circle cx="64" cy="22" r="4"/><circle cx="118" cy="100" r="5"/><circle cx="150" cy="24" r="4"/></g>
</svg>`,
    port: `<svg class="vmap-bg" viewBox="0 0 160 110" preserveAspectRatio="none" aria-hidden="true">
    <rect width="160" height="110" fill="#4da2df"/>
    <path d="M96 48 L160 44 L160 110 L0 110 L0 90 L94 90Z" fill="#3f91cf" opacity=".45"/>
    <path d="M0 0 L160 0 L160 52 Q142 54 122 49 Q104 45 92 50 L0 52Z" fill="#e9d6a8"/>
    <path d="M94 50 Q106 47 122 50 Q142 55 160 53" stroke="#bfe6fb" stroke-width="1.6" fill="none" opacity=".85"/>
    <path d="M0 0 L160 0 L160 31 Q124 37 92 29 Q56 22 30 34 Q14 40 0 36Z" fill="#9bd96f"/>
    <path d="M0 0 L160 0 L160 14 Q118 22 76 12 Q36 4 0 16Z" fill="#89cb5e" opacity=".6"/>
    <g fill="#6cc04a"><circle cx="6" cy="14" r="5"/><circle cx="152" cy="14" r="5"/><circle cx="116" cy="10" r="4"/><circle cx="38" cy="10" r="4"/></g>
    <g>
        <path d="M0 37 Q16 34 32 39 Q40 42 42 48 L0 49Z" fill="#a8a094"/>
        <ellipse cx="14" cy="43" rx="9" ry="4.5" fill="#948c80"/>
        <ellipse cx="28" cy="44" rx="10" ry="4.5" fill="#b7afa3"/>
        <ellipse cx="36" cy="46" rx="6" ry="3.2" fill="#8e867a"/>
    </g>
    <path d="M0 91 L89 91 Q98 91 98 82 L98 55 Q98 49 91 49 L0 49Z" fill="#2c6f9e" opacity=".45"/>
    <path d="M0 88 L89 88 Q97 88 97 80 L97 54 Q97 48 90 48 L0 48Z" fill="#8f8679"/>
    <path d="M0 85 L88 85 Q96 85 96 78 L96 53 Q96 47 89 47 L0 47Z" fill="#dfd4be" stroke="#afa490" stroke-width="1"/>
    <path d="M0 64 L95 64 M0 75 L95 75 M24 48 L24 84 M54 48 L54 84 M82 48 L82 84" stroke="#c8bc9f" stroke-width=".7" opacity=".7"/>
    <path d="M82 39 Q79 45 77 50 Q73 61 54 64 L18 65" stroke="#f0d9ab" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M77 48 Q92 49 116 42" stroke="#f0d9ab" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <g fill="#5b5349">
        <circle cx="12" cy="83.5" r="1.1"/><circle cx="38" cy="83.5" r="1.1"/><circle cx="62" cy="83.5" r="1.1"/><circle cx="86" cy="83.5" r="1.1"/>
        <circle cx="94" cy="58" r="1.1"/><circle cx="94" cy="69" r="1.1"/>
    </g>
    <g stroke="#7a4c25" stroke-width="1.6" stroke-linecap="round">
        <path d="M128 44 L126 57 M138 44 L136 57"/>
        <path d="M127 47 L138 47 M126.5 51 L137.5 51 M126 55 L137 55" stroke="#a8693a" stroke-width="1.2"/>
    </g>
    <g>
        <path d="M95 79 L115 79 L115 84.5 L95 84.5Z" fill="#a8693a" stroke="#6f4320" stroke-width=".8"/>
        <path d="M99 79 L99 84.5 M103 79 L103 84.5 M107 79 L107 84.5 M111 79 L111 84.5" stroke="#7d4c25" stroke-width=".7"/>
        <path d="M98 84.5 L98 90 M105 84.5 L105 90 M112 84.5 L112 90" stroke="#5e3a1e" stroke-width="1.4"/>
    </g>
    <g stroke="#bfe6fb" stroke-width="1.1" fill="none" stroke-linecap="round">
        <path d="M12 98 Q22 95 32 97"/><path d="M56 101 Q66 98 76 100"/>
        <path d="M108 61 Q118 58 128 60"/><path d="M142 64 Q150 62 156 64"/>
        <path d="M138 98 Q147 95 155 97"/>
    </g>
    <circle cx="44" cy="98" r="1.6" fill="#e2582f" stroke="#3a2618" stroke-width=".6"/>
</svg>`,
    alpine: `<svg class="vmap-bg" viewBox="0 0 160 110" preserveAspectRatio="none" aria-hidden="true">
    <rect width="160" height="110" fill="#bfe6fb"/>
    <path d="M0 50 L30 14 L52 38 L78 6 L104 34 L128 12 L160 44 L160 110 L0 110Z" fill="#8f9aa6"/>
    <path d="M24 22 L30 14 L36 22 L33 20 L30 24 L27 20Z M72 14 L78 6 L84 14 L81 12 L78 16 L75 12Z M122 20 L128 12 L134 20 L131 18 L128 22 L125 18Z" fill="#fff"/>
    <path d="M0 58 Q40 40 80 52 Q120 62 160 48 L160 110 L0 110Z" fill="#9bd96f"/>
    <path d="M20 100 Q50 80 80 92 Q110 100 140 84" stroke="#f2d6a2" stroke-width="5" fill="none" stroke-linecap="round"/>
    <g fill="#3f8f2e"><path d="M8 72 L12 62 L16 72Z"/><path d="M140 70 L144 60 L148 70Z"/><path d="M110 104 L114 94 L118 104Z"/></g>
</svg>`,
    domaine: `<svg class="vmap-bg" viewBox="0 0 160 110" preserveAspectRatio="none" aria-hidden="true">
    <rect width="160" height="110" fill="#bfe6fb"/>
    <path d="M0 40 Q40 18 80 30 Q120 42 160 22 L160 110 L0 110Z" fill="#b7d97a"/>
    <path d="M0 62 Q50 44 100 56 Q130 62 160 50 L160 110 L0 110Z" fill="#9bd96f"/>
    <g stroke="#5e8f2e" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".75">
        <path d="M6 48 Q40 30 76 40"/><path d="M8 54 Q42 36 78 46"/><path d="M96 40 Q128 30 156 26"/><path d="M98 46 Q130 36 158 32"/>
    </g>
    <g fill="#7a3f8f" opacity=".8"><circle cx="20" cy="44" r="1.3"/><circle cx="44" cy="38" r="1.3"/><circle cx="62" cy="42" r="1.3"/><circle cx="118" cy="36" r="1.3"/><circle cx="140" cy="30" r="1.3"/></g>
    <path d="M10 104 Q60 82 90 92 Q120 100 150 80" stroke="#f2d6a2" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M40 18 Q52 6 64 18Z" fill="#e9e2d0" opacity=".8"/>
</svg>`,
    island: `<svg class="vmap-bg" viewBox="0 0 160 110" preserveAspectRatio="none" aria-hidden="true">
    <rect width="160" height="110" fill="#4fb3d9"/>
    <path d="M6 20 Q16 17 26 20 M120 14 Q130 11 140 14 M136 96 Q146 93 156 96 M60 104 Q70 101 80 104" stroke="#bfe6fb" stroke-width="1" fill="none"/>
    <path d="M18 64 Q10 40 34 26 Q60 10 100 14 Q140 18 150 46 Q156 78 124 92 Q90 104 54 98 Q22 92 18 64Z" fill="#f2dfa8"/>
    <path d="M30 60 Q26 42 44 32 Q66 20 98 24 Q130 28 138 50 Q142 74 116 84 Q88 92 58 88 Q34 82 30 60Z" fill="#7fcf5a"/>
    <path d="M24 70 Q50 64 80 70 Q110 76 136 66" stroke="#f2d6a2" stroke-width="5" fill="none" stroke-linecap="round"/>
    <g fill="#3f8f2e"><circle cx="46" cy="44" r="5"/><circle cx="112" cy="40" r="6"/><circle cx="96" cy="58" r="4"/><circle cx="62" cy="58" r="5"/></g>
    <g stroke="#8b5a2b" stroke-width="1.6" fill="none"><path d="M42 40 L44 52"/><path d="M110 34 L112 48"/></g>
    <path d="M0 74 L18 72 L18 78 L0 80Z" fill="#a8693a"/>
</svg>`,
    station: `<svg class="vmap-bg" viewBox="0 0 160 110" preserveAspectRatio="none" aria-hidden="true">
    <rect width="160" height="110" fill="#a7d978"/>
    <g stroke="#7fae4a" stroke-width="1.4" stroke-linecap="round" opacity=".7"><path d="M6 14 L40 14 M6 20 L40 20 M6 26 L40 26"/><path d="M120 92 L156 92 M120 98 L156 98 M120 104 L156 104"/></g>
    <path d="M0 58 Q40 50 80 58 Q120 66 160 56" stroke="#f2d6a2" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M80 58 L80 24 M80 58 L80 96" stroke="#f2d6a2" stroke-width="5" fill="none" stroke-linecap="round"/>
    <g fill="#ffd23f"><circle cx="14" cy="96" r="1.6"/><circle cx="22" cy="100" r="1.6"/><circle cx="134" cy="16" r="1.6"/></g>
    <g fill="#e8364b"><circle cx="18" cy="92" r="1.6"/><circle cx="140" cy="20" r="1.6"/><circle cx="148" cy="14" r="1.6"/></g>
    <g fill="#6cc04a"><circle cx="150" cy="40" r="5"/><circle cx="8" cy="66" r="5"/><circle cx="104" cy="104" r="4"/></g>
</svg>`,
};
