// Peach Cal front end. Plain JavaScript, no build step.
// Preferences live in this browser's localStorage: there are no accounts.

const $ = (selector) => document.querySelector(selector);
const PREFS_KEY = 'peachcal.prefs';
const VERIFICATION_LABELS = {
  official: 'Official source',
  organizer: 'Organizer submitted',
  community: 'Community submitted',
  unverified: 'Unverified',
  needs_confirmation: 'Needs confirmation'
};

const now = new Date();
const state = {
  categories: [],
  events: [],
  sample: false,
  prefs: null,
  year: now.getFullYear(),
  month: now.getMonth(),
  selected: iso(now),
  query: '',
  demo: null // set when the page is opened with ?demo
};

// ---------- helpers ----------

// Build DOM nodes with text only, so event content from the web is never
// interpreted as HTML.
function h(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key === 'style') node.style.cssText = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return node;
}

function iso(date) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

function parseIso(value) {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function formatTime(value) {
  if (!value) return '';
  const [hour, minute] = value.split(':').map(Number);
  const suffix = hour < 12 ? 'AM' : 'PM';
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${suffix}`;
}

// Compact time for calendar cells: "1p", "6:30p".
function shortTime(value) {
  const [hour, minute] = value.split(':').map(Number);
  return `${hour % 12 || 12}${minute ? ':' + String(minute).padStart(2, '0') : ''}${hour < 12 ? 'a' : 'p'}`;
}

const formatDay = (value) => parseIso(value).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

function safeUrl(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url : null;
  } catch {
    return null;
  }
}

// "Today" for the calendar. The demo can move it so its events fit one month.
const todayIso = () => state.demo?.anchor || iso(new Date());
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const category = (id) => state.categories.find((c) => c.id === id);
const wantedIds = () => (state.prefs ? state.prefs.categories : state.categories.map((c) => c.id));

// Civic events (government meetings and hearings) are the ones Peach Cal
// most wants people to notice, so they are pinned first and explained.
const isCivic = (event) => event.categories.some((id) => category(id)?.civic && wantedIds().includes(id));
const civicFirst = (a, b) => isCivic(b) - isCivic(a) || (a.date + a.start_time).localeCompare(b.date + b.start_time);
const MAX_PILLS = 3; // event titles shown in one calendar cell
const PUBLIC_COMMENT_LABELS = { yes: 'Yes, residents can speak', no: 'No public comment at this meeting' };

// ---------- preferences ----------

function loadPrefs() {
  try {
    const saved = JSON.parse(localStorage.getItem(PREFS_KEY));
    if (saved && Array.isArray(saved.categories)) return { categories: saved.categories, keywords: saved.keywords || [] };
  } catch {}
  return null;
}

function savePrefs(prefs) {
  state.prefs = prefs;
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {}
}

function openPrefs() {
  const prefs = state.prefs || { categories: state.categories.map((c) => c.id), keywords: [] };
  $('#prefs-categories').replaceChildren(
    ...state.categories.map((c) =>
      h('label', { class: 'pref' },
        h('input', { type: 'checkbox', value: c.id, checked: prefs.categories.includes(c.id) }),
        h('span', {},
          h('strong', {}, h('span', { class: 'dot', style: `background:${c.color}` }), c.name),
          h('small', {}, c.description)
        )
      )
    )
  );
  $('#prefs-keywords').value = prefs.keywords.join(', ');
  const dialog = $('#prefs');
  if (dialog.open) dialog.close();
  // In the demo the interests sit in the sidebar, not in a pop-up, so the
  // calendar stays visible while they are ticked.
  dialog.classList.toggle('docked', Boolean(state.demo));
  if (state.demo) {
    $('#civic-week').before(dialog);
    dialog.show();
  } else dialog.showModal();
}

// ---------- welcome (first run) ----------
// A full-screen welcome the first time Peach Cal opens: pick interests on
// colourful tiles, then a colour wipe opens the calendar.

const SVG_NS = 'http://www.w3.org/2000/svg';
const ICONS = {
  landmark: 'M3 21h18M5 21V10M9.5 21V10M14.5 21V10M19 21V10M2.5 10h19L12 3z',
  code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14',
  flag: 'M4 21V4M4 5c4-2.5 6 2.5 10 0s5-1 6-.5v9c-1-.5-2-2-6 .5s-6-2.5-10 0',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.4A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  store: 'M4 10v10h16V10M3 10l2-6h14l2 6M3 10a3 3 0 0 0 6 0a3 3 0 0 0 6 0a3 3 0 0 0 6 0M10 20v-5h4v5',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  plus: 'M12 5v14M5 12h14',
  dot: 'M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8z'
};

function icon(name) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', ICONS[name] || ICONS.dot);
  svg.append(path);
  return svg;
}

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function openWelcome() {
  const welcome = $('#welcome');
  // Civic interests start switched on: they are what Peach Cal most wants people to see.
  const chosen = new Set(state.categories.filter((c) => c.civic).map((c) => c.id));
  const custom = []; // topics the user typed in; saved as topics to highlight

  const input = h('input', { type: 'text', maxlength: 30, placeholder: 'Type a topic, press Enter', 'aria-label': 'Add your own interest' });
  const chips = h('div', { class: 'custom-chips', 'aria-live': 'polite' });
  const go = h('button', { class: 'welcome-go', onclick: () => {
    addCustom();
    finishWelcome(state.categories.map((c) => c.id).filter((id) => chosen.has(id)), custom, go);
  } });

  const update = () => {
    const picked = chosen.size + custom.length;
    go.disabled = !chosen.size;
    go.textContent = chosen.size ? `Open my calendar (${picked} picked)` : 'Pick at least one';
    chips.replaceChildren(
      ...custom.map((topic) =>
        h('button', { class: 'custom-chip', 'aria-label': `Remove ${topic}`, onclick: () => {
          custom.splice(custom.indexOf(topic), 1);
          update();
        } }, topic, h('span', { 'aria-hidden': 'true' }, '×'))
      )
    );
  };

  function addCustom() {
    for (const topic of input.value.split(',').map((t) => t.trim()).filter(Boolean)) {
      if (custom.length < 6 && !custom.some((t) => t.toLowerCase() === topic.toLowerCase())) custom.push(topic);
    }
    input.value = '';
    update();
  }
  input.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ',') return;
    e.preventDefault();
    addCustom();
  });

  const tiles = state.categories.map((c, i) => {
    const tile = h('button', { class: 'tile', style: `--c:${c.color};--i:${i}`, 'aria-pressed': String(chosen.has(c.id)) },
      h('span', { class: 'tile-icon' }, icon(c.icon)),
      h('span', { class: 'tile-text' },
        h('strong', {}, c.name),
        h('span', {}, c.blurb || c.description)
      ),
      h('span', { class: 'tile-check' }, icon('check'))
    );
    tile.addEventListener('click', () => {
      if (chosen.has(c.id)) chosen.delete(c.id);
      else chosen.add(c.id);
      tile.setAttribute('aria-pressed', String(chosen.has(c.id)));
      update();
    });
    return tile;
  });
  const customTile = h('label', { class: 'tile custom', style: `--c:var(--peach);--i:${tiles.length}` },
    h('span', { class: 'tile-icon' }, icon('plus')),
    h('span', { class: 'tile-text' }, h('strong', {}, 'Your own'), input)
  );

  update();
  welcome.replaceChildren(
    h('div', { class: 'welcome-glow', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')),
    h('div', { class: 'welcome-body' },
      h('img', { class: 'welcome-logo', src: 'logo.svg', alt: '', width: 64, height: 64 }),
      h('p', { class: 'welcome-eyebrow' }, 'Welcome to Peach Cal'),
      h('h1', { id: 'welcome-title' }, 'Your pass to fun', h('br'), h('em', {}, '(and civic duty)')),
      h('p', { class: 'welcome-sub' }, 'Pick what you love around Atlanta. We’ll put it on one calendar, with what’s happening at city hall explained in plain language.'),
      h('div', { class: 'tiles' }, tiles, customTile),
      chips,
      go
    )
  );
  welcome.hidden = false;
  welcome.className = 'welcome';
  document.body.classList.add('welcoming');
  tiles[0]?.focus();
}

// Colour wipes spread from the button, one per chosen interest, then the
// last one closes down onto the logo to reveal the calendar.
async function finishWelcome(ids, keywords, origin) {
  const welcome = $('#welcome');
  if (welcome.classList.contains('leaving')) return;
  welcome.classList.add('leaving');

  if (!reducedMotion()) {
    const from = origin.getBoundingClientRect();
    const x = from.left + from.width / 2;
    const y = from.top + from.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20;
    const colors = [...ids.map((id) => category(id).color), 'var(--peach)'];
    const STEP = 130;
    const GROW = 620;
    welcome.append(
      ...colors.map((color, i) =>
        h('span', { class: 'wipe', style: `left:${x - reach}px;top:${y - reach}px;width:${reach * 2}px;height:${reach * 2}px;background:${color};animation-delay:${i * STEP}ms;animation-duration:${GROW}ms` })
      )
    );
    await sleep((colors.length - 1) * STEP + GROW);
  }

  // The calendar appears behind the curtain.
  document.body.classList.remove('welcoming');
  if (state.demo) {
    state.prefs = { ...state.prefs, keywords };
    render();
  } else {
    savePrefs({ categories: ids, keywords });
    document.body.classList.add('arriving');
    setTimeout(() => document.body.classList.remove('arriving'), 3000);
    render();
  }

  if (!reducedMotion()) {
    const logo = $('.mark').getBoundingClientRect();
    const at = `${logo.left + logo.width / 2}px ${logo.top + logo.height / 2}px`;
    welcome.classList.add('curtain');
    await welcome.animate(
      [{ clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${at})` }, { clipPath: `circle(0px at ${at})` }],
      { duration: 750, easing: 'cubic-bezier(0.7, 0, 0.3, 1)', fill: 'forwards' }
    ).finished;
  }
  welcome.hidden = true;
  welcome.replaceChildren();
  welcome.getAnimations().forEach((a) => a.cancel());

  // In the demo, each chosen interest's events now land one by one.
  if (state.demo) for (const id of ids) await demoToggle(id, true);
}

// ---------- filtering ----------

function matchedKeywords(event) {
  const haystack = [event.name, event.description, event.location, event.organizer].join(' ').toLowerCase();
  return (state.prefs?.keywords || []).filter((k) => haystack.includes(k.toLowerCase()));
}

// Events that fit the user's interests (and the search box, if used).
function visibleEvents({ ignoreSearch = false } = {}) {
  const wanted = new Set(wantedIds());
  const q = ignoreSearch ? '' : state.query.trim().toLowerCase();
  return state.events
    .filter((e) => e.categories.some((c) => wanted.has(c)))
    .filter((e) => !state.demo || state.demo.shown.has(e.id))
    .filter((e) => !q || [e.name, e.description, e.location, e.organizer].join(' ').toLowerCase().includes(q))
    .sort((a, b) => (a.date + a.start_time).localeCompare(b.date + b.start_time));
}

// ---------- rendering ----------

function renderLegend() {
  const wanted = new Set(wantedIds());
  $('#legend').replaceChildren(
    ...state.categories.filter((c) => wanted.has(c.id)).map((c) => h('span', {}, h('span', { class: 'dot', style: `background:${c.color}` }), c.name))
  );
}

// "Your civic week": civic meetings in the next 7 days, above the calendar.
function renderCivicWeek(events) {
  const strip = $('#civic-week');
  const civicOn = state.categories.some((c) => c.civic && wantedIds().includes(c.id));
  strip.hidden = !civicOn;
  if (!civicOn) return;

  const start = todayIso();
  const first = parseIso(start);
  const end = iso(new Date(first.getFullYear(), first.getMonth(), first.getDate() + 6));
  const week = events.filter((e) => isCivic(e) && e.date >= start && e.date <= end);
  strip.replaceChildren(
    h('div', { class: 'civic-week-head' },
      h('h2', {}, 'Your civic week'),
      h('span', { class: 'muted' }, week.length ? `${week.length} public meeting${week.length === 1 ? '' : 's'} in the next 7 days` : 'No public meetings in the next 7 days')
    ),
    week.length > 0 && h('div', { class: 'civic-week-list' },
      week.map((e) =>
        h('button', { class: state.demo?.fresh === e.id ? 'civic-item pop' : 'civic-item', onclick: () => selectDate(e.date) },
          h('span', { class: 'when' }, `${parseIso(e.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}, ${formatTime(e.start_time)}`),
          h('strong', {}, e.name),
          e.civic?.why && h('span', { class: 'why' }, e.civic.why)
        )
      )
    )
  );
}

function renderCalendar(events) {
  const first = new Date(state.year, state.month, 1);
  $('#month-title').replaceChildren(first.toLocaleDateString(undefined, { month: 'long' }), ' ', h('span', { class: 'year' }, state.year));

  const byDate = new Map();
  for (const event of events) {
    if (!byDate.has(event.date)) byDate.set(event.date, []);
    byDate.get(event.date).push(event);
  }

  const cells = [];
  let pillIndex = 0; // order of arrival for the first-run cascade
  for (let i = 0; i < first.getDay(); i++) cells.push(h('div', { class: 'cell blank' }));

  const daysInMonth = new Date(state.year, state.month + 1, 0).getDate();
  const today = todayIso();
  for (let day = 1; day <= daysInMonth; day++) {
    const date = iso(new Date(state.year, state.month, day));
    const dayEvents = (byDate.get(date) || []).slice().sort(civicFirst);
    const wanted = wantedIds();
    const civicCount = dayEvents.filter(isCivic).length;
    const dotIds = [...new Set(dayEvents.flatMap((e) => e.categories))].filter((id) => wanted.includes(id) && category(id));
    const weekend = [0, 6].includes(new Date(state.year, state.month, day).getDay());
    const fresh = state.demo?.fresh && dayEvents.find((e) => e.id === state.demo.fresh);
    const classes = ['cell', fresh && 'flash', weekend && 'weekend', date === today && 'today', date === state.selected && 'selected', dayEvents.length && 'has-events'].filter(Boolean).join(' ');
    const shown = dayEvents.slice(0, MAX_PILLS);
    const count = dayEvents.length ? `${dayEvents.length} event${dayEvents.length === 1 ? '' : 's'}` : '';
    const civicLabel = civicCount ? `, ${civicCount} civic` : '';
    cells.push(
      h('button', { class: classes, 'aria-label': `${formatDay(date)}${count ? ', ' + count : ''}${civicLabel}`, 'aria-pressed': String(date === state.selected), onclick: () => selectDate(date) },
        h('span', { class: 'num' }, day),
        h('span', { class: 'dots' }, dotIds.map((id) => h('span', { class: fresh && fresh.categories[0] === id ? 'dot pop' : 'dot', style: `background:${category(id).color}` }))),
        shown.map((e) =>
          h('span', { class: ['pill', isCivic(e) && 'civic', state.demo?.fresh === e.id && 'pop'].filter(Boolean).join(' '), style: `--c:${category(e.categories[0])?.color || 'var(--muted)'};--n:${pillIndex++}` },
            h('span', { class: 'pill-time' }, shortTime(e.start_time)), e.name)
        ),
        dayEvents.length > shown.length && h('span', { class: 'more' }, `+${dayEvents.length - shown.length} more`)
      )
    );
  }
  $('#grid').replaceChildren(...cells);
}

// Plain-language explanation of a civic meeting.
function civicDetails(event) {
  const c = event.civic;
  if (!c) return null;
  const agenda = safeUrl(c.agenda_url);
  const row = (label, ...content) => h('div', { class: 'civic-row' }, h('span', { class: 'label' }, label), h('div', {}, content));
  return h('div', { class: 'civic-details' },
    c.what && row('What it is', c.what),
    c.why && row('Why it matters', c.why),
    c.topics?.length > 0 && row(c.agenda_read ? 'On the agenda' : 'Topics', h('ul', {}, c.topics.map((t) => h('li', {}, t)))),
    PUBLIC_COMMENT_LABELS[c.public_comment] && row('Can you speak?', PUBLIC_COMMENT_LABELS[c.public_comment]),
    c.participate && row('How to take part', c.participate),
    agenda && row('Agenda', h('a', { href: agenda.href, target: '_blank', rel: 'noopener noreferrer' }, 'Read the agenda'))
  );
}

function eventCard(event) {
  const time = formatTime(event.start_time) + (event.end_time ? ` to ${formatTime(event.end_time)}` : '');
  const matches = matchedKeywords(event);
  const links = [];
  const registration = safeUrl(event.registration_url);
  if (registration) links.push(h('a', { href: registration.href, target: '_blank', rel: 'noopener noreferrer' }, 'Register'));
  for (const source of event.sources || []) {
    const url = safeUrl(source);
    if (url) links.push(h('a', { href: url.href, target: '_blank', rel: 'noopener noreferrer' }, `Source: ${url.hostname.replace(/^www\./, '')}`));
  }

  const civic = isCivic(event);
  return h('article', { class: civic ? 'event civic' : 'event', style: `--c:${category(event.categories[0])?.color || 'var(--muted)'}` },
    h('div', { class: 'time' }, time, civic && h('span', { class: 'civic-tag' }, 'Civic')),
    h('h3', {}, event.name),
    h('div', { class: 'meta' }, event.location),
    event.organizer && h('div', { class: 'meta' }, `Organized by ${event.organizer}`),
    event.price && h('div', { class: 'meta' }, event.price),
    event.description && h('p', { class: 'desc' }, event.description),
    civic && civicDetails(event),
    matches.length > 0 && h('div', { class: 'why' }, `Matches your interest in ${matches.join(', ')}`),
    h('div', { class: 'chips' },
      event.categories.map((id) => {
        const c = category(id);
        return c && h('span', { class: 'chip' }, h('span', { class: 'dot', style: `background:${c.color}` }), c.name);
      }),
      // The demo shows no status chip: its events are samples with no source to verify.
      !state.demo && h('span', { class: `chip status ${event.verification}` }, event.sample ? 'Sample' : VERIFICATION_LABELS[event.verification] || 'Unverified')
    ),
    links.length > 0 && h('div', { class: 'links' }, links)
  );
}

function renderPanel(events) {
  const panel = $('#panel');
  if (state.query.trim()) {
    const nodes = [h('h2', {}, `Results for "${state.query.trim()}"`), h('p', { class: 'muted' }, `${events.length} matching event${events.length === 1 ? '' : 's'}`)];
    let last = null;
    for (const event of events) {
      if (event.date !== last) nodes.push(h('div', { class: 'date-label' }, formatDay(event.date)));
      last = event.date;
      nodes.push(eventCard(event));
    }
    if (!events.length) nodes.push(h('p', { class: 'empty' }, 'Nothing matches that search.'));
    panel.replaceChildren(...nodes);
    return;
  }

  const dayEvents = events.filter((e) => e.date === state.selected).sort(civicFirst);
  panel.replaceChildren(
    h('h2', {}, formatDay(state.selected)),
    h('p', { class: 'muted' }, dayEvents.length ? `${dayEvents.length} event${dayEvents.length === 1 ? '' : 's'} for you` : 'Nothing on your calendar this day'),
    ...(dayEvents.length ? dayEvents.map(eventCard) : [h('p', { class: 'empty' }, 'Pick a highlighted day to see its events.')])
  );
}

function render() {
  const events = visibleEvents();
  renderLegend();
  renderCivicWeek(visibleEvents({ ignoreSearch: true }));
  renderCalendar(events);
  renderPanel(events);
}

function selectDate(date) {
  state.selected = date;
  const d = parseIso(date);
  state.year = d.getFullYear();
  state.month = d.getMonth();
  render();
}

function shiftMonth(delta) {
  const d = new Date(state.year, state.month + delta, 1);
  state.year = d.getFullYear();
  state.month = d.getMonth();
  render();
}

// ---------- data ----------

async function getJson(url, options) {
  const res = await fetch(url, options);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
  return body;
}

function setBanner(message) {
  const banner = $('#banner');
  banner.hidden = !message;
  banner.textContent = message || '';
}

async function loadEvents() {
  const data = await getJson('/api/events');
  state.events = data.events;
  state.sample = data.sample;
  render();
}

async function refreshStatus() {
  const status = await getJson('/api/status');
  const button = $('#refresh');
  button.disabled = status.running || !status.hasKeys;
  button.textContent = status.running ? 'Refreshing…' : 'Refresh events';
  button.title = status.hasKeys ? 'Search the web for new events' : 'Add API keys to .env to enable discovery';

  if (status.running) setBanner(`Discovering events. ${status.progress || ''}`);
  else if (status.error) setBanner(`Discovery failed: ${status.error}`);
  else if (status.lastResult?.errors?.length) setBanner(`Discovery finished with problems: ${status.lastResult.errors[0]}`);
  // Without API keys there is nothing to act on, so no banner is shown.
  else if (state.sample && !status.hasKeys) setBanner('');
  else if (state.sample) setBanner('Showing sample events. Press "Refresh events" to discover real ones.');
  else if (status.lastRun) setBanner(`Events last updated ${new Date(status.lastRun).toLocaleString()}.`);
  else setBanner('');
  return status;
}

async function pollDiscovery() {
  const status = await refreshStatus();
  if (status.running) return setTimeout(pollDiscovery, 2000);
  await loadEvents();
  await refreshStatus();
}

// ---------- demo ----------
// Opened with ?demo. The calendar starts empty on sample events and looks
// like the normal app: the presenter ticks an interest and its events land on
// the calendar one by one. Nothing is saved; reload without ?demo to leave.

const DEMO_EVENT_GAP = 240; // ms between events appearing

// The days the demo's events are spread over. They must fit one month, so
// near the end of a month the demo shows the next one.
function demoWindow() {
  const t = new Date();
  const remaining = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate() - t.getDate() + 1;
  if (remaining >= 14) return { from: iso(t), span: Math.min(remaining, 28) };
  return { from: iso(new Date(t.getFullYear(), t.getMonth() + 1, 1)), span: 28 };
}

async function startDemo() {
  const { from, span } = demoWindow();
  const data = await getJson(`/api/events?sample=1&from=${from}&span=${span}`);
  state.demo = { anchor: from, shown: new Set(), fresh: null };
  state.events = data.events;
  state.sample = true;
  state.prefs = { categories: [], keywords: [] };
  document.body.classList.add('demo');
  selectDate(from);
  openWelcome();
}

// Turn one interest on or off. Turning it on adds its events one at a time.
async function demoToggle(id, checked) {
  const demo = state.demo;
  const mine = state.events.filter((e) => e.categories[0] === id);
  const chosen = new Set(state.prefs.categories);
  if (checked) chosen.add(id);
  else chosen.delete(id);
  state.prefs = { categories: state.categories.map((c) => c.id).filter((c) => chosen.has(c)), keywords: state.prefs.keywords };

  if (!checked) {
    for (const e of mine) demo.shown.delete(e.id);
    demo.fresh = null;
    return render();
  }
  for (const e of mine) {
    if (!state.prefs.categories.includes(id)) return; // unticked part-way through
    demo.shown.add(e.id);
    demo.fresh = e.id;
    render();
    await sleep(DEMO_EVENT_GAP);
  }
  if (demo.fresh && mine.some((e) => e.id === demo.fresh)) {
    demo.fresh = null;
    render();
  }
}

// ---------- startup ----------

async function init() {
  const config = await getJson('/api/config');
  state.categories = config.categories;
  state.prefs = loadPrefs();

  $('#prev').addEventListener('click', () => shiftMonth(-1));
  $('#next').addEventListener('click', () => shiftMonth(1));
  $('#today').addEventListener('click', () => selectDate(todayIso()));
  $('#open-prefs').addEventListener('click', openPrefs);
  $('#search').addEventListener('input', (e) => {
    state.query = e.target.value;
    render();
  });
  $('#prefs-form').addEventListener('submit', () => {
    if (state.demo) return render(); // demo choices are applied as they are ticked and never saved
    const categories = [...document.querySelectorAll('#prefs-categories input:checked')].map((input) => input.value);
    const keywords = $('#prefs-keywords').value.split(',').map((k) => k.trim()).filter(Boolean);
    savePrefs({ categories, keywords });
    render();
  });
  $('#refresh').addEventListener('click', async () => {
    try {
      await getJson('/api/discover', { method: 'POST' });
      pollDiscovery();
    } catch (err) {
      setBanner(err.message);
    }
  });

  // Ticking an interest during the demo adds its events straight away.
  $('#prefs-categories').addEventListener('change', (e) => {
    if (state.demo && e.target.matches('input[type="checkbox"]')) demoToggle(e.target.value, e.target.checked);
  });

  if (new URLSearchParams(location.search).has('demo')) return startDemo();

  await loadEvents();
  const status = await refreshStatus();
  if (status.running) pollDiscovery();
  if (!state.prefs) openWelcome(); // first visit: ask for interests
}

init().catch((err) => setBanner(`Could not load Peach Cal: ${err.message}`));
