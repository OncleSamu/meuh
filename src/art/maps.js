// Les fonds des cartes du village, du hameau, du port, de l'alpage et du domaine.
// un bosquet vu d'en haut, le même sur toutes les cartes : l'ombre au sol, trois houppiers, la lumière à gauche
export const bosquet = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="1" cy="4.6" rx="7.4" ry="2.8" fill="#3f6b2a" opacity=".32"/><circle cx="-2.4" cy="-.4" r="5.2" fill="#4a963c"/><circle cx="3" cy=".6" r="4.5" fill="#5fb14a"/><circle cx="-1" cy="-2.6" r="3.2" fill="#7fca60" opacity=".75"/></g>`;

export const MAP_BG = {
    village: `<svg class="vmap-bg" viewBox="0 0 160 110" preserveAspectRatio="none" aria-hidden="true">
    <rect width="160" height="110" fill="#95d468"/>
    <!-- reliefs doux & prairies -->
    <path d="M0 0 L160 0 L160 32 Q122 25 82 32 Q42 38 0 28Z" fill="#88ca5b"/>
    <path d="M0 78 Q34 70 72 82 Q104 92 126 110 L0 110Z" fill="#86c659" opacity=".7"/>
    <path d="M44 42 Q76 34 114 44 Q122 66 96 76 Q62 80 44 64Z" fill="#a5de76" opacity=".55"/>
    <!-- voie ferrée au nord (ballast, traverses, rails) -->
    <path d="M0 18 Q40 22 80 18 T160 20" stroke="#cbbca4" stroke-width="5.2" fill="none"/>
    <path d="M0 18 Q40 22 80 18 T160 20" stroke="#7d5b3e" stroke-width="2.6" fill="none" stroke-dasharray="1.3 2.3"/>
    <path d="M0 16.4 Q40 20.4 80 16.4 T160 18.4 M0 19.6 Q40 23.6 80 19.6 T160 21.6" stroke="#5d5850" stroke-width=".85" fill="none"/>
    <!-- rivière & berges (sud-est, sous le ponton) -->
    <path d="M114 110 Q124 89 160 83 L160 110Z" fill="#d9c698"/>
    <path d="M118 110 Q128 92 160 86 L160 110Z" fill="#6cc0ec"/>
    <path d="M123 110 Q133 96 160 91 L160 110Z" fill="#4b9ed9"/>
    <path d="M128 103 Q138 99 148 100 M139 95 Q148 92 156 93" stroke="#d0eefc" stroke-width="1" fill="none" stroke-linecap="round" opacity=".85"/>
    <!-- chemins du village avec bordures sable -->
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M22 34 Q50 52 80 57 Q110 58 131 38 M80 57 Q86 38 92 22 M62 28 Q70 42 80 57 M80 57 Q60 72 42 75 M80 57 Q98 71 109 77 M109 77 Q122 82 132 84" stroke="#cfa974" stroke-width="8.4"/>
        <path d="M22 34 Q50 52 80 57 Q110 58 131 38 M80 57 Q86 38 92 22 M62 28 Q70 42 80 57 M80 57 Q60 72 42 75 M80 57 Q98 71 109 77 M109 77 Q122 82 132 84" stroke="#f5dfb0" stroke-width="6.4"/>
    </g>
    <!-- place pavée autour de la fontaine -->
    <ellipse cx="80" cy="57" rx="16" ry="11" fill="#d5c6a8" stroke="#b9a786" stroke-width=".9"/>
    <ellipse cx="80" cy="57" rx="13.5" ry="9" fill="#ece1c8"/>
    <ellipse cx="80" cy="57" rx="9" ry="6" fill="none" stroke="#d5c6a8" stroke-width=".7" stroke-dasharray="2.4 1.8"/>
    <!-- parterres fleuris près de la boutique de fleurs & de la place -->
    <g opacity=".9">
        <circle cx="48" cy="30" r="1.2" fill="#ff96b4"/><circle cx="51" cy="33" r="1.1" fill="#ffd95a"/><circle cx="45" cy="33" r="1.1" fill="#fff7d6"/>
        <circle cx="96" cy="50" r="1.1" fill="#ffd95a"/><circle cx="99" cy="53" r="1.1" fill="#ff96b4"/><circle cx="64" cy="65" r="1.1" fill="#fff7d6"/>
    </g>
    <!-- bosquets d'arbres illustrés (feuillus & sapins avec ombres) -->
    <g>
        <ellipse cx="8" cy="61" rx="6.5" ry="2.6" fill="#528a36" opacity=".32"/>
        <circle cx="6" cy="56" r="5" fill="#4f9d40"/><circle cx="10" cy="57" r="4.2" fill="#63b54d"/><circle cx="7" cy="54" r="3" fill="#82cf62" opacity=".7"/>
        <ellipse cx="14" cy="98" rx="8" ry="3" fill="#528a36" opacity=".32"/>
        <circle cx="10" cy="93" r="5.5" fill="#48933b"/><circle cx="16" cy="94" r="4.8" fill="#5fb14a"/><circle cx="12" cy="91" r="3.2" fill="#7ec95f" opacity=".68"/>
        <ellipse cx="64" cy="99" rx="6.5" ry="2.4" fill="#528a36" opacity=".3"/>
        <circle cx="62" cy="95" r="4.6" fill="#4f9d40"/><circle cx="66" cy="96" r="3.8" fill="#67b951"/><circle cx="63" cy="93" r="2.6" fill="#85d265" opacity=".7"/>
        <ellipse cx="151" cy="56" rx="6.5" ry="2.5" fill="#528a36" opacity=".3"/>
        <path d="M150 45 L155 53 L152.5 53 L156 58 L144 58 L147.5 53 L145 53Z" fill="#357546"/>
        <path d="M142 50 L146 56 L144 56 L147 60 L137 60 L140 56 L138 56Z" fill="#428954"/>
        <ellipse cx="136" cy="11" rx="6" ry="2.2" fill="#528a36" opacity=".28"/>
        <circle cx="134" cy="7" r="4.4" fill="#4f9d40"/><circle cx="139" cy="8" r="3.6" fill="#67b951"/>
        <ellipse cx="26" cy="9" rx="5.5" ry="2" fill="#528a36" opacity=".28"/>
        <path d="M26 1 L30 7 L28 7 L31 11 L21 11 L24 7 L22 7Z" fill="#357546"/>
    </g>
</svg>`,
    hamlet: `<svg class="vmap-bg" viewBox="0 0 160 110" preserveAspectRatio="none" aria-hidden="true">
    <rect width="160" height="110" fill="#a2d773"/>
    <!-- coteaux vallonnés -->
    <path d="M0 24 Q24 10 52 18 Q84 6 116 16 Q140 8 160 18 L160 0 L0 0Z" fill="#88c55a"/>
    <path d="M0 100 Q46 86 98 98 Q132 106 160 92 L160 110 L0 110Z" fill="#8cc95e" opacity=".7"/>
    <!-- parcelle dorée près du moulin à vent (nord-est) -->
    <path d="M112 22 Q132 16 154 24 L152 44 Q130 38 110 42Z" fill="#d9cf72" opacity=".72"/>
    <path d="M114 27 Q132 22 150 28 M113 33 Q131 28 150 34 M112 38 Q130 34 148 39" stroke="#bfa84a" stroke-width=".9" fill="none" opacity=".65"/>
    <!-- enclos du haras (nord-ouest) -->
    <rect x="10" y="18" width="34" height="22" rx="4" fill="#95cf65" stroke="#9b7348" stroke-width="1.2" stroke-dasharray="3 1.5" opacity=".82"/>
    <!-- rivière sinueuse avec berges sable & reflets -->
    <path d="M0 59 Q30 47 60 57 Q90 67 120 55 Q142 47 160 51 L160 72 Q140 68 120 76 Q90 88 60 78 Q30 68 0 80Z" fill="#d7c494"/>
    <path d="M0 61 Q30 49 60 59 Q90 69 120 57 Q142 49 160 53 L160 69 Q140 65 120 73 Q90 85 60 75 Q30 65 0 77Z" fill="#63b9e8"/>
    <path d="M0 64 Q30 53 60 63 Q90 73 120 61 Q142 54 160 57 L160 66 Q140 62 120 70 Q90 81 60 72 Q30 62 0 73Z" fill="#4698d4"/>
    <path d="M8 67 Q18 64 28 66 M84 74 Q96 71 108 72 M132 61 Q142 58 152 60" stroke="#cfedfc" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".88"/>
    <!-- chemins champêtres bordés (passage unique au pont à gauche) -->
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M30 10 Q31 30 34 54 M35 76 Q44 88 78 88 Q106 88 122 76 M32 30 Q58 34 80 44 Q106 42 130 37" stroke="#cca570" stroke-width="7.4"/>
        <path d="M30 10 Q31 30 34 54 M35 76 Q44 88 78 88 Q106 88 122 76 M32 30 Q58 34 80 44 Q106 42 130 37" stroke="#f4ddb0" stroke-width="5.4"/>
    </g>
    <!-- petites placettes sous la salle des fêtes & le kiosque -->
    <ellipse cx="80" cy="44" rx="11" ry="7.5" fill="#eadec4" stroke="#c8b795" stroke-width=".8"/>
    <circle cx="122" cy="75" r="8.5" fill="#eadec4" stroke="#c8b795" stroke-width=".8"/>
    <!-- arbres illustrés & roseaux -->
    <g>
        <ellipse cx="9" cy="43" rx="6" ry="2.2" fill="#4d8534" opacity=".3"/>
        <circle cx="7" cy="39" r="4.6" fill="#4f9d40"/><circle cx="11" cy="40" r="3.8" fill="#67b951"/><circle cx="8" cy="37" r="2.6" fill="#84d164" opacity=".68"/>
        <ellipse cx="64" cy="21" rx="5.5" ry="2" fill="#4d8534" opacity=".28"/>
        <circle cx="62" cy="17" r="4.2" fill="#4f9d40"/><circle cx="66" cy="18" r="3.5" fill="#67b951"/>
        <ellipse cx="148" cy="96" rx="7.5" ry="2.8" fill="#4d8534" opacity=".32"/>
        <circle cx="145" cy="91" r="5.2" fill="#48933b"/><circle cx="151" cy="92" r="4.4" fill="#61b34c"/><circle cx="147" cy="89" r="3" fill="#82ce62" opacity=".68"/>
        <ellipse cx="106" cy="100" rx="6" ry="2.2" fill="#4d8534" opacity=".3"/>
        <path d="M106 90 L110 97 L108 97 L111 101 L101 101 L104 97 L102 97Z" fill="#357546"/>
        <ellipse cx="150" cy="22" rx="5.5" ry="2" fill="#4d8534" opacity=".28"/>
        <path d="M150 13 L154 19 L152 19 L155 23 L145 23 L148 19 L146 19Z" fill="#357546"/>
    </g>
</svg>`,
    port: `<svg class="vmap-bg" viewBox="0 0 160 110" preserveAspectRatio="none" aria-hidden="true">
    <rect width="160" height="110" fill="#4da2df"/>
    <path d="M96 48 L160 44 L160 110 L0 110 L0 90 L94 90Z" fill="#3f91cf" opacity=".45"/>
    <path d="M0 0 L160 0 L160 52 Q142 54 122 49 Q104 45 92 50 L0 52Z" fill="#e9d6a8"/>
    <path d="M94 50 Q106 47 122 50 Q142 55 160 53" stroke="#bfe6fb" stroke-width="1.6" fill="none" opacity=".85"/>
    <path d="M0 0 L160 0 L160 31 Q124 37 92 29 Q56 22 30 34 Q14 40 0 36Z" fill="#9bd96f"/>
    <path d="M0 0 L160 0 L160 14 Q118 22 76 12 Q36 4 0 16Z" fill="#89cb5e" opacity=".6"/>
    ${[
        [7, 15, 1],
        [152, 15, 1],
        [116, 11, 0.85],
        [38, 11, 0.85],
    ]
        .map(([x, y, s]) => bosquet(x, y, s))
        .join('')}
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
    <defs>
        <linearGradient id="alpSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#8ecdf5"/><stop offset="100%" stop-color="#dcf2ff"/>
        </linearGradient>
    </defs>
    <rect width="160" height="58" fill="url(#alpSky)"/>
    <!-- sommets alpins facettés + crêtes enneigées -->
    <path d="M-4 54 L28 14 L52 38 L78 6 L104 34 L128 11 L164 46 L164 110 L-4 110Z" fill="#7d9ab6"/>
    <path d="M28 14 L52 38 L34 44 L28 24Z M78 6 L104 34 L82 40 L78 18Z M128 11 L164 46 L136 44 L128 22Z" fill="#5e7c9b" opacity=".45"/>
    <path d="M20 24 L28 14 L36 24 L32 21 L28 26 L24 21Z M70 16 L78 6 L86 16 L82 13 L78 18 L74 13Z M120 21 L128 11 L136 21 L132 18 L128 23 L124 18Z" fill="#ffffff"/>
    <!-- estives et alpage en deux plans -->
    <path d="M0 44 Q38 30 80 40 Q122 48 160 36 L160 110 L0 110Z" fill="#a2db74"/>
    <path d="M0 64 Q44 52 86 64 Q124 74 160 60 L160 110 L0 110Z" fill="#88cb5c"/>
    <path d="M0 64 Q44 52 86 64 Q124 74 160 60" fill="none" stroke="#c8f09c" stroke-width="1.4" opacity=".6"/>
    <!-- petit lac d'altitude -->
    <ellipse cx="114" cy="48" rx="11.5" ry="5" fill="#d9cca4"/>
    <ellipse cx="114" cy="48" rx="9.8" ry="4" fill="#5eb6e6"/>
    <path d="M109 47 Q114 45.6 119 47" stroke="#d4f1ff" stroke-width=".9" fill="none" stroke-linecap="round"/>
    <!-- sentiers d'alpage bordés -->
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M32 39 Q56 46 82 66 M92 33 Q88 50 82 66 M132 48 Q122 66 82 66 M42 78 Q62 74 82 66 Q108 76 134 75" stroke="#c6a374" stroke-width="6.4"/>
        <path d="M32 39 Q56 46 82 66 M92 33 Q88 50 82 66 M132 48 Q122 66 82 66 M42 78 Q62 74 82 66 Q108 76 134 75" stroke="#f2ddb4" stroke-width="4.6"/>
    </g>
    <!-- rochers calcaires & fleurs des Alpes -->
    <g fill="#9aa4ad"><ellipse cx="64" cy="48" rx="4.2" ry="2"/><ellipse cx="67" cy="49" rx="2.6" ry="1.4" fill="#b7c0c8"/></g>
    <g opacity=".9"><circle cx="20" cy="60" r="1" fill="#4f88e8"/><circle cx="24" cy="63" r="1" fill="#fff"/><circle cx="146" cy="92" r="1" fill="#4f88e8"/><circle cx="62" cy="96" r="1" fill="#fff"/></g>
    <!-- sapins alpins étagés avec ombres & pointes enneigées -->
    <g>
        <ellipse cx="11" cy="74" rx="5.5" ry="2" fill="#3a6b2e" opacity=".32"/>
        <path d="M11 60 L16 68 L13.5 68 L17 74 L5 74 L8.5 68 L6 68Z" fill="#2c6940"/>
        <path d="M11 60 L13.5 64 Q11 65.5 8.5 64Z" fill="#f4fbff" opacity=".88"/>
        <ellipse cx="148" cy="66" rx="5" ry="1.8" fill="#3a6b2e" opacity=".3"/>
        <path d="M148 53 L152.5 60 L150.5 60 L153.5 66 L142.5 66 L145.5 60 L143.5 60Z" fill="#2c6940"/>
        <path d="M148 53 L150 56.5 Q148 57.5 146 56.5Z" fill="#f4fbff" opacity=".85"/>
        <ellipse cx="106" cy="103" rx="6" ry="2.2" fill="#3a6b2e" opacity=".32"/>
        <path d="M106 89 L111 97 L108.5 97 L112 103 L100 103 L103.5 97 L101 97Z" fill="#275f3a"/>
        <path d="M96 94 L100 100 L98 100 L101 105 L91 105 L94 100 L92 100Z" fill="#367a4b"/>
        <ellipse cx="14" cy="98" rx="5" ry="1.8" fill="#3a6b2e" opacity=".3"/>
        <path d="M14 86 L18 93 L16 93 L19 98 L9 98 L12 93 L10 93Z" fill="#327347"/>
    </g>
</svg>`,
    domaine: `<svg class="vmap-bg" viewBox="0 0 160 110" preserveAspectRatio="none" aria-hidden="true">
    <defs>
        <linearGradient id="domSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#9ad4f5"/><stop offset="100%" stop-color="#f7edd0"/>
        </linearGradient>
    </defs>
    <rect width="160" height="44" fill="url(#domSky)"/>
    <!-- affleurement de craie derrière la crayère -->
    <path d="M58 28 Q82 8 106 28Z" fill="#ece6d4" stroke="#cfc6b0" stroke-width=".9"/>
    <!-- coteaux viticoles dorés -->
    <path d="M0 36 Q40 16 82 28 Q122 38 160 20 L160 110 L0 110Z" fill="#bedd7c"/>
    <path d="M0 58 Q48 42 96 54 Q130 62 160 48 L160 110 L0 110Z" fill="#9bd56a"/>
    <path d="M0 84 Q56 72 110 86 Q138 92 160 82 L160 110 L0 110Z" fill="#88c55a" opacity=".75"/>
    <!-- rangs de vigne ordonnés & grappes -->
    <g stroke="#568d2e" stroke-width="1.7" stroke-linecap="round" fill="none" opacity=".8">
        <path d="M6 45 Q38 29 72 39"/><path d="M6 51 Q38 35 72 45"/><path d="M8 57 Q40 41 70 51"/>
        <path d="M98 37 Q128 27 156 23"/><path d="M98 43 Q128 33 156 29"/><path d="M100 49 Q130 39 156 35"/>
    </g>
    <g fill="#7d3b8f" opacity=".88">
        <circle cx="18" cy="43" r="1.3"/><circle cx="42" cy="36" r="1.3"/><circle cx="60" cy="40" r="1.3"/>
        <circle cx="28" cy="49" r="1.2"/><circle cx="116" cy="33" r="1.3"/><circle cx="140" cy="27" r="1.3"/><circle cx="130" cy="37" r="1.2"/>
    </g>
    <!-- allées gravillonnées du domaine -->
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M35 38 Q56 54 78 68 M83 24 Q82 46 78 68 M118 32 Q102 52 78 68 M32 80 Q56 76 78 68 Q104 75 128 73" stroke="#cbb082" stroke-width="6.8"/>
        <path d="M35 38 Q56 54 78 68 M83 24 Q82 46 78 68 M118 32 Q102 52 78 68 M32 80 Q56 76 78 68 Q104 75 128 73" stroke="#f5e4be" stroke-width="4.8"/>
    </g>
    <ellipse cx="78" cy="68" rx="13" ry="8.5" fill="#efe2c4" stroke="#cab28a" stroke-width=".8"/>
    <!-- cyprès & verger à cidre -->
    <g>
        <ellipse cx="10" cy="70" rx="4" ry="1.6" fill="#467a2e" opacity=".3"/>
        <path d="M10 53 Q13.5 60 12 70 L8 70 Q6.5 60 10 53Z" fill="#2f6b3c"/>
        <path d="M16 56 Q19 62 18 70 L14 70 Q13 62 16 56Z" fill="#3c7d48"/>
        <ellipse cx="148" cy="94" rx="7" ry="2.5" fill="#467a2e" opacity=".3"/>
        <circle cx="145" cy="89" r="4.8" fill="#529e40"/><circle cx="151" cy="90" r="4.2" fill="#67b850"/>
        <circle cx="144" cy="88" r="1" fill="#e04a3a"/><circle cx="151" cy="89" r="1" fill="#e04a3a"/>
        <ellipse cx="64" cy="98" rx="6" ry="2.2" fill="#467a2e" opacity=".28"/>
        <circle cx="62" cy="94" r="4.4" fill="#529e40"/><circle cx="67" cy="95" r="3.6" fill="#67b850"/>
    </g>
</svg>`,
    island: `<svg class="vmap-bg" viewBox="0 0 160 110" preserveAspectRatio="none" aria-hidden="true">
    <!-- mer tropicale & lagon turquoise -->
    <rect width="160" height="110" fill="#359ac7"/>
    <path d="M10 66 Q2 36 30 20 Q60 4 104 8 Q148 14 156 46 Q162 82 128 98 Q90 110 50 104 Q16 96 10 66Z" fill="#5cc6df"/>
    <path d="M14 65 Q7 39 32 23 Q60 8 102 12 Q144 16 152 46 Q158 79 126 94 Q90 106 52 100 Q20 93 14 65Z" fill="#89dfee" opacity=".72"/>
    <!-- reflets sur l'océan -->
    <g stroke="#d2f4fc" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".82">
        <path d="M6 18 Q16 15 26 18"/><path d="M124 12 Q134 9 144 12"/><path d="M138 98 Q148 95 156 98"/><path d="M56 105 Q66 102 76 105"/>
    </g>
    <!-- plage dorée & sable mouillé -->
    <path d="M18 64 Q12 41 35 26 Q62 11 101 15 Q139 19 149 46 Q154 77 123 91 Q90 102 54 96 Q23 90 18 64Z" fill="#e5c884"/>
    <path d="M21 63 Q16 42 37 28 Q62 14 100 18 Q136 22 145 47 Q150 75 121 88 Q89 99 56 93 Q26 87 21 63Z" fill="#f7e4b0"/>
    <!-- végétation luxuriante de l'île -->
    <path d="M30 60 Q26 42 44 31 Q66 19 98 23 Q129 27 137 49 Q141 72 115 82 Q88 90 58 86 Q34 80 30 60Z" fill="#77cb52"/>
    <path d="M44 48 Q56 30 88 30 Q116 32 122 50 Q110 64 78 62 Q52 60 44 48Z" fill="#5fb642" opacity=".68"/>
    <!-- ponton du bac en bois (ouest) -->
    <g>
        <path d="M0 73 L24 71 L24 79 L0 81Z" fill="#a8693a" stroke="#6d411f" stroke-width=".9"/>
        <path d="M5 72.5 L5 80.5 M10 72 L10 80 M15 71.7 L15 79.7 M20 71.3 L20 79.3" stroke="#7c4b24" stroke-width=".8"/>
        <circle cx="23" cy="72" r="1.1" fill="#5b3518"/><circle cx="23" cy="78" r="1.1" fill="#5b3518"/>
    </g>
    <!-- sentiers de sable courbes sur l'île -->
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M26 76 Q54 78 80 78 Q106 78 128 76 M80 78 C58 70 42 54 50 38 C58 26 84 24 102 30 C120 36 130 48 124 60 C118 70 98 76 80 78" stroke="#d8bd80" stroke-width="6"/>
        <path d="M26 76 Q54 78 80 78 Q106 78 128 76 M80 78 C58 70 42 54 50 38 C58 26 84 24 102 30 C120 36 130 48 124 60 C118 70 98 76 80 78" stroke="#f7e4b6" stroke-width="4.2"/>
    </g>
    <!-- palmiers tropicaux & fleurs d'hibiscus -->
    <g>
        <path d="M42 54 Q40 46 44 40" stroke="#8a5a2b" stroke-width="2" fill="none" stroke-linecap="round"/>
        <path d="M44 40 Q37 37 34 42 M44 40 Q39 33 45 32 M44 40 Q51 35 53 41 M44 40 Q49 42 50 47" stroke="#2f8536" stroke-width="2" fill="none" stroke-linecap="round"/>
        <path d="M112 49 Q114 41 110 35" stroke="#8a5a2b" stroke-width="2" fill="none" stroke-linecap="round"/>
        <path d="M110 35 Q103 33 101 38 M110 35 Q107 28 113 28 M110 35 Q117 31 119 37 M110 35 Q116 38 116 43" stroke="#2f8536" stroke-width="2" fill="none" stroke-linecap="round"/>
        <path d="M74 56 Q72 50 75 45" stroke="#8a5a2b" stroke-width="1.7" fill="none" stroke-linecap="round"/>
        <path d="M75 45 Q69 43 68 47 M75 45 Q73 40 78 40 M75 45 Q81 43 82 47" stroke="#39943e" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <circle cx="62" cy="64" r="1.4" fill="#ff5e7e"/><circle cx="94" cy="58" r="1.3" fill="#ffd94a"/><circle cx="104" cy="70" r="1.3" fill="#ff78a0"/>
    </g>
</svg>`,
    station: `<svg class="vmap-bg" viewBox="0 0 160 110" preserveAspectRatio="none" aria-hidden="true">
    <rect width="160" height="110" fill="#9ed670"/>
    <!-- pelouses botaniques en terrasses -->
    <path d="M0 0 L160 0 L160 28 Q120 34 80 28 Q40 22 0 30Z" fill="#8dc95e"/>
    <path d="M0 84 Q40 78 80 86 Q120 94 160 82 L160 110 L0 110Z" fill="#8bc75c" opacity=".75"/>
    <!-- carrés d'essais botaniques (nord-ouest & sud-est) -->
    <g>
        <rect x="6" y="10" width="38" height="22" rx="3" fill="#84be55" stroke="#5e9639" stroke-width="1"/>
        <path d="M10 15 L40 15 M10 21 L40 21 M10 27 L40 27" stroke="#5b9134" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="16" cy="15" r="1.1" fill="#ff96b4"/><circle cx="28" cy="15" r="1.1" fill="#ffd84a"/><circle cx="34" cy="21" r="1.1" fill="#a87ce6"/>
        <rect x="116" y="84" width="38" height="20" rx="3" fill="#84be55" stroke="#5e9639" stroke-width="1"/>
        <path d="M120 89 L150 89 M120 94 L150 94 M120 99 L150 99" stroke="#5b9134" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="126" cy="89" r="1.1" fill="#ffd84a"/><circle cx="138" cy="94" r="1.1" fill="#ff6b6b"/><circle cx="146" cy="99" r="1.1" fill="#fff6cc"/>
    </g>
    <!-- allées gravillonnées bordées de pierre -->
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M0 58 Q40 54 78 66 Q118 72 160 56 M78 66 L80 24 M78 66 L78 106 M35 44 Q56 54 78 66 M118 42 Q98 54 78 66 M32 77 Q56 72 78 66 Q104 72 128 75" stroke="#c8b796" stroke-width="6.8"/>
        <path d="M0 58 Q40 54 78 66 Q118 72 160 56 M78 66 L80 24 M78 66 L78 106 M35 44 Q56 54 78 66 M118 42 Q98 54 78 66 M32 77 Q56 72 78 66 Q104 72 128 75" stroke="#f5e7cb" stroke-width="4.8"/>
    </g>
    <!-- rotonde centrale autour du laboratoire -->
    <ellipse cx="78" cy="66" rx="15" ry="10.5" fill="#d9ccb0" stroke="#b9a889" stroke-width=".9"/>
    <ellipse cx="78" cy="66" rx="12.5" ry="8.5" fill="#f1e6cf"/>
    <!-- haies taillées & bosquets -->
    <g>
        <rect x="52" y="18" width="12" height="4.2" rx="2.1" fill="#4f943c"/>
        <rect x="96" y="18" width="12" height="4.2" rx="2.1" fill="#4f943c"/>
        <ellipse cx="149" cy="40" rx="6" ry="2.2" fill="#467d30" opacity=".3"/>
        <circle cx="147" cy="36" r="4.6" fill="#4f9d40"/><circle cx="151" cy="37" r="3.8" fill="#67b951"/>
        <ellipse cx="10" cy="68" rx="6" ry="2.2" fill="#467d30" opacity=".3"/>
        <circle cx="8" cy="64" r="4.6" fill="#4f9d40"/><circle cx="12" cy="65" r="3.8" fill="#67b951"/>
        <ellipse cx="100" cy="103" rx="5.5" ry="2" fill="#467d30" opacity=".28"/>
        <circle cx="98" cy="99" r="4.2" fill="#4f9d40"/><circle cx="102" cy="100" r="3.4" fill="#67b951"/>
        <circle cx="14" cy="96" r="1.4" fill="#ffd23f"/><circle cx="20" cy="100" r="1.3" fill="#ff7896"/><circle cx="136" cy="15" r="1.4" fill="#ffd23f"/><circle cx="143" cy="18" r="1.3" fill="#ff7896"/>
    </g>
</svg>`,
};
