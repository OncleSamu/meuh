// Ce qui attend le joueur, en un coup d'œil : la liste « À faire » et les pastilles des onglets.
// Chaque entrée : { go: 'onglet/volet' ou 'menu:…', icon, text, n, urgent }
import { state } from '../core/state.js';
import { ANIMALS } from '../data/animals.js';
import { HOLIDAYS } from '../data/world.js';
import { RARE_EVENTS } from '../data/surprises.js';
import { VILLAGERS } from '../data/village.js';
import { REINE_LANDS } from '../data/reines.js';
import { cheminLa } from '../core/ferme.js';
import * as G from '../systems/index.js';
import { esc } from './dom.js';

const s = n => (n > 1 ? 's' : '');

// 1.44 : le livre de la ferme est long à parcourir ; on le recompte au plus toutes les 3 secondes,
// ou tout de suite quand une récompense du livre vient d'être prise
let bookCache = null;
function bookCounts() {
    const key = JSON.stringify(state.bookTiers || {}).length + ':' + (state.bookQuarters || []).filter(Boolean).length;
    const t = Date.now();
    if (!bookCache || bookCache.key !== key || t - bookCache.t > 10000) bookCache = { key, t, pages: G.bookClaimable(), quarters: G.quartersClaimable() };
    return bookCache;
}

export function todoList() {
    const list = [];
    const add = (go, icon, text, n = 1, extra = {}) => n > 0 && list.push({ go, icon, text, n, ...extra });
    const push = (go, icon, text, n, extra = {}) => list.push({ go, icon, text, n, ...extra });
    const plots = G.allPlots().filter(([p]) => p.isUnlocked);

    const ready = plots.filter(([p]) => p.itemId && p.isReady);
    add('farm/field', ready.length ? ['item', ready[0][0].itemId] : null, `${ready.length} à récolter`, ready.length);
    const dry = state.grid.filter(p => p.isUnlocked && p.itemId && !p.isReady && !p.isWatered).length;
    if (!G.weather().waters) add('farm/field', ['ui', 'drop'], `${dry} à arroser`, dry);
    if (G.giantTodo()) add('sheet:giant', ['ui', 'giant'], G.giantTodo());
    if (state.egg) add('farm/field', ['item', 'paintedEgg'], 'Un œuf caché !');
    const honey = state.grid.reduce((a, p) => a + (p.deco === 'hive' ? Math.floor(p.honey || 0) : 0), 0);
    add('sheet:rucher', ['item', 'honey'], `${honey} pot${s(honey)} de miel`, honey, { cat: 'farm' });
    if (state.dog.found) add('farm/field', ['ui', 'dog'], `${esc(state.dog.name)} a trouvé quelque chose`);
    if (G.houseCanUp()) push('sheet:house', ['ui', 'house'], 'Maison à agrandir', 0);
    // l'île : cultures prêtes, fruits au pied des arbres
    if (state.island && G.islandOpen()) {
        const r = G.islandReady();
        add('farm/island#isle-field', ['item', 'pineapple'], `${r} récolte${s(r)} sur l’île`, r);
        const isl = G.slotsOf('island').filter(x => x.tree && x.tree.ground > 0);
        const fr = isl.reduce((a, x) => a + x.tree.ground, 0);
        if (fr)
            add('farm/island#isle-grove', ['item', isl[0].tree.id], `${fr} fruit${s(fr)} sur l’île`, isl.length, {
                urgent: isl.some(x => G.groundFull(x.tree)),
            });
        const dd = G.deadTrees('island');
        add('farm/island#isle-grove', ['item', 'wood'], `${dd} arbre${s(dd)} mort${s(dd)} sur l’île`, dd);
        if (G.schoonerBack()) add('farm/island#isle-trade', ['ui', 'schooner'], 'La goélette des îles est rentrée !', 1, { urgent: true });
        if (G.lagoonReady()) push('farm/island#isle-trade', ['ui', 'lagoon'], 'Lagon aux perles prêt sur l’île', 0, { cat: 'farm' });
    }
    // 1.48 : l'oasis : récoltes, fruits, citerne vide, chadouf
    if (state.oasis && G.oasisOpen()) {
        const r = G.oasisToPick();
        add('farm/island#oasis-field', ['ui', 'oaOasis'], `${r} récolte${s(r)} à l’oasis`, r);
        const dd = G.deadTrees('oasis');
        add('farm/island#oasis-field', ['item', 'wood'], `${dd} arbre${s(dd)} mort${s(dd)} à l’oasis`, dd);
        if (state.oasis.dry) add('farm/island#oasis-field', ['ui', 'drop'], 'La citerne est vide : l’oasis a soif', 1, { urgent: true });
        else if (G.chadoufOpen() && G.chadoufLeft() && G.oasisWater() < G.tankCap() * 0.3)
            add('farm/island#oasis-field', ['ui', 'oaChadouf'], 'Le chadouf vous attend', 1);
        if (G.caravanBack()) add('farm/island#oasis-trade', ['ui', 'oaCaravane'], 'La caravane de l’oasis est rentrée !', 1, { urgent: true });
    }
    // 1.51 : le Grand Nord : récoltes, fruits, poêles à nourrir, bois à fendre
    if (state.nord && G.nordOpen()) {
        const r = G.nordToPick();
        add('farm/island#nord-field', ['ui', 'noNord'], `${r} récolte${s(r)} au Grand Nord`, r);
        const dd = G.deadTrees('nord');
        add('farm/island#nord-field', ['item', 'wood'], `${dd} arbre${s(dd)} mort${s(dd)} au Grand Nord`, dd);
        if (G.nordChilly()) {
            const out = G.stoveKeys().filter(k => !G.stoveLit(k)).length;
            if (out) add('farm/island#nord-field', ['ui', 'noPoele'], `${out} poêle${s(out)} éteint${s(out)} au Grand Nord`, out, { urgent: true });
        }
        if (G.chopOpen() && G.chopLeft() && (state.inventory.wood || 0) < 40) add('farm/island#nord-field', ['ui', 'noFendre'], 'Du bois à fendre', 1);
        if (G.sledBack()) add('farm/island#nord-trade', ['ui', 'noTraineau'], 'Le traîneau du Grand Nord est rentré !', 1, { urgent: true });
    }
    // 1.171 : les Terres d'Asie : récoltes, boue, bassin, roue à eau, jonque
    // la carte blanche : le panier des terres découvertes
    if (state.blanche && G.blancheOpen() && G.mapBasket().days) add('farm/island#blanche', ['ui', 'bl_cueille'], 'Le panier de vos terres est plein');
    if (state.asie && G.asieOpen()) {
        const r = G.asieToPick();
        add('farm/island#asie-field', ['ui', 'asAsie'], `${r} récolte${s(r)} aux Terres d’Asie`, r);
        const dd = G.deadTrees('asie');
        add('farm/island#asie-field', ['item', 'wood'], `${dd} arbre${s(dd)} mort${s(dd)} aux Terres d’Asie`, dd);
        const mud = G.mudCells();
        if (mud) add('farm/island#asie-field', ['ui', 'asMousson'], `${mud} terrasse${s(mud)} envasée${s(mud)} à drainer`, mud, { urgent: true });
        if (G.asieWater() <= 0 && !G.monsoonOn() && G.asieDryCount())
            add('farm/island#asie-field', ['ui', 'asSec'], 'Le bassin est vide : les terrasses ont soif', 1, { urgent: true });
        else if (G.wheelOpen() && G.wheelLeft() && G.asieWater() < G.asieBasinCap() * 0.35)
            add('farm/island#asie-field', ['ui', 'asRoue'], 'La roue à eau vous attend', 1);
        if (G.junkBack()) add('farm/island#asie-trade', ['ui', 'asJonque'], 'La jonque de la soie est rentrée !', 1, { urgent: true });
    }
    // 1.172 : Le Musée de la vallée (dons, géodes, paliers)
    if (G.museumOpen()) {
        const don = G.museumDonateReady();
        if (don) add('sheet:museum', ['ui', 'museum'], `${don} pièce${s(don)} à exposer au Musée`, don, { urgent: true });
        const geo = G.museumGeodeTotal();
        if (geo) add('sheet:museum', ['ui', 'geodeAmethyst'], `${geo} géode${s(geo)} à ouvrir au Musée`, geo);
        const ms = G.museumClaimableMilestones().length;
        if (ms) add('sheet:museum', ['ui', 'star'], `${ms} récompense${s(ms)} du Musée à prendre`, ms, { urgent: true });
        if (G.museumExpedReady()) add('sheet:museum', ['ui', 'pickaxe'], 'Expédition du Musée terminée !', 1, { urgent: true });
    }
    if (G.casinoGiftReady()) add('sheet:casino', ['ui', 'casPlaques'], 'Vos plaques du jour vous attendent au casino', 1);
    if (G.trnReady()) add('sheet:tournoi', ['ui', 'casCoupe'], 'Le tournoi de poker de la semaine est ouvert', 1);
    // 1.69 : les ruchers des contrées
    for (const [land, where, name] of [
        ['island', 'isle', 'sur l’île'],
        ['oasis', 'oasis', 'à l’oasis'],
        ['nord', 'nord', 'au Grand Nord'],
        ['asie', 'asie', 'aux Terres d’Asie'],
    ])
        if (G.apiaryOpen(land) && G.apiaryHives(land)) {
            const j = Math.floor(G.apiaryOf(land).honey);
            add('farm/island#' + where + '-grove', ['ui', G.APIARY[land].icon], `${j} pot${s(j)} de miel ${name}`, j, { urgent: j >= G.apiaryCap(land) });
        }
    // les reines du rucher : une reine ou une fille à choisir
    if (G.reinesOpen())
        for (const land of G.ruchers()) {
            const t = G.reineTodo(land),
                q = G.reineOf(land);
            if (t)
                add(
                    'sheet:rucher',
                    q ? G.reineArt(q) : ['ui', 'celluleRoyale'],
                    { offer: 'Une reine à choisir', heir: 'Une succession', ev: 'Un imprévu' }[t] + ' ' + REINE_LANDS[land].at,
                );
        }
    // le verger : un arbre au sol plein compte comme une tâche
    if (state.orchard) {
        const trees = state.orchard.slots.filter(x => x.tree);
        const withFruit = trees.filter(x => x.tree.ground > 0);
        const fruits = withFruit.reduce((a, x) => a + x.tree.ground, 0);
        if (fruits)
            add('farm/orchard', ['item', withFruit[0].tree.id], `${fruits} fruit${s(fruits)} au verger`, withFruit.length, {
                urgent: withFruit.some(x => G.groundFull(x.tree)),
            });
        const dead = G.deadTrees('farm');
        add('farm/orchard', ['item', 'wood'], `${dead} arbre${s(dead)} mort${s(dead)}`, dead);
    }

    const products = state.animals.reduce((a, x) => a + x.stack, 0);
    const firstProd = state.animals.find(x => x.stack);
    add('animals/pasture', firstProd ? ['item', ANIMALS[firstProd.type].prodId] : null, `${products} à ramasser`, products);
    const hungry = state.animals.filter(a => G.isAdult(a) && a.food === 0).length;
    add('animals/pasture', ['item', 'feed'], `${hungry} ${hungry > 1 ? 'ont' : 'a'} faim`, hungry);

    const done = state.machines.filter(m => G.outCount(m) > 0);
    add(
        'machines/workshop',
        done.length ? ['item', G.machineOutput(done[0])] : null,
        `${done.length} machine${s(done.length)} prête${s(done.length)}`,
        done.length,
    );
    if (G.nbReady()) add('machines/workshop', ['ui', 'lantern'], 'Fournée de nuit prête', 1);
    // 1.298 : la ferme de l'arboriculteur
    if (G.arbreAttend()) add('farm/orchard#arbre', ['ui', 'vieilArbre'], 'Le vieil arbre attend son soin');
    // la ferme de l'artisan
    if (G.afRepareAttend()) add('machines/workshop#etabli', ['ui', 'afEtabli'], 'Un objet à réparer vous attend à l’établi');
    // la ferme du cuisinier
    if (G.cuArdoiseAttend()) add('machines/counter#resto', ['ui', 'cuArdoise'], 'Le plat du jour à écrire à l’ardoise');
    // la ferme du maraîcher
    if (G.maraAPlanter()) add('sheet:maraJardin', ['ui', 'maraJardin'], 'Une plante à mettre au jardin');
    // la ferme de l'éleveur
    if (G.elvChienAttend()) add('animals/pasture#chien', ['ui', 'dog'], `${esc(G.elvAuTravail())} attend son troupeau du jour`);
    if (G.levainHungry()) add('machines/workshop', G.levainArt(), G.levainAsleep() ? 'Le levain s’est endormi' : 'Le levain a faim');
    const idle = state.machines.filter(m => !G.machineBusy(m) && G.recipesOf(m.type).some(r => G.recipeUnlocked(r.id) && G.canCook(r.id))).length;
    if (idle) push('machines/workshop', ['machine', 'mill'], `${idle} machine${s(idle)} à l’arrêt`, 0, { cat: 'craft' });
    // 1.43 : des clients attendent au comptoir
    // 1.45 : un acheteur de la foire dont on peut remplir la demande
    const cm = G.comiceTodo();
    add('animals/comice', ['ui', 'ribbon'], `Comice : ${cm} catégorie${s(cm)} à préparer`, cm);
    const fr = G.fairReadyCount();
    add('market/fair', ['ui', 'hEcusson'], `${fr} acheteur${s(fr)} à la foire`, fr);
    const cw = G.counterWaiting();
    add('machines/counter', ['machine', 'counter'], `${cw} client${s(cw)} au comptoir`, cw);
    const tw = G.tableWaiting();
    add('machines/counter#table', ['ui', 'tableHotes'], 'Table d’hôtes : service ou Toque prête', tw);
    if (G.holidayReady()) push('village/orders#event', ['ui', HOLIDAYS[state.holiday.id].deco], `${HOLIDAYS[state.holiday.id].name} : panier à remplir`, 1);
    const bq = bookCounts().quarters;
    if (bq) push('sheet:book', ['ui', 'book'], 'Récompense du livre', bq);
    if (G.brewOpen() && state.brew) {
        const vr = state.brew.vats.filter(v => G.vatReady(v) && !v.loop).length;
        if (vr) push('machines/brew#make', ['ui', 'beer'], `${vr} cuve${s(vr)} à mettre en bouteille`, vr);
        const bo = G.beerOrdersReady();
        if (bo) push('machines/brew#orders', ['villager', 'hugues'], `${bo} commande${s(bo)} de bière à livrer`, bo);
        if (G.beerBookClaimable()) push('machines/brew#book', ['ui', 'beer'], 'Récompense du livre des bières', 1);
    }
    if (G.perfumeOpen() && state.perfume) {
        const pr = G.perfumeReadyCount();
        if (pr) push('machines/perfume#flacons', ['ui', 'perfume'], `${pr} parfum${s(pr)} à mettre en flacon`, pr);
        const pc = G.perfumeCareCount();
        if (pc) push('machines/perfume#flacons', ['ui', 'perfume'], `${pc} macération${s(pc)} à soigner`, pc);
        const po = G.perfumeOrdersReady();
        if (po) push('machines/perfume#salon', ['ui', 'perfume'], `${po} commande${s(po)} de parfum à livrer`, po);
        if (G.organClaimable()) push('machines/perfume#organ', ['ui', 'perfume'], 'Récompense de l’Orgue du Parfumeur', 1);
        const cu = G.mouldsReady();
        if (cu) push('machines/perfume#candles', ['ui', 'bougie'], `${cu} moule${s(cu)} à démouler`, cu);
        const cp = G.mouldsToPour();
        if (cp) push('machines/perfume#candles', ['ui', 'bougie'], `${cp} couche${s(cp)} de bougie à verser`, cp);
        const co = G.candleOrdersReady();
        if (co) push('machines/perfume#salon', ['ui', 'bougie'], `${co} commande${s(co)} de bougie à livrer`, co);
        if (G.ambTierReady()) push('machines/perfume#organ', ['ui', 'bougie'], 'Récompense des ambiances', 1);
    }
    if (G.confOpen() && state.confiserie) {
        const cr = G.confReadyCount();
        if (cr) push('machines/confiserie#make', ['ui', 'confiserie'], `${cr} chaudron${s(cr)} de confiserie prêt${s(cr)}`, cr);
        const cc = G.confCareCount();
        if (cc) push('machines/confiserie#make', ['ui', 'confiserie'], `${cc} chaudron${s(cc)} de confiserie à lustrer`, cc);
        const co = G.confOrdersReady();
        if (co) push('machines/confiserie#orders', ['ui', 'confiserie'], `${co} commande${s(co)} gourmande${s(co)} à livrer`, co);
        if (G.confGrimoireClaimable()) push('machines/confiserie#grimoire', ['ui', 'confiserie'], 'Récompense du Grimoire du Confiseur', 1);
    }
    if (G.epicerieOpen() && state.epicerie) {
        const er = G.epicerieReadyCount();
        if (er) push('machines/epicerie#make', ['ui', 'epicerie'], `${er} ${er > 1 ? 'bocaux' : 'bocal'} d’épicerie prêt${s(er)}`, er);
        const ec = G.epicerieCareCount();
        if (ec) push('machines/epicerie#make', ['ui', 'epicerie'], `${ec} infusion${s(ec)} d’épicerie à agiter`, ec);
        const eo = G.epicerieOrdersReadyCount();
        if (eo) push('machines/epicerie#orders', ['ui', 'epicerie'], `${eo} commande${s(eo)} d’épicerie à livrer`, eo);
        if (G.epicerieCarnetClaimable()) push('machines/epicerie#carnet', ['ui', 'epicerie'], 'Récompense du Carnet de l’Épicier', 1);
    }
    if (G.fromageOpen() && state.fromagerie) {
        const fr = G.fromageReadyCount();
        if (fr) push('machines/fromagerie#make', ['ui', 'fromagerie'], `${fr} claie${s(fr)} de fromagerie prête${s(fr)}`, fr);
        const fc = G.fromageCareCount();
        if (fc) push('machines/fromagerie#make', ['ui', 'fromagerie'], `${fc} fromage${s(fc)} à retourner et brosser`, fc);
        const fo = G.fromageOrdersReady();
        if (fo) push('machines/fromagerie#orders', ['ui', 'fromagerie'], `${fo} commande${s(fo)} fromagère${s(fo)} à livrer`, fo);
        if (G.fromageBookClaimable()) push('machines/fromagerie#carnet', ['ui', 'fromagerie'], 'Récompense du Carnet du Maître Fromager', 1);
    }
    if (G.patisserieOpen() && state.patisserie) {
        const pr = G.patReadyCount();
        if (pr) push('machines/patisserie#make', ['ui', 'patisserie'], `${pr} vitrine${s(pr)} de pâtisserie prête${s(pr)}`, pr);
        const pc = G.patCareCount();
        if (pc) push('machines/patisserie#make', ['ui', 'patisserie'], `${pc} pâtisserie${s(pc)} à glacer`, pc);
        const po = G.patOrdersReady();
        if (po) push('machines/patisserie#orders', ['ui', 'patisserie'], `${po} commande${s(po)} de cérémonie à livrer`, po);
        if (G.patBookClaimable()) push('machines/patisserie#carnet', ['ui', 'patisserie'], 'Récompense du Carnet du Maître Pâtissier', 1);
    }
    // 1.20 & 1.200 : Le Grand Domaine & Domaine Viticole
    if (G.metierCanRank()) push('sheet:metier', ['ui', 'star'], 'Un rang de métier à passer', 1);
    if (G.clientOpen()) {
        const c = G.metierClient();
        if (c && !c.done && G.hasAll(c.items)) push('sheet:metier', ['ui', 'star'], `${G.clientOf().name} attend sa commande`, 1);
    }
    if (G.domaineOpen()) {
        if (G.domReady()) push('village/domaine#dom', ['ui', 'house'], `${G.domReady()} chantier${s(G.domReady())} du domaine à lancer`, G.domReady());
        if (G.domTributeReady && G.domTributeReady()) push('village/domaine#dom', ['ui', 'coin'], 'Rente quotidienne du domaine à encaisser', 1);
    }
    if (G.domWineOpen && G.domWineOpen() && state.domWine) {
        const D = state.domWine;
        const vr = Object.keys(D.plots || {}).filter(id => G.vinePlotStage(id) === 'maturite' || G.vinePlotStage(id) === 'tardive').length;
        if (vr) push('village/domaine#vignoble', ['ui', 'domWine'], `${vr} parcelle${s(vr)} de vigne à vendanger`, vr);
        const wr = G.domWineReadyCount();
        if (wr) push('village/domaine#chai', ['ui', 'domWine'], `${wr} cuve${s(wr)} du chai prête${s(wr)}`, wr);
        const wc = G.domWineCareCount();
        if (wc) push('village/domaine#chai', ['ui', 'domWine'], `${wc} cuve${s(wc)} du chai à soutirer`, wc);
        const wo = G.domWineOrdersReady();
        if (wo) push('village/domaine#caveau', ['ui', 'domWine'], `${wo} sélection${s(wo)} de sommelier à livrer`, wo);
        // la ferme du vigneron
        if (G.vignoAttend()) add('village/domaine#vignoble', ['ui', 'vignoFruit'], 'La vigne attend son geste du jour');
        if (G.vignoBapteme()) push('village/domaine#vignoble', ['ui', 'vignoFruit'], 'Un millésime à baptiser', 1);
        const vis = G.vignoVisitesPretes() + (G.vignoGrandePrete() ? 1 : 0);
        if (vis) push('village/domaine#crus', ['ui', 'vignoVerre'], `${vis} visite${s(vis)} de cave à recevoir`, vis);
        if (G.vignoLivrePret()) push('village/domaine#crus', ['ui', 'vignoVerre'], 'Une récompense au livre d’or', 1);
        if (G.vignoCouchePrete()) push('village/domaine#crus', ['ui', 'vignoFoudre'], 'Une couche à verser dans le foudre du siècle', 1);
        if (G.vignoSieclePret()) push('village/domaine#crus', ['ui', 'vignoFoudre'], 'La Cuvée du siècle est à tirer', 1);
        if (G.vignoRangPret()) push('village/domaine#crus', ['ui', 'trophy'], 'Un grand cru à présenter au classement', 1);
        if (G.domWineBookClaimable()) push('village/domaine#caveau', ['ui', 'domWine'], 'Récompense du Carnet du Maître de Chai', 1);
    }
    // 1.19.1 : Armand
    if (G.armandHere()) {
        const slots = Array.from({ length: G.armandSlots() }, (_, i) => G.armandOrder(i));
        if (slots.some(o => !o) && G.armandCandidates().length) push('village/orders#give', ['villager', 'armand'], 'Armand cherche un produit phare', 1);
        else if (slots.some(o => G.armandTalking(o))) push('village/orders#give', ['villager', 'armand'], 'Armand attend votre réponse', 1);
        else if (slots.some(o => o && !o.done && G.armandDealt(o) && G.armandStock(o.id) > 0))
            push('village/orders#give', ['villager', 'armand'], 'Armand attend sa commande', 1);
    }
    // 1.8 : l'avion-cargo
    const cg = G.cargoReady();
    if (cg) push('village/orders#ship', ['ui', 'plane'], `${cg} soute${s(cg)} de l’avion-cargo à charger`, cg);
    // 1.7 : le labo
    if (state.genetics && G.geneticsOpen()) {
        const lt = state.genetics.litters.length + (G.crossReady() ? 1 : 0);
        if (lt) push('machines/lab#cross', ['ui', 'flowers'], `${lt} portée${s(lt)} à découvrir`, lt);
        const p = G.goalPlan();
        if (p && p.done && !(state.genetics.stock[p.done] > 0)) push('machines/lab#vars', ['ui', 'search'], 'But atteint : semez la variété', 1);
    }
    if (G.caveOpen()) {
        const care = G.caveCareCount();
        if (care) push('machines/cave#lots', ['ui', 'turn'], `${care} lot${s(care)} à soigner`, care);
        if (!G.climOk() && !state.cave.gear.hygro && state.cave.slots.some(Boolean))
            push('machines/cave#lots', ['ui', 'thermo'], 'Climat de la cave à régler', 1);
        const co = G.caveOrdersReady();
        if (co) push('machines/cave#orders', ['ui', 'cave'], `${co} commande${s(co)} de cave à livrer`, co);
        const a = state.cave.auction;
        if (a && a.lots && !a.over) push('machines/cave#sales', ['ui', 'gavel'], 'Enchères en direct !', 1, { urgent: true });
        const last = G.lastSaleShown();
        if (last && last.results.length) push('machines/cave#sales', ['ui', 'gavel'], 'Résultats de la vente', 1);
    }

    // imprévus en premier : ils pressent
    const inc = G.incidentTodo();
    if (inc)
        list.unshift({
            go: inc.view === 'farm' ? 'farm/field' : inc.view === 'animals' ? 'animals/pasture' : 'village/orders',
            icon: inc.icon,
            text: inc.text,
            n: 1,
            urgent: true,
        });
    if (G.barnSpace() <= 0) list.unshift({ go: 'sheet:barn', icon: ['ui', 'barn'], text: 'Grange pleine', n: 0, urgent: true });

    const orders = state.quests.filter(G.checkQuestReady).length;
    add('village/orders#give', ['ui', 'scroll'], `${orders} commande${s(orders)} prête${s(orders)}`, orders);
    if (state.truck.status === 'here') add('village/orders#ship', ['ui', 'trainIcon'], 'Le train est en gare');
    if (state.balloon.status === 'here') {
        const ok = G.hasAll(state.balloon.items);
        push('village/orders#ship', ['ui', 'balloon'], ok ? 'Montgolfière prête' : 'Une montgolfière attend', ok ? 1 : 0);
    }
    const proj = G.storyClaimable();
    if (proj) push('village/village#story', ['ui', 'village'], `${proj} chantier${s(proj)} à terminer`, proj);
    const asks = G.asksReady();
    add('market/place', ['ui', 'nmCaisse'], `${asks} livraison${s(asks)} des voisins`, asks);
    if (state.merchant.status === 'here') push('market/place', ['ui', 'merchant'], 'Zéphyr, le marchand, est sur la Place', 1);
    if (G.nightMarketOpen() && state.night && state.night.market && state.night.market.some(o => !o.sold))
        push('market/place', ['ui', 'lantern'], 'Le marché de nuit est ouvert', 0);
    const dr = G.defiReady();
    if (dr) push('village/orders#event', ['ui', 'cupGold'], `Grand défi : ${dr} étape${s(dr)} à faire avancer`, dr);
    const goals = G.eventReady();
    add('village/orders#event', G.eventIcon(G.season().id), `${goals} objectif${s(goals)} de fête`, goals);
    const tiers = G.contestClaimable();
    if (tiers) push('village/village#contest', ['ui', 'podium'], `${tiers} palier${s(tiers)} du concours`, tiers);

    const sold = G.stallSoldCount();
    add('market/sell', ['ui', 'stall'], `${sold} vente${s(sold)} à encaisser`, sold);
    if (state.rare.type && G.rareActive(state.rare.type) && state.rare.type !== 'butterflies')
        push('village/orders#event', ['ui', RARE_EVENTS[state.rare.type].icon], RARE_EVENTS[state.rare.type].name, 1, { urgent: true });
    if (G.rareActive('butterflies')) list.unshift({ go: 'farm/field', icon: ['ui', 'butterfly'], text: 'Papillons : récoltes dorées !', n: 0 });
    if (state.boat.status === 'here') {
        const br = G.boatReady();
        push('village/orders#ship', ['ui', 'boat'], br ? `${br} caisse${s(br)} du cargo à charger` : 'Un cargo au port', br);
    }
    // 1.103 : le camping est dans Village › Camping
    const campN = G.campReady() + G.residentReady();
    if (campN) push('village/camping', ['ui', 'tent'], `${campN} à servir au camping`, campN);
    if (G.maisonReady()) push('machines/maison', ['ui', 'maison'], 'La Maison a des paquets à faire ou à vendre', G.maisonReady());
    if (G.canValleeFete()) push('village/camping', ['ui', 'tent'], 'Tout est prêt pour la fête de la vallée', 1);
    // 1.123 : la famille (un rendez-vous, la demande, la noce, le panier, un mot doux)
    const famN = G.familyReady();
    if (famN) push('village/family', ['ui', 'fmHome'], G.spouseOf() ? 'Votre famille vous attend' : 'Votre cœur vous attend', famN);
    if (G.netReady()) push('farm/pond#sea', ['ui', 'net'], 'Filet de pêche plein', 1);
    const traps = G.trapsReady();
    if (traps) push('farm/pond#traps', ['ui', 'trap'], `${traps} nasse${s(traps)} pleine${s(traps)}`, traps);
    const viv = G.vivierReadyCount();
    if (viv) push('farm/pond#vivier', ['ui', 'vivier'], `${viv} bassin${s(viv)} prêt${s(viv)} au vivier`, viv);
    if (G.bldReady()) push('sheet:upgrades', ['ui', 'granary'], 'Un bâtiment peut être amélioré', 0);
    // 1.300 : la ferme du pêcheur
    if (G.pchBateauPret()) push('farm/pond#bateau', ['ui', 'pchBateau'], 'Le nouveau bateau peut être mis à l’eau', 1);
    if (G.pchAuLarge()) push('farm/pond#bateau', ['ui', 'pchBateau'], 'Votre bateau est encore au large', 1);
    if (G.pchSortiePrete()) push('farm/pond#bateau', ['ui', 'pchBateau'], 'Le bateau peut repartir au large', 0);
    if (G.pchPiedPret()) push('farm/pond#sea', ['ui', 'pchMaree'], 'Marée basse : le sable est à fouiller', 1);
    if (G.pchCrieePrete()) push('farm/pond#sea', ['ui', 'pchCriee'], 'La vente à la criée attend un lot', 0);
    // 1.298 : la ferme de l'arboriculteur
    if (G.arbrePret()) push('farm/orchard#arbre', ['ui', 'vieilArbre'], 'Le vieil arbre peut grandir', 1);
    if (G.arbreCadeau()) push('farm/orchard#arbre', ['ui', 'vieilArbre'], 'Un cadeau au pied de l’arbre millénaire', 1);
    const ton = G.tonneauxPrets();
    if (ton) push('farm/orchard#cidre', ['ui', 'cidreTonneau'], `${ton} tonneau${ton > 1 ? 'x' : ''} de cidre à tirer`, ton);
    const cli = G.clientsPrets();
    if (cli) push('farm/orchard#cidre', ['ui', 'cidreBouteille'], `${cli} client${s(cli)} à servir à la cidrerie`, cli);
    const pla = G.plantsPrets();
    if (pla) push('farm/orchard#trees', ['item', 'cutting'], `${pla} plant${s(pla)} à livrer`, pla);
    // la ferme de l'artisan
    if (G.afFerme()) {
        const af = G.afPret(),
            cli = G.afClientsPrets(),
            banc = af.etabli - cli;
        if (banc) push('machines/workshop#etabli', ['ui', 'afEtabli'], `${banc} ouvrage${s(banc)} fini${s(banc)} à l’établi`, banc);
        if (cli) push('machines/workshop#etabli', ['ui', 'afEtabli'], `${cli} commande${s(cli)} sur mesure à livrer`, cli);
        if (af.boutique) push('machines/workshop#boutique', ['ui', 'afVitrine'], 'Du nouveau à la boutique', af.boutique);
        if (af.horloge)
            push(
                'machines/workshop#horloge',
                ['ui', 'afHorloge'],
                G.afCadeauPret() ? 'Un présent au pied de la grande horloge' : 'La grande horloge peut avancer',
                1,
            );
    }
    // la ferme du cuisinier
    if (G.cuFerme()) {
        if (G.cuCahierPret()) push('machines/counter#resto', ['ui', 'cuCahier'], 'Un palier du cahier à réclamer', 1);
        if (G.cuArticleNeuf()) push('machines/counter#resto', ['ui', 'cuCritique'], 'Le critique a écrit sur votre table', 1);
        if (G.cuTableePrete()) push('sheet:cuBanquet', ['ui', 'cuBanquet'], 'Une tablée du banquet est prête', 1);
        if (G.cuPanierPret()) push('sheet:cuBanquet', ['ui', 'cuBanquet'], 'Le panier des invités du banquet', 1);
        if (G.cuCaisse() && !G.cuPortions()) push('machines/counter#resto', ['ui', 'cuResto'], 'Le restaurant n’a plus rien à servir', 1);
    }
    // la ferme du maraîcher
    if (G.maraAInaugurer().length) push('sheet:maraJardin', ['ui', 'maraJardin'], 'Un carré du jardin à inaugurer', 1);
    if (G.maraCadeau()) push('sheet:maraJardin', ['ui', 'maraJardin'], 'Le cadeau du jardin vous attend', 1);
    if (G.maraTourneePrete()) push('sheet:maraPaniers', ['ui', 'maraPanier'], 'Les abonnés attendent leur panier', 1);
    if (G.maraVisiteLa()) push('sheet:maraJardin', ['ui', 'maraJardin'], 'Des visiteurs au jardin', 1);
    // la ferme de l'éleveur
    if (G.elvRangPret()) push('animals/pasture#chien', ['ui', 'dog'], `${esc(state.dog.name)} peut passer un rang`, 1);
    if (G.elvConcoursPret()) push('animals/pasture#chien', ['ui', 'trophy'], 'Le concours des chiens de berger', 1);
    const dem = G.elvDemPretes();
    if (dem) push('animals/pasture#herd', ['ui', 'heart'], `${dem} bête${s(dem)} demandée${s(dem)} à confier`, dem);
    const pages = G.elvAEcrire().length;
    if (pages) push('animals/pasture#lignee', ['ui', 'elvLivre'], `${pages} page${s(pages)} à écrire au livre`, pages);
    if (G.elvEtapePrete()) push('animals/pasture#lignee', ['ui', 'elvLivre'], 'Votre race peut franchir une étape', 1);
    if (G.elvCadeauPret()) push('animals/pasture#lignee', ['ui', 'ribbon'], 'Le cadeau de votre race vous attend', 1);
    if (G.odileReady()) push('farm/orchard', ['villager', 'odile'], 'Défi d’Odile réussi', 1);
    if (G.harvestReady()) push('farm/orchard', ['item', 'apple'], 'Grande cueillette réussie', 1);
    if (G.vendReady()) push('farm/orchard', ['item', 'grape'], 'Les vendanges sont finies', 1);
    if (G.feteReady()) push('farm/orchard', ['item', 'cider'], 'La pressée est prête', 1);
    if (G.logReady())
        push('farm/orchard', ['ui', 'orchardBook'], G.logIds().some(G.logCan) ? 'Une médaille du carnet du verger' : 'Une récompense du carnet du verger', 1);
    if (G.basketResultReady()) push('farm/orchard', ['item', 'apple'], 'Résultats du concours du panier', 1);
    if (G.frostStatus() === 'warn' && G.torchNeed() && !(state.orchard.frost && state.orchard.frost.lit))
        push('farm/orchard', ['item', 'pineTorch'], 'Gelée en vue : torches !', 1);
    if (G.gaspardReady()) push('farm/nature#surface', ['villager', 'gaspard'], 'Défi de Gaspard réussi', 1);
    if (G.loadsReady('lumber')) push('farm/nature#surface', ['ui', 'axe'], 'Le bûcheron a une charge', G.loadsReady('lumber'));
    if (G.loadsReady('miner')) push('farm/nature#quarry', ['ui', 'pickaxe'], 'Le mineur a une charge', G.loadsReady('miner'));
    if (G.kilnReady()) push('farm/nature#surface', ['item', 'coal'], 'La charbonnière a fini', 1);
    const chR = G.champiReadyCount();
    if (chR) push('farm/nature#champi', ['ui', 'champi'], `${chR} volée${s(chR)} prête${s(chR)} à la champignonnière`, chR);
    const chC = G.champiCarnetClaimable();
    if (chC) push('farm/nature#champi', ['ui', 'champi'], 'Récompense du Carnet du myciculteur', chC);
    if (G.marcelReady()) push('farm/pond#rod', ['villager', 'marcel'], 'Défi de Marcel réussi', 1);
    if (G.runReady()) push('farm/pond#rod', ['item', 'salmon'], 'Défi de la remontée réussi', 1);
    if (G.contestResultReady()) push('farm/pond#rod', ['ui', 'trophy'], 'Résultats du concours de pêche', 1);
    const fst = G.farmSeasonClaimable();
    if (fst) push('village/orders#event', ['ui', 'trophy'], `${fst} palier${s(fst)} de saison`, fst);
    if (G.contractReady()) push('village/orders#give', ['ui', 'calendar'], 'Contrat de saison prêt', 1);
    const stories = G.storiesReady() + G.DUOS.filter(d => G.duoReady(d)).length;
    if (stories) push('village/village#people', ['ui', 'scroll'], `${stories} histoire${s(stories)} à faire avancer`, stories);
    // 1.70 : un anniversaire aujourd'hui (si on n'a pas encore offert)
    const bd = G.presentVillagers().filter(v => G.isBirthday(v) && !G.giftedToday(v));
    if (bd.length) push('village/village#people', ['ui', 'cake'], `Anniversaire de ${VILLAGERS[bd[0]].name}`, bd.length, { urgent: true });
    const neigh = G.neighborsReady();
    if (neigh) push('village/orders#give', ['ui', 'heart'], `${neigh} voisin${s(neigh)} à aider`, neigh);
    if (G.specialReady()) push('village/orders#give', ['ui', 'star'], 'Commande spéciale des voisins', 1);

    if (G.harasOpen() && G.expressLeft() > 0) push('animals/haras', ['ui', 'hCup2'], `Haras : ${G.expressLeft()} concours express`, 0, { cat: 'daily' });
    if (G.mineDeepOpen() && G.mineEnergy() >= G.mineMaxEnergy()) push('farm/nature#deep', ['ui', 'lantern'], 'Lanterne de la mine pleine', 0, { cat: 'daily' });
    const jourN = G.jourEnded().length;
    if (jourN) push('sheet:jour', ['ui', 'jour'], jourN > 1 ? `${jourN} fermes d’un jour finies` : 'Ferme d’un jour finie', jourN, { cat: 'daily' });
    const tcgN = G.tcgBadge();
    if (tcgN) push('sheet:tcg', ['ui', 'meuhcg'], `MeuhCG : ${tcgN} nouveauté${s(tcgN)}`, 0, { cat: 'daily' });

    const pts = G.skillPoints();
    add('sheet:progress', ['ui', 'skillbook'], `${pts} point${s(pts)} de compétence`, pts, { cat: 'daily' });
    const ach = G.claimableCount();
    add('sheet:book', ['ui', 'trophy'], `${ach} succès à réclamer`, ach, { cat: 'daily' });
    add('sheet:book', ['ui', 'book'], 'Page du livre complète', bookCounts().pages, { cat: 'daily' });
    if (G.legendReady()) add('sheet:book', ['ui', 'goldCow'], 'Ferme légendaire !', 1, { cat: 'daily' });
    if (G.projetReady()) add('sheet:vallee', ['ui', 'village'], 'Un projet de la vallée à inaugurer');
    for (const t of list) if (!t.cat) t.cat = todoCat(t);
    return list.filter(t => t.go === 'sheet:rucher' || cheminLa(t.go)); // une ferme de métier n'a rien à faire dans un lieu absent
}

export function todoCat(t) {
    if (t.urgent) return 'urgent';
    if (t.go.startsWith('farm/') || t.go.startsWith('animals/pasture')) return 'farm';
    if (t.go.startsWith('machines/') || t.go.startsWith('village/orders') || t.go.startsWith('market/')) return 'craft';
    return 'daily';
}

// total par onglet (farm, animals, machines, village, market, menu) et par volet (farm/nature, machines/cave…)
const CREA_PATHS = new Set(['machines/brew', 'machines/fromagerie', 'machines/patisserie', 'machines/epicerie', 'machines/confiserie', 'machines/perfume']);
export function todoCounts(list) {
    const c = {};
    for (const t of list) {
        const tab = t.go.startsWith('sheet:') ? 'menu' : t.go.split('/')[0];
        // une pastille compte les choses à faire, pas les objets : « 35 à récolter » compte pour une
        const n = t.n ? 1 : 0;
        c[tab] = (c[tab] || 0) + n;
        const path = t.go.split('#')[0];
        if (path.includes('/')) {
            c[path] = (c[path] || 0) + n;
            if (CREA_PATHS.has(path)) c['machines/creations'] = (c['machines/creations'] || 0) + n;
        }
        // 1.73 : ce qui presse (citerne vide, grange pleine, anniversaire…) compte à part : pastille rouge chiffrée
        if (t.urgent) {
            c['!' + tab] = (c['!' + tab] || 0) + 1;
            if (path.includes('/')) {
                c['!' + path] = (c['!' + path] || 0) + 1;
                if (CREA_PATHS.has(path)) c['!machines/creations'] = (c['!machines/creations'] || 0) + 1;
            }
        }
    }
    // la maison et la grange s'ouvrent depuis la ferme : pas dans le menu
    return c;
}
