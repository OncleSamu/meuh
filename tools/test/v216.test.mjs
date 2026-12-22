// 1.216 : les enclos des contrées gardent leur sol en toute saison (les règles de saison visent les prés de la ferme).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const DIR = 'src/styles/';
const css = fs
    .readdirSync(DIR)
    .map(f => fs.readFileSync(DIR + f, 'utf8'))
    .join('\n')
    .replace(/\/\*[\s\S]*?\*\//g, '');
const selectors = [...css.matchAll(/([^{}]+)\{/g)].flatMap(m => m[1].split(',').map(x => x.trim()));
// poids d'un sélecteur sans identifiant : classes et pseudo-classes, puis balises
const weight = s => {
    const classes = (s.match(/\.[\w-]+|(?<!:):(?!:)[\w-]+/g) || []).length;
    const tags = (s.match(/(^|[\s>+~])[a-z][\w-]*/g) || []).length;
    return classes * 100 + tags;
};

test('1.216 : le sable, la neige et le bambou passent devant les saisons', () => {
    for (const end of ['.meadow', '.meadow .pond']) {
        const seasonal = selectors.filter(s => /^html\.season-\w+ /.test(s) && s.endsWith(' ' + end));
        assert.ok(seasonal.length, end);
        const max = Math.max(...seasonal.map(weight));
        for (const theme of ['desert', 'snow', 'bamboo', 'cove']) {
            const own = selectors.find(s => s.includes(`.meadow.${theme}`) && s.endsWith(end === '.meadow' ? `.${theme}` : `.${theme} .pond`));
            assert.ok(own && weight(own) > max, `${theme} ${end}`);
        }
    }
});
