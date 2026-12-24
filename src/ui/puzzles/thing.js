// un dessin posé sur la case c d'une grille de casse-tête
export const thing = (g, c, html, cls = '') =>
    `<span class="pen-it ${cls}" style="left:${((c % g.N) / g.N) * 100}%;top:${(Math.floor(c / g.N) / g.N) * 100}%">${html}</span>`;
