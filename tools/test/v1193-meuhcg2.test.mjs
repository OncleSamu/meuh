// 1.193 : MeuhCG 2.0 — Décors de cartes, Chase Cards, Clash 3-Terrains (Snap/Retraite), Maîtrise & Arène Draft.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { state, newState, setState } from '../../src/core/state.js';
import { TCG_CARDS, TCG_PACK_IDS, TCG_VILLAGER_DUELS } from '../../src/data/tcg.js';
import {
    TCG_ABILITIES,
    TCG_ARENA_COST,
    TCG_ARENA_REWARDS,
    TCG_CLASH_DECK_SIZE,
    TCG_LOCATIONS,
    TCG_MASTERY_TIERS,
    tcgCardAbility,
    tcgCardClashStats,
    tcgMasteryInfo,
    tcgSeriesChaseCards,
} from '../../src/data/tcg-clash.js';
import { tcgCardBackdrop } from '../../src/art/tcg-bg.js';
import * as G from '../../src/systems/index.js';

function freshFarm() {
    setState(newState());
    state.level = 100;
    state.stats.earnedRun = 100000;
    const T = G.ensureTcg();
    // Donner 10 cartes variées au joueur
    TCG_CARDS.slice(0, 12).forEach(c => {
        T.cards[c.id] = 2;
    });
    G.tcgAutoDeck();
    return T;
}

test('v1.193 : zéro émoji Unicode dans les nouveaux fichiers MeuhCG 2.0', () => {
    const files = [
        '../../src/art/tcg-bg.js',
        '../../src/data/tcg-clash.js',
        '../../src/systems/tcg-clash.js',
        '../../src/ui/sheets/tcg-clash.js',
        '../../src/styles/95-tcg2.css',
    ];
    const emojiRe = /\p{Extended_Pictographic}/u;
    for (const rel of files) {
        const txt = readFileSync(new URL(rel, import.meta.url), 'utf8');
        assert.equal(emojiRe.test(txt), false, `Aucun émoji dans ${rel}`);
    }
});

test('v1.193 : décors illustrés, 16 terrains, 12 pouvoirs signatures et 3 Chase Cards par série', () => {
    assert.equal(TCG_LOCATIONS.length, 16);
    assert.equal(Object.keys(TCG_ABILITIES).length, 12);
    assert.equal(TCG_MASTERY_TIERS.length, 4);
    assert.equal(TCG_ARENA_REWARDS.length, 6);

    for (const c of TCG_CARDS) {
        const bg = tcgCardBackdrop(c);
        assert.ok(bg.includes('<svg') && bg.includes('</svg>'), `Décor SVG valide pour ${c.id}`);
        const st = tcgCardClashStats(c);
        assert.ok(st.energy >= 1 && st.energy <= 4, `Énergie 1..4 pour ${c.id}`);
        assert.ok(st.power >= 2, `Puissance >= 2 pour ${c.id}`);
        assert.ok(tcgCardAbility(c).unique ? 'LS'.includes(c.rarity) : TCG_ABILITIES[tcgCardAbility(c).id], `Pouvoir valide pour ${c.id}`);
    }

    for (const sid of TCG_PACK_IDS) {
        const chases = tcgSeriesChaseCards(sid);
        assert.equal(chases.length, 3, `3 cartes phares pour ${sid}`);
    }
});

test('v1.193 : progression de Maîtrise (Niv. 0 à 4) et conservation au Prestige', () => {
    const T = freshFarm();
    assert.equal(tcgMasteryInfo(0).level, 0);
    assert.equal(tcgMasteryInfo(2).level, 1);
    assert.equal(tcgMasteryInfo(5).level, 2);
    assert.equal(tcgMasteryInfo(10).level, 3);
    assert.equal(tcgMasteryInfo(20).level, 4);

    T.mastery.v01 = 12;
    assert.equal(G.tcgCardMastery('v01').level, 3);

    // Prestige conserve state.tcg dont mastery
    const ok = G.doPrestige();
    assert.equal(ok, true);
    assert.equal(G.tcgCardMastery('v01').level, 3);
    assert.equal(state.tcg.mastery.v01, 12);
});

test('v1.193 : Clash 3-Terrains — pose, énergie, Snap ×2, révélation des 3 terrains et résolution complète en 4 tours', () => {
    const T = freshFarm();
    const opp = TCG_VILLAGER_DUELS[0];
    const C = G.tcgStartClash(opp.id);
    assert.ok(C);
    assert.equal(C.turn, 1);
    assert.equal(C.energyLeft, 2);
    assert.equal(C.stake, 2);
    assert.equal(C.pHand.length, 4);
    assert.equal(C.pDraw.length, 4);
    assert.equal(C.locs[0].revealed, true);
    assert.equal(C.locs[1].revealed, false);
    assert.equal(C.locs[2].revealed, false);

    // Poser une carte abordable puis annuler
    const affordableIdx = C.pHand.findIndex(id => tcgCardClashStats(TCG_CARDS.find(x => x.id === id)).energy <= C.energyLeft);
    assert.ok(affordableIdx >= 0);
    const eBefore = C.energyLeft;
    assert.equal(G.tcgClashStage(affordableIdx, 0), true);
    assert.equal(C.staged.length, 1);
    assert.ok(C.energyLeft < eBefore);
    assert.equal(G.tcgClashUnstage(0), true);
    assert.equal(C.energyLeft, eBefore);

    // Snap MEUH ! ×2
    T.tokens = 1000;
    assert.equal(G.tcgClashSnap(), true);
    assert.equal(C.stake, 4);
    assert.equal(G.tcgClashSnap(), false, 'Un seul Snap joueur par partie');

    // Jouer jusqu'à la fin des 4 tours
    for (let t = 1; t <= 4; t++) {
        // Poser autant de cartes que possible
        for (let tries = 0; tries < 4; tries++) {
            const idx = C.pHand.findIndex(id => tcgCardClashStats(TCG_CARDS.find(x => x.id === id)).energy <= C.energyLeft);
            if (idx < 0) break;
            G.tcgClashStage(idx, tries % 3);
        }
        assert.equal(G.tcgClashEndTurn(), true);
        if (t === 1) assert.equal(C.locs[1].revealed, true, 'Terrain 2 révélé au Tour 2');
        if (t === 2) assert.equal(C.locs[2].revealed, true, 'Terrain 3 révélé au Tour 3');
    }

    assert.equal(C.done, true);
    assert.ok(['win', 'lose', 'draw'].includes(C.result));
    if (C.result === 'win') assert.ok(C.gainTokens > 0);
    if (C.result === 'lose') assert.ok(C.gainTokens < 0, 'mise doublée : la défaite coûte');
    assert.equal(G.tcgEndClash(), true);
    assert.equal(T.clash, null);
});

test('v1.193 : Clash 3-Terrains — Retraite tactique (« Se coucher »)', () => {
    const T = freshFarm();
    const C = G.tcgStartClash(TCG_VILLAGER_DUELS[1].id);
    assert.ok(C);
    const tokBefore = T.tokens;
    assert.equal(G.tcgClashRetreat(), true);
    assert.equal(C.done, true);
    assert.equal(C.result, 'retreat');
    assert.equal(T.tokens, tokBefore, 'se coucher sans avoir doublé ne coûte ni ne rapporte rien');
});

test('v1.193 : Arène Draft — ticket gratuit quotidien, 8 choix, match Clash et coffre de récompense', () => {
    const T = freshFarm();
    assert.equal(G.tcgArenaFreeReady(), true);
    assert.equal(G.tcgArenaStart(), true);
    assert.equal(G.tcgArenaFreeReady(), false);

    // 8 choix de draft
    for (let i = 0; i < TCG_CLASH_DECK_SIZE; i++) {
        const st = G.tcgArenaStatus();
        assert.equal(st.phase, 'draft');
        assert.equal(st.choices.length, 3);
        if (i === 7) {
            const rars = st.choices.map(id => TCG_CARDS.find(c => c.id === id).rarity);
            assert.ok(rars.every(r => r === 'L' || r === 'S'), '8e choix garantit Légendaire/Secrète');
        }
        assert.equal(G.tcgArenaPick(0), true);
    }

    const stPlay = G.tcgArenaStatus();
    assert.equal(stPlay.phase, 'play');
    assert.equal(stPlay.deck.length, TCG_CLASH_DECK_SIZE);

    // Lancer 2 matchs et se coucher -> 2 défaites -> phase done -> ouvrir le coffre
    for (let k = 0; k < 2; k++) {
        const clash = G.tcgArenaNextMatch();
        assert.ok(clash && clash.arena);
        assert.equal(G.tcgClashRetreat(), true);
        assert.equal(G.tcgEndClash(), true);
    }
    assert.equal(G.tcgArenaStatus().phase, 'done');
    assert.equal(G.tcgArenaStatus().losses, 2);

    const tokBefore = T.tokens;
    const dustBefore = T.dust;
    assert.equal(G.tcgArenaClaim(), true);
    assert.equal(T.arena, null);
    assert.equal(T.tokens, tokBefore + TCG_ARENA_REWARDS[0].tokens);
    assert.equal(T.dust, dustBefore + TCG_ARENA_REWARDS[0].dust);

    // 2e entrée le même jour coûte TCG_ARENA_COST jetons
    T.tokens = TCG_ARENA_COST + 10;
    assert.equal(G.tcgArenaStart(), true);
    assert.equal(T.tokens, 10);
});
