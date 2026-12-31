'use strict';
const examples = new Map(Object.entries({
  "moi-gpu": "(import moi-gpu:gpu)\n\n(defn supported-samples []\n  (cdr (assq :depth-samples (gpu/capabilities))))",
  "moi-imaging": "(import moi-imaging:imaging)\n(imaging/decode bytes 1000000)",
  "moi-barcode": "(import moi-barcode:barcode)\n(barcode/make-code :qr \"Hello\" 6)",
  "moi-bluetooth": "(import moi-bluetooth:bluetooth)\n(bluetooth/service :radio content)",
  "moi-network": "(import moi-network/interfaces)\n(interfaces/addresses)",
  "moi-multicast": "(import\n  moi-multicast:multicast\n  moi/ui)\n(multicast/listen :lan searching?\n  (ui/text \"Local devices\"))",
  "moi-cursors": "(import moi-cursors:cursors)\n(cursors/strip! :hand :normal\n  \"hand.png\" 1 3 2 80)\n(cursors/install!)",
  "moi-csv": "(import moi-csv:csv)\n(def next (csv/reader\n  (open-string-input-port \"volts,3.3\\n\")))\n(next)",
  "moi-datetime": "(import moi-datetime:dt)\n(def day (dt/date :gregorian 2024 3 20))\n(dt/format-date (dt/convert day :jalali) :fa :long)",
  "moi-pdf": "(import\n  moi-pdf:pdf\n  moi-pdf/bundled:fonts)\n(pdf/write-report port (fonts/load-font)\n  \"Invoice\" '(\"Item\" \"Total\") next-row)",
  "moi-settings": "(import moi-settings:prefs)\n(prefs/defsettings Options\n  [theme 'system])\n(def options (prefs/open Options))\n(prefs/set! options :theme :dark)",
  "moi-crypto": "(import moi-crypto:crypto)\n(crypto/hash (string->utf8 \"hello\"))",
  "moi-secure-storage": "(import moi-secure-storage:vault)\n(defn sign-out []\n  (vault/perform :logout\n    (fn [] (vault/delete! \"org.example.notes\" \"token\"))))",
  "moi-sound": "(import moi-sound:sound)\n(def bell (sound/load \"sounds/bell.wav\"))\n(when bell (sound/play! bell :volume 0.6))",
  "moi-channels": "(import moi-channels:channels)\n(def messages (channels/create 16))\n(channels/send! messages \"Hello\" 0)",
  "moi-mpv": "(import moi-mpv:mpv)\n(mpv/player-muted?)",
  "moi-spectrum": "(import moi-spectrum:spectrum)\n(spectrum/hsv->rgb 165 80 90)",
  "moi-swatches": "(import moi-swatches:swatches)\n(swatches/ramp 165)",
  "moi-forms": "(import moi-forms:form)\n(form/validate title (form/required \"Enter a title\") (form/max-length 180 \"Title too long\"))",
  "moi-i18n": "(import moi-i18n:lang)\n(lang/plural 'fa 3 \"یادداشت\" \"یادداشت‌ها\")",
  "moi-icons": "(import moi-icons:icon)\n(icon/draw 'heart 48 48 28 #xe55673)",
  "moi-google-ads": "(import moi-google-ads:ads)\n(ads/dock :banner \"ca-app-pub-3940256099942544/6300978111\" #f)",
  "moi-adivery": "(import moi-adivery:ads)\n(ads/dock :banner placement-id #f)",
  "moi-tapsell": "(import moi-tapsell:ads)\n(ads/dock :banner zone #f)",
  "moi-google-billing": "(import moi-google-billing:billing)\n(billing/session :store product public-key #f)",
  "moi-cafebazaar-billing": "(import moi-cafebazaar-billing:billing)\n(billing/session :store product public-key #f)",
  "moi-myket-billing": "(import moi-myket-billing:billing)\n(billing/session :store product public-key #f)",
  "moi-metadata": "(import moi-metadata:metadata)\n(metadata/media-tags path)",
  "moi-playback": "(import moi-playback:playback)\n(playback/load-file! path)",
  "moi-charts": "(import moi-charts:chart)\n(chart/bars '(4 7 3 8) panel #x229974 progress)",
  "moi-markdown": "(import moi-markdown:markdown)\n(markdown/blocks \"# Notes\\n\\n- First idea\")"
}));
const shapes = new Map(Object.entries({
  'moi-imaging': 'M3 4h22v20H3z M3 21l6-8 5 5 4-6 7 9 M17 9a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  'moi-barcode': 'M4 5v18M8 5v18M11 5v18M16 5v18M18 5v18M23 5v18',
  'moi-bluetooth': 'M6 7l15 13-7 6V2l7 6L6 21',
  'moi-network': 'M10 3h8v6h-8z M14 9v5M6 17v-3h16v3 M3 18h6v6H3z M19 18h6v6h-6z',
  'moi-multicast': 'M3 10q11-11 22 0 M7 14q7-7 14 0 M11 18q3-3 6 0 M14 22v1',
  'moi-cursors': 'M5 3l18 11-8 1 5 8-4 2-5-8-5 6z',
  'moi-gpu': 'M14 2l11 6v12l-11 6-11-6V8z M3 8l11 6 11-6 M14 14v12 M3 20l11-18 11 18z',
  'moi-csv': 'M4 5h20v18H4z M4 11h20 M4 17h20 M11 11v12',
  'moi-datetime': 'M4 6h20v18H4z M9 3v6 M19 3v6 M4 12h20 M9 17h2 M16 17h2',
  'moi-pdf': 'M6 3h10l6 6v16H6z M16 3v6h6 M10 14h8 M10 19h6',
  'moi-settings': 'M4 7h3m5 0h12M4 14h12m5 0h3M4 21h7m5 0h8M7 5h5v4H7zM16 12h5v4h-5zM11 19h5v4h-5z',
  'moi-crypto': 'M14 3l10 4v6q0 8-10 12Q4 21 4 13V7z M10 14l3 3 6-7',
  'moi-secure-storage': 'M5 11h18v13H5z M9 11V8a5 5 0 0 1 10 0v3 M14 16v3',
  'moi-sound': 'M4 10h5l6-5v18l-6-5H4z M19 10q4 4 0 8 M22 6q8 8 0 16',
  'moi-channels': 'M4 8h19l-4-4m4 4-4 4M24 20H5l4-4m-4 4 4 4',
  'moi-icons': 'M5 4h7v7H5z M16 4h7v7h-7z M5 16h7v7H5z M19.5 15v9 M15 19.5h9',
  'moi-forms': 'M5 4h18v20H5z M9 10h10 M9 17l3 3 6-6',
  'moi-markdown': 'M3 20V8l5 6 5-6v12 M21 8v12m-4-4 4 4 4-4',
  'moi-i18n': 'M24 14a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M4 14h20 M14 4q-9 10 0 20 9-10 0-20',
  'moi-charts': 'M5 4v20h19 M10 19v-5 M16 19V6 M22 19v-9',
  'moi-google-ads': 'M4 10h6l12-6v18l-12-6H4z M10 10v6l2 7H8l-2-7 M25 10v6',
  'moi-google-billing': 'M4 6h20v16H4z M4 11h20M8 17h4',
  'moi-metadata': 'M4 4h11l10 10-11 11L4 15z M10 8a2 2 0 1 1 0 4 2 2 0 1 1 0-4',
  'moi-cafebazaar-billing': 'M4 10l3-6h14l3 6H4z M6 10v13h16V10 M11 23v-8h6v8',
  'moi-myket-billing': 'M5 9h18l1 15H4z M10 12V8a4 4 0 0 1 8 0v4',
  'moi-playback': 'M25 14a11 11 0 1 1-22 0 11 11 0 1 1 22 0 M11 9l8 5-8 5z',
  'moi-adivery': 'M4 5h20v18H4z M4 17h20 M9 13l3-5 3 5 M10 11h4',
  'moi-tapsell': 'M4 5h20v18H4z M4 16h20 M8 20h5',
  'moi-mpv': 'M4 14v-2m5 7V8m5 16V4m5 16V9m5 7v-4',
  'moi-spectrum': 'M14 4Q4 14 6 19a9 9 0 0 0 16 0Q24 14 14 4 M10 16q0 3 3 4',
  'moi-swatches': 'M4 4h7v17a3.5 3.5 0 1 1-7 0z M12 12l6-6 5 5-11 11 M15 18h9v6H8 M7 20h1'
}));
const byId = id => document.getElementById(id);
const search = document.querySelector('[type=search]');
const platform = document.querySelector('select');
const stable = document.querySelector('[type=checkbox]');
const detail = byId('details');
const results = byId('results');
const query = new URLSearchParams(location.search);
const key = pkg => pkg.name + '@' + pkg.version;
// Some packages support SDKs older than the first reference that includes them.
const referenceVersions = new Map([
  ['moi-settings@0.5.0', '2.16.0'],
  ['moi-bluetooth@0.4.0', '2.15.0'],
  ['moi-i18n@0.7.0', '2.11.0'],
  ['moi-imaging@0.2.0', '2.12.0'],
  ['moi-imaging@0.3.0', '2.14.0'],
  ['moi-network@0.3.0', '2.14.0'],
  ['moi-network@0.4.0', '2.14.0'],
  ['moi-network@0.5.0', '2.14.0'],
  ['moi-network@0.6.0', '2.14.0'],
  ['moi-crypto@0.5.0', '2.14.0']
]);
const labels = new Map([...platform.options].map(opt => [opt.value, opt.text]));
const packages = new Map();
// Package releases can precede their versioned SDK reference.
const guideSections = new Map([
  ['moi-sound@0.5.0', 'manage-voices'],
  ['moi-gpu@0.1.0', 'record-and-compose'],
  ['moi-gpu@0.1.1', 'record-and-compose'],
  ['moi-gpu@0.2.0', 'stable-instance-batching'],
  ['moi-gpu@0.3.0', 'compute'],
  ['moi-gpu@0.4.0', 'resident-storage'],
  ['moi-cafebazaar-billing@0.5.0', 'public-api'],
  ['moi-myket-billing@0.6.0', 'public-api']
]);
const flavors = new Map([['moi-google-ads','play'], ['moi-google-billing','play'],
  ['moi-cafebazaar-billing','bazaar'], ['moi-adivery','myket'], ['moi-tapsell','myket'], ['moi-myket-billing','myket']]);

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
  const mark = el('span', '');
  mark.className = 'mark tone-' + (Math.max(0, [...shapes.keys()].indexOf(name)) % 6);
  mark.append(svg);
  return mark;
}

// Prefer stable releases. Compare numeric components and prerelease identifiers
// by SemVer precedence within each group, ignoring build metadata.
const version = pkg => pkg.version.split('+')[0];
const preview = pkg => version(pkg).includes('-');
function compareIdentifier(a,b) {
  const numericA = /^\d+$/.test(a);
  const numericB = /^\d+$/.test(b);
  if (numericA !== numericB) return numericA ? -1 : 1;
  if (numericA && a.length !== b.length) return a.length - b.length;
  return a === b ? 0 : a < b ? -1 : 1;
}
function preferred(a,b) {
  if (preview(a) !== preview(b)) return preview(a) ? 1 : -1;
  const left = version(a).replace('-', '.').split('.');
  const right = version(b).replace('-', '.').split('.');
  for (let i = 0; i < Math.min(left.length, right.length); i++) {
    const order = compareIdentifier(right[i], left[i]);
    if (order) return order;
  }
  return right.length - left.length;
}

function address(id) {
  const args = new URLSearchParams();
  if (id) args.set('package', id);
  if (search.value) args.set('q', search.value);
  if (platform.value) args.set('target',platform.value);
  if (stable.checked) args.set('stable','1');
  return location.pathname + (args.size ? '?' + args : '');
}
function link(text, id) {
  const a = el('a', text);
  a.href = address(id);
  return a;
}
function card(pkg, releases) {
  // Keep the exact match when sharing a filtered result, even after a new release.
  const a = link('', search.value || platform.value || stable.checked ? key(pkg) : pkg.name);
  a.className = 'card';
  const heading = el('span','');
  heading.className = 'identity';
  heading.append(icon(pkg.name), el('strong',pkg.name));
  const meta = el('span','');
  meta.className = 'meta';
  const count = releases.length === 1 ? '1 version' : releases.length + ' versions';
  const arrow = el('span',' →');
  arrow.setAttribute('aria-hidden','true');
  const more = el('span',count);
  more.append(arrow);
  meta.append(el('small','v' + pkg.version), more);
  a.append(heading, el('span',pkg.summary), meta);
  return a;
}
function filter() {
  const words = search.value.toLowerCase().trim().split(/\s+/);
  const cards = [];
  for (const [name,releases] of packages) {
    const exact = releases.find(p => words.includes(key(p).toLowerCase()));
    const pkg = releases.find(p =>
      (!exact || p === exact) &&
      (!stable.checked || !preview(p)) &&
      (!platform.value || p.targets.includes(platform.value)) &&
      words.every(w => (key(p) + ' ' + p.summary).toLowerCase().includes(w)));
    if (pkg) cards.push(card(pkg,releases));
  }
  results.replaceChildren(...cards);
  byId('reset').hidden = Boolean(cards.length);
  byId('status').textContent = cards.length ? cards.length + (cards.length === 1 ? ' package' : ' packages') :
    'No matching packages. Try a different name or platform.';
  history.replaceState(null, '', address());
}
// A stale Pages cache must never attach another version's help to an install command.
function showFeatures(pkg, features) {
  const box = byId('features');
  const keys = Object.keys(features || {}).sort();
  if (!keys.length || keys.some(k => !/^[a-z][a-z0-9-]{0,31}$/.test(k))) return;
  const command = byId('command').textContent;
  const snippet = byId('snippet').textContent;
  for (const key of keys) {
    const label = el('label', '');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.value = key;
    label.append(input, el('strong',key), el('small',features[key].description));
    box.append(label);
  }
  box.onchange = () => {
    const names = Array.from(box.querySelectorAll('input:checked'), input => input.value);
    const flags = names.length ? ' --features ' + names.join(',') : '';
    byId('command').textContent = command.replace(' --registry ',flags + ' --registry ');
    byId('feedback').textContent = '';
    if (pkg.name === 'moi-bluetooth' && names.length) {
      const owner = names.reduce((child, name) => '(' + name + '/service :' + name + ' ' + child + ')', 'content');
      byId('snippet').textContent = '(import\n  moi-bluetooth/' + names.join('\n  moi-bluetooth/') +
        ')\n' + owner + '\n;; Android scanning requires androidNeverForLocation in moi.json';
      return;
    }
    if (pkg.name === 'moi-network' && names.length) {
      const lines = ['(import\n  moi-network/' + names.join('\n  moi-network/') + ')'];
      if (names.includes('cost')) lines.push(';; Return the effect from update', '(cost/perform :network-cost)');
      if (names.includes('multicast')) lines.push(';; Wrap the receiving view', '(multicast/listen :lan searching? content)');
      if (names.includes('tcp') && pkg.version !== '0.3.0') lines.push(
        ';; Return either effect from update', '(tcp/resolve :addresses "localhost" :auto 3)',
        '(tcp/perform :hello "localhost" 9000', '  (fn [client report cancelled?]',
        '    (tcp/read! client 256 2)) 5 2 :auto)');
      else if (names.includes('tcp')) lines.push(';; Read one chunk or EOF on a worker',
        '(tcp/perform :hello "127.0.0.1" 9000', '  (fn [client report cancelled?]', '    (tcp/read! client 256 2)) 5 2)');
      if (names.includes('tls') && pkg.version !== '0.5.0') lines.push(
        ';; Create on start and dispose on stop', '(def service (tls/profile "example.org" 443 \'("http/1.1") 120))',
        ';; Return this effect from update', '(tls/perform-with :service service', '  (fn [client report cancelled?]',
        '    (list (tls/version client) (tls/resumed? client))))', ';; On stop call (tls/dispose! service)');
      else if (names.includes('tls')) lines.push(';; Return the effect from update',
        '(tls/perform :service "example.org" 443', '  (fn [client report cancelled?]',
        '    (tls/version client)) \'("http/1.1") 15 10 :auto)');
      byId('snippet').textContent = lines.join('\n');
      return;
    }
    byId('snippet').textContent = snippet;
  };
  box.hidden = false;
}
async function showReference(pkg) {
  const section = byId('api');
  try {
    const response = await fetch('reference.json');
    if (!response.ok) throw Error();
    const record = (await response.json()).find(p => key(p) === key(pkg) && p.sha256 === pkg.sha256);
    if (!record?.entries.length) throw Error();
    showFeatures(pkg, record.features);
    const sdk = referenceVersions.get(key(pkg)) ||
      (['2.3.0','2.4.0','2.5.0','2.6.0','2.7.0','2.8.0','2.9.0','2.10.0','2.11.0','2.12.0'].includes(pkg.sdk.min) ? pkg.sdk.min : pkg.sdk.min.startsWith('2.') ? '2.0.0' : '1.1.0');
    const sectionId = guideSections.get(key(pkg));
    const root = sectionId ? pkg.documentation + '#' + sectionId
      : 'https://moi-meta.github.io/moi/v' + sdk + '/#' + key(pkg);
    const rows = document.createDocumentFragment();
    for (const entry of record.entries) {
      const row = el('details', '');
      const info = entry.details || {};
      const label = el('summary', entry.name);
      if (info.summary) label.append(el('span',info.summary));
      row.append(label, el('pre',entry.signature));
      const attributes = el('dl','');
      for (const [name, arg] of Object.entries(info.parameters || {})) {
        const fallback = arg.default == null ? '' : ' · default ' + arg.default;
        attributes.append(el('dt',name), el('dd',arg.type + fallback + ' — ' + arg.description));
      }
      for (const [name, value] of [['Returns',info.returns],['Errors',info.errors],
             ['Platforms',info.platforms],['Lifecycle',info.lifecycle],['Since',info.since],['Deprecated',info.deprecated]]) {
        if (value) attributes.append(el('dt',name),el('dd',value));
      }
      if (attributes.childNodes.length) row.append(attributes);
      if (info.example) row.append(el('pre',info.example.replaceAll('@', () => entry.name)));
      const more = el('a',(sectionId ? 'Source for ' : 'Full reference for ') + entry.symbol + ' ↗');
      more.href = sectionId ? pkg.repository + '/blob/v' + pkg.version + '/' + entry.source
        : root + entry.module.slice(pkg.name.length) + '/' + encodeURIComponent(entry.symbol);
      row.append(more);
      rows.append(row);
    }
    const link = byId('reference');
    link.href = root;
    link.hidden = false;
    section.replaceChildren(el('h2','Public API · ' + record.entries.length),rows);
  } catch {
    section.replaceChildren(el('p','API details are unavailable for this release. See the versioned README.'));
  }
}
function showPackage(id) {
  const [name] = id.split('@');
  const releases = packages.get(name);
  const pkg = releases?.find(p => id === name || key(p) === id);
  if (!pkg) {
    document.title = 'Release not found · moi';
    byId('status').replaceChildren('No release found for “' + id + '”. ', link('Browse packages'));
    return;
  }
  document.title = pkg.name + ' v' + pkg.version + ' · moi packages';
  byId('status').hidden = true;
  byId('back').href = address();
  if (address() !== location.pathname) byId('back').textContent = '← Back to results';
  for (const release of releases) {
    const a = link('v' + release.version, key(release));
    if (release === pkg) a.setAttribute('aria-current','page');
    if (release === releases[0]) a.append(el('span',preview(release) ? 'Latest preview' : 'Latest'));
    byId('versions').append(a);
  }
  byId('category').textContent = (preview(pkg) ? 'Preview release' : 'Stable release') +
    ' · SDK ' + pkg.sdk.min + ' to < ' + pkg.sdk.before;
  const previous = releases.find(p => p.sdk.min === '1.1.0');
  if (pkg.sdk.min.startsWith('2.') && previous) {
    byId('category').append(' · ', link('For SDK 1.1', key(previous)));
  }
  detail.querySelector('.identity').prepend(icon(pkg.name));
  byId('package').replaceChildren(pkg.name, el('small', 'v' + pkg.version));
  byId('summary').textContent = pkg.summary;
  if (name === 'moi-multicast') {
    byId('summary').append(' For moi 2.4 and later, use ', link('moi-network with multicast','moi-network'), '.');
  }
  byId('source').href = pkg.repository;
  byId('docs').href = pkg.documentation;
  const index = pkg.sdk.min.startsWith('2.') ? 'registry-sdk2.json' : 'registry-v2.json';
  const option = flavors.has(name) ? ' --flavor ' + flavors.get(name) : '';
  byId('command').textContent = 'moi add ' + key(pkg) + option +
    ' --registry https://moi-meta.github.io/moi-registry/' + index;
  let snippet = examples.get(name) || '(import ' + name + ')';
  if (['moi-cafebazaar-billing@0.5.0','moi-myket-billing@0.6.0'].includes(key(pkg))) {
    snippet = '(import ' + name + ':billing)\n\n(defn attach-store [product public-key request page]\n  (billing/session :store product public-key request page))\n\n;; After the buyer chooses the displayed offer\n(defn checkout [serial order-id]\n  (billing/purchase-for serial order-id))';
  }
  if (key(pkg) === 'moi-sound@0.5.0') {
    snippet = '(import moi-sound:sound)\n\n(def effects (sound/group :effects))\n(sound/limit! effects 8)\n(def bell (sound/load "sounds/bell.wav"))\n\n(defn ring! []\n  (and bell\n    (sound/play! bell :group effects\n      :priority 10 :replace :lowest-priority)))';
  }
  if (key(pkg) === 'moi-settings@0.5.0') {
    snippet = '(import moi-settings/shared-preferences:legacy)\n\n(def selection\n  (list (legacy/field "reader" "night" :night?)))\n\n;; After mounting (legacy/service :reader content)\n(legacy/read! :reader selection)';
  }
  if (key(pkg) === 'moi-bluetooth@0.4.0') {
    snippet = '(import moi-bluetooth:bluetooth)\n\n(defn check-modes [reply]\n  (memq :pair (bluetooth/capabilities reply)))\n\n;; After the :radio service is ready\n(bluetooth/capabilities! :radio)';
  }
  if (key(pkg) === 'moi-crypto@0.5.0') {
    snippet = '(import moi-crypto:crypto)\n\n(defn identify [input]\n  (crypto/sha256-port input))';
  }
  if (key(pkg) === 'moi-imaging@0.3.0') {
    snippet = '(import\n  moi/canvas\n  moi-imaging:imaging)\n\n(defn preview [bytes]\n  (let [photo (imaging/decode-to-fit bytes 400 1024)]\n    (if (canvas/bitmap? photo)\n      (imaging/blur photo 3)\n      photo)))';
  }
  if (key(pkg) === 'moi-imaging@0.2.0') {
    snippet = '(import moi-imaging:imaging)\n(defn soften [bytes]\n  (let [photo (imaging/decode bytes 1000000)]\n    (and photo (imaging/blur photo 3))))';
  }
  if (key(pkg) === 'moi-i18n@0.7.0') {
    snippet = '(import moi-i18n:i18n)\n(i18n/ascii-digits "A۰١2")\n(i18n/parse-number :fa "۱٬۲۳۴٫۵۰")';
  }
  if (name === 'moi-markdown' && pkg.version === '0.1.0-preview.7') {
    snippet = '(import moi-markdown:markdown)\n(markdown/preview :article "# Notes\\n\\nLong paragraphs wrap to the available width.")';
  }
  if (name === 'moi-charts' && !preview(pkg)) {
    snippet = pkg.version === '1.2.0'
      ? "(import moi-charts:charts)\n(charts/chart :visits\n  (charts/line-series \"Visits\" '(6 8 5 7)\n    (charts/line-style 2 7 4 -2)))"
      : /^1\.(?:[1-9]\d*)\./.test(pkg.version)
      ? "(import moi-charts:charts)\n(charts/chart :visits\n  (charts/labels '(\"Direct\" \"Social\" \"Search\"))\n  (charts/pie \"Visits\" '(40 25 35))\n  (charts/hover-animation .16 :ease-out)\n  (charts/slice-expand 5))"
      : pkg.version === '1.0.0' || pkg.version === '0.9.0'
      ? "(import moi-charts:charts)\n(charts/chart :visits\n  (charts/title \"Visits by day\")\n  (charts/heatmap \"Visits\" '((3 8 4) (9 1 5))\n    (charts/matrix-labels '(\"Mon\" \"Tue\" \"Wed\") '(\"AM\" \"PM\"))))"
      : pkg.version === '0.8.0'
      ? "(import\n  moi-charts:charts\n  moi-charts/output)\n(def chart (charts/prepare (charts/bar-series \"Run\" '(4 7 6))))\n(output/csv (charts/rows chart))"
      : pkg.version === '0.7.0'
      ? "(import moi-charts:charts)\n(charts/chart :effort\n  (charts/x-axis (charts/log-scale))\n  (charts/line-series \"Power\" '((1 780) (10 620) (60 415))\n    (charts/point-shape :diamond 5)))"
      : pkg.version === '0.6.0'
      ? "(import moi-charts:charts)\n(charts/chart :fuel\n  (charts/labels '(\"Carbs\" \"Fat\" \"Protein\"))\n  (charts/doughnut \"Calories\" '(972 648 540)))"
      : pkg.version === '0.5.0'
      ? "(import moi-charts/scale)\n(scale/zoom '(0 600) '(0 600) 2 1/2)"
      : pkg.version === '0.4.0'
      ? "(import moi-charts:charts)\n(charts/dataset \"Heart rate\" #xff858b '((0 103) (10 121) (25 128)) :monotone)"
      : '(import moi-charts:charts)\n(charts/gauge :steps "Steps" 8040 10000)';
  }
  byId('snippet').textContent = snippet;
  byId('digest').textContent = pkg.sha256;
  const dependencies = el('dd', '');
  for (const [dep, pin] of Object.entries(pkg.requires)) {
    if (dependencies.childNodes.length) dependencies.append(', ');
    dependencies.append(link(dep + '@' + pin, dep + '@' + pin));
  }
  if (!dependencies.childNodes.length) dependencies.textContent = 'No other packages';
  detail.querySelector('dl').append(
    el('dt','Platforms'), el('dd',pkg.targets.map(t => labels.get(t)).join(' · ')),
    el('dt','SDK'), el('dd','≥ ' + pkg.sdk.min + ' and < ' + pkg.sdk.before +
      (pkg.sdk.candidates?.length ? ' · Candidate pins ' + pkg.sdk.candidates.join(', ') : '')),
    el('dt','Requires'), dependencies, el('dt','License'), el('dd',pkg.license));
  detail.hidden = false;
  showReference(pkg);
}
async function load() {
  try {
    const response = await fetch('registry-sdk2.json');
    if (!response.ok) throw Error();
    const data = await response.json();
    if (data.schema !== 2 || !data.packages.every(p =>
      [p.repository,p.documentation].every(url => new URL(url).protocol === 'https:'))) throw Error();
    for (const pkg of data.packages.sort((a,b) => a.name.localeCompare(b.name, 'en'))) {
      if (!packages.has(pkg.name)) packages.set(pkg.name, []);
      packages.get(pkg.name).push(pkg);
    }
    for (const releases of packages.values()) releases.sort(preferred);
    search.value = query.get('q') || '';
    if (labels.has(query.get('target'))) platform.value = query.get('target');
    stable.checked = query.has('stable');
    if (query.has('package')) return showPackage(query.get('package'));
    byId('explorer').hidden = results.hidden = false;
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
document.addEventListener('keydown', e => {
  if (!search.disabled && e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && e.target !== search) {
    e.preventDefault();
    search.focus();
  }
});
load();
