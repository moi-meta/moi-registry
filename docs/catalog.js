'use strict';
const examples = new Map(Object.entries({
  "moi-sound": "(import moi-sound:sound)\n(def bell (sound/load \"sounds/bell.wav\"))\n(when bell (sound/play! bell :volume 0.6))",
  "moi-channels": "(import moi-channels:channels)\n(def messages (channels/create 16))\n(channels/send! messages \"Hello\" 0)",
  "moi-mpv": "(import moi-mpv:mpv)\n(mpv/player-muted?)",
  "moi-spectrum": "(import moi-spectrum:spectrum)\n(spectrum/hsv->rgb 165 80 90)",
  "moi-swatches": "(import moi-swatches:swatches)\n(swatches/ramp 165)",
  "mpv": "(import (prefix (mpv) mpv/))\n(mpv/player-muted?)",
  "spectrum": "(import (spectrum))\n(hsv->rgb 165 80 90)",
  "swatches": "(import (swatches))\n(ramp 165)",
  "moi-forms": "(import (prefix (moi-forms) form/))\n(form/validate title (form/required \"Enter a title\") (form/max-length 180 \"Title too long\"))",
  "moi-i18n": "(import (prefix (moi-i18n) lang/))\n(lang/plural 'fa 3 \"یادداشت\" \"یادداشت‌ها\")",
  "moi-icons": "(import (prefix (moi-icons) icon/))\n(icon/draw 'heart 48 48 28 #xe55673)",
  "moi-test": "(import (prefix (moi-test) test/))\n(test/tap! tree 'save)",
  "moi-charts": "(import (prefix (moi-charts) chart/))\n(chart/bars '(4 7 3 8) panel #x229974 progress)",
  "moi-markdown": "(import (prefix (moi-markdown) md/))\n(md/blocks \"# Notes\\n\\n- First idea\")"
}));
const shapes = new Map(Object.entries({
  'moi-sound': 'M4 10h5l6-5v18l-6-5H4z M19 10q4 4 0 8 M22 6q8 8 0 16',
  'moi-channels': 'M4 8h19l-4-4m4 4-4 4M24 20H5l4-4m-4 4 4 4',
  'moi-icons': 'M5 4h7v7H5z M16 4h7v7h-7z M5 16h7v7H5z M19.5 15v9 M15 19.5h9',
  'moi-forms': 'M5 4h18v20H5z M9 10h10 M9 17l3 3 6-6',
  'moi-test': 'M10 4h8 M12 4v8L5 23h18l-7-11V4 M10 17h8',
  'moi-markdown': 'M3 20V8l5 6 5-6v12 M21 8v12m-4-4 4 4 4-4',
  'moi-i18n': 'M24 14a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M4 14h20 M14 4q-9 10 0 20 9-10 0-20',
  'moi-charts': 'M5 4v20h19 M10 19v-5 M16 19V6 M22 19v-9',
  'mpv': 'M4 14v-2m5 7V8m5 16V4m5 16V9m5 7v-4',
  'spectrum': 'M14 4Q4 14 6 19a9 9 0 0 0 16 0Q24 14 14 4 M10 16q0 3 3 4',
  'swatches': 'M4 4h7v17a3.5 3.5 0 1 1-7 0z M12 12l6-6 5 5-11 11 M15 18h9v6H8 M7 20h1'
}));
const renamed = new Set(['mpv', 'spectrum', 'swatches']);
for (const name of renamed) shapes.set('moi-' + name, shapes.get(name));
const byId = id => document.getElementById(id);
const search = document.querySelector('[type=search]');
const platform = document.querySelector('select');
const stable = document.querySelector('[type=checkbox]');
const detail = byId('details');
const results = byId('results');
const layout = document.querySelector('.layout');
const narrow = matchMedia('(max-width: 760px)');
const query = new URLSearchParams(location.search);
const key = pkg => pkg.name + '@' + pkg.version;
const labels = new Map([...platform.options].map(opt => [opt.value, opt.text]));
let packages = [];
let current;
function el(tag, text) {
  const item = document.createElement(tag);
  item.textContent = text;
  return item;
}
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  svg.setAttribute('viewBox','0 0 28 28');
  svg.setAttribute('aria-hidden','true');
  path.setAttribute('d', shapes.get(name) || 'M4 4h20v20H4z M14 9v10 M9 14h10');
  svg.append(path);
  return svg;
}
function select(pkg, button) {
  current = pkg;
  for (const b of results.querySelectorAll('button.release')) {
    b.setAttribute('aria-pressed', b === button);
  }
  byId('category').textContent = renamed.has(pkg.name) ? 'Legacy release · see moi-' + pkg.name :
    pkg.version.includes('-') ? 'Preview release' : 'Stable release';
  byId('package').replaceChildren(pkg.name, el('small', 'v' + pkg.version));
  byId('summary').textContent = pkg.summary;
  byId('source').href = pkg.repository;
  byId('docs').href = pkg.documentation;
  byId('feedback').textContent = '';
  byId('command').textContent = 'moi add ' + key(pkg) + (pkg.name === 'moi-test' ? ' --dev' : '') +
    ' --registry https://moi-meta.github.io/moi-registry/registry-v1.json';
  byId('snippet').textContent = examples.get(pkg.name) || '(import (' + pkg.name + '))';
  byId('digest').textContent = pkg.sha256;
  detail.querySelector('details').open = false;
  const dl = detail.querySelector('dl');
  dl.replaceChildren();
  for (const [label, value] of [
    ['Platforms', pkg.targets.map(t => labels.get(t)).join(' · ')],
    ['SDK', '≥ ' + pkg.sdk.min + ' and < ' + pkg.sdk.before],
    ['Requires', Object.entries(pkg.requires).map(pair => pair.join('@')).join(', ') || 'No other packages'],
    ['License', pkg.license]
  ]) dl.append(el('dt', label), el('dd', value));
  if (narrow.matches) button.after(detail);
  else layout.append(detail);
  detail.hidden = false;
  updateURL();
}
function updateURL() {
  const args = new URLSearchParams();
  if (current) args.set('package', key(current));
  if (search.value) args.set('q', search.value);
  if (platform.value) args.set('target',platform.value);
  if (stable.checked) args.set('stable','1');
  history.replaceState(null, '', location.pathname + '?' + args);
}
function row(pkg) {
  const b = el('button', '');
  b.className = 'release';
  const mark = el('span','');
  mark.className = 'mark tone-' + ([...shapes.keys()].indexOf(pkg.name) % 6);
  mark.append(icon(pkg.name));
  const title = el('strong',pkg.name);
  title.append(el('small', 'v' + pkg.version));
  const body = el('span','');
  body.append(title,el('span',pkg.summary));
  b.append(mark,body);
  b.addEventListener('click', () => {
    select(pkg, b);
    if (narrow.matches) b.scrollIntoView({block:'start'});
  });
  return b;
}
function filter() {
  const words = search.value.toLowerCase().trim().split(/\s+/);
  const hits = packages.filter(p =>
    (!renamed.has(p.name) || p === current || words.includes(key(p))) &&
    (!stable.checked || !p.version.includes('-')) &&
    (!platform.value || p.targets.includes(platform.value)) &&
    words.every(w => (key(p) + ' ' + p.summary).toLowerCase().includes(w)));
  const active = hits.find(p => current === p) || hits[0];
  const buttons = hits.map(row);
  // On compact screens the details live inside the previous result list.
  layout.append(detail);
  results.replaceChildren(...buttons);
  byId('reset').hidden = Boolean(hits.length);
  byId('status').textContent = hits.length ? hits.length + (hits.length === 1 ? ' release' : ' releases') :
    'No matching packages. Try a different name or platform.';
  if (active) select(active, buttons[hits.indexOf(active)]);
  else { detail.hidden = true; current = null; updateURL(); }
}
async function load() {
  try {
    const response = await fetch('registry-v1.json');
    if (!response.ok) throw Error();
    const data = await response.json();
    if (data.schema !== 1 || !data.packages.every(p =>
      [p.repository,p.documentation].every(url => new URL(url).protocol === 'https:'))) throw Error();
    packages = data.packages.sort((a,b) => a.name.localeCompare(b.name, 'en'));
    current = packages.find(p => key(p) === query.get('package')) || packages.find(p => p.name === 'moi-icons');
    search.value = query.get('q') || '';
    if (labels.has(query.get('target'))) platform.value = query.get('target');
    stable.checked = query.has('stable');
    for (const input of [search,platform,stable]) {
      input.disabled = false;
      input.addEventListener('input', filter);
    }
    filter();
  } catch {
    byId('status').textContent = 'Could not load the package index. Reload to try again.';
    byId('status').append(' ',el('button','Retry'));
    byId('status').querySelector('button').onclick = () => location.reload();
  }
}
byId('reset').onclick = () => {
  search.value = platform.value = '';
  stable.checked = false;
  filter();
  search.focus();
};
byId('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(byId('command').textContent);
    byId('feedback').textContent = 'Copied install command';
  } catch { byId('feedback').textContent = 'Select the command and copy it manually.'; }
};
narrow.addEventListener('change', () => { if (packages.length) filter(); });
document.addEventListener('keydown', e => {
  if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && e.target !== search) {
    e.preventDefault();
    search.focus();
  }
});
load();
