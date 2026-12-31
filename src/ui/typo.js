// 1.57 : la typographie française. Un « ? », « ! », « : » ou « ; » ne doit jamais tomber seul en début de ligne :
// on colle l'espace qui précède (insécable), ainsi que celles des guillemets « ». Les textes du jeu gardent des espaces simples,
// l'interface les corrige au moment de l'affichage (texte ajouté ou modifié), sans toucher aux champs de saisie.
const NB = '\u00a0';
const RE = /([^\s\u00a0]) ([?!:;»])/g;
const RE_OPEN = /(«) /g;
// 1.59 : une durée ne se coupe jamais en fin de ligne (« 1 h 11 », « 49 min 09 », « 5 j 7 h »)
const RE_DUR = /(\d) (h|min|s|j|ms)(?= |$|[^\p{L}])/gu;
const RE_DUR2 = /(\d\u00a0(?:h|min|j)) (\d)/g;
// « 1 / 3 », « 40 / 40 » : un compte ne se coupe pas
const RE_FRAC = /(\d) \/ (\d)/g;
// 1.295 : « 30 % », « 20 °C », « 12 pièces », « ×3 » : l'unité reste avec son nombre
const RE_PCT = /(\d) (%|°C|kg|cm|m²|L\/h|L)(?![\p{L}\d])/gu;
// « niveau 12 », « étage 3 », « rang 2 », « n° 4 » : le numéro reste avec son mot
const RE_NUM = /(^|[^\p{L}])(niveau|niv\.|étage|rang|chapitre|n°|ch\.) (\d)/giu;
// « blé · maïs · orge » : le point médian finit la ligne, il n'en commence jamais une
const RE_DOT = / · /g;
// un grand nombre se lit par groupes de trois chiffres (« 13 113 », « 1 299 138 »)
const RE_BIG = /(^|[^\p{L}\d,.\u202f])(\d{5,})(?![\d,.])/gu;
// 1.59 : l'apostrophe typographique, même dans les textes gardés par une vieille sauvegarde (« L'école »)
const RE_APOS = /([A-Za-zÀ-ÿœŒ])'(?=[A-Za-zÀ-ÿœŒ])/g;

export function frenchSpaces(s) {
    // 1.64 : filet de sécurité : jamais de nombre à rallonge (« 8898.71186440678 ») à l'écran
    const t0 = String(s);
    const t = /\d\.\d{4,}/.test(t0) ? t0.replace(/(\d+)\.(\d{4,})/g, (m, i, d) => String(Math.round(Number(i + '.' + d)))) : t0;
    const a0 = t.includes("'") ? t.replace(RE_APOS, '$1’') : t;
    const a = /\d{5}/.test(a0) ? a0.replace(RE_BIG, (m, p, n) => p + Number(n).toLocaleString('fr-FR')) : a0;
    if (!a.includes(' ')) return a;
    return a
        .replace(RE, `$1${NB}$2`)
        .replace(RE_OPEN, `$1${NB}`)
        .replace(RE, `$1${NB}$2`)
        .replace(RE_DUR, `$1${NB}$2`)
        .replace(RE_DUR2, `$1${NB}$2`)
        .replace(RE_PCT, `$1${NB}$2`)
        .replace(RE_NUM, `$1$2${NB}$3`)
        .replace(RE_DOT, `${NB}· `)
        .replace(RE_FRAC, `$1${NB}/${NB}$2`);
}

const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'SVG', 'IMG']);
const SKIP_IDS = new Set(['fx', 'scene', 'ui-money', 'farm-clock-txt']);
const isSvgNode = n => !!(n && n.namespaceURI === 'http://www.w3.org/2000/svg');
const isSkippedEl = el =>
    !el ||
    el.nodeType !== 1 ||
    isSvgNode(el) ||
    SKIP.has(el.tagName.toUpperCase()) ||
    (el.id && SKIP_IDS.has(el.id)) ||
    (el.dataset && ('until' in el.dataset || 'liveT' in el.dataset));
const isInSkipped = node => {
    let el = node && node.nodeType === 1 ? node : node && node.parentElement;
    while (el && el !== document.body) {
        if (isSkippedEl(el)) return true;
        el = el.parentElement;
    }
    return false;
};

function fixNode(root) {
    if (!root) return;
    if (root.nodeType === 3) {
        if (isInSkipped(root.parentNode)) return;
        const v = root.nodeValue,
            f = frenchSpaces(v);
        if (f !== v) root.nodeValue = f;
        return;
    }
    if (isSkippedEl(root)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: n => {
            const p = n.parentNode;
            return p && isSkippedEl(p) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        },
    });
    let n;
    while ((n = w.nextNode())) {
        const f = frenchSpaces(n.nodeValue);
        if (f !== n.nodeValue) n.nodeValue = f;
    }
}

export function setupTypo() {
    if (typeof MutationObserver === 'undefined' || !document.body) return;
    const pending = new Set();
    let queued = false;
    const flush = () => {
        queued = false;
        const list = [...pending];
        pending.clear();
        for (const n of list) if (n.isConnected !== false) fixNode(n);
    };
    const obs = new MutationObserver(muts => {
        for (const m of muts) {
            if (isInSkipped(m.target)) continue;
            if (m.type === 'characterData') pending.add(m.target);
            else {
                for (const n of m.addedNodes) {
                    if (n.nodeType === 1 && isSkippedEl(n)) continue;
                    pending.add(n);
                }
            }
        }
        if (!queued && pending.size) {
            queued = true;
            // avant le prochain affichage : le texte corrigé est celui que l'on voit
            requestAnimationFrame(flush);
        }
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    fixNode(document.body);
}
