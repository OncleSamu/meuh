// 1.218 : « Meilleur accord » propose la meilleure recette déjà connue et faisable avec le stock.
// Trouver de nouveaux accords reste au joueur.
// rate(recette) => { can, stars, value } ; à étoiles égales, la fournée qui rapporte le plus
export function bestKnown(list, rate) {
    let best = null;
    for (const c of list) {
        const r = rate(c);
        if (!r || !r.can) continue;
        if (!best || r.stars > best.stars || (r.stars === best.stars && r.value > best.value)) best = { ...r, id: c.id, recipe: c };
    }
    return best;
}
