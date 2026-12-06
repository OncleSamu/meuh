// Assemble le jeu : un seul fichier HTML (JS et CSS en ligne) + les fichiers de l'appli installable.
// usage : node tools/build.mjs            → dist/ (appli) et dist/Meuh.html (fichier seul)
//         node tools/build.mjs --publish  → à la racine du dépôt, pour GitHub Pages
import fs from 'fs';
import path from 'path';
import { build } from 'esbuild';
import { gameCss } from './css.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const src = p => fs.readFileSync(path.join(root, 'src', p), 'utf8');
const version = fs.readFileSync(path.join(root, 'VERSION'), 'utf8').trim();
const publish = process.argv.includes('--publish');

const js = await build({
    entryPoints: [path.join(root, 'src/main.js')],
    bundle: true,
    format: 'iife',
    target: ['es2020', 'safari14'],
    minify: !process.argv.includes('--dev'),
    legalComments: 'none',
    write: false,
});
const code = js.outputFiles[0].text.replace(/\{\{VERSION\}\}/g, version);

// les feuilles de style, dans l'ordre de leur numéro, puis le thème sombre (1.75)
const css = gameCss(root);
const cssMin = (await build({ stdin: { contents: css, loader: 'css' }, minify: true, write: false, target: ['safari14', 'chrome90'] })).outputFiles[0].text;

const htmlShell = src('index.html')
    .replace(/<!--(?!PWA-->)[\s\S]*?-->/g, '')
    .replace(/>\s+</g, '><')
    .replace(/\s{2,}/g, ' ')
    .trim();

const page = htmlShell
    .replace('/*CSS*/', () => cssMin)
    .replace('/*JS*/', () => code.replace(/<\/script/g, '<\\/script'))
    .replace('<title>Meuh</title>', `<title>Meuh ${version}</title>`);

// --out <dossier> : le site construit ailleurs (tools/pages.mjs le pousse sur la branche gh-pages)
const outArg = process.argv.indexOf('--out');
const out = outArg > 0 ? path.resolve(process.argv[outArg + 1]) : publish ? root : path.join(root, 'dist');
fs.mkdirSync(path.join(out, 'icons'), { recursive: true });
const pwa = p => src(path.join('pwa', p));
fs.writeFileSync(path.join(out, 'index.html'), page.replace('<!--PWA-->', pwa('head.html').trim()));
const buildId = version.replace(/\s/g, '-') + '-' + new Date().toISOString().replace(/\D/g, '').slice(0, 14);
fs.writeFileSync(path.join(out, 'sw.js'), pwa('sw.js').replace('{{BUILD}}', buildId));
fs.copyFileSync(path.join(root, 'src/pwa/manifest.webmanifest'), path.join(out, 'manifest.webmanifest'));
for (const f of fs.readdirSync(path.join(root, 'src/pwa/icons'))) fs.copyFileSync(path.join(root, 'src/pwa/icons', f), path.join(out, 'icons', f));
fs.writeFileSync(path.join(out, '.nojekyll'), '');
// le fichier seul, à ouvrir sans serveur
if (!publish && outArg < 0) fs.writeFileSync(path.join(out, `Meuh ${version}.html`), page.replace('<!--PWA-->\n', '').replace('<!--PWA-->', ''));
// 1.75 : dist garde les trois dernières versions du fichier seul (il en gardait 160, 270 Mo)
if (!publish && outArg < 0) {
    const old = fs
        .readdirSync(out)
        .filter(f => /^Meuh .*\.html$/.test(f))
        .map(f => [f, fs.statSync(path.join(out, f)).mtimeMs])
        .sort((a, b) => b[1] - a[1])
        .slice(3);
    for (const [f] of old) fs.rmSync(path.join(out, f));
}
console.log(`${out} · ${(page.length / 1024).toFixed(0)} ko · ${buildId}`);
