// 1.203 : bouteilles, étiquettes et vignes redessinées ; un dessin identique donne toujours le même texte.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BOTTLE_SHAPES, BOTTLE_SEALS, LABEL_SHAPES, LABEL_PAPERS, LABEL_CRESTS, DOMWINE_CLASSICS, VINE_TERROIRS, classicLook } from '../../src/data/domwine.js';
import { domWineSvg, domWineLabelSvg, labelMiniSvg, vinePlotSvg, vignobleScene } from '../../src/art/domwine.js';

const clean = svg => assert.doesNotMatch(svg, /NaN|undefined|null/);

test('toutes les bouteilles et étiquettes se dessinent, à toutes les tailles', () => {
    for (const b of BOTTLE_SHAPES)
        for (const l of LABEL_SHAPES)
            for (const size of ['sm', 'md', 'lg', 'xl']) clean(domWineSvg({ bottle: b.id, labelShape: l.id, classic: 'x', cared: true, name: 'Clos de la Vallée' }, size));
    for (const s of BOTTLE_SEALS) clean(domWineSvg({ seal: s.id }));
    for (const labelShape of LABEL_SHAPES.map(x => x.id))
        for (const paper of LABEL_PAPERS.map(x => x.id))
            for (const crest of LABEL_CRESTS.map(x => x.id)) {
                clean(domWineLabelSvg({ labelShape, paper, crest }));
                clean(labelMiniSvg({ labelShape, paper, crest }));
            }
});

test('le même contenu donne le même dessin (pas de redessin inutile)', () => {
    const cfg = { family: 'rose', name: 'Rosé d’Été', year: 3 };
    assert.equal(domWineSvg(cfg, 'md'), domWineSvg(cfg, 'md'));
    const plots = { calcaire: { unlocked: true, plantedAt: 1, harvests: 40 } };
    assert.equal(vignobleScene(plots, 'ete', { stages: { calcaire: 'maturite' } }), vignobleScene(plots, 'ete', { stages: { calcaire: 'maturite' } }));
});

test('la vigne change avec la pousse, la maturité, l’âge et la saison', () => {
    for (const t of VINE_TERROIRS) {
        const draw = (o, season = 'ete') => vinePlotSvg(t.id, { unlocked: true, plantedAt: 1, harvests: 0, ...o }, season);
        const all = [draw({ pct: 0.1 }), draw({ pct: 0.3 }), draw({ pct: 0.6 }), draw({ stage: 'precoce' }), draw({ stage: 'maturite' }), draw({ stage: 'tardive' }), draw({ stage: 'maturite', harvests: 40 }), draw({ stage: 'maturite' }, 'hiver'), draw({ plantedAt: 0 }), draw({ unlocked: false })];
        all.forEach(clean);
        assert.equal(new Set(all).size, all.length, t.id);
    }
});

test('chaque Grand Cru a son propre habillage', () => {
    const looks = DOMWINE_CLASSICS.map(c => Object.values(classicLook(c.id)).join('|'));
    assert.equal(new Set(looks).size, 18);
});
