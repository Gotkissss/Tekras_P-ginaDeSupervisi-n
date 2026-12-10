import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const input = (name) => readFileSync(new URL('../public/' + name, import.meta.url), 'utf8');
const output = (name) => new URL('../docs/' + name, import.meta.url);
const write = (name, content) => writeFileSync(output(name), content);
mkdirSync(output(''), { recursive: true });

let html = input('index.html').replace(/(href|src)="\/(?!\/)/g, '$1="');
html = html.replace('<a class="brand" href="">', '<a class="brand" href="./">');
html = html.replace('<span class="role-pill" id="role-pill" hidden>Tu vista</span>',
  '<nav aria-label="Vista de la demo"><a class="btn small" href="?vista=propia" id="demo-owner">Tu vista</a> <a class="btn small" href="?vista=supervisor" id="demo-boss">Supervisor</a></nav><span class="role-pill" id="role-pill" hidden>Tu vista</span>');
html = html.replace('<script src="app.js"></script>', '<script src="preview.js"></script><script src="app.js"></script>');
const version = createHash('sha256')
  .update(input('app.js')).update(input('app.css')).update(readFileSync(new URL('preview.js', import.meta.url)))
  .digest('hex').slice(0, 10);
html = html.replace(/(href|src)="(app\.css|app\.js|preview\.js)"/g,
  (_, attr, file) => attr + '="' + file + '?v=' + version + '"');
write('index.html', html);

let app = input('app.js');
const replacements = [
  ["await fetch('/api/tasks' + (force ? '?refresh=1' : ''), { cache: 'no-store' })", 'window.previewTasks()'],
  ["await fetch('/api/presence', { cache: 'no-store' })", 'window.previewPresence()'],
  ['"/evidencia/${e.id}${e.thumb ? \'/mini\' : \'\'}"', '"${window.previewImage(e.id)}"'],
  ['\x60/evidencia/${ev.id}\x60', 'window.previewImage(ev.id)'],
  ['Modo demo: estos son datos de ejemplo. Configura NOTION_TOKEN y NOTION_DATABASE_ID para ver el plan real.',
    'Vista previa con tareas y fotos de ejemplo. Cambia entre las dos vistas arriba.'],
];
for (const [encoded, replacement] of replacements) {
  const needle = encoded.replaceAll('\\'+ '$', '$');
  const value = replacement.replaceAll('\\'+ '$', '$');
  if (!app.includes(needle)) throw new Error('No se encontro el bloque de vista previa: ' + needle);
  app = app.replaceAll(needle, value);
}
write('app.js', app);
for (const name of ['app.css', 'favicon.svg', 'logo.svg']) copyFileSync(new URL('../public/' + name, import.meta.url), output(name));
copyFileSync(new URL('preview.js', import.meta.url), output('preview.js'));
write('.nojekyll', '');
