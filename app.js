(() => {
'use strict';

const YEARS = [2026, 2027];
const STORE = 'library-v1';
const STARS_PER_PRIZE = 5;
const SURPRISES = [
  'Take yourself on a library date. Pick any book by its cover and read the first chapter somewhere cosy.',
  'Give yourself an uninterrupted reading hour with your favourite drink and your phone on silent.',
  'Take your book or audiobook somewhere new: a park bench, a quiet room, or a favourite walking route.',
  'Have a book-to-screen night. Pick an adaptation you can watch or borrow and make a favourite snack.',
  'Ask a friend for a surprise book recommendation, then make an afternoon of finding a copy to borrow.',
  'Revisit a favourite book for an evening and pick one line to save.',
];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// Genre name -> [spine colour, text colour]
const GENRES = {
  'Literary fiction': ['#7b2d3b', '#f6e7d0'],
  'Classics': ['#5a3a22', '#f0dcae'],
  'Fantasy': ['#3f2f6b', '#e9dcff'],
  'Science fiction': ['#12506b', '#d6f1ff'],
  'Mystery and thriller': ['#1f2a33', '#e3c66a'],
  'Romance': ['#c04a6a', '#fff0f2'],
  'Historical fiction': ['#8a5a1c', '#fff2d6'],
  'Horror': ['#2b1414', '#ff9d8a'],
  'Memoir and biography': ['#2f5d50', '#e6f4e4'],
  'History': ['#6b5b2a', '#f7efcf'],
  'Science and nature': ['#2e6b34', '#eaf7dc'],
  'Business and economics': ['#27406e', '#e4ecff'],
  'Self-help': ['#d08a1e', '#2a1a00'],
  'Philosophy': ['#444444', '#f2f2f2'],
  'Essays': ['#b9ad94', '#2a2418'],
  'Poetry': ['#e6d9c3', '#4a2530'],
  'Graphic novel': ['#d6452b', '#fff5e8'],
};

const SAMPLE = [
  ['Chess', 'Stefan Zweig', 'Classics', 104, 'read', '2026-01-03', '2026-01-05', 5],
  ['Piranesi', 'Susanna Clarke', 'Fantasy', 272, 'read', '2026-01-10', '2026-01-19', 5],
  ['The Remains of the Day', 'Kazuo Ishiguro', 'Literary fiction', 258, 'read', '2026-02-01', '2026-02-14', 4],
  ['Project Hail Mary', 'Andy Weir', 'Science fiction', 496, 'read', '2026-02-20', '2026-03-08', 4],
  ['Educated', 'Tara Westover', 'Memoir and biography', 352, 'read', '2026-03-12', '2026-03-29', 4],
  ['The Left Hand of Darkness', 'Ursula K. Le Guin', 'Science fiction', 304, 'read', '2026-04-02', '2026-04-20', 5],
  ['Pachinko', 'Min Jin Lee', 'Historical fiction', 496, 'read', '2026-05-01', '2026-05-30', 5],
  ['The Secret History', 'Donna Tartt', 'Literary fiction', 576, 'read', '2026-06-04', '2026-07-02', 4],
  ['Gone Girl', 'Gillian Flynn', 'Mystery and thriller', 432, 'read', '2026-07-05', '2026-07-12', 3],
  ['Sapiens', 'Yuval Noah Harari', 'History', 464, 'read', '2026-07-20', '2026-08-25', 3],
  ['Dune', 'Frank Herbert', 'Science fiction', 624, 'read', '2026-09-01', '2026-10-04', 4],
  ['Normal People', 'Sally Rooney', 'Literary fiction', 288, 'read', '2026-10-10', '2026-10-18', 4],
  ['The Dispossessed', 'Ursula K. Le Guin', 'Science fiction', 400, 'read', '2026-10-25', '2026-11-16', 5],
  ['Braiding Sweetgrass', 'Robin Wall Kimmerer', 'Science and nature', 408, 'tbr', '', '', 0],
  ['Middlemarch', 'George Eliot', 'Classics', 880, 'tbr', '', '', 0],
  ['The Brothers Karamazov', 'Fyodor Dostoevsky', 'Classics', 824, 'tbr', '', '', 0],
  ['Circe', 'Madeline Miller', 'Fantasy', 400, 'tbr', '', '', 0],
].map(([title, author, genre, pages, status, started, finished, rating]) =>
  ({ id: uid(), title, author, genre, pages, status, started, finished, rating, notes: '', cover: '', spine: '', quotes: [] }));

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }
function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function parseDate(s) { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
function fmtDate(s) { const d = parseDate(s); return d ? `${d.getDate()} ${MONTHS_FULL[d.getMonth()]} ${d.getFullYear()}` : ''; }
function today() { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function iso(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

function genreColours(genre) {
  const key = Object.keys(GENRES).find((g) => g.toLowerCase() === String(genre).trim().toLowerCase());
  if (key) return GENRES[key];
  const hue = hash(genre) % 360;
  return [`hsl(${hue} 38% 32%)`, `hsl(${hue} 60% 92%)`];
}

// ---------- state ----------
let state = { owner: '', updatedAt: 0, goals: {}, books: [], rewards: normaliseRewards() };
let year = Math.min(Math.max(new Date().getFullYear(), YEARS[0]), YEARS[YEARS.length - 1]);
let editingId = null;
let justAdded = null; // the spine that drops onto the shelf after a save

function normaliseRewards(rewards) {
  return {
    nextPrize: typeof rewards?.nextPrize === 'string' ? rewards.nextPrize : '',
    earnedBookIds: Array.isArray(rewards?.earnedBookIds) ? [...new Set(rewards.earnedBookIds.map(String))] : [],
    prizes: Array.isArray(rewards?.prizes) ? rewards.prizes.filter(p =>
      p && typeof p.id === 'string' && typeof p.label === 'string' &&
      (p.kind === 'personal' || p.kind === 'surprise')) : [],
  };
}

function normalise(data) {
  const out = { owner: data.owner || '', updatedAt: data.updatedAt || 0, goals: { ...(data.goals || {}) }, books: [],
    rewards: normaliseRewards(data.rewards) };
  for (const y of YEARS) out.goals[y] = Number(out.goals[y]) > 0 ? Number(out.goals[y]) : 24;
  for (const b of data.books || []) {
    if (!b || !b.title) continue;
    out.books.push({
      id: b.id ? String(b.id) : uid(), title: String(b.title), author: b.author || '', genre: b.genre || 'Other',
      pages: Number(b.pages) || 0, status: b.status === 'read' ? 'read' : 'tbr',
      inProgress: b.status !== 'read' && (typeof b.inProgress === 'boolean' ? b.inProgress : /\bIn progress since\b/i.test(b.notes || '')),
      sample: b.sample === true,
      started: b.started || '', finished: b.finished || '', rating: Number(b.rating) || 0,
      notes: b.notes || '', cover: b.cover || '', spine: b.spine || '',
      quotes: Array.isArray(b.quotes) ? b.quotes.map(String).filter(Boolean) : [],
      palette: Array.isArray(b.palette) ? b.palette : null, coverTried: !!b.coverTried,
    });
  }
  return out;
}

function save() {
  state.updatedAt = Date.now();
  let saved = true;
  try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {
    saved = false;
    if (e && /quota/i.test(e.name + e.message)) alert('The browser storage is full. Export books.json from the menu so nothing is lost, then remove a few spine photos.');
    else alert('The browser could not save your changes. Export books.json from the menu to keep a copy.');
  }
  render();
  return saved;
}

async function load() {
  let file = null, local = null;
  try { const r = await fetch('data/books.json', { cache: 'no-store' }); if (r.ok) file = await r.json(); } catch (e) { /* opened from disk */ }
  try { local = JSON.parse(localStorage.getItem(STORE)); } catch (e) { /* ignore */ }
  // The newer of the committed file and this browser's copy wins.
  const pick = local && (!file || (local.updatedAt || 0) >= (file.updatedAt || 0)) ? local : file;
  state = normalise(pick || {});
  if (!state.owner && file && file.owner) state.owner = file.owner;
  render();
}

// ---------- derived ----------
const readIn = (y) => state.books
  .filter((b) => b.status === 'read' && b.finished && parseDate(b.finished).getFullYear() === y)
  .sort((a, b) => a.finished.localeCompare(b.finished));

function genreCounts(books) {
  const m = new Map();
  for (const b of books) m.set(b.genre, (m.get(b.genre) || 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

// ---------- render ----------
function render() {
  const name = state.owner ? `${state.owner}’s library` : 'library';
  $('#site-name').textContent = name;
  document.title = name;
  $('#years').innerHTML = YEARS.map((y) => `<button data-year="${y}" aria-current="${y === year}">${y}</button>`).join('');
  $('#genre-list').innerHTML = [...new Set([...Object.keys(GENRES), ...state.books.map((b) => b.genre)])]
    .map((g) => `<option value="${esc(g)}">`).join('');
  $('#wrapped-btn').textContent = `${year} in review`;
  $('#wrapped-btn').disabled = readIn(year).length === 0;
  $('#wrapped-btn').title = readIn(year).length ? '' : `Finish a book in ${year} to see the review`;
  renderGoal();
  renderRewards();
  renderShelves();
  enrich();
}

function renderGoal() {
  const read = readIn(year);
  const goal = state.goals[year];
  const n = read.length;
  const now = today();
  const start = new Date(year, 0, 1), end = new Date(year, 11, 31);
  const days = Math.round((end - start) / 864e5) + 1;
  let pace = '', sub = '', mark = null;
  if (now < start) {
    pace = `Begins 1 January ${year}`;
    sub = `A goal of ${goal} means about one book every ${Math.round(days / goal)} days.`;
  } else if (now > end) {
    pace = n >= goal ? 'Goal met' : `${plural(goal - n, 'book')} short`;
  } else {
    const elapsed = (Math.round((now - start) / 864e5) + 1) / days;
    const diff = n - goal * elapsed;
    mark = elapsed * 100;
    const left = goal - n, daysLeft = Math.round((end - now) / 864e5) + 1;
    if (left <= 0) { pace = 'Goal met'; sub = n > goal ? `${plural(n - goal, 'book')} past the goal.` : ''; }
    else {
      const every = daysLeft / left;
      pace = Math.abs(diff) < 1 ? 'Right on pace' : diff > 0 ? `${plural(Math.floor(diff), 'book')} ahead of pace` : `${plural(left, 'book')} to go`;
      sub = diff > -1 ? `${plural(left, 'book')} to go with ${plural(daysLeft, 'day')} left.`
        : every >= 5 ? `${plural(daysLeft, 'day')} left, so one book every ${Math.round(every)} days gets there.`
        : `${plural(daysLeft, 'day')} left. Every book still counts, and the goal can be changed at any time.`;
    }
  }
  const pages = read.reduce((s, b) => s + b.pages, 0);
  const top = genreCounts(read)[0], quotes = read.reduce((s, b) => s + b.quotes.length, 0);
  const chips = [[n ? n : '0', n === 1 ? 'book read' : 'books read'], pages ? [pages.toLocaleString(), 'pages'] : null,
    top ? [esc(top[0]), 'top genre'] : null, quotes ? [quotes, quotes === 1 ? 'quote saved' : 'quotes saved'] : null].filter(Boolean);
  $('#goal').innerHTML = `
    <div class="goal-line">
      <span class="goal-count">${n}</span>
      <span class="goal-of">of ${goal} books in ${year}</span>
      <button id="goal-edit" class="small">Change goal</button>
      <span class="goal-pace">${pace}</span>
    </div>
    <div class="meter" role="progressbar" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${Math.min(n, goal)}">
      <div class="meter-fill" style="width:${Math.min(100, (n / goal) * 100)}%"></div>
      ${mark !== null ? `<div class="meter-mark" style="left:${mark}%" title="Where the pace line is today"></div>` : ''}
    </div>
    <p class="goal-sub">${sub}</p>
    ${n ? `<ul class="chips">${chips.slice(1).map(([v, l]) => `<li><strong>${v}</strong> ${l}</li>`).join('')}</ul>` : ''}`;
}

function awardBook(b) {
  const { earnedBookIds, prizes, nextPrize } = state.rewards;
  if (b.sample || earnedBookIds.includes(String(b.id))) return false;
  earnedBookIds.push(String(b.id));
  if (nextPrize) {
    prizes.push({ id: uid(), kind: 'personal', label: nextPrize, claimed: false });
    state.rewards.nextPrize = '';
  }
  if (earnedBookIds.length % STARS_PER_PRIZE === 0) {
    prizes.push({ id: uid(), kind: 'surprise', label: '', claimed: false });
  }
  return true;
}

function renderRewards() {
  const { earnedBookIds, prizes, nextPrize } = state.rewards;
  const total = earnedBookIds.length;
  const progress = total % STARS_PER_PRIZE;
  const stars = Array.from({ length: STARS_PER_PRIZE }, (_, i) => i < progress ? '★' : '☆').join('');
  const available = prizes.filter(p => !p.claimed);
  const claimed = prizes.filter(p => p.claimed);
  $('#reading-rewards').innerHTML = `
    <div class="rewards-header">
      <h2 id="rewards-title">Reading rewards</h2>
      <span class="reward-stars" aria-hidden="true">${stars}</span>
      <span class="reward-progress">${progress} of ${STARS_PER_PRIZE} stars toward your next surprise${total ? ` · ${plural(total, 'star')} earned` : ''}</span>
    </div>
    <div class="reward-row">
      <span>${nextPrize ? `Next book prize: <strong>${esc(nextPrize)}</strong>` : 'Choose a prize for finishing your next book.'}</span>
      <button type="button" class="small" data-prize-edit>${nextPrize ? 'Edit prize' : 'Set a prize'}</button>
    </div>
    ${available.map(p => `
      <div class="reward-row reward-earned">
        <span><strong>${p.kind === 'personal' ? 'One-book prize earned' : 'Five-star surprise unlocked'}</strong>
        ${p.label ? `<span class="reward-label">${esc(p.label)}</span>` : ''}</span>
        ${p.label
          ? `<button type="button" class="small" data-prize-claim="${esc(p.id)}">Mark as claimed</button>`
          : `<button type="button" class="small primary" data-prize-open="${esc(p.id)}">Open surprise</button>`}
      </div>`).join('')}
    ${claimed.length ? `<details class="reward-history"><summary>Claimed prizes (${claimed.length})</summary>
      <ul>${claimed.slice().reverse().map(p => `<li>${esc(p.label)}</li>`).join('')}</ul></details>` : ''}`;
}

function spine(b, i) {
  const [bg, fg] = b.palette || genreColours(b.genre);
  const h = hash(b.title + b.author);
  const pages = b.pages || 300;
  const width = Math.round(Math.min(64, Math.max(26, 18 + pages / 14)));
  const height = 66 + (h % 27); // percent of the usable row
  const lean = h % 11 === 0 && i > 0 ? ' lean' : '';
  // Fit the lettering: wrap on thick spines, shrink long titles, and drop the author when there is no room.
  const surname = b.author.split(' ').slice(-1)[0] || '';
  const lines = width >= 44 ? 2 : 1;
  const room = (190 * height / 100 - 46) / 7.5; // characters per line at the normal size
  const small = b.title.length > room * lines;
  const showAuthor = b.title.length / lines + surname.length * 0.8 + 2 <= room;
  // A real spine photo wins. Otherwise the spine is cut from the left edge of the real cover artwork.
  const src = b.spine || (b.palette && b.palette[2]) || '';
  const kind = b.spine ? ' img' : src ? ' art' : '';
  const img = src ? `;--img:url('${encodeURI(src).replace(/'/g, '%27')}')` : '';
  const label = `${esc(b.title)}${b.author ? ' by ' + esc(b.author) : ''}${b.inProgress ? ' · In progress' : ''}`;
  return `<div class="slot"><button class="spine${lean}${lines > 1 ? ' wide' : ''}${small ? ' tight' : ''}${kind}${b.id === justAdded ? ' new' : ''}" data-id="${esc(b.id)}" ${b.inProgress ? 'data-in-progress' : ''} title="${label}"
    style="--bg:${bg};--fg:${fg}${img};width:${width}px;height:calc((var(--row) - 14px) * ${height / 100})"
    aria-label="${label}">
    <span class="t">${esc(b.title)}</span>${showAuthor ? `<span class="a">${esc(surname)}</span>` : ''}</button>
    ${b.inProgress ? '<span class="spine-marker" aria-hidden="true"></span>' : ''}</div>`;
}

// ---------- real covers and spine colours ----------
// A hardcover spine is normally the same cloth or jacket colour as the front cover,
// so each spine takes its colours from the book's real cover.
function luminance([r, g, b]) {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function contrast(a, b) { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); }
const rgb = (c) => `rgb(${c.map(Math.round).join(' ')})`;

function paletteFromCover(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onerror = () => resolve(null);
    img.onload = () => {
      try {
        const w = 32, h = 48, c = document.createElement('canvas');
        c.width = w; c.height = h;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, w, h);
        const d = ctx.getImageData(0, 0, w, h).data, buckets = new Map();
        for (let k = 0; k < d.length; k += 4) {
          const key = (d[k] >> 4) << 8 | (d[k + 1] >> 4) << 4 | (d[k + 2] >> 4);
          const e = buckets.get(key) || [0, 0, 0, 0];
          e[0]++; e[1] += d[k]; e[2] += d[k + 1]; e[3] += d[k + 2];
          buckets.set(key, e);
        }
        const cols = [...buckets.values()].sort((a, b) => b[0] - a[0]).map((e) => ({ n: e[0], c: [e[1] / e[0], e[2] / e[0], e[3] / e[0]] }));
        // The jacket art wraps round from the left edge of the front cover, so the spine is matched to that edge.
        const edge = [0, 0, 0];
        for (let y = 0; y < h; y++) for (let x = 0; x < 4; x++) for (let c = 0; c < 3; c++) edge[c] += d[(y * w + x) * 4 + c] / (h * 4);
        const bg = edge;
        const ink = cols.find((x) => x.n >= w * h * 0.01 && contrast(x.c, bg) >= 4.5);
        const fg = ink ? ink.c : luminance(bg) > 0.35 ? [28, 24, 20] : [240, 226, 190];
        // The spine artwork: the left edge of the cover, softened so clipped cover lettering does not show.
        const a = document.createElement('canvas');
        a.width = 28; a.height = 168;
        const actx = a.getContext('2d');
        actx.filter = 'blur(2.5px)';
        actx.drawImage(img, 0, 0, img.naturalWidth * 0.14, img.naturalHeight, -5, -5, 38, 178);
        resolve([rgb(bg), rgb(fg), a.toDataURL('image/jpeg', 0.75)]);
      } catch (e) { resolve(null); } // image host does not allow reading pixels
    };
    img.src = url;
  });
}

async function findCover(b) {
  const q = new URLSearchParams({ title: b.title, limit: '1', fields: 'cover_i,number_of_pages_median' });
  if (b.author) q.set('author', b.author);
  const hit = (await (await fetch(`https://openlibrary.org/search.json?${q}`)).json()).docs?.[0];
  if (hit?.cover_i) b.cover = `https://covers.openlibrary.org/b/id/${hit.cover_i}-M.jpg`;
  if (hit?.number_of_pages_median && !b.pages) b.pages = hit.number_of_pages_median;
}

let enriching = false;
async function enrich() {
  if (enriching) return;
  enriching = true;
  try {
    for (;;) {
      const b = state.books.find((x) => (!x.cover && !x.coverTried) || (x.cover && !x.palette && !x.paletteTried));
      if (!b) break;
      if (!b.cover) {
        try { await findCover(b); b.coverTried = true; } catch (e) { break; } // offline: try again next visit
      }
      if (b.cover && !b.palette) { b.palette = await paletteFromCover(b.cover); b.paletteTried = true; }
      if (state.books.includes(b)) save();
    }
  } finally { enriching = false; }
}

function shelf(title, note, books, emptyText, extra = '') {
  return `<div class="shelf-head"><h2 class="shelf-title">${title}<small>${note}</small></h2>${extra}</div>
    <div class="shelf">${books.length ? books.map(spine).join('') : `<p class="empty">${emptyText}</p>`}</div>`;
}

function renderShelves() {
  const read = readIn(year);
  const tbr = state.books.filter((b) => b.status === 'tbr');
  if (!state.books.length) {
    $('#shelves').innerHTML = `<div class="welcome"><h2>The shelves are waiting</h2>
      <p>Add the first book to start the ${year} shelf, or load a sample set to look around.</p>
      <p><button class="primary" data-act="add">Add a book</button> <button data-act="sample">Load sample books</button></p></div>`;
    return;
  }
  let html = shelf(`Read in ${year}`, read.length ? plural(read.length, 'book') : '', read, `Nothing finished in ${year} yet. The first one goes here.`);
  const active = tbr.filter(b => b.inProgress).length;
  const note = tbr.length ? plural(tbr.length, 'book') + (active ? ` · <span class="marker-key" aria-hidden="true"></span>${active} in progress` : '') : '';
  html += shelf('To be read', note, tbr, 'Nothing waiting. Add a book and mark it to be read.',
    tbr.some(b => !b.inProgress) ? '<button class="small" data-act="pick">Pick my next read</button>' : '');
  $('#shelves').innerHTML = html;
  justAdded = null;
}

// ---------- feedback: toasts and confetti ----------
let toastTimer = null;
function toast(text, action, onAction) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(text)}</span>${action ? `<button class="small">${esc(action)}</button>` : ''}`;
  if (action) t.querySelector('button').onclick = () => { t.hidden = true; onAction(); };
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, action ? 7000 : 4000);
}
function confetti(big) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div');
  box.className = 'confetti';
  const colours = ['#e8b4a0', '#f2d98d', '#b9d4bd', '#c9bfe6', '#f0c4cf', '#a9cfe0'];
  for (let i = 0; i < (big ? 90 : 36); i++) {
    const c = document.createElement('i');
    c.style.cssText = `left:${Math.random() * 100}%;background:${colours[i % colours.length]};animation-delay:${Math.random() * 0.5}s;` +
      `animation-duration:${1.6 + Math.random() * 1.4}s;--drift:${(Math.random() - 0.5) * 160}px;--spin:${Math.random() * 720 - 360}deg`;
    box.appendChild(c);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3600);
}
function celebrate(b, earnedStar) {
  const y = parseDate(b.finished).getFullYear(), n = readIn(y).length, goal = state.goals[y];
  const unlocked = earnedStar && state.rewards.earnedBookIds.length % STARS_PER_PRIZE === 0;
  confetti(n === goal || unlocked);
  const goalText = n === goal ? `Goal met. ${n} books in ${y}.` : `"${b.title}" is on the shelf.`;
  const rewardText = unlocked ? ' Star earned. Your surprise is ready!' : earnedStar ? ' Star earned.' : '';
  toast(goalText + rewardText, 'Edit book', () => openForm(b.id));
}

// ---------- detail ----------
function openDetail(id) {
  const b = state.books.find((x) => x.id === id);
  if (!b) return;
  const [bg, fg] = genreColours(b.genre);
  const dates = b.status === 'tbr' ? (b.inProgress ? 'In progress' + (b.started ? ` · Started ${fmtDate(b.started)}` : '') : 'To be read')
    : [fmtDate(b.started), fmtDate(b.finished)].filter(Boolean).join(' to ');
  const cover = b.cover
    ? `<img class="cover" src="${esc(b.cover)}" alt="Front cover of ${esc(b.title)}">`
    : `<div class="cover fake" style="--bg:${bg};--fg:${fg}">${esc(b.title)}</div>`;
  const d = $('#book-dialog');
  d.innerHTML = `<div class="detail">${cover}<div>
      <h2>${esc(b.title)}</h2>
      ${b.author ? `<p class="meta">${esc(b.author)}</p>` : ''}
      <p class="meta"><span class="swatch" style="--bg:${bg}"></span>${esc(b.genre)}${b.pages ? `, ${b.pages} pages` : ''}</p>
      <p class="meta">${dates}</p>
      ${b.rating ? `<p class="stars" aria-label="${b.rating} out of 5">${'★'.repeat(b.rating)}${'☆'.repeat(5 - b.rating)}</p>` : ''}
      ${b.notes ? `<p class="notes">${esc(b.notes)}</p>` : ''}
    </div></div>
    ${b.quotes.length ? `<div class="quotes"><h3>Quotes that stood out</h3>${b.quotes.map((q) => `<blockquote>${esc(q)}</blockquote>`).join('')}</div>` : ''}
    <div class="form-actions detail-actions">
      <button data-edit="${esc(b.id)}">Edit</button>
      <button data-close>Close</button>
      ${b.status === 'tbr' ? `<button data-reading="${esc(b.id)}">${b.inProgress ? 'Move back to unread' : 'Start reading'}</button>
        <button class="primary" data-finish="${esc(b.id)}">Finish book</button>` : ''}</div>`;
  d.showModal();
}

// ---------- form ----------
const form = $('#book-form');
function setStars(n) {
  form.elements.rating.value = n || '';
  document.querySelectorAll('#stars button').forEach((s, i) => { s.textContent = i < n ? '★' : '☆'; s.setAttribute('aria-pressed', String(i < n)); });
}
$('#stars').addEventListener('click', (e) => {
  const s = e.target.closest('button');
  if (s) setStars(Number(s.dataset.n) === Number(form.elements.rating.value) ? 0 : Number(s.dataset.n)); // tap the same star again to clear
});
function syncFormFields() {
  const s = form.elements.status.value;
  $('#started-label').hidden = s === 'tbr';
  $('#finished-label').hidden = s !== 'read';
  $('#rating-label').hidden = s !== 'read';
  form.elements.finished.required = s === 'read';
}
function openForm(id) {
  editingId = id || null;
  const b = state.books.find((x) => x.id === id);
  form.reset();
  $('#lookup-status').textContent = '';
  $('#spine-status').textContent = '';
  $('#form-title').textContent = b ? 'Edit book' : 'Add a book';
  $('#delete-btn').hidden = !b;
  if (b) for (const k of ['title', 'author', 'genre', 'status', 'started', 'finished', 'cover', 'spine', 'notes']) form.elements[k].value = b[k] ?? '';
  if (b?.inProgress) form.elements.status.value = 'reading';
  if (b) { form.elements.quotes.value = b.quotes.join('\n\n'); form.elements.pages.value = b.pages || ''; }
  else form.elements.finished.value = iso(today());
  setStars(b ? b.rating : 0);
  syncFormFields();
  $('#form-dialog').showModal();
}
form.elements.status.addEventListener('change', () => {
  if (form.elements.status.value === 'read' && !form.elements.finished.value) form.elements.finished.value = iso(today());
  syncFormFields();
});
form.addEventListener('submit', () => {
  const f = form.elements, s = f.status.value;
  const data = {
    title: f.title.value.trim(), author: f.author.value.trim(), genre: f.genre.value.trim() || 'Other',
    pages: Number(f.pages.value) || 0, status: s === 'read' ? 'read' : 'tbr', inProgress: s === 'reading',
    started: s === 'tbr' ? '' : f.started.value, finished: s === 'read' ? f.finished.value : '',
    rating: s === 'read' ? Number(f.rating.value) || 0 : 0, cover: f.cover.value.trim(), spine: f.spine.value.trim(), notes: f.notes.value.trim(),
    // one quote per line; surrounding quotation marks are dropped because the page adds its own
    quotes: f.quotes.value.split(/\n+/).map((q) => q.trim().replace(/^["\u201c\u2018']+|["\u201d\u2019']+$/g, '').trim()).filter(Boolean),
  };
  const existing = state.books.find((x) => x.id === editingId);
  if (existing && existing.cover !== data.cover) Object.assign(existing, { palette: null, paletteTried: false, coverTried: true });
  const wasRead = existing && existing.status === 'read';
  const book = existing ? Object.assign(existing, data) : { id: uid(), ...data };
  if (!existing) state.books.push(book);
  if (s === 'read' && data.finished) { const y = parseDate(data.finished).getFullYear(); if (YEARS.includes(y)) year = y; }
  if (!existing || (s === 'read' && !wasRead)) justAdded = book.id;
  const finished = s === 'read' && !wasRead;
  const earnedStar = finished && awardBook(book);
  if (!save()) return;
  if (finished) celebrate(book, earnedStar);
  else toast(existing ? 'Changes saved.' : `"${book.title}" added to the to-be-read shelf.`);
});
// A spine photo is shrunk and stored with the book, so it needs no hosting.
$('#spine-file').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const img = new Image();
  img.onload = () => {
    const flat = img.width > img.height; // book photographed lying down: stand it up
    const [sw, sh] = flat ? [img.height, img.width] : [img.width, img.height];
    const scale = Math.min(1, 420 / sh), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(sw * scale)); c.height = Math.round(sh * scale);
    const ctx = c.getContext('2d');
    if (flat) { ctx.translate(c.width, 0); ctx.rotate(Math.PI / 2); ctx.drawImage(img, 0, 0, c.height, c.width); }
    else ctx.drawImage(img, 0, 0, c.width, c.height);
    form.elements.spine.value = c.toDataURL('image/jpeg', 0.8);
    $('#spine-status').textContent = 'Photo added. Crop it tightly to the spine before uploading for the best result.';
    URL.revokeObjectURL(img.src);
  };
  img.onerror = () => { $('#spine-status').textContent = 'That file could not be read as an image.'; };
  img.src = URL.createObjectURL(file);
  e.target.value = '';
});
$('#spine-pick').addEventListener('click', () => $('#spine-file').click());
$('#cancel-btn').addEventListener('click', () => $('#form-dialog').close());
$('#delete-btn').addEventListener('click', () => {
  const b = state.books.find((x) => x.id === editingId);
  if (!b) return;
  const at = state.books.indexOf(b);
  state.books.splice(at, 1);
  $('#form-dialog').close();
  save();
  toast(`"${b.title}" removed.`, 'Undo', () => { state.books.splice(at, 0, b); save(); });
});

$('#lookup-btn').addEventListener('click', async () => {
  const title = form.elements.title.value.trim(), status = $('#lookup-status');
  if (!title) { status.textContent = 'Type a title first.'; return; }
  status.textContent = 'Searching Open Library.';
  try {
    const q = new URLSearchParams({ title, limit: '1', fields: 'title,author_name,number_of_pages_median,cover_i' });
    if (form.elements.author.value.trim()) q.set('author', form.elements.author.value.trim());
    const r = await fetch(`https://openlibrary.org/search.json?${q}`);
    const hit = (await r.json()).docs?.[0];
    if (!hit) { status.textContent = 'No match found. Fill in the details by hand.'; return; }
    form.elements.title.value = hit.title || title;
    if (hit.author_name?.[0]) form.elements.author.value = hit.author_name[0];
    if (hit.number_of_pages_median && !form.elements.pages.value) form.elements.pages.value = hit.number_of_pages_median;
    if (hit.cover_i) form.elements.cover.value = `https://covers.openlibrary.org/b/id/${hit.cover_i}-M.jpg`;
    status.textContent = 'Filled in from Open Library. Check the details and pick a genre.';
  } catch (e) { status.textContent = 'Open Library could not be reached. Fill in the details by hand.'; }
});

// ---------- year in review ----------
const PALETTE = [['#f3e9dc', '#5b4a3f'], ['#ecd0c3', '#5e3d33'], ['#f2e3b3', '#5c4c22'], ['#d3e3d5', '#35523f'],
  ['#ddd6ec', '#4a3d69'], ['#f6e0db', '#7a4652'], ['#d2e3eb', '#31566a'], ['#e9e2d0', '#5b4a3f']];
let slides = [], slideIx = 0, slideTimer = null;

function persona(books, genres) {
  const n = books.length, top = genres[0];
  const avg = books.reduce((s, b) => s + b.pages, 0) / n;
  if (n >= 4 && top[1] / n >= 0.5) return ['The devotee', `Half or more of the year went to ${top[0].toLowerCase()}. When a genre works, there is no reason to leave.`];
  if (n >= 5 && genres.length / n >= 0.6) return ['The wanderer', `${genres.length} genres across ${n} books. Almost every book started somewhere new.`];
  if (avg >= 450) return ['The marathoner', `The average book ran to ${Math.round(avg / 10) * 10} pages. Long books do not scare this reader.`];
  if (avg > 0 && avg <= 250) return ['The sprinter', `Short books, finished quickly, at roughly ${Math.round(avg / 10) * 10} pages each.`];
  return ['The regular', `A steady mix of ${genres.length} genres, with ${top[0].toLowerCase()} in the lead.`];
}

function buildSlides(y) {
  const books = readIn(y), n = books.length;
  const genres = genreCounts(books), [topG, topN] = genres[0];
  const pages = books.reduce((s, b) => s + b.pages, 0);
  const out = [];
  out.push(`<p class="kicker">${esc(state.owner || 'Your')}${state.owner ? '’s' : ''} year on the shelf</p>
    <p class="big">${y}</p><p>${plural(n, 'book')} went from the pile to the shelf. Here is how the year read.</p>`);
  out.push(`<p class="kicker">Finished in ${y}</p><p class="big">${n}</p><p>${n === 1 ? 'book' : 'books'}${pages ? `, and ${pages.toLocaleString()} pages` : ''}.</p>
    ${pages && n > 1 ? `<p class="fine">The average book was ${Math.round(pages / n)} pages long.</p>` : ''}`);
  out.push(`<p class="kicker">The genre of the year</p><p class="mid">${esc(topG)}</p>
    <p>${topN === n ? `Every book of the year` : `${topN} of ${n} books`}${genres[1] && genres[1][1] === topN ? `, tied with ${esc(genres[1][0].toLowerCase())}` : ''}.</p>
    <p class="fine">${books.filter((b) => b.genre === topG).slice(0, 3).map((b) => esc(b.title)).join(' · ')}</p>`);
  if (genres.length > 1) {
    const shown = genres.slice(0, 5), rest = genres.slice(5).reduce((s, g) => s + g[1], 0);
    if (rest) shown.push(['Everything else', rest]);
    out.push(`<p class="kicker">${genres.length} genres, ranked</p>` + shown.map(([g, c], i) =>
      `<div class="gbar" style="animation-delay:${0.2 + i * 0.18}s"><div class="lab"><span>${i + 1}. ${esc(g)}</span><span>${Math.round((c / n) * 100)}%</span></div>
       <div class="track"><div class="fill" style="--w:${(c / Math.max(...shown.map((x) => x[1]))) * 100}%"></div></div></div>`).join(''));
  }
  const byMonth = Array(12).fill(0);
  for (const b of books) byMonth[parseDate(b.finished).getMonth()]++;
  const peak = Math.max(...byMonth);
  const peaks = byMonth.flatMap((c, i) => (c === peak ? [MONTHS_FULL[i]] : []));
  const tie = peaks.length > 1;
  if (n >= 3 && peaks.length <= 4) out.push(`<p class="kicker">The busiest ${tie ? 'months' : 'month'}</p>
    <p class="mid">${tie ? peaks.slice(0, -1).join(', ') + ' and ' + peaks[peaks.length - 1] : peaks[0]}</p>
    <div class="months">${byMonth.map((c, i) => `<div class="${c === peak ? 'peak' : ''}"><span style="height:${(c / peak) * 100}%"></span>${MONTHS[i][0]}</div>`).join('')}</div>
    <p>${plural(peak, 'book')} finished ${tie ? 'in each' : 'that month'}.</p>`);
  else if (n >= 3) out.push(`<p class="kicker">A steady year</p><p class="mid">No single busiest month</p>
    <div class="months">${byMonth.map((c, i) => `<div class="${c === peak ? 'peak' : ''}"><span style="height:${(c / peak) * 100}%"></span>${MONTHS[i][0]}</div>`).join('')}</div>
    <p>${peaks.length} months tied at ${plural(peak, 'book')} each.</p>`);
  const standouts = [];
  const rated = books.filter((b) => b.rating).sort((a, b) => b.rating - a.rating);
  if (rated.length) {
    const best = rated.filter((b) => b.rating === rated[0].rating);
    standouts.push([best.length > 1 ? `Rated highest (${best.length} books at ${rated[0].rating} stars)` : `Rated highest, ${rated[0].rating} stars`, best.slice(0, 3).map((b) => b.title).join(', ')]);
  }
  const longest = [...books].sort((a, b) => b.pages - a.pages)[0];
  if (longest.pages) standouts.push([`Longest, ${longest.pages} pages`, longest.title]);
  const timed = books.filter((b) => b.started && b.pages).map((b) => [b, Math.max(1, Math.round((parseDate(b.finished) - parseDate(b.started)) / 864e5) + 1)]).sort((a, b) => a[1] - b[1]);
  if (timed.length > 1) standouts.push([`Fastest, ${plural(timed[0][1], 'day')}`, timed[0][0].title]);
  if (standouts.length) out.push(`<p class="kicker">The standouts</p>` + standouts.map(([k, v]) => `<div class="standout"><small>${esc(k)}</small><strong>${esc(v)}</strong></div>`).join(''));
  const quoted = books.flatMap((b) => b.quotes.map((q) => [q, b])).filter(([q]) => q.length <= 280);
  if (quoted.length) {
    const [q, b] = quoted[hash(String(y) + quoted.length) % quoted.length];
    out.push(`<p class="kicker">A line that stayed</p><p class="quote">\u201c${esc(q)}\u201d</p>
      <p class="fine">${esc(b.title)}${b.author ? ', ' + esc(b.author) : ''}</p>
      ${quoted.length > 1 ? `<p class="fine">One of ${quoted.length} quotes saved in ${y}.</p>` : ''}`);
  }
  const [pName, pText] = persona(books, genres);
  out.push(`<p class="kicker">The reader of ${y}</p><p class="mid">${pName}</p><p>${esc(pText)}</p>`);
  const goal = state.goals[y], over = today() > new Date(y, 11, 31);
  const next = YEARS.includes(y + 1) ? `<p class="fine">The ${y + 1} goal is set at ${state.goals[y + 1]} books.</p>` : '';
  out.push(`<p class="kicker">The goal was ${goal} books</p><p class="big">${n}/${goal}</p>
    <p>${n >= goal ? (n > goal ? `Goal met, with ${plural(n - goal, 'book')} to spare.` : 'Goal met, exactly.') : over ? `${plural(goal - n, 'book')} short this time.` : `${plural(goal - n, 'book')} to go before the year ends.`}</p>${next}`);
  return out;
}

function showSlide(i) {
  if (i >= slides.length) return closeWrapped();
  slideIx = Math.max(0, i);
  const [bg, fg] = PALETTE[slideIx % PALETTE.length];
  const w = $('#wrapped');
  w.style.setProperty('--wbg', bg); w.style.setProperty('--wfg', fg);
  $('#wrapped-bars').innerHTML = slides.map((_, k) => `<i class="${k < slideIx ? 'done' : k === slideIx ? 'on' : ''}"><b></b></i>`).join('');
  $('#wrapped-slide').innerHTML = slides[slideIx];
  clearTimeout(slideTimer);
  slideTimer = setTimeout(() => showSlide(slideIx + 1), 8000);
}
function openWrapped() {
  if (!readIn(year).length) return;
  slides = buildSlides(year);
  $('#wrapped').hidden = false;
  document.body.style.overflow = 'hidden';
  showSlide(0);
}
function closeWrapped() {
  clearTimeout(slideTimer);
  $('#wrapped').hidden = true;
  document.body.style.overflow = '';
}
$('#wrapped').addEventListener('click', (e) => {
  if (e.target.closest('#wrapped-close')) return closeWrapped();
  showSlide(e.clientX < window.innerWidth / 3 ? slideIx - 1 : slideIx + 1);
});
document.addEventListener('keydown', (e) => {
  if ($('#wrapped').hidden) return;
  if (e.key === 'Escape') closeWrapped();
  if (e.key === 'ArrowRight' || e.key === ' ') showSlide(slideIx + 1);
  if (e.key === 'ArrowLeft') showSlide(slideIx - 1);
});

// ---------- wiring ----------
$('#years').addEventListener('click', (e) => { const y = e.target.dataset.year; if (y) { year = Number(y); render(); } });
$('#add-btn').addEventListener('click', () => openForm());
$('#wrapped-btn').addEventListener('click', openWrapped);
$('#shelves').addEventListener('click', (e) => { const s = e.target.closest('.spine'); if (s) openDetail(s.dataset.id); });
$('#book-dialog').addEventListener('click', (e) => {
  const d = $('#book-dialog');
  if (e.target === d || e.target.closest('[data-close]')) return d.close();
  const reading = e.target.closest('[data-reading]');
  if (reading) {
    const b = state.books.find(x => String(x.id) === reading.dataset.reading);
    if (!b || b.status !== 'tbr') return;
    b.inProgress = !b.inProgress;
    b.started = b.inProgress ? (b.started || iso(today())) : '';
    d.close();
    if (save()) toast(b.inProgress ? `"${b.title}" marked in progress.` : `"${b.title}" marked to be read.`);
    return;
  }
  const fin = e.target.closest('[data-finish]');
  if (fin) {
    const b = state.books.find(x => String(x.id) === fin.dataset.finish);
    if (!b || b.status === 'read') return;
    Object.assign(b, { status: 'read', inProgress: false, finished: iso(today()) });
    year = Math.min(Math.max(today().getFullYear(), YEARS[0]), YEARS[YEARS.length - 1]);
    const earnedStar = awardBook(b);
    justAdded = b.id; d.close();
    if (save()) celebrate(b, earnedStar);
    return;
  }
  const ed = e.target.closest('[data-edit]');
  if (ed) { d.close(); openForm(ed.dataset.edit); }
});
const goalDialog = $('#goal-dialog'), goalInput = $('#goal-input');
$('#goal').addEventListener('click', (e) => {
  if (!e.target.closest('#goal-edit')) return;
  $('#goal-title').textContent = `Reading goal for ${year}`;
  goalInput.value = state.goals[year];
  goalDialog.showModal();
});
goalDialog.addEventListener('click', (e) => {
  const step = e.target.closest('[data-step]');
  if (step) goalInput.value = Math.max(1, (Number(goalInput.value) || 0) + Number(step.dataset.step));
  if (e.target === goalDialog || e.target.closest('[data-cancel]')) goalDialog.close();
});
$('#goal-form').addEventListener('submit', () => {
  const n = Math.round(Number(goalInput.value));
  if (n > 0 && n !== state.goals[year]) { state.goals[year] = n; save(); toast(`Goal for ${year} set to ${plural(n, 'book')}.`); }
});
$('#shelves').addEventListener('click', (e) => {
  const act = e.target.closest('[data-act]')?.dataset.act;
  if (act === 'add') openForm();
  if (act === 'sample') $('#sample-btn').click();
  if (act === 'pick') {
    const tbr = [...document.querySelectorAll('.shelf')].pop().querySelectorAll('.spine:not([data-in-progress])');
    if (!tbr.length) return;
    const el = tbr[Math.floor(Math.random() * tbr.length)];
    el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    el.classList.remove('picked'); void el.offsetWidth; el.classList.add('picked');
    toast(`Next up: ${el.querySelector('.t').textContent}.`, 'Open', () => openDetail(el.dataset.id));
  }
});

const prizeDialog = $('#prize-dialog'), prizeInput = $('#prize-input');
const surpriseDialog = $('#surprise-dialog'), seal = $('#surprise-seal');
let openPrizeId = null;
let scratchPointer = null;
const scratchedCells = new Set();

function setNextPrize(label) {
  state.rewards.nextPrize = label;
  prizeDialog.close();
  save();
  $('[data-prize-edit]')?.focus();
}

$('#reading-rewards').addEventListener('click', e => {
  if (e.target.closest('[data-prize-edit]')) {
    prizeInput.value = state.rewards.nextPrize;
    $('#prize-remove').hidden = !state.rewards.nextPrize;
    prizeDialog.showModal();
    return;
  }
  const open = e.target.closest('[data-prize-open]');
  if (open) {
    openPrizeId = open.dataset.prizeOpen;
    const ctx = seal.getContext('2d');
    seal.hidden = !ctx;
    $('#surprise-text').textContent = ctx ? 'Scratch the seal to reveal your prize.' : 'Your prize is ready to reveal.';
    scratchedCells.clear();
    scratchPointer = null;
    if (ctx) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#9b6e2d';
      ctx.fillRect(0, 0, seal.width, seal.height);
      ctx.fillStyle = '#fff6dc';
      ctx.font = '56px Georgia';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('★', seal.width / 2, seal.height / 2);
    }
    surpriseDialog.showModal();
    return;
  }
  const claim = e.target.closest('[data-prize-claim]');
  if (!claim) return;
  const prize = state.rewards.prizes.find(p => p.id === claim.dataset.prizeClaim);
  if (prize?.label && !prize.claimed) {
    prize.claimed = true;
    if (save()) toast('Prize claimed.');
    $('[data-prize-edit]')?.focus();
  }
});

$('#prize-form').addEventListener('submit', e => {
  e.preventDefault();
  setNextPrize(prizeInput.value.trim());
});
$('#prize-remove').addEventListener('click', () => setNextPrize(''));
$('#prize-cancel').addEventListener('click', () => prizeDialog.close());
$('#surprise-close').addEventListener('click', () => surpriseDialog.close());
$('#surprise-reveal').addEventListener('click', revealSurprise);

function revealSurprise() {
  const prize = state.rewards.prizes.find(p => p.id === openPrizeId);
  if (!prize || prize.kind !== 'surprise' || prize.label) return;
  const revealed = state.rewards.prizes.filter(p => p.kind === 'surprise' && p.label);
  const unused = SURPRISES.filter(label => !revealed.some(p => p.label === label));
  const choices = unused.length ? unused : SURPRISES.filter(label => label !== revealed.at(-1)?.label);
  prize.label = choices[Math.floor(Math.random() * choices.length)];
  surpriseDialog.close();
  if (save()) toast('Your surprise is revealed.');
  [...document.querySelectorAll('[data-prize-claim]')].find(b => b.dataset.prizeClaim === prize.id)?.focus();
}

seal.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button !== 0) return;
  scratchPointer = e.pointerId;
  seal.setPointerCapture(e.pointerId);
});
seal.addEventListener('lostpointercapture', () => { scratchPointer = null; });
seal.addEventListener('pointermove', e => {
  if (e.pointerId !== scratchPointer || !surpriseDialog.open) return;
  const rect = seal.getBoundingClientRect();
  const x = (e.clientX - rect.left) * seal.width / rect.width;
  const y = (e.clientY - rect.top) * seal.height / rect.height;
  if (x < 0 || y < 0 || x >= seal.width || y >= seal.height) return;
  const ctx = seal.getContext('2d');
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(x, y, 24, 0, 2 * Math.PI);
  ctx.fill();
  scratchedCells.add(`${Math.floor(x / 30)},${Math.floor(y / 30)}`);
  if (scratchedCells.size >= 20) revealSurprise();
});

const menu = $('#menu'), menuBtn = $('#menu-btn');
menuBtn.addEventListener('click', (e) => { e.stopPropagation(); menu.hidden = !menu.hidden; menuBtn.setAttribute('aria-expanded', String(!menu.hidden)); });
document.addEventListener('click', () => { menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); });
$('#export-btn').addEventListener('click', () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2) + '\n'], { type: 'application/json' }));
  a.download = 'books.json';
  a.click();
  URL.revokeObjectURL(a.href);
});
$('#import-btn').addEventListener('click', () => $('#import-file').click());
$('#import-file').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const data = normalise(JSON.parse(await file.text()));
    if (state.books.length && !confirm(`Replace the ${plural(state.books.length, 'book')} in this browser with the ${data.books.length} in the file?`)) return;
    state = data; save();
  } catch (err) { alert('That file could not be read as a books.json export.'); }
  e.target.value = '';
});
$('#sample-btn').addEventListener('click', () => {
  if (state.books.length && !confirm('Add the sample books to the existing library?')) return;
  state.books.push(...SAMPLE.map((b) => ({ ...b, id: uid(), sample: true })));
  year = 2026; save();
});

load();
})();
