// 1.203 : choisir une étiquette en la voyant. Les mêmes boutons servent au Chai et sur une bouteille déjà en cave.
import { LABEL_SHAPES, LABEL_PAPERS, LABEL_CRESTS, YEAR_FORMATS } from '../data/domwine.js';
import { labelMiniSvg, crestMiniSvg, formatWineYear } from '../art/domwine.js';
import { esc } from './dom.js';

// cfg : la bouteille ; act : l'action à lancer, data : ses données en plus (data-k et data-v sont posés ici)
export function labelPickers(cfg, { act, data = {} }) {
    const extra = Object.entries(data)
        .map(([k, v]) => ` data-${k}="${esc(String(v))}"`)
        .join('');
    const grid = (title, k, list, cur, pic, cls) => {
        const on = list.find(x => x.id === cur) || list[0];
        return `<div class="fm-sec"><div class="fm-sec-h"><b>${title}</b><small>${esc(on.name)}</small></div><div class="dw-pick ${cls}">${list
            .map(
                x =>
                    `<button class="dw-pick-btn${x.id === on.id ? ' on' : ''}" data-act="${act}"${extra} data-k="${k}" data-v="${x.id}" aria-label="${esc(x.name)}" aria-pressed="${x.id === on.id}">${pic(x)}</button>`,
            )
            .join('')}</div></div>`;
    };
    return (
        grid('Forme', 'labelShape', LABEL_SHAPES, cfg.labelShape, x => labelMiniSvg({ ...cfg, labelShape: x.id }), 'n4') +
        grid('Papier', 'paper', LABEL_PAPERS, cfg.paper, x => labelMiniSvg({ ...cfg, paper: x.id }), 'n4') +
        grid('Blason', 'crest', LABEL_CRESTS, cfg.crest, x => crestMiniSvg(x.id), 'n7') +
        grid('Année', 'yearFmt', YEAR_FORMATS, cfg.yearFmt, x => `<span>${esc(formatWineYear({ ...cfg, customYear: '', yearFmt: x.id }))}</span>`, 'n3 txt')
    );
}
