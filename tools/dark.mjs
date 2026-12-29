// 1.75 : le thème sombre de l'interface, fabriqué à partir des styles clairs.
// Chaque règle qui pose une couleur est recopiée sous « html.dark », couleurs transformées :
//   - les fonds clairs (papier, crème, blanc) deviennent un brun sombre de la même teinte ;
//   - le texte foncé (l'encre) devient crème ; le texte clair (sur les boutons) ne bouge pas ;
//   - les traits (bordures, ombres) restent sombres : var(--ink) y devient var(--line) ;
//   - les couleurs franches (boutons verts, dorés, rouges) gardent leur éclat.
// Le décor (ciel, collines, météo, champ, verger) n'est pas touché : il a déjà sa nuit.
import postcss from 'postcss';

const SKIP_FILES = ['10-scene.css', '94-casino-table.css', '94-casino-cartes.css', '94-casino-machines.css', '94-casino-courses.css', '94-casino-des.css', '95-tcg4-arene.css'];
const SKIP_SEL =
    /#(sky|hills?|weather|night|sun|moon|scene)\b|\.(cloud(?!-)|orb|hill|rain|snow|leaves|petals|flutter|glint|pbar|soil|sprout)\b|::?(-webkit-)?scrollbar|@keyframes/;
const PROPS =
    /^(background(-color|-image)?|color|border(-(top|right|bottom|left))?(-color)?|outline(-color)?|box-shadow|text-shadow|fill|stroke|caret-color|accent-color|--)/;

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
function toHsl(r, g, b) {
    (r /= 255), (g /= 255), (b /= 255);
    const mx = Math.max(r, g, b),
        mn = Math.min(r, g, b),
        l = (mx + mn) / 2;
    if (mx === mn) return [0, 0, l];
    const d = mx - mn,
        s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, s, l];
}
function toRgb(h, s, l) {
    const k = n => (n + h / 30) % 12,
        a = s * Math.min(l, 1 - l);
    const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
    return [f(0), f(8), f(4)].map(x => Math.round(x * 255));
}
const hex = (r, g, b) => '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');

// mode : 'bg' (fond : le clair devient sombre), 'fg' (texte : le foncé devient clair), 'line' (trait : on garde le sombre)
function mapColor(r, g, b, a, mode) {
    const [h, s, l] = toHsl(r, g, b);
    let L = l,
        S = s;
    // Préserver les reflets blancs translucides (holos MeuhCG, brillances) au lieu de les noircir
    if (mode === 'bg' && l >= 0.88 && a < 0.78) return null;
    if (mode === 'bg' && l >= 0.78) {
        L = 0.13 + (1 - l) * 0.55;
        S = Math.min(s, 0.4) * 0.8;
    } else if (mode === 'bg' && l >= 0.6 && s < 0.6) {
        L = 0.22 + (1 - l) * 0.3;
        S = s * 0.65;
    } else if (mode === 'fg' && l <= 0.46) {
        L = 0.9 - l * 0.35;
        S = Math.min(s, 0.45);
    } else if (mode === 'line' && l >= 0.85 && a < 1) {
        // les reflets blancs des ombres : un peu de lumière seulement
        return `rgba(255, 240, 210, ${(a * 0.25).toFixed(2)})`;
    } else return null;
    const [R, G, B] = toRgb(h, S, clamp(L));
    return a < 1 ? `rgba(${R}, ${G}, ${B}, ${a})` : hex(R, G, B);
}
function parseColor(c) {
    let m;
    if ((m = c.match(/^#([0-9a-f]{3,8})$/i))) {
        let x = m[1];
        if (x.length <= 4) x = [...x].map(ch => ch + ch).join('');
        const n = parseInt(x.slice(0, 6), 16);
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255, x.length === 8 ? parseInt(x.slice(6), 16) / 255 : 1];
    }
    if ((m = c.match(/^rgba?\(([^)]+)\)$/i))) {
        const p = m[1]
            .split(/[\s,/]+/)
            .filter(Boolean)
            .map(Number);
        return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
    }
    if (c === 'white') return [255, 255, 255, 1];
    return null;
}
const COLOR_RX = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|\bwhite\b/g;

function transformValue(prop, value) {
    if (/url\(/.test(value) && !/gradient/.test(value)) return null;
    // les images en ligne (dessins) ne bougent pas : on ne touche qu'en dehors des url(...)
    const parts = value.split(/(url\((?:[^()]|\([^)]*\))*\))/);
    const mode = /^(color|fill|caret-color)$/.test(prop) ? 'fg' : /shadow|^border|^outline|stroke/.test(prop) ? 'line' : 'bg';
    let changed = false;
    const out = parts
        .map(p => {
            if (p.startsWith('url(')) return p;
            let q = p;
            if (mode === 'line' && /var\(--ink(?:\s*,[^)]+)?\)/.test(q)) {
                q = q.replace(/var\(--ink(?:\s*,[^)]+)?\)/g, 'var(--line)');
                changed = true;
            }
            q = q.replace(COLOR_RX, c => {
                const rgb = parseColor(c);
                if (!rgb) return c;
                const n = mapColor(...rgb, mode);
                if (n) changed = true;
                return n || c;
            });
            return q;
        })
        .join('');
    return changed ? out : null;
}

const scope = sel =>
    sel
        .split(',')
        .map(s => {
            s = s.trim();
            if (s.startsWith(':root')) return s.replace(':root', 'html.dark');
            if (/^html\.dark\b/.test(s)) return s;
            if (/^html\b/.test(s)) return s.replace(/^html/, ':where(html.dark)');
            return `:where(html.dark) ${s}`;
        })
        .join(', ');

const CONTAINERS =
    /(^|[\s>+~,.])(body|field|orchard|meadow|sea|pond|plot|lily|tree-art|reel-zone|res-row|auction-card|holiday-card|island|desert|card|view|sheet)\b/;
// un fond qui reste clair et coloré en sombre (boutons dorés, verts, bleus ; jaunes vifs)
const BRIGHT_VARS = /var\(--(gold|leaf|leaf-l|water|blue-l|xp|pink|red-l)\)/;
function brightBg(value) {
    if (/url\(/.test(value) && !/gradient/.test(value)) return false;
    if (BRIGHT_VARS.test(value)) return true;
    const cs = value.match(COLOR_RX) || [];
    return cs.some(c => {
        const rgb = parseColor(c);
        if (!rgb || rgb[3] < 0.6) return false;
        const [, sat, l] = toHsl(rgb[0], rgb[1], rgb[2]);
        return l >= 0.5 && l < 0.78 && sat >= 0.45;
    });
}

const VEIL = /^rgba\(\s*255\s*,\s*2[345]\d\s*,\s*2[0-5]\d\s*,\s*(0?\.[2-7]\d*)\s*\)$/;
const SHINE_SEL = /tcg|tc2|holo|shine|glare|gloss|reflet|::?(before|after)|bubble|bulle/;
export function darkCss(files) {
    const out = postcss.root();
    for (const [name, css] of files) {
        if (SKIP_FILES.includes(name)) continue;
        const root = postcss.parse(css);
        root.walkRules(rule => {
            if (rule.parent && rule.parent.type === 'atrule' && /keyframes/.test(rule.parent.name)) return;
            if (SKIP_SEL.test(rule.selector)) return;
            if (/^:root$/.test(rule.selector.trim())) return; // les variables sombres sont écrites à la main
            if (/\bhtml\.dark\b/.test(rule.selector)) return; // déjà écrite à la main pour le mode sombre
            // :where(html.dark) a une spécificité nulle : seules les déclarations réellement transformées
            // (et les fonds vifs qui imposent une encre sombre) ont besoin d'être émises
            const decls = [];
            let bright = false,
                setsColor = false;
            rule.walkDecls(d => {
                // une variable de fond vive (les boutons : --b: var(--gold)) : texte foncé aussi
                if (d.prop.startsWith('--') && /^--(b|bg)$/.test(d.prop) && brightBg(d.value)) bright = true;
                if (!PROPS.test(d.prop) || d.prop.startsWith('--')) return;
                if (d.prop === 'color' && !/var\(--ink(-soft)?\)/.test(d.value)) setsColor = true;
                // 1.201 : un voile blanc uni (étiquettes, cases d'options) devient un voile crème très léger ;
                // gardé tel quel, il donnait du texte crème sur du gris clair. Les reflets (cartes, brillances) ne bougent pas.
                const veil = VEIL.exec(d.value.trim());
                if (veil && /^background(-color)?$/.test(d.prop) && !SHINE_SEL.test(rule.selector)) {
                    decls.push(postcss.decl({ prop: d.prop, value: `rgba(255, 240, 210, ${(+veil[1] * 0.16).toFixed(2)})`, important: d.important }));
                    return;
                }
                const v = transformValue(d.prop, d.value);
                // un fond vif (doré, vert, bleu) qui reste vif : le texte y reste foncé
                const isBright = /^background/.test(d.prop) && !v && brightBg(d.value);
                if (isBright) bright = true;
                if (v) decls.push(postcss.decl({ prop: d.prop, value: v, important: d.important }));
                else if (isBright) decls.push(postcss.decl({ prop: d.prop, value: d.value, important: d.important }));
            });
            // les grandes surfaces vives (l'herbe du champ, du verger, des prés ; la mer) gardent l'encre claire des cartes
            if (bright && !setsColor && !CONTAINERS.test(rule.selector)) {
                decls.push(postcss.decl({ prop: '--ink', value: '#3a2618' }));
                decls.push(postcss.decl({ prop: '--ink-soft', value: 'rgba(58, 38, 24, 0.68)' }));
                decls.push(postcss.decl({ prop: 'color', value: 'var(--ink)' }));
            }
            if (!decls.length) return;
            const r = postcss.rule({ selector: scope(rule.selector) });
            decls.forEach(d => r.append(d));
            // garder la requête média autour
            let node = r;
            for (let p = rule.parent; p && p.type === 'atrule'; p = p.parent) {
                const a = postcss.atRule({ name: p.name, params: p.params });
                a.append(node);
                node = a;
            }
            out.append(node);
        });
    }
    return out.toString();
}
