// Meuh : le démarrage. Les règles du jeu (systems) tournent toutes seules ; l'interface (ui) les montre.
import { state } from './core/state.js';
import { now } from './core/clock.js';
import { setView } from './core/view.js';
import { emit, on, toast } from './core/bus.js';
import * as G from './systems/index.js';
import { actions } from './ui/dom.js';
import { setupApp, plugTout, refresh, live, markDirty, saveIfDirty, stopSaving, tabEl, ui, currentPath } from './ui/app.js';
import { setupSound, SoundEngine } from './ui/sound.js';
import { setupTypo } from './ui/typo.js';
import { setupFx } from './ui/fx.js';
import { setupSheets, openSheet, anySheet } from './ui/sheets.js';
import { setupMoments, pushMoment, closeMoment } from './ui/moments.js';
import { setupToolbar } from './ui/toolbar.js';
import { updateScene } from './ui/scene.js';
import { setupFarm, wanderDog } from './ui/views/farm.js';
import { setupNature } from './ui/views/nature.js';
import { setupMine } from './ui/views/mine.js';
import { setupChampi } from './ui/views/champi.js';
import { setupPond } from './ui/views/pond.js';
import { setupOrchard } from './ui/views/orchard.js';
import { setupIsland } from './ui/views/island.js';
import { setupOasis } from './ui/views/oasis.js';
import { setupNord } from './ui/views/nord.js';
import { setupAsie } from './ui/views/asie.js';
import { setupBlanche } from './ui/views/blanche.js';
import { setupApiary } from './ui/views/apiary.js';
import { setupVillagers } from './ui/views/villagers.js';
import { setupInnerTabs } from './ui/innertabs.js';
import { setupStudio } from './ui/studio.js';
import { setupLab } from './ui/views/lab.js';
import { setupHaras } from './ui/views/haras.js';
import { setupShow } from './ui/views/show.js';
import { setupStud } from './ui/views/stud.js';
import { setupCompanions } from './ui/views/companions.js';
import { setupGiants } from './ui/views/giants.js';
import { setupAnimals, wanderAnimals } from './ui/views/animals.js';
import { setupWorkshop } from './ui/views/workshop.js';
import { setupCave } from './ui/views/cave.js';
import { setupChateau } from './ui/views/chateau.js';
import { setupCup } from './ui/views/cup.js';
import { setupComice } from './ui/views/comice.js';
import { setupHerdbook } from './ui/sheets/herdbook.js';
import { setupBrewery } from './ui/views/brewery.js';
import { renderLantern } from './ui/views/lantern.js';
import { setupPerfume } from './ui/views/perfume.js';
import { setupConfiserie } from './ui/views/confiserie.js';
import { setupEpicerie } from './ui/views/epicerie.js';
import { setupFromagerie } from './ui/views/fromagerie.js';
import { setupDomWine } from './ui/views/domwine.js';
import { setupPatisserie } from './ui/views/patisserie.js';
import { setupCreations } from './ui/views/creations.js';
import { setupCounter } from './ui/views/counter.js';
import { setupFamily } from './ui/views/family.js';
import { setupPlan } from './ui/sheets/plan.js';
import { setupOrders } from './ui/views/orders.js';
import { setupDefis } from './ui/views/defis.js';
import { setupCamping } from './ui/views/camping.js';
import { setupCampMap } from './ui/views/campmap.js';
import { setupMaison } from './ui/views/maison.js';
import { setupFete } from './ui/views/fete.js';
import './ui/sheets/fete.js';
import { setupVillage } from './ui/views/village.js';
import { setupVallee } from './ui/views/vallee.js';
import { setupTout, seeLieu } from './ui/views/tout.js';
import { setupMarket } from './ui/views/market.js';
import { setupMenu } from './ui/sheets/menu.js';
import { setupMuseum } from './ui/sheets/museum.js';
import { setupCasino } from './ui/sheets/casino.js';
import { setupRoulette } from './ui/sheets/roulette.js';
import { setupBlackjack } from './ui/sheets/blackjack.js';
import { setupPoker } from './ui/sheets/poker.js';
import { setupGages } from './ui/sheets/gages.js';
import { setupTournoi } from './ui/sheets/tournoi.js';
import { setupGalerie } from './ui/sheets/galerie.js';
import { setupCourses } from './ui/sheets/courses.js';
import { setupCraps } from './ui/sheets/craps.js';
import { setupYams } from './ui/sheets/yams.js';
import { setupVault } from './ui/sheets/vault.js';
import { setupHouse } from './ui/sheets/house.js';
import { setupUpgrades } from './ui/sheets/upgrades.js';
import { setupProgress } from './ui/sheets/progress.js';
import { setupBook } from './ui/sheets/book.js';
import { setupInfo } from './ui/sheets/info.js';
import { setupItem } from './ui/sheets/item.js';
import { setupSettings } from './ui/sheets/settings.js';
import { setupLevain } from './ui/sheets/levain.js';
import { setupRucher } from './ui/sheets/rucher.js';
import { setupRonde } from './ui/sheets/ronde.js';
import { setupRename } from './ui/sheets/rename.js';
import { randomFace, setupIdentity } from './ui/sheets/identity.js';
import { setupMetier } from './ui/sheets/metier.js';
import { setupPlans } from './ui/sheets/plans.js';
import { setupTcg } from './ui/sheets/tcg.js';
import { setupJour } from './ui/sheets/jour.js';
import { setupPuzzles } from './ui/sheets/puzzles.js';
import { setupNight, updateNight } from './ui/night.js';
import { setupAskBuy } from './ui/sheets/askbuy.js';
import { setupNavigate } from './ui/navigate.js';
import { setupTutorial, tutoTick, tutoDone } from './ui/tutorial.js';
import { setupPwa } from './ui/pwa.js';

function start() {
    G.loadGame();
    // ce qui s'est passé pendant l'absence, sans messages
    const away = G.offlineProgress();
    G.ensureQuests();
    G.checkNewAchievements();

    setupSound();
    // 1.75 : l'ambiance suit l'endroit où l'on est
    SoundEngine.setPlace(() => {
        const p = currentPath();
        if (p === 'farm/island') return ui.sel.island === 'oasis' ? 'oasis' : ui.sel.island === 'nord' ? 'nord' : ui.sel.island === 'asie' ? 'asie' : 'isle';
        return p === 'farm/pond' ? 'pond' : 'farm';
    });
    setupFx({ sfx: name => emit('sfx', name), tabEl });
    setupSheets();
    setupApp();
    setupTypo();
    setupMoments(refresh);
    setupToolbar();
    setupFarm();
    setupNature();
    setupMine();
    setupChampi();
    setupMuseum();
    setupCasino();
    setupRoulette();
    setupBlackjack();
    setupPoker();
    setupGages();
    setupTournoi();
    setupGalerie();
    setupCourses();
    setupCraps();
    setupYams();
    setupPond();
    setupOrchard();
    setupIsland();
    setupOasis();
    setupNord();
    setupAsie();
    setupBlanche();
    setupApiary();
    setupVillagers();
    setupInnerTabs();
    setupStudio();
    setupLab();
    setupHaras();
    setupShow();
    setupStud();
    setupCompanions();
    setupGiants();
    setupAnimals();
    setupWorkshop();
    setupLevain();
    setupRucher();
    setupRonde();
    setupCave();
    setupChateau();
    setupCup();
    setupComice();
    setupHerdbook();
    setupBrewery();
    setupPerfume();
    setupConfiserie();
    setupEpicerie();
    setupFromagerie();
    setupDomWine();
    setupPatisserie();
    setupCreations();
    setupCounter();
    setupFamily();
    setupPlan();
    setupOrders();
    setupDefis();
    setupCamping();
    setupCampMap();
    setupMaison();
    setupFete();
    setupVillage();
    setupMarket();
    setupTout();
    setupVallee();
    plugTout(seeLieu);
    setupMenu();
    setupVault();
    setupHouse();
    setupUpgrades();
    setupProgress();
    setupBook();
    setupInfo();
    setupItem();
    setupSettings();
    setupRename();
    setupIdentity();
    setupMetier();
    setupPlans();
    setupTcg();
    setupJour();
    setupPuzzles();
    setupNight();
    setupAskBuy();
    setupNavigate();
    setupTutorial();
    actions({
        claimDaily: el => {
            G.claimDaily(el);
            setTimeout(closeMoment, 600);
        },
    });

    setView({ started: true, hidden: document.hidden });
    updateScene();
    refresh();
    // 1.113 : la page d'accueil (personnage et nom de la ferme), une fois, avant le tutoriel
    // (un personnage au hasard est déjà en place : fermer la page sans rien choisir ne la fait pas revenir)
    if (!G.identitySet()) {
        G.setIdentity(randomFace(), '');
        openSheet('identity', { first: true });
    }
    // 1.307 : une seule ferme
    if (G.fermeRendue === 'rouverte')
        pushMoment('notice', { icon: ['ui', 'house'], title: 'Votre ferme est rouverte', text: ['Les fermes de métier sont retirées du jeu. Vous retrouvez votre ferme comme vous l’aviez laissée.'] });
    else if (G.fermeRendue === 'place')
        pushMoment('notice', {
            icon: ['ui', 'info'],
            title: 'Votre ferme n’a pas pu se rouvrir',
            text: ['Il manque de la place sur cet appareil. Rien n’est perdu : libérez un peu de place, puis relancez le jeu.'],
        });
    // 1.44 : la sauvegarde était abîmée
    if (G.loadIssue && G.loadIssue.restored)
        pushMoment('notice', {
            icon: ['ui', 'download'],
            title: 'Ferme restaurée',
            text: [
                `La sauvegarde de cet appareil était abîmée. Votre ferme a été reprise depuis sa copie de secours (${G.backupAgo(G.loadIssue.restored)}).`,
                'Les dernières minutes de jeu ont pu être perdues.',
            ],
        });
    else if (G.loadIssue && G.loadIssue.lost)
        pushMoment('notice', {
            icon: ['ui', 'download'],
            title: 'Sauvegarde illisible',
            text: [
                'La sauvegarde de cet appareil était abîmée et aucune copie de secours n’a pu la remplacer : une nouvelle ferme commence.',
                'Si vous avez exporté votre ferme, importez-la depuis les Réglages.',
            ],
        });
    if (away && away.lines.length && away.elapsed >= 300) pushMoment('offline', away);
    // 1.44 : demande au navigateur de ne pas effacer la ferme quand le téléphone manque de place
    try {
        if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    } catch {
        // indisponible
    }
    const daily = G.dailyDue();
    if (daily) pushMoment('daily', daily);
    // la seconde de jeu
    // 1.37.1 : le jeu suit l'heure réelle. Un onglet ou une appli en arrière-plan voit ses minuteries gelées ou ralenties :
    // au retour, le temps manqué se rattrape comme une absence (au lieu d'être perdu seconde après seconde).
    let lastRun = now();
    let secTick = 0;
    const secondOfGame = () => {
        const t = now(),
            gap = Math.floor((t - lastRun) / 1000);
        if (t < lastRun) lastRun = t; // l'horloge du téléphone a reculé
        if (gap < 1) return;
        let changed = false;
        if (gap <= 300) {
            // quelques secondes ou minutes manquées : on les rejoue une par une, comme si l'écran était resté allumé
            lastRun += gap * 1000; // le reste de la seconde se reporte
            for (let k = 0; k < gap; k++) if (G.gameTick()) changed = true;
        } else {
            // plus long : le calcul d'absence (comme à l'ouverture du jeu)
            lastRun = t;
            state.lastSaved = t - gap * 1000;
            const back = G.offlineProgress();
            if (back && back.lines.length && back.elapsed >= 300) pushMoment('offline', back);
            state.lastSaved = t;
            changed = true;
        }
        if (changed) markDirty();
        secTick++;
        // 1.160 : ne redessine tout que si quelque chose a vraiment changé (sinon seuls les compteurs et jauges visibles bougent)
        if (!document.hidden) {
            if (changed || secTick % 2 === 0) {
                updateScene();
                updateNight();
                renderLantern();
            }
            if (changed || secTick % 15 === 0) {
                refresh(true);
            } else if (live()) {
                refresh(true);
            }
        }
    };
    setInterval(secondOfGame, 1000);
    let cloudReloading = false;
    document.addEventListener('visibilitychange', () => {
        if (cloudReloading) return;
        if (document.hidden) {
            saveIfDirty();
            G.cloudPush({ keepalive: true, silent: true, onlyIfDirty: true });
        } else {
            secondOfGame();
            G.cloudMaybeAutoSync();
        }
    });
    addEventListener('pagehide', () => {
        if (cloudReloading) return;
        saveIfDirty();
        G.cloudPush({ keepalive: true, silent: true, onlyIfDirty: true });
    });
    setInterval(() => {
        if (cloudReloading) return;
        saveIfDirty();
        G.cloudMaybeAutoPush();
    }, 20000);
    const shown = fn => () => !document.hidden && fn();
    setInterval(shown(wanderAnimals), 1600);
    setInterval(shown(wanderDog), 2200);
    let tutoTimer = null;
    if (!tutoDone()) {
        tutoTimer = setInterval(shown(tutoTick), 250);
        on('tutoDone', () => {
            if (tutoTimer) {
                clearInterval(tutoTimer);
                tutoTimer = null;
            }
        });
    }
    let resizeRaf = 0;
    addEventListener('resize', () => {
        if (resizeRaf) return;
        resizeRaf = requestAnimationFrame(() => {
            resizeRaf = 0;
            updateScene();
            if (!tutoDone()) tutoTick();
        });
    });
    setupPwa();

    // 1.167 : Synchro cloud Supabase (PC <-> Téléphone)
    G.cloudSetHooks({
        onReload: () => {
            cloudReloading = true;
            stopSaving();
            location.reload();
        },
        onUpdate: () => {
            if (anySheet()) refresh();
        },
    });
    const syncedFrom = G.cloudConsumeSyncNotice();
    if (syncedFrom) toast(`Ferme synchronisée depuis ${syncedFrom} !`, ['ui', 'check']);
    const hashToken = G.cloudReadHashToken();
    if (hashToken) {
        openSheet('settings', { tab: 'save' });
        G.cloudLinkToken(hashToken);
    } else if (G.cloudStatus().enabled) {
        G.cloudSync({ autoApply: true, silent: true });
    }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();
