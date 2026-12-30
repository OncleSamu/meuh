// La ferme d'un jour : ce que valent les avantages, l'établi et les rencontres. Rien ici ne connaît le reste des règles.
// R.fx additionne les effets qui durent, R.tmp garde ceux qui s'arrêtent. Une partie d'un ancien code n'en a pas : tout vaut zéro
export function jourFx(R, k) {
    let v = (R.fx && R.fx[k]) || 0;
    if (R.tmp && R.tmp.length) for (const x of R.tmp) if (x.until > R.t) v += x.fx[k] || 0;
    return v;
}
// une fraction de produit s'accumule : 25 % de deux produits, c'est un de plus toutes les deux récoltes
export function jourMore(R, k, n, plus = 0) {
    const share = jourFx(R, k) + plus;
    if (share <= 0) return 0;
    const acc = (R.acc = R.acc || {});
    acc[k] = (acc[k] || 0) + n * share + 1e-9;
    const whole = Math.floor(acc[k]);
    acc[k] -= whole;
    return whole;
}
export function jourAddFx(R, fx) {
    R.fx = R.fx || {};
    for (const [k, v] of Object.entries(fx || {})) R.fx[k] = (R.fx[k] || 0) + v;
}
// ce que la 1.276 compte en plus pendant une partie
export const jourExtra3 = () => ({
    fx: {},
    tmp: [],
    acc: {},
    perks: [], // les avantages pris, dans l'ordre
    fams: [], // les familles réunies
    asks: [], // ce qui attend une réponse : { k: 'perk', ids, alt } ou { k: 'meet', id }
    askN: 0, // les rendez-vous déjà venus
    askX: 0, // les tirages en plus déjà pris
    flip: 0,
    bench: {}, // les paliers de l'établi
    free: 0, // les tours d'établi offerts
    cnt: { harv: 0, pick: 0, gather: 0, lots: 0, items: 0, meets: 0, bench: 0, big: 0 },
    qs: [0, 0, 0, 0],
    low: null,
    peak: 0,
    tired: {},
    fertFree: 0,
    trace: [],
    lost: { empty: 0, ripe: 0, dry: 0, mach: 0, all: 0, machAll: 0 },
    stars: [], // les défis réussis
    // 1.294
    elan: 0,
    hourEnd: 0, // la fin de l'heure dorée
    boostN: 0, // le coup de pouce, une fois de plus
    boosted: false, // il a servi au moins une fois
    plus: [], // les contraintes qu'un avantage ajoute
    pardon: false,
    step: 0, // les petits buts réussis, et ceux qu'on a passés
    skips: 0,
    mark: null,
    rung: 0,
    vein: 0,
    guestN: 0,
    luckN: 0,
    taleN: 0,
    saidN: 0,
    sells: 0,
    bests: {},
    known: {},
    lastSale: 0,
    bet: 0,
    said: null, // ce que dit le rival
});
