import { Figure } from './rig.js';
import { EXERCISES, SLOTS, byId } from './exercises.js';
import { t, setLang, getLang, resolveLang, translateDom } from './i18n.js';
import { buildWorkout } from './rotation.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g,
  (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let settings = null;
let state = null;       // timer snapshot from the backend
let last = [];          // the previous workout's exercise ids
let plan = null;        // { ids: [] } for the upcoming break
let session = null;     // the workout in progress
let view = 'timer';

// ── helpers ─────────────────────────────────────────────────────────────────

const fmt = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};
const isBreak = (phase) => phase === 'short' || phase === 'long';
const exName = (ex) => ex.name[getLang()] ?? ex.name.en;

function toast(msg, ms = 3200) {
  const el = $('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { el.hidden = true; }, ms);
}

async function store(key, value) {
  try { await tiny.store.set(key, value); } catch {}
}

// ── sound ───────────────────────────────────────────────────────────────────

const sound = {
  ready: false,
  async init() {
    try {
      const s = tiny.audio.sampler;
      for (const name of ['focus-done', 'break-done', 'set-done', 'tick']) {
        let path = decodeURIComponent(new URL(`sounds/${name}.wav`, location.href).pathname);
        if (/^\/[A-Za-z]:\//.test(path)) path = path.slice(1);
        await s.load(name, path);
      }
      this.ready = true;
      this.volume();
    } catch (e) {
      report(`sampler unavailable: ${e?.message || e}`);
    }
  },
  volume() {
    if (this.ready) tiny.audio.sampler.master((settings?.volume ?? 80) / 100);
  },
  play(name, vol = 1) {
    if (!this.ready || settings?.muted) return;
    tiny.audio.sampler.play(name, { vol }).catch(() => {});
  },
};

// ── workout plan ────────────────────────────────────────────────────────────

function planValid(p) {
  return p && Array.isArray(p.ids) && p.ids.length === SLOTS.length && p.ids.every((id) => byId(id));
}

async function ensurePlan() {
  if (!planValid(plan)) {
    plan = { ids: buildWorkout(EXERCISES, SLOTS, last) };
    await store('plan', plan);
  }
}

// ── workout session ─────────────────────────────────────────────────────────

// A break is one workout: every move once (a set), rest, repeat for
// settings.series sets. It is not tied to the break's clock: if the break
// ends mid-workout the sheet stays open until it's finished or closed.
async function startWorkout() {
  if (session) endWorkout();
  await ensurePlan();
  const ids = plan.ids.slice();
  session = {
    ids, total: settings.series ?? 3, set: 1, done: 0,
    stage: 'work',        // work | rest | done
    restAt: 0, logged: false, breakOver: false,
  };
  last = ids;
  plan = null;
  await store('last', last);
  await store('plan', null);
  openSheet();
}

function finishSet() {
  if (!session || session.stage !== 'work') return;
  session.done++;
  sound.play('set-done', 0.8);
  if (session.done >= session.total) {
    session.stage = 'done';
    logWorkout();
  } else {
    session.stage = 'rest';
    session.restAt = Date.now();
  }
  renderSheet();
}

function nextSet() {
  if (!session || session.stage !== 'rest') return;
  session.set++;
  session.stage = 'work';
  renderSheet();
}

function onSheetAction() {
  if (!session) return;
  if (session.stage === 'work') finishSet();
  else if (session.stage === 'rest') nextSet();
  else closeSheet();
}

function logWorkout() {
  if (!session || session.logged || !session.done) return;
  session.logged = true;
  for (const id of session.ids) {
    const ex = byId(id);
    const sides = ex.perSide ? 2 : 1;
    tiny.api.call('logExercise', {
      exercise: id, sets: session.done, amount: session.done * ex.amount * sides, mode: 'reps',
    }).catch(() => {});
  }
}

function endWorkout() {
  if (!session) return;
  logWorkout();
  session = null;
  hideSheet();
  renderTimer();
}

// ── sheet (the workout modal) ───────────────────────────────────────────────

let minis = [];
let detailFig = null;
let sheetTimer = 0;

const dose = (ex) => ex.perSide ? t('perSide', { n: ex.amount }) : t('reps', { n: ex.amount });

function openSheet() {
  if (!session) return;
  // a focused Start/Pause behind the sheet would otherwise take the Enter key
  document.activeElement?.blur?.();
  $('sheet').hidden = false;
  $('detail').hidden = true;
  buildGrid();
  renderSheet();
  clearInterval(sheetTimer);
  sheetTimer = setInterval(renderSheetClock, 500);
  renderTimer();
}

function hideSheet() {
  $('sheet').hidden = true;
  clearInterval(sheetTimer);
  minis.forEach((m) => m.stop());
  minis = [];
  detailFig?.stop();
}

// Closing hides the sheet; once the break is over (or the workout is done)
// it also ends the workout.
function closeSheet() {
  if (!session) { hideSheet(); return; }
  if (session.stage === 'done' || session.breakOver || !isBreak(state?.phase)) endWorkout();
  else { hideSheet(); renderTimer(); }
}

function buildGrid() {
  minis.forEach((m) => m.stop());
  const grid = $('grid');
  grid.innerHTML = session.ids.map((id) => {
    const ex = byId(id);
    return `<button class="cell" type="button" data-id="${esc(id)}">
      <span class="cell-dose">${esc(ex.perSide ? t('perSideShort', { n: ex.amount }) : dose(ex))}</span>
      <svg class="cell-rig" data-aspect="1.1" aria-hidden="true"></svg>
      <span class="cell-name">${esc(exName(ex))}</span>
    </button>`;
  }).join('');
  // load after layout so each figure takes its cell's real aspect
  requestAnimationFrame(() => {
    minis = [...grid.querySelectorAll('.cell-rig')].map((svg, k) => {
      const f = new Figure(svg);
      f.minH = 176;   // zoom in: the cells are small
      f.load(byId(session.ids[k]));
      f.play();
      return f;
    });
  });
}

function renderSheet() {
  if (!session || $('sheet').hidden) return;
  const { stage, set, total } = session;
  $('sheet').classList.toggle('resting', stage === 'rest');
  $('sheetTitle').textContent = stage === 'done' ? t('workoutDone') : t('seriesOf', { n: set, total });
  $('sheetAction').textContent = stage === 'work' ? t('finishSet')
    : stage === 'rest' ? t('startSet', { n: set + 1 }) : t('close');
  renderSheetClock();
}

function renderSheetClock() {
  if (!session) return;
  const sub = session.breakOver || !isBreak(state?.phase)
    ? t('breakEnded')
    : `${t(state.phase)} · ${fmt(state.remaining)}`;
  $('sheetSub').textContent = sub;
  const st = session.stage;
  $('sheetStatus').classList.toggle('hint', st === 'work');
  $('sheetStatus').textContent = st === 'rest' ? t('rest', { time: fmt(Date.now() - session.restAt + 999) })
    : st === 'done' ? t('doneSummary', { n: session.done, moves: session.ids.length })
    : session.set === 1 ? t('restHint', { n: session.ids.length }) : '';
}

function showDetail(id) {
  const ex = byId(id);
  const lang = getLang();
  $('detail').hidden = false;
  $('detailName').textContent = exName(ex);
  $('detailDose').textContent = dose(ex);
  $('detailCues').innerHTML = (ex.cues[lang] ?? ex.cues.en).map((c) => `<li>${esc(c)}</li>`).join('');
  detailFig ??= new Figure($('detailRig'));
  requestAnimationFrame(() => { detailFig.load(ex); detailFig.play(); });
}

function hideDetail() {
  $('detail').hidden = true;
  detailFig?.stop();
}

// ── rendering ───────────────────────────────────────────────────────────────

const DIAL = 2 * Math.PI * 90;

function renderTimer() {
  if (!state) return;
  const brk = isBreak(state.phase);
  document.body.classList.toggle('is-break', brk);

  const frac = state.total ? 1 - state.remaining / state.total : 0;
  $('time').textContent = fmt(state.remaining);
  $('phaseLabel').textContent = t(state.phase);
  $('roundLabel').textContent = t('round', { n: state.round, total: state.rounds });
  $('rounds').innerHTML = Array.from({ length: state.rounds }, (_, k) =>
    `<span class="${k < state.round - (state.phase === 'focus' ? 1 : 0) ? 'on' : ''}"></span>`).join('');
  $('dialFill').style.strokeDashoffset = String(DIAL * (1 - frac));

  const fresh = state.remaining === state.total;
  $('toggleBtn').textContent = state.running ? t('pause') : fresh ? t('start') : t('resume');
  document.title = state.running ? `${fmt(state.remaining)} · ${t(state.phase)}` : 'Arvudoro';

  const open = $('openWorkout');
  open.hidden = !session || !$('sheet').hidden;
  if (session) {
    open.textContent = session.stage === 'done' ? t('reopenDone')
      : t('openWorkout', { n: session.set, total: session.total });
  }
}

function showView(v) {
  view = v;
  for (const b of document.querySelectorAll('.tab')) b.setAttribute('aria-selected', String(b.dataset.view === v));
  for (const s of document.querySelectorAll('.view')) s.hidden = s.id !== `view-${v}`;
  if (v === 'stats') renderStats();
  $('tooltip').hidden = true;
}

// ── stats ───────────────────────────────────────────────────────────────────

function dayKey(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

async function renderStats() {
  let s;
  try { s = await tiny.api.call('stats', { days: 7 }); } catch { s = null; }
  if (!s) return;
  const locale = getLang() === 'pt' ? 'pt-BR' : 'en';
  const days = [];
  for (let k = 6; k >= 0; k--) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - k);
    days.push(d);
  }
  const focus = Object.fromEntries(s.focus.map((r) => [r.day, r]));
  const moves = Object.fromEntries(s.moves.map((r) => [r.day, r]));
  const today = s.today;
  const tf = focus[today] ?? { n: 0, secs: 0 };
  const tm = moves[today] ?? { n: 0, reps: 0 };

  const num = (value, label) =>
    `<div class="number"><div class="number-value">${esc(value)}</div><div class="number-label">${esc(label)}</div></div>`;
  $('todayNumbers').innerHTML =
    num(tf.n, t('pomodoros')) + num(Math.round((tf.secs || 0) / 60), t('focusMin')) + num(tm.reps || 0, t('repsTotal'));

  const vals = days.map((d) => focus[dayKey(d)]?.n ?? 0);
  const max = Math.max(1, ...vals);
  const unit = t('pomodoros').toLowerCase();
  $('chartFocus').innerHTML = days.map((d, k) => {
    const v = vals[k];
    const key = dayKey(d);
    const label = d.toLocaleDateString(locale, { weekday: 'narrow' });
    const full = d.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'short' });
    return `<div class="bar-col${key === today ? ' today' : ''}" data-tip="${esc(`${full}: ${v} ${unit}`)}">
      <div class="bar${v ? '' : ' zero'}" style="height:${(v / max) * 80}%"></div>
      <span class="bar-day">${esc(label)}</span>
      <span class="bar-hit"></span>
    </div>`;
  }).join('');

  const tot = s.totals;
  $('totalNumbers').innerHTML =
    num(tot.pomodoros, t('pomodoros')) + num(tot.reps, t('repsTotal')) + num(s.streak, t('streak'));
}

function wireTooltips() {
  const tip = $('tooltip');
  const host = $('view-stats');
  host.addEventListener('mousemove', (e) => {
    const col = e.target.closest('.bar-col');
    if (!col) { tip.hidden = true; return; }
    tip.textContent = col.dataset.tip;
    tip.hidden = false;
    const r = host.getBoundingClientRect();
    const x = Math.min(e.clientX - r.left + 12, r.width - tip.offsetWidth - 8);
    tip.style.left = `${Math.max(8, x)}px`;
    tip.style.top = `${e.clientY - r.top + host.scrollTop - 36}px`;
  });
  host.addEventListener('mouseleave', () => { tip.hidden = true; });
}

// ── settings ────────────────────────────────────────────────────────────────

const SCHEMA = [
  { title: 'sTimer', rows: [
    { key: 'focusMin', type: 'range', min: 1, max: 90, unit: 'min', label: 'focusLen' },
    { key: 'shortMin', type: 'range', min: 1, max: 30, unit: 'min', label: 'shortLen' },
    { key: 'longMin', type: 'range', min: 1, max: 60, unit: 'min', label: 'longLen' },
    { key: 'rounds', type: 'range', min: 1, max: 12, label: 'roundsLen' },
  ] },
  { title: 'sWorkout', rows: [
    { key: 'series', type: 'range', min: 1, max: 5, label: 'series' },
  ] },
  { title: 'sBehavior', rows: [
    { key: 'autoStartBreak', type: 'switch' },
    { key: 'autoStartWork', type: 'switch' },
    { key: 'showOnBreak', type: 'switch' },
    { key: 'notifications', type: 'switch' },
    { key: 'alwaysOnTop', type: 'switch' },
    { key: 'minimizeToTrayOnClose', type: 'switch' },
    { key: 'autoStartOnLaunch', type: 'switch' },
    { key: 'startMinimized', type: 'switch' },
    { key: 'launchAtLogin', type: 'switch' },
  ] },
  { title: 'sSound', rows: [
    { key: 'muted', type: 'switch' },
    { key: 'volume', type: 'range', min: 0, max: 100, unit: '%', label: 'volume' },
    { key: 'tickWork', type: 'switch' },
    { key: 'tickBreak', type: 'switch' },
  ] },
  { title: 'sAppearance', rows: [
    { key: 'theme', type: 'select', label: 'theme',
      options: [['system', 'themeSystem'], ['dark', 'themeDark'], ['light', 'themeLight']] },
    { key: 'language', type: 'select', label: 'language',
      options: [['auto', 'langAuto'], ['en', null, 'English'], ['pt', null, 'Português (Brasil)']] },
  ] },
];

function renderSettings() {
  const form = $('settingsForm');
  form.innerHTML = SCHEMA.map((sec) => `<fieldset><legend>${esc(t(sec.title))}</legend><div class="group">${
    sec.rows.map((r) => {
      const id = `set-${r.key}`;
      const label = esc(t(r.label ?? r.key));
      const v = settings[r.key];
      if (r.type === 'switch') {
        return `<div class="row"><label for="${id}">${label}</label>
          <span class="switch"><input type="checkbox" id="${id}" data-key="${r.key}" ${v ? 'checked' : ''}><span></span></span></div>`;
      }
      if (r.type === 'range') {
        const unit = r.unit === 'min' ? ` ${t('min')}` : r.unit ?? '';
        return `<div class="row range"><label for="${id}">${label}</label>
          <output id="${id}-out">${v}${esc(unit)}</output>
          <input type="range" id="${id}" data-key="${r.key}" min="${r.min}" max="${r.max}" value="${v}" data-unit="${esc(unit)}"></div>`;
      }
      if (r.type === 'select') {
        return `<div class="row"><label for="${id}">${label}</label>
          <select id="${id}" data-key="${r.key}">${r.options.map(([val, key, raw]) =>
            `<option value="${val}" ${v === val ? 'selected' : ''}>${esc(raw ?? t(key))}</option>`).join('')}</select></div>`;
      }
      return '';
    }).join('')}</div></fieldset>`).join('');
}

async function saveSettings(patch) {
  settings = await tiny.api.call('setSettings', patch);
  applySettings(Object.keys(patch));
}

function applySettings(keys = null) {
  const has = (k) => !keys || keys.includes(k);
  if (has('theme')) applyTheme();
  if (has('language')) {
    const l = resolveLang(settings.language);
    if (l !== getLang() || !keys) {
      setLang(l);
      translateDom();
      if (update) showUpdate(update);
      tiny.api.call('setLang', { lang: l }).catch(() => {});
      setMenu();
      if (keys) renderSettings();
      renderAbout();
      renderTimer();
      if (session && !$('sheet').hidden) { buildGrid(); renderSheet(); }
    }
  }
  if (has('volume')) sound.volume();
  if (has('series') && session && session.stage !== 'done') {
    session.total = Math.max(settings.series, session.set);
    renderSheet();
    renderTimer();
  }
}

let systemDark = true;
function applyTheme() {
  const th = settings.theme === 'system' ? (systemDark ? 'dark' : 'light') : settings.theme;
  document.documentElement.dataset.theme = th;
}

function wireSettings() {
  const form = $('settingsForm');
  form.addEventListener('input', (e) => {
    const el = e.target;
    if (el.type === 'range') {
      $(`${el.id}-out`).textContent = `${el.value}${el.dataset.unit}`;
    }
  });
  form.addEventListener('change', (e) => {
    const el = e.target;
    const key = el.dataset.key;
    if (!key) return;
    const value = el.type === 'checkbox' ? el.checked : el.type === 'range' ? +el.value : el.value;
    saveSettings({ [key]: value });
  });
}

function renderAbout() {
  $('aboutBy').innerHTML = esc(t('aboutBy', { author: '§' }))
    .replace('§', '<a href="https://github.com/samoaste" data-external>@samoaste</a>');
}

// ── menu & shortcuts ────────────────────────────────────────────────────────

function setMenu() {
  tiny.menu.set([
    { title: 'Arvudoro', items: [
      { id: 'toggle', label: `${t('start')} / ${t('pause')}` },
      { id: 'skip', label: t('skip') },
      { id: 'restart', label: t('restart') },
      { id: 'resetAll', label: t('resetAll') },
      { separator: true },
      { id: 'view-timer', label: t('timer'), key: '1' },
      { id: 'view-stats', label: t('stats'), key: '2' },
      { id: 'view-settings', label: t('settings'), key: ',' },
      { separator: true },
      { id: 'about', label: t('sAbout') },
    ] },
  ]).catch(() => {});
}

function onMenu(id) {
  if (id === 'toggle') tiny.api.call('toggle');
  if (id === 'skip') tiny.api.call('skip');
  if (id === 'restart') tiny.api.call('reset');
  if (id === 'resetAll') tiny.api.call('resetAll');
  if (id.startsWith('view-')) showView(id.slice(5));
  if (id.startsWith('view-') || id === 'about') { hideDetail(); if (!$('sheet').hidden) closeSheet(); }
  if (id === 'about') { showView('settings'); $('about').scrollIntoView(); }
}

// ── events from the backend ─────────────────────────────────────────────────

function onState(s) {
  const prev = state;
  state = s;
  renderTimer();
  if (prev && (prev.round !== s.round || prev.phase !== s.phase || prev.rounds !== s.rounds) && !isBreak(s.phase)) {
    ensurePlan();
  }
}

function onTick(s) {
  onState(s);
  if (s.running && settings) {
    const on = s.phase === 'focus' ? settings.tickWork : settings.tickBreak;
    if (on) sound.play('tick', 0.5);
  }
}

async function onPhaseEnd({ from, to, state: s, skipped }) {
  state = s;
  if (isBreak(from) && session) {
    // a workout in view outlives the break; one that's hidden or finished ends with it
    if ($('sheet').hidden || session.stage === 'done') endWorkout();
    else { session.breakOver = true; renderSheetClock(); }
  }
  if (!skipped) sound.play(isBreak(to) ? 'focus-done' : 'break-done');
  if (isBreak(to)) {
    showView('timer');
    renderTimer();
    await startWorkout();
  } else {
    await ensurePlan();
    if (!skipped) toast(t('breakOver'));
  }
  renderTimer();
}

// ── update ──────────────────────────────────────────────────────────────────

let update = null;   // { current, latest, notes } from the runtime's check

function showUpdate(info) {
  if (!info?.latest) return;
  update = info;
  $('updateText').textContent = t('updateAvailable', { v: info.latest });
  $('updateBar').hidden = false;
}

async function installUpdate() {
  if (state?.running && !(await tiny.dialog.confirm(t('updateConfirm'), { detail: t('updateDetail') }))) return;
  const btn = $('updateBtn');
  btn.disabled = true;
  btn.textContent = t('updating');
  try {
    await tiny.api.call('installUpdate');   // quits into the new version
  } catch (e) {
    btn.disabled = false;
    btn.textContent = t('update');
    toast(t('updateFailed', { msg: e?.message ?? e }), 8000);
  }
}

// ── boot ────────────────────────────────────────────────────────────────────

async function waitForTiny() {
  for (let i = 0; i < 100 && !window.tiny; i++) await new Promise((r) => setTimeout(r, 30));
  if (!window.tiny) throw new Error('tiny bridge missing');
}

async function boot() {
  await waitForTiny();
  let dir = decodeURIComponent(new URL('.', location.href).pathname).replace(/\/$/, '');
  if (/^\/[A-Za-z]:\//.test(dir)) dir = dir.slice(1);

  const early = resolveLang('auto');
  const res = await tiny.api.call('boot', { frontendDir: dir, lang: early });
  settings = res.settings;
  state = res.state;
  last = (await tiny.store.get('last').catch(() => null)) ?? [];
  plan = (await tiny.store.get('plan').catch(() => null)) ?? null;

  try {
    const th = await tiny.theme.get();
    if (th) systemDark = !!th.dark;
    tiny.theme.on((dark) => { systemDark = dark; applyTheme(); });
  } catch {}

  setLang(resolveLang(settings.language));
  applySettings();
  renderSettings();
  wireSettings();
  wireTooltips();

  try {
    const info = await tiny.app.info();
    $('version').textContent = `v${info.version}`;
  } catch {}

  tiny.api.on('tick', onTick);
  tiny.api.on('state', onState);
  tiny.api.on('phase-end', onPhaseEnd);
  tiny.api.on('focus-window', () => showView('timer'));
  tiny.api.on('update-available', showUpdate);
  showUpdate(res.update);
  tiny.menu.on(onMenu);
  tiny.win.setMinSize(360, 560);
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      // each viewBox follows its element's new aspect
      if (session && !$('sheet').hidden) minis.forEach((m, k) => { m.load(byId(session.ids[k])); m.play(); });
      if (detailFig && !$('detail').hidden) { detailFig.load(detailFig.ex); detailFig.play(); }
    }, 150);
  });

  for (const b of document.querySelectorAll('.tab')) b.addEventListener('click', () => showView(b.dataset.view));
  $('toggleBtn').addEventListener('click', () => tiny.api.call('toggle'));
  $('skipBtn').addEventListener('click', () => tiny.api.call('skip'));
  $('restartBtn').addEventListener('click', () => tiny.api.call('reset'));
  $('updateBtn').addEventListener('click', installUpdate);
  $('updateLater').addEventListener('click', () => { $('updateBar').hidden = true; });
  $('openWorkout').addEventListener('click', openSheet);
  $('sheetClose').addEventListener('click', closeSheet);
  $('sheetAction').addEventListener('click', onSheetAction);
  $('detailBack').addEventListener('click', hideDetail);
  $('grid').addEventListener('click', (e) => {
    const c = e.target.closest('.cell');
    if (c) showDetail(c.dataset.id);
  });
  $('clearStats').addEventListener('click', async () => {
    const ok = await tiny.dialog.confirm(t('clearConfirm'), { detail: t('clearDetail') });
    if (ok) { await tiny.api.call('clearStats'); renderStats(); }
  });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-external]');
    if (a) { e.preventDefault(); tiny.app.shell.open(a.href); }
  });
  document.addEventListener('keydown', (e) => {
    const sheetOpen = !$('sheet').hidden;
    if (e.key === 'Escape' && sheetOpen) {
      e.preventDefault();
      $('detail').hidden ? closeSheet() : hideDetail();
      return;
    }
    // focused controls handle their own keys (a button's Enter/Space is its click)
    if (e.target.closest('input, select, textarea, button, a') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Enter' && sheetOpen && $('detail').hidden) { e.preventDefault(); onSheetAction(); }
    else if (e.code === 'Space') { e.preventDefault(); tiny.api.call('toggle'); }
    else if (e.key === 's') tiny.api.call('skip');
    else if (e.key === 'r') tiny.api.call('reset');
  });

  renderTimer();
  if (isBreak(state.phase)) await startWorkout();
  else await ensurePlan();

  await sound.init();
}

// page errors go to the backend log (visible in the `tinyjs dev` terminal)
const report = (msg) => { try { tiny.api.call('log', { msg: String(msg) }); } catch {} };
window.addEventListener('error', (e) => report(`${e.message} @ ${e.filename}:${e.lineno}`));
window.addEventListener('unhandledrejection', (e) => report(`unhandled: ${e.reason?.stack || e.reason}`));

boot().catch((e) => {
  report(`boot failed: ${e.stack || e}`);
  console.error(e);
  toast('Arvudoro failed to start: ' + e.message, 10000);
});
