// La scène de cuisine : les objets sont des cibles tactiles, pas une liste de commandes.
import { ico } from '../ui/icons.js';
import { esc } from '../ui/dom.js';
import { ITEMS } from '../data/items.js';
import { dishes } from './catalog.js';

const name = id => esc(ITEMS[id].name);
const food = id => ico(['item', id]);
const attr = (k,v) => 'data-' + k + '="' + esc(v) + '"';
const target = (kind, data, label, body, cls = '') => '<button type="button" class="rk-object ' + cls + '" data-rk="' + kind + '" ' + data + ' aria-label="' + esc(label) + '" title="' + esc(label) + '">' + body + '</button>';
const gauge = (value, danger = false) => '<span class="rk-gauge' + (danger ? ' danger' : '') + '"><i style="width:' + Math.max(0,Math.min(100,value)) + '%"></i></span>';
const stationArt = st => {
    const base = '<rect x="5" y="6" width="90" height="70" rx="10" fill="#a6b0af" stroke="#414d4c" stroke-width="3"/>';
    let shape;
    if (st === 'Four' || st === 'Fumoir') shape = '<rect x="12" y="21" width="76" height="47" rx="5" fill="#41484a"/><rect x="20" y="28" width="60" height="32" rx="4" fill="#694b39"/><path d="M20 18h60" stroke="#e3e6df" stroke-width="5" stroke-linecap="round"/><circle cx="18" cy="13" r="3" fill="#dc6a3e"/><circle cx="29" cy="13" r="3" fill="#eee0aa"/>';
    else if (st === 'Planche') shape = '<rect x="10" y="12" width="80" height="58" rx="10" fill="#c99558" stroke="#815132" stroke-width="3"/><path d="M19 25h61M19 39h61M19 53h61" stroke="#b27c46" stroke-width="2"/><path d="M67 14l16 15-12 10-15-16z" fill="#dce3df" stroke="#737b77"/><path d="M80 28l12 12" stroke="#573c2e" stroke-width="7"/>';
    else if (st === 'Glacier' || st === 'Comptoir') shape = '<rect x="18" y="12" width="64" height="52" rx="6" fill="#d5eceb" stroke="#678b92" stroke-width="3"/><path d="M25 24h50M50 24v13" stroke="#678b92" stroke-width="4"/><path d="M37 38h26l-4 24H41z" fill="#fff6d9" stroke="#789a9a" stroke-width="2"/>';
    else if (st === 'Marmite' || st === 'Vapeur' || st === 'Saladier') shape = '<ellipse cx="50" cy="59" rx="35" ry="8" fill="#555c5b"/><path d="M20 25h60l-7 34q-23 12-46 0z" fill="#728d8c" stroke="#455756" stroke-width="3"/><ellipse cx="50" cy="25" rx="30" ry="12" fill="#bbc7bd" stroke="#455756" stroke-width="3"/><path d="M18 34H8m74 0h10" stroke="#455756" stroke-width="6" stroke-linecap="round"/>';
    else shape = '<circle cx="44" cy="39" r="30" fill="#424848" stroke="#252e2e" stroke-width="4"/><circle cx="44" cy="39" r="23" fill="#656b65"/><path d="M66 55l24 15" stroke="#3f3430" stroke-width="8" stroke-linecap="round"/><path d="M25 28h38M23 39h42M25 50h38" stroke="#92988b" stroke-width="2"/>';
    return '<svg class="rk-equipment" viewBox="0 0 100 82" aria-hidden="true">' + base + shape + '</svg>';
};
export function kitchenScene(s, selected, focus, message) {
    const stations = [...new Set(s.menu.map(d => d.station))];
    const active = s.jobs.find(j => j.station === focus?.station && j.slot === focus?.slot);
    const ingredients = [...new Set((active ? [s.menu.find(d => d.id === active.dish)] : s.menu).flatMap(d => Object.keys(d.ing)))];
    const customer = c => {
        const ready = s.plates.includes(c.dish);
        return target('client',attr('client',c.id),'Servir : '+ITEMS[c.dish].name,
            '<span class="rk-order">'+food(c.dish)+'<small>'+name(c.dish)+'</small></span>'+ico(['villager',['gaston','lucie','marcel','odette'][c.id%4]])+gauge(100*(c.until-s.time)/s.rules.patience,c.until-s.time<12), 'rk-client'+(ready?' rk-ready':''));
    };
    const slot = (st,i) => {
        const j = s.jobs.find(x=>x.station===st&&x.slot===i);
        const state = !j?'empty':j.ready===null?'prep':s.time<j.ready?'cooking':'ready';
        const data = attr('station',st)+' '+attr('slot',i);
        const filled = j ? Object.entries(dishes[j.dish].ing).filter(([id,n])=>j.need[id]<n).map(([id])=>food(id)).join('') : '';
        const contents = !j ? '<span class="rk-plus">+</span>' : state==='prep' ? '<span class="rk-raw">'+filled+'</span>' : food(j.dish);
        const progress = !j?'':state==='prep'?'<small>'+Object.values(j.need).reduce((a,b)=>a+b,0)+' ingrédients</small>':state==='cooking'?gauge(100*(1-(j.ready-s.time)/dishes[j.dish].seconds)):gauge(100*(j.burn-s.time)/s.rules.burn,true);
        return target('slot',data,st+' '+(i+1)+(j?' : '+ITEMS[j.dish].name:' libre'),stationArt(st)+'<span class="rk-on-machine">'+contents+'</span>'+ (state==='cooking'?'<span class="rk-steam">♨</span>':'')+'<span class="rk-machine-status">'+progress+'</span>', 'rk-slot rk-'+state+(focus?.station===st&&focus?.slot===i?' rk-focus':''));
    };
    return '<div class="rk-scene"><div class="rk-wall"><div class="rk-window"><i></i></div><div class="rk-sign">La Table des Terroirs</div><div class="rk-shelf"></div></div><div class="rk-customers">'+Array.from({length:3},(_,i)=>s.clients[i]?customer(s.clients[i]):'<div class="rk-empty-client"></div>').join('')+'</div><div class="rk-counter"><span>Le passe</span><div class="rk-plates">'+Array.from({length:4},(_,i)=>target('plate',attr('index',i),s.plates[i]?ITEMS[s.plates[i]].name:'Assiette vide','<span class="rk-plate">'+(s.plates[i]?food(s.plates[i]):'')+'</span>',selected?.kind==='plate'&&selected.index===i?'rk-focus':'')).join('')+target('trash','','Jeter la sélection','<svg viewBox="0 0 40 48"><path d="M8 14h24l-3 30H11z" fill="#777e78" stroke="#414a43" stroke-width="2"/><path d="M5 10h30M15 10V5h10v5M16 18v18m8-18v18" stroke="#414a43" stroke-width="3" stroke-linecap="round"/></svg>','rk-trash')+'</div></div><div class="rk-worktop"><div class="rk-recipes">'+s.menu.map(d=>target('recipe',attr('id',d.id),d.name,food(d.id)+'<small>'+name(d.id)+'</small>',selected?.kind==='recipe'&&selected.id===d.id?'rk-focus':'')).join('')+'</div><div class="rk-machines">'+stations.map(st=>'<div class="rk-station"><b>'+esc(st)+'</b><div>'+slot(st,0)+slot(st,1)+'</div></div>').join('')+'</div><div class="rk-hint" aria-live="polite">'+esc(message || (active?'Ajoutez les ingrédients de '+ITEMS[active.dish].name : 'Choisissez un plat, puis un équipement libre.'))+'</div><div class="rk-ingredients">'+ingredients.map(id=>target('ingredient',attr('id',id),ITEMS[id].name,food(id)+'<small>'+name(id)+(active?' ×'+(active.need[id]||0):'')+'</small>',selected?.kind==='ingredient'&&selected.id===id?'rk-focus':'')).join('')+'</div></div></div>';
}

export const kitchenCss = `
.rk-scene{position:relative;overflow:hidden;border:2px solid #73563b;border-radius:15px;background:#dfc092;color:#443322;isolation:isolate;box-shadow:0 4px 0 #795c40;font-size:12px}
.rk-wall{height:66px;background:repeating-linear-gradient(90deg,#d9b884 0 34px,#c9a779 35px 36px);position:relative;border-bottom:4px solid #835d3c;display:flex;align-items:center;justify-content:center}
.rk-window{position:absolute;left:10px;top:8px;width:50px;height:48px;background:linear-gradient(#a5d6e4 60%,#83a765 60%);border:5px solid #f8e6bb;border-radius:7px;box-shadow:0 2px 2px #806442}
.rk-window i{position:absolute;inset:0;background:linear-gradient(90deg,transparent 45%,#f8e6bb 45% 55%,transparent 55%),linear-gradient(transparent 45%,#f8e6bb 45% 55%,transparent 55%)}
.rk-sign{background:#785038;color:#fff1cc;padding:8px 10px;border:2px solid #f0cd8a;border-radius:5px;font-weight:900;box-shadow:0 3px 0 #67472f}
.rk-shelf{position:absolute;right:8px;bottom:8px;width:40px;height:20px;border-bottom:5px solid #855d3e;background:repeating-linear-gradient(90deg,#b26c43 0 9px,#e6c997 9px 13px)}
.rk-customers{min-height:128px;background:linear-gradient(#e1caa5,#b79670);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;padding:4px 6px 0}
.rk-object{border:0!important;box-shadow:none!important;background:none!important;color:inherit!important;position:relative;min-width:0;min-height:44px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:3px;touch-action:none;cursor:pointer;user-select:none; -webkit-user-select:none}
.rk-object:focus-visible{outline:3px solid #306f9d!important}.rk-object .ico{width:38px;height:38px}.rk-object small{font-size:10px;line-height:1.1;overflow-wrap:anywhere;text-align:center}
.rk-client{justify-content:flex-end;animation:rk-enter .24s ease-out}.rk-client>.ico{width:58px;height:58px}.rk-order{background:#fff7df;border:2px solid #a68a5f;border-radius:12px;padding:3px;width:100%;display:flex;align-items:center;gap:3px;min-height:42px;box-shadow:0 2px 0 #8f714c}.rk-order .ico{flex:none;width:30px;height:30px}.rk-ready .rk-order{border-color:#66954b;box-shadow:0 0 8px #9ec26e}
.rk-gauge{height:6px;width:90%;border-radius:8px;background:#634b3c55;display:block;overflow:hidden}.rk-gauge i{display:block;height:100%;background:#78a84f;transition:width .25s linear}.rk-gauge.danger i{background:#dc7242}
.rk-counter{background:linear-gradient(#c8995f,#e7be80 16%,#bd864f 17%,#d8a96d 85%,#93633c 86%);border-block:3px solid #895e3e;padding:4px 6px 8px}.rk-counter>span{font-weight:900;color:#68482f}.rk-plates{display:grid;grid-template-columns:repeat(4,minmax(0,1fr)) 40px;gap:2px}.rk-plate{background:radial-gradient(ellipse,#f7f2df 0 48%,#cfc5ae 49% 53%,#fff9e9 54% 69%,#9c8b70 70% 74%,transparent 75%);width:100%;height:48px;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 3px 1px #7e5838)}.rk-trash svg{width:30px;height:36px}
.rk-worktop{background:repeating-linear-gradient(90deg,#e5d8ba 0 47px,#cbbba0 48px 49px);padding:8px;display:grid;gap:8px}.rk-recipes,.rk-ingredients{display:flex;flex-wrap:wrap;justify-content:center;gap:4px}.rk-recipes .rk-object,.rk-ingredients .rk-object{width:clamp(54px,15%,82px);background:#f7e7bf!important;border:1px solid #a68a60!important;border-radius:9px;box-shadow:0 2px 0 #9f845d!important}.rk-ingredients .rk-object{background:#e5c18a!important;border:2px solid #a77a4e!important;box-shadow:inset 0 2px 4px #a77a4e55!important}
.rk-machines{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:7px}.rk-station{background:#c4c0ae;border:2px solid #8d8b7a;border-radius:9px;padding:4px;text-align:center;box-shadow:0 3px 0 #838372}.rk-station>div{display:grid;grid-template-columns:1fr 1fr;gap:2px}.rk-slot{height:86px;padding:0;justify-content:flex-start}.rk-equipment{width:100%;height:68px;filter:drop-shadow(0 2px 1px #514d42)}.rk-on-machine{position:absolute;top:17px;left:0;right:0;display:flex;align-items:center;justify-content:center;height:40px}.rk-on-machine>.ico{width:34px;height:34px}.rk-raw{display:flex;flex-wrap:wrap;justify-content:center;max-width:90%}.rk-raw .ico{width:20px;height:20px}.rk-plus{color:#fff4d0;font-size:24px;font-weight:bold;opacity:.65}.rk-machine-status{display:flex;justify-content:center;width:100%;min-height:10px}.rk-cooking .rk-on-machine{filter:saturate(.7)}.rk-ready .rk-on-machine{filter:drop-shadow(0 0 6px #ffd263)}.rk-steam{position:absolute;top:0;left:40%;font-size:22px;color:#fff9e9;text-shadow:0 0 2px #6b6b6b;animation:rk-steam 1.4s infinite}.rk-hint{min-height:24px;text-align:center;background:#fff1c9;border-radius:6px;padding:4px;font-weight:700}
.rk-focus{outline:3px solid #efaf2e!important;outline-offset:-2px;filter:drop-shadow(0 0 3px #fbc44a)}.rk-drag{position:fixed;z-index:99999;pointer-events:none;transform:translate(-50%,-50%);width:54px;height:54px;filter:drop-shadow(0 4px 4px #0005)}.rk-drag .ico{width:54px;height:54px}
@keyframes rk-enter{from{transform:translateY(12px);opacity:0}to{transform:translateY(0);opacity:1}}@keyframes rk-steam{0%{transform:translateY(6px);opacity:.2}60%{opacity:1}100%{transform:translateY(-8px);opacity:0}}@media(prefers-reduced-motion:reduce){.rk-client,.rk-steam{animation:none}.rk-gauge i{transition:none}}
`;
