/* FINOVA — UI layer. All maths lives in calc.js */
'use strict';
const F = window.FIN;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- formatting ---------- */
const nf = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const inr = n => (n < -0.5 ? '-' : '') + '₹' + nf.format(Math.abs(Math.round(n)));
const inr2 = n => (n < 0 ? '-' : '') + '₹' + nf2.format(Math.abs(n));
const pc = (n, d = 2) => n.toFixed(d) + '%';
const yr = n => (Math.round(n * 100) / 100) + ' yrs';
const days = n => Math.round(n * 10) / 10 + ' days';
function sh(v) {
  const a = Math.abs(v), s = v < 0 ? '-' : '';
  const t = x => x.toFixed(2).replace(/\.?0+$/, '');
  if (a >= 1e7) return s + '₹' + t(a / 1e7) + 'Cr';
  if (a >= 1e5) return s + '₹' + t(a / 1e5) + 'L';
  if (a >= 1e3) return s + '₹' + t(a / 1e3) + 'k';
  return s + '₹' + Math.round(a);
}

/* ---------- icons ---------- */
const ICONS = {
  dash: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  coc: '<circle cx="12" cy="12" r="9"/><path d="M12 3v9h9"/><path d="M8 16l2-2"/>',
  cb: '<path d="M4 20V10M10 20V4M16 20v-7M2 20h20"/><circle cx="20" cy="6" r="2"/>',
  wc: '<path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3M18 3v4h-4M6 21v-4h4"/>',
  fv: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
  pv: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  si: '<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2"/><circle cx="17" cy="17" r="2"/>',
  ci: '<path d="M3 20c6 0 10-3 12-9s4-7 6-7M3 20h18"/>',
  emi: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h3"/>',
  am: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
  sc: '<path d="M3 19l6-5 4 2 8-9M3 14l6-3 4 1 8-5"/>',
  learn: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5"/>',
  leaf: '<path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15M5 19l8-8"/>',
  cmp: '<path d="M7 20V9M17 20V4M3 20h18"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17h.01"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M12 12h2M16 12h0M8 16h2M12 16h2M16 16h0"/>',
  wallet: '<path d="M3 7a2 2 0 0 1 2-2h13v4"/><rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="16.5" cy="13.5" r="1.2"/>',
  warn: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17h.01"/>'
};
const ic = (n, s = 20) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ''}</svg>`;

/* ---------- state ---------- */
const S = {
  wacc: null, recent: [], notes: [],
  coc: { sources: [], next: 1, afterTax: true },
  cb: { years: 5, mode: 'even', cfs: [], cf: '' },
  loan: null, amortPage: 0,
  sec: {}, costs: {}, pendingQ: null
};
function note(type, text) {
  S.notes.unshift({ type, text, t: new Date() });
  S.notes = S.notes.slice(0, 8);
  $('#bellDot').hidden = false;
}
function toast(msg, type = 'info') {
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.innerHTML = (type === 'error' ? '⚠ ' : type === 'success' ? '✓ ' : 'ℹ ') + msg;
  $('#toasts').appendChild(el);
  setTimeout(() => el.remove(), 3500);
}
function logCalc(name, result, href) {
  S.recent.unshift({ name, result, href, t: new Date() });
  S.recent = S.recent.slice(0, 6);
  note('success', `${name}: calculation completed successfully.`);
}

/* ---------- form helpers + validation ---------- */
let anyErr = false;
function field(id, label, o = {}) {
  const v = o.value ?? '';
  const type = o.type || 'text';
  const inner = o.select
    ? `<select id="${id}">${o.select.map(([val, t]) => `<option value="${val}" ${String(o.value) === String(val) ? 'selected' : ''}>${t}</option>`).join('')}</select>`
    : `<input id="${id}" type="${type}" inputmode="decimal" autocomplete="off" value="${v}" placeholder="${o.ph || ''}">`;
  return `<div class="field ${v !== '' ? 'filled' : ''}" data-f="${id}">
    <label for="${id}">${label}</label>
    <div class="inp">${o.pre ? `<span class="pre">${o.pre}</span>` : ''}${inner}${o.suf ? `<span class="suf">${o.suf}</span>` : ''}</div>
    ${o.help ? `<small class="help">${o.help}</small>` : ''}<small class="errm" id="${id}-err"></small></div>`;
}
function setErr(id, msg) {
  const f = $(`[data-f="${id}"]`); if (!f) return;
  f.classList.toggle('err', !!msg);
  const e = $(`#${id}-err`); if (e) e.textContent = msg || '';
}
function readNum(id, kind = 'amount', o = {}) {
  const el = $('#' + id);
  const raw = (el ? el.value : '').replace(/,/g, '').trim();
  let msg = '', v = NaN;
  if (raw === '') msg = 'Please enter a value.';
  else if (isNaN(Number(raw)) || !isFinite(Number(raw))) msg = 'Please enter a valid numerical value.';
  else {
    v = Number(raw);
    if (kind === 'amount') { if (v < 0) msg = 'Amount cannot be negative.'; else if (o.gt0 && v === 0) msg = 'Value must be greater than zero.'; }
    else if (kind === 'rate') { if (v < 0 || v > (o.max ?? 100)) msg = 'Enter a valid interest rate.'; else if (o.gt0 && v === 0) msg = 'Enter a valid interest rate.'; }
    else if (kind === 'time') { if (v <= 0) msg = 'Time period must be greater than zero.'; else if (o.int && !Number.isInteger(v)) msg = 'Enter a whole number.'; else if (o.max && v > o.max) msg = `Maximum allowed is ${o.max}.`; }
    else if (kind === 'any') { /* any finite number */ }
  }
  setErr(id, msg);
  if (msg) { anyErr = true; return NaN; }
  return v;
}
const resetErr = () => { anyErr = false; $$('.field.err').forEach(f => f.classList.remove('err')); };
document.addEventListener('input', e => {
  const f = e.target.closest('.field'); if (!f) return;
  f.classList.toggle('filled', e.target.value !== '');
  if (f.classList.contains('err')) { f.classList.remove('err'); }
});

/* run a calculation: validate -> loading -> success -> reveal */
function runCalc(resultId, compute, after) {
  resetErr();
  const html = compute();
  const box = $('#' + resultId);
  if (anyErr || html === null) {
    toast('Please correct the highlighted fields.', 'error');
    note('warning', 'Please check your inputs — some fields need attention.');
    const bad = $('.field.err'); if (bad) { bad.scrollIntoView({ block: 'center', behavior: 'smooth' }); bad.classList.add('shake'); setTimeout(() => bad.classList.remove('shake'), 400); }
    return;
  }
  box.innerHTML = `<div class="loading"><div class="proc"><i>${ic('calc', 18)}</i><b>→</b><i>⚙</i><b>→</b><i>₹</i></div>Calculating your result...</div>`;
  setTimeout(() => {
    box.innerHTML = `<div class="success-banner">✓ Calculation Complete</div><div class="reveal">${html}</div>`;
    if (after) after();
    if (window.innerWidth < 1180) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 600);
}
const emptyState = (title = 'Your result will appear here', text = 'Enter the required financial details and calculate to see your result.', btn = 'Calculate Now', id = 'calcBtn', art = 'calc') =>
  `<div class="empty"><svg width="86" height="86" viewBox="0 0 24 24" fill="none" stroke="#93C5FD" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">${ICONS[art]}</svg><h3>${title}</h3><p>${text}</p>${btn ? `<button class="btn secondary" data-trigger="${id}">${btn}</button>` : ''}</div>`;
document.addEventListener('click', e => { const t = e.target.closest('[data-trigger]'); if (t) { const b = $('#' + t.dataset.trigger); if (b) b.click(); } });

/* ---------- charts (pure SVG) ---------- */
const COL = ['#2563EB', '#16A34A', '#F59E0B', '#7C3AED', '#0F172A'];
function niceMax(v) { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))), f = v / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }
function axisScale(vals, forceZero = true) {
  let mx = Math.max(...vals), mn = Math.min(...vals);
  if (forceZero) { mx = Math.max(mx, 0); mn = Math.min(mn, 0); }
  let top = mx > 0 ? niceMax(mx) : 0, bot = mn < 0 ? -niceMax(-mn) : 0;
  if (top === 0 && bot === 0) top = 1;
  return { top, bot };
}
function lineChart({ labels, series, w = 640, h = 300, fmt = sh, xTitle = '', area = false, tipX = l => l }) {
  const pad = { l: 62, r: 16, t: 14, b: xTitle ? 46 : 32 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
  const { top, bot } = axisScale(series.flatMap(s => s.values));
  const y = v => pad.t + ih - (v - bot) / (top - bot) * ih;
  const x = i => pad.l + (labels.length === 1 ? iw / 2 : i * iw / (labels.length - 1));
  let g = '';
  for (let i = 0; i <= 5; i++) {
    const v = bot + (top - bot) * i / 5;
    g += `<line class="grid" x1="${pad.l}" x2="${w - pad.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${pad.l - 8}" y="${y(v) + 4}" text-anchor="end">${fmt(v)}</text>`;
  }
  if (bot < 0) g += `<line class="zero" x1="${pad.l}" x2="${w - pad.r}" y1="${y(0)}" y2="${y(0)}"/>`;
  const step = Math.ceil(labels.length / 10);
  labels.forEach((l, i) => { if (i % step === 0 || i === labels.length - 1) g += `<text x="${x(i)}" y="${h - pad.b + 18}" text-anchor="middle">${l}</text>`; });
  if (xTitle) g += `<text x="${pad.l + iw / 2}" y="${h - 6}" text-anchor="middle">${xTitle}</text>`;
  let body = '';
  series.forEach((s, k) => {
    const c = s.color || COL[k % COL.length];
    const pts = s.values.map((v, i) => `${x(i)},${y(v)}`).join(' ');
    if (area && k === 0) body += `<polygon points="${pad.l},${y(Math.max(bot, 0))} ${pts} ${x(labels.length - 1)},${y(Math.max(bot, 0))}" fill="${c}" opacity=".12"/>`;
    body += `<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" ${s.dash ? 'stroke-dasharray="6 4"' : ''}/>`;
    if (s.values.length <= 40) s.values.forEach((v, i) => {
      const tip = `${s.name ? s.name + ' · ' : ''}${tipX(labels[i])}: ${(s.fmtTip || inr)(v)}`;
      body += `<circle cx="${x(i)}" cy="${y(v)}" r="3.6" fill="#fff" stroke="${c}" stroke-width="2"/><circle cx="${x(i)}" cy="${y(v)}" r="11" fill="transparent" data-tip="${tip}"/>`;
    });
  });
  const leg = series.length > 1 || series[0].name ? `<div class="legend">${series.map((s, k) => `<span><i style="background:${s.color || COL[k % COL.length]}"></i>${s.name || ''}</span>`).join('')}</div>` : '';
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img">${g}${body}</svg>${leg}`;
}
function barChart({ labels, series, w = 640, h = 280, fmt = sh, xTitle = '' }) {
  const pad = { l: 62, r: 16, t: 14, b: xTitle ? 46 : 32 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
  const top = niceMax(Math.max(...series.flatMap(s => s.values)));
  const y = v => pad.t + ih - v / top * ih;
  let g = '';
  for (let i = 0; i <= 5; i++) { const v = top * i / 5; g += `<line class="grid" x1="${pad.l}" x2="${w - pad.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${pad.l - 8}" y="${y(v) + 4}" text-anchor="end">${fmt(v)}</text>`; }
  const gw = iw / labels.length, bw = Math.min(46, gw * .7 / series.length);
  let body = '';
  labels.forEach((l, i) => {
    const gx = pad.l + gw * i + gw / 2 - bw * series.length / 2;
    series.forEach((s, k) => {
      const v = s.values[i], c = s.colors ? s.colors[i] : (s.color || COL[k % COL.length]);
      body += `<rect x="${gx + k * bw}" y="${y(v)}" width="${bw - 3}" height="${pad.t + ih - y(v)}" rx="4" fill="${c}" data-tip="${s.name ? s.name + ' · ' : ''}${l}: ${(s.fmtTip || inr)(v)}"/>`;
    });
    g += `<text x="${pad.l + gw * i + gw / 2}" y="${h - pad.b + 18}" text-anchor="middle">${l}</text>`;
  });
  if (xTitle) g += `<text x="${pad.l + iw / 2}" y="${h - 6}" text-anchor="middle">${xTitle}</text>`;
  const leg = series.length > 1 ? `<div class="legend">${series.map((s, k) => `<span><i style="background:${s.color || COL[k]}"></i>${s.name}</span>`).join('')}</div>` : '';
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img">${g}${body}</svg>${leg}`;
}
function donut(parts, ctitle, cval, fmt = inr) {
  const tot = parts.reduce((a, p) => a + p.value, 0), R = 70, C = 2 * Math.PI * R;
  let off = 0, arcs = '';
  parts.forEach(p => {
    const len = p.value / tot * C;
    arcs += `<circle cx="100" cy="100" r="${R}" fill="none" stroke="${p.color}" stroke-width="28" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 100 100)" data-tip="${p.label}: ${fmt(p.value)} (${(p.value / tot * 100).toFixed(1)}%)"/>`;
    off += len;
  });
  return `<div class="donut-wrap"><svg viewBox="0 0 200 200">${arcs}<text x="100" y="94" text-anchor="middle" style="font-size:11px">${ctitle}</text><text x="100" y="114" text-anchor="middle" style="font-size:15px;font-weight:800;fill:#0F172A">${cval}</text></svg>
  <div class="leg-list">${parts.map(p => `<div><i style="background:${p.color}"></i>${p.label}<b>${fmt(p.value)}</b></div>`).join('')}</div></div>`;
}
const tipEl = $('#tip');
document.addEventListener('mouseover', e => { const t = e.target.closest('[data-tip]'); if (t) { tipEl.textContent = t.dataset.tip; tipEl.hidden = false; } });
document.addEventListener('mousemove', e => { if (!tipEl.hidden) { tipEl.style.left = Math.min(e.clientX + 14, innerWidth - 270) + 'px'; tipEl.style.top = e.clientY + 16 + 'px'; } });
document.addEventListener('mouseout', e => { if (e.target.closest('[data-tip]')) tipEl.hidden = true; });

/* ---------- shared page pieces ---------- */
const head = (title, sub, extra = '') => `<div class="page-head"><div><h1>${title}</h1><p class="sub">${sub}</p></div>${extra}</div>`;
const stepper = n => `<div class="stepper">Module ${n} of 3 ${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>`;
const formulaBox = (t, label = '') => `<div class="formula">${label ? `<b>${label}:</b> ` : ''}${t}</div>`;
const sustainPanel = items => `<div class="card mt"><div class="card-h"><h3>${ic('leaf', 18)} Sustainability &amp; Responsible Business</h3><a class="pill-btn" href="#/sustainability">Open checklist →</a></div><div class="grid-3">${items.map(i => `<div class="eco"><b>${i[0]}</b><br>${i[1]}</div>`).join('')}</div></div>`;

/* ======================================================= */
/*  PAGE: DASHBOARD                                        */
/* ======================================================= */
const heroArt = `<svg viewBox="0 0 440 240" fill="none"><defs><linearGradient id="g1" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#60A5FA" stop-opacity=".5"/><stop offset="1" stop-color="#60A5FA" stop-opacity="0"/></linearGradient></defs>
<circle cx="62" cy="150" r="40" fill="#1E3A8A" stroke="#60A5FA" stroke-width="2"/><text x="62" y="163" text-anchor="middle" font-size="38" font-weight="800" fill="#fff" font-family="Inter">₹</text>
<path d="M108 150h42" stroke="#93C5FD" stroke-width="2.5" stroke-dasharray="5 5"/><path d="M146 143l9 7-9 7" stroke="#93C5FD" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<rect x="164" y="70" width="140" height="120" rx="14" fill="#0F172A" stroke="#334155"/>
<path d="M178 170l30-28 24 16 52-60" stroke="#4ADE80" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M178 170l30-28 24 16 52-60V180H178z" fill="url(#g1)"/>
<rect x="180" y="82" width="46" height="6" rx="3" fill="#334155"/><circle cx="284" cy="98" r="4" fill="#4ADE80"/>
<path d="M312 130h26" stroke="#93C5FD" stroke-width="2.5" stroke-dasharray="5 5"/><path d="M334 123l9 7-9 7" stroke="#93C5FD" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<circle cx="385" cy="110" r="52" fill="#2563EB" stroke="#93C5FD" stroke-width="2.5"/><text x="385" y="127" text-anchor="middle" font-size="48" font-weight="800" fill="#fff" font-family="Inter">₹</text>
<path d="M352 48l16-12M376 40l14-6" stroke="#BFDBFE" stroke-width="2.5" stroke-linecap="round"/></svg>`;
const MODS = [
  { id: 'ke', icon: 'coc', title: 'Cost of Capital', blurb: 'Separate Ke, Kp and Kd calculators, plus a WACC table of amount and cost.' },
  { id: 'payback', icon: 'cb', title: 'Capital Budgeting', blurb: 'Payback, Discounted Payback, ARR, NPV, PI and IRR — each in its own section with practice questions.' },
  { id: 'working-capital', icon: 'wc', title: 'Working Capital', blurb: 'Inventory, debtor and creditor periods, cash cycle and optimization tips.' }
];
const TOOLS = [
  { id: 'future-value', icon: 'fv', title: 'Future Value', blurb: 'See what your money could become over time.' },
  { id: 'present-value', icon: 'pv', title: 'Present Value', blurb: 'Understand what a future amount is worth today.' },
  { id: 'simple-interest', icon: 'si', title: 'Simple Interest', blurb: 'Interest on the principal alone, and the maturity value.' },
  { id: 'compound-interest', icon: 'ci', title: 'Compound Interest', blurb: 'Interest on interest, with any compounding frequency.' },
  { id: 'emi', icon: 'emi', title: 'EMI Calculator', blurb: 'Know your monthly loan commitment before you borrow.' },
  { id: 'amortization', icon: 'am', title: 'Loan Amortization', blurb: 'Month-by-month interest and principal schedule.' },
  { id: 'scenario', icon: 'sc', title: 'Scenario Analysis', blurb: 'Compare outcomes at 8%, 10%, 12% and 15%.' }
];
const modCard = m => `<a class="tool core" href="#/${m.id}"><div class="bx">${ic(m.icon, 24)}</div><h3>${m.title}</h3><p>${m.blurb}</p><span class="go">Open Module <span>→</span></span></a>`;
const toolCard = m => `<a class="tool" href="#/${m.id}"><div class="bx">${ic(m.icon, 22)}</div><h3>${m.title}</h3><p>${m.blurb}</p><span class="go">Open Calculator <span>→</span></span></a>`;

function pageDashboard() {
  const hr = new Date().getHours();
  const greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  const yrs = [0, 1, 2, 3, 4, 5], vals = yrs.map(n => F.fv(50000, 8, n));
  const recent = S.recent.length
    ? `<div class="tbl-wrap"><table><thead><tr><th>Calculation</th><th>Result</th><th>Time</th><th></th></tr></thead><tbody>${S.recent.map(r => `<tr><td>${r.name}</td><td>${r.result}</td><td>${r.t.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</td><td><a class="pill-btn" href="${r.href}">Open</a></td></tr>`).join('')}</tbody></table></div>`
    : emptyState('No calculations yet', 'Run any calculator and it will show up here.', 'Start with Cost of Capital', 'goCoc', 'wallet');
  return `<section class="hero"><div><span class="hi">${greet} 👋</span><h1>Make smarter financial decisions.</h1><p>Calculate, compare and understand how money changes over time.</p>
    <div class="btns"><a class="btn light" href="#/ke">Start a Calculation</a><a class="btn outline-w" href="#/question-bank">Question Bank</a><a class="btn outline-w" href="#tools">Explore Financial Tools</a></div></div>${heroArt}</section>
  <section class="grid-4 mt">
    ${[['coc', 'Cost of Capital', 'Equity • Preference • Debt → WACC'], ['cb', 'Capital Budgeting', 'NPV • IRR • PI • Payback'], ['wc', 'Working Capital', 'Operating & Cash Cycle'], ['sc', 'Scenario Analysis', '8% • 10% • 12% • 15%']].map(k => `<div class="card kpi"><div class="bx">${ic(k[0], 22)}</div><div><small>${k[1]}</small><b>${k[2]}</b></div></div>`).join('')}
  </section>
  <div class="sec-h"><h2>Core Modules</h2><span class="note">Assignment modules — start here</span></div>
  <section class="grid-3">${MODS.map(modCard).join('')}</section>
  <div class="sec-h" id="tools"><h2>Financial Tools</h2><span class="note">Time Value of Money toolkit</span></div>
  <section class="grid-4">${TOOLS.map(toolCard).join('')}</section>
  <div class="grid-2 mt">
    <div class="card"><div class="card-h"><div><h3>Money Growth Overview</h3><span class="note">₹50,000 invested for 5 years at 8% p.a. (compounded annually)</span></div><span class="badge ok">${inr2(vals[5])}</span></div>
    ${lineChart({ labels: yrs.map(y => 'Yr ' + y), series: [{ name: 'Investment value', values: vals, color: '#2563EB', fmtTip: inr2 }, { name: 'Principal', values: yrs.map(() => 50000), color: '#94A3B8', dash: true }], area: true, xTitle: 'Years', tipX: l => l })}</div>
    <div class="card"><div class="card-h"><h3>Recent Calculations</h3></div>${recent}</div>
  </div>`;
}

/* ======================================================= */
/*  MODULE 2: CAPITAL BUDGETING                            */
/* ======================================================= */
function cfRows() {
  const n = S.cb.years;
  while (S.cb.cfs.length < n) S.cb.cfs.push('');
  return Array.from({ length: n }, (_, i) => field(`cf${i + 1}`, `Year ${i + 1}`, { pre: '₹', value: S.cb.cfs[i] ?? '' })).join('');
}
function pageCB() {
  const w = S.wacc;
  return head('Full Project Appraisal', 'Run every capital budgeting measure on one project at once and get a feasibility verdict.', stepper(2)) + `
  <div class="grid-2"><div class="card"><div class="card-h"><h3>Project details</h3></div>
    <div class="row2">${field('ii', 'Initial investment (I.I)', { pre: '₹', ph: '10,00,000' })}${field('scrap', 'Scrap / salvage value', { pre: '₹', ph: '0', help: 'Optional — used in average investment for ARR' })}</div>
    <div class="row2">${field('rate', 'Discount rate / cost of capital', { suf: '%', ph: '10', help: w ? `<button class="pill-btn" id="useWacc" type="button">Use WACC ${pc(w)} from Cost of Capital</button>` : 'Tip: compute WACC in Module 1 to reuse it here' })}
    <div class="field" data-f="years"><label>Project life (years)</label><div class="stepper-in"><button type="button" id="yMinus">−</button><input id="years" inputmode="numeric" value="${S.cb.years}"><button type="button" id="yPlus">+</button></div><small class="errm" id="years-err"></small></div></div>
    <div class="field"><label>Cash flows</label><div class="toggle" id="modeToggle"><button data-v="even" class="${S.cb.mode === 'even' ? 'on' : ''}">Even cash flows</button><button data-v="uneven" class="${S.cb.mode === 'uneven' ? 'on' : ''}">Uneven cash flows</button></div></div>
    <div id="cfArea"></div>
    <hr class="s"><div class="row2">${field('target', 'Target payback (years)', { ph: 'optional', help: 'Defaults to project life' })}${field('reqarr', 'Required ARR', { suf: '%', ph: 'optional' })}</div>
    <div class="row2">${field('lowR', 'IRR trial rate – lower (L)', { suf: '%', ph: 'auto', help: 'Leave blank to auto-select' })}${field('upR', 'IRR trial rate – upper (U)', { suf: '%', ph: 'auto' })}</div>
    <div class="btn-row"><button class="btn primary" id="calcBtn">Evaluate Project</button><button class="btn ghost" id="resetBtn">Reset</button><button class="btn secondary" id="sampleBtn">Load Sample Data</button></div></div>
    <div class="card result" id="result">${emptyState('Your appraisal will appear here', 'Enter the investment and cash flows, then evaluate to see all six measures and a feasibility verdict.', 'Evaluate Now', 'calcBtn', 'cb')}</div></div>
  <div class="card mt"><h3>Formulas used</h3>
    ${formulaBox('Payback (even) = Initial investment ÷ Annual cash flow', '1')}
    ${formulaBox('Payback (uneven) = Full years before recovery + (Initial investment − Previous cumulative cash flow) ÷ Current year cash flow', '2')}
    ${formulaBox('Discounted payback: DF = 1/(1+r)ⁿ · PV = C.F × DF · Cumulative PV until it reaches I.I', '3')}
    ${formulaBox('ARR = Average annual accounting profit ÷ Average investment · Avg investment = (I.I + Scrap) ÷ 2 · Avg profit = Total cash flows ÷ years', '4')}
    ${formulaBox('NPV = ΣPV of inflows − I.I', '5')}
    ${formulaBox('PI = PV of cash inflows ÷ I.I = 1 + NPV ÷ I.I', '6')}
    ${formulaBox('IRR = L + [NPV_L ÷ (NPV_L + NPV_U)] × (U − L)   (L = lower rate, U = upper rate)', '7')}</div>
  ${sustainPanel([['Green capex', 'Energy-efficient or solar equipment often has a longer payback but lower running costs — compare NPV, not just payback.'], ['Social & regulatory cost', 'Include compliance, safety and waste-disposal costs in cash flows so NPV is not overstated.'], ['Stage-gate funding', 'Release funds in phases against milestones to limit downside on large capital projects.']])}`;
}
function drawCfArea() {
  const a = $('#cfArea'); if (!a) return;
  if (S.cb.mode === 'even') a.innerHTML = field('cf', 'Annual cash inflow', { pre: '₹', value: S.cb.cf, ph: '3,00,000', help: 'Same cash inflow every year' });
  else a.innerHTML = `<div class="row2">${cfRows()}</div>`;
}
function initCB() {
  drawCfArea();
  const keep = () => { $$('#cfArea input').forEach(i => { if (i.id === 'cf') S.cb.cf = i.value; else S.cb.cfs[Number(i.id.slice(2)) - 1] = i.value; }); };
  const setYears = n => { keep(); S.cb.years = Math.max(1, Math.min(20, n)); $('#years').value = S.cb.years; drawCfArea(); };
  $('#yMinus').onclick = () => setYears(S.cb.years - 1);
  $('#yPlus').onclick = () => setYears(S.cb.years + 1);
  $('#years').onchange = e => { const v = Number(e.target.value); if (Number.isInteger(v) && v >= 1 && v <= 20) { setErr('years', ''); setYears(v); } else setErr('years', 'Enter a whole number between 1 and 20.'); };
  $('#modeToggle').onclick = e => { const b = e.target.closest('button'); if (!b) return; keep(); S.cb.mode = b.dataset.v; $$('#modeToggle button').forEach(x => x.classList.toggle('on', x === b)); drawCfArea(); };
  const uw = $('#useWacc'); if (uw) uw.onclick = () => { $('#rate').value = S.wacc.toFixed(2); $('#rate').dispatchEvent(new Event('input', { bubbles: true })); toast('WACC applied as discount rate.', 'success'); };
  $('#resetBtn').onclick = () => { S.cb = { years: 5, mode: 'even', cfs: [], cf: '' }; $('#view').innerHTML = pageCB(); initCB(); };
  $('#sampleBtn').onclick = () => {
    S.cb = { years: 5, mode: 'uneven', cfs: ['300000', '350000', '400000', '400000', '300000'], cf: '' };
    $('#view').innerHTML = pageCB(); initCB();
    $('#ii').value = '1000000'; $('#scrap').value = '100000'; $('#rate').value = '10'; $('#target').value = '3'; $('#reqarr').value = '25';
    $$('.field input').forEach(i => i.dispatchEvent(new Event('input', { bubbles: true })));
    toast('Sample project loaded — press Evaluate Project.', 'info');
  };
  $('#calcBtn').onclick = () => runCalc('result', computeCB);
}
function computeCB() {
  const n = S.cb.years;
  const ii = readNum('ii', 'amount', { gt0: true }), scrap = ($('#scrap').value || '').trim() === '' ? 0 : readNum('scrap', 'amount'), rate = readNum('rate', 'rate', { max: 100 });
  let cfs = [];
  if (S.cb.mode === 'even') { const cf = readNum('cf', 'amount', { gt0: true }); cfs = Array(n).fill(cf); }
  else for (let i = 1; i <= n; i++) cfs.push(readNum('cf' + i, 'any'));
  const opt = id => { const v = ($('#' + id).value || '').trim(); return v === '' ? null : readNum(id, 'amount'); };
  const target = opt('target'), reqarr = opt('reqarr'), Lin = opt('lowR'), Uin = opt('upR');
  if (anyErr) return null;
  if (Lin !== null && Uin !== null && Lin >= Uin) { setErr('lowR', 'Lower rate must be less than the upper rate.'); anyErr = true; return null; }
  const r = rate / 100;
  const pbPeriod = S.cb.mode === 'even' ? (F.paybackEven(ii, cfs[0]) <= n ? F.paybackEven(ii, cfs[0]) : null) : F.paybackOf(cfs, ii);
  const dfl = F.discountedFlows(cfs, r), pvTotal = dfl.reduce((a, b) => a + b, 0);
  const dpb = F.paybackOf(dfl, ii), arr = F.arrOf(cfs, ii, scrap);
  const npv = pvTotal - ii, pi = pvTotal / ii, exact = F.irrExact(cfs, ii);
  // IRR by interpolation
  let L, U, interp = null, warnBracket = '';
  const auto = F.autoBracket(cfs, ii);
  if (Lin !== null && Uin !== null) { interp = F.irrInterp(cfs, ii, Lin, Uin); if (interp) { L = Lin; U = Uin; } else warnBracket = 'Your trial rates do not bracket the IRR (NPV at L must be positive and NPV at U negative) — automatic rates were used instead.'; }
  if (!interp && auto) { L = auto.L; U = auto.U; interp = F.irrInterp(cfs, ii, L, U); }
  const irr = interp ? interp.irr : null;
  const tgt = target ?? n;
  const crit = [
    ['NPV > 0', npv > 0],
    ['PI > 1', pi > 1],
    [`IRR > cost of capital (${pc(rate, 2)})`, irr !== null ? irr > rate : (exact !== null ? exact * 100 > rate : false)],
    [`Payback ≤ ${target !== null ? 'target ' + tgt : 'project life ' + n} yrs`, pbPeriod !== null && pbPeriod <= tgt],
    [`Discounted payback ≤ project life (${n} yrs)`, dpb !== null && dpb <= n]
  ];
  if (reqarr !== null) crit.push([`ARR ≥ required ${pc(reqarr, 1)}`, arr >= reqarr]);
  const passed = crit.filter(c => c[1]).length, ratio = passed / crit.length;
  const verdict = npv <= 0 ? 'bad' : ratio >= 0.8 ? 'ok' : 'warn';
  const vt = { ok: '✓ PROJECT FEASIBLE', warn: '⚠ MARGINAL — REVIEW CAREFULLY', bad: '✕ NOT FEASIBLE' }[verdict];
  const rec = verdict === 'ok' ? `The project adds ${inr(npv)} of value over its cost of capital and recovers the investment within ${pbPeriod !== null ? yr(pbPeriod) : 'its life'}. Recommendation: <b>accept</b>.`
    : verdict === 'warn' ? `NPV is positive (${inr(npv)}) but not every criterion is met. Recommendation: accept only after checking the failed tests — especially payback targets and the sensitivity of cash flows.`
      : `NPV is ${inr(npv)} — the project earns less than the ${pc(rate)} required return. Recommendation: <b>reject</b> or restructure (lower cost, higher inflows, or cheaper financing).`;
  logCalc('Capital Budgeting', 'NPV ' + inr(npv), '#/capital-budgeting');
  const m = (label, val, ok, sub) => `<div class="mc ${ok === null ? '' : ok ? 'ok' : 'bad'}"><small>${label}</small><b>${val}</b>${ok === null ? '' : `<span class="badge ${ok ? 'ok' : 'bad'}">${ok ? '✓ Pass' : '✕ Fail'}</span>`}${sub ? `<div class="note">${sub}</div>` : ''}</div>`;
  const cum = []; let c1 = -ii, c2 = -ii; cum.push([c1, c2]);
  cfs.forEach((c, i) => { c1 += c; c2 += dfl[i]; cum.push([c1, c2]); });
  const maxR = Math.max(30, Math.ceil(((exact ?? 0.2) * 100 * 1.6) / 5) * 5), rates = []; for (let x = 0; x <= maxR; x += 5) rates.push(x);
  const cols = (arr, fn) => arr.map(fn).join('');
  const yrsL = cfs.map((_, i) => i + 1);
  return `<div class="verdict ${verdict}"><div class="vt">${vt}</div><div class="score">${passed} of ${crit.length} criteria met</div><div>${rec}</div>
    <div class="crit">${crit.map(c => `<div><span class="${c[1] ? 'y' : 'n'}">${c[1] ? '✓' : '✕'}</span>${c[0]}</div>`).join('')}</div></div>
  <div class="cards">
    ${m('Payback Period', pbPeriod !== null ? yr(pbPeriod) : 'Not recovered', pbPeriod !== null && pbPeriod <= tgt, S.cb.mode === 'even' ? 'I.I ÷ annual cash flow' : 'Interpolated over cumulative cash flow')}
    ${m('Discounted Payback', dpb !== null ? yr(dpb) : 'Not recovered', dpb !== null && dpb <= n, 'At ' + pc(rate) + ' discount rate')}
    ${m('ARR', pc(arr), reqarr !== null ? arr >= reqarr : null, `Avg profit ${inr(cfs.reduce((a, b) => a + b, 0) / n)} ÷ Avg investment ${inr((ii + scrap) / 2)}`)}
    ${m('NPV', inr(npv), npv > 0, 'ΣPV ' + inr(pvTotal) + ' − I.I')}
    ${m('IRR (interpolated)', irr !== null ? pc(irr) : (exact !== null && exact < 0 ? 'Below 0%' : 'n/a'), irr !== null ? irr > rate : false, exact !== null ? 'Exact IRR ≈ ' + pc(exact * 100) : '')}
    ${m('Profitability Index', pi.toFixed(2), pi > 1, 'ΣPV ÷ I.I')}
  </div>
  ${warnBracket ? `<div class="alert warn">${warnBracket}</div>` : ''}
  <h3 style="margin:8px 0 10px">Discounted payback &amp; NPV table</h3>
  <div class="tbl-wrap"><table><thead><tr><th>Year</th><th>Cash flow</th><th>Disc. factor</th><th>PV</th><th>Cumulative PV</th></tr></thead><tbody>
  <tr class="first"><td>0</td><td>${inr(-ii)}</td><td>1.0000</td><td>${inr(-ii)}</td><td>${inr(-ii)}</td></tr>
  ${(() => { let cp = 0; return cfs.map((c, i) => { cp += dfl[i]; return `<tr class="${i === n - 1 ? 'last' : ''}"><td>${i + 1}</td><td>${inr(c)}</td><td>${(1 / Math.pow(1 + r, i + 1)).toFixed(4)}</td><td>${inr(dfl[i])}</td><td>${inr(cp)}</td></tr>`; }).join(''); })()}
  <tr class="tot"><td>Total</td><td>${inr(cfs.reduce((a, b) => a + b, 0))}</td><td></td><td>ΣPV ${inr(pvTotal)}</td><td>NPV ${inr(npv)}</td></tr></tbody></table></div>
  ${interp ? `<h3 style="margin:20px 0 10px">IRR trial table (L = ${L}%, U = ${U}%)</h3>
  <div class="tbl-wrap"><table><thead><tr><th>Year</th><th>Cash flow</th><th>DF @ ${L}%</th><th>PV @ ${L}%</th><th>DF @ ${U}%</th><th>PV @ ${U}%</th></tr></thead><tbody>
  ${cfs.map((c, i) => { const a = 1 / Math.pow(1 + L / 100, i + 1), b = 1 / Math.pow(1 + U / 100, i + 1); return `<tr><td>${i + 1}</td><td>${inr(c)}</td><td>${a.toFixed(4)}</td><td>${inr(c * a)}</td><td>${b.toFixed(4)}</td><td>${inr(c * b)}</td></tr>`; }).join('')}
  <tr class="tot"><td>NPV</td><td>I.I ${inr(ii)}</td><td></td><td>NPV_L ${inr(interp.nl)}</td><td></td><td>NPV_U ${inr(interp.nu)}</td></tr></tbody></table></div>
  <div class="formula sm">IRR = ${L} + [${inr(interp.nl)} ÷ (${inr(interp.nl)} + ${inr(Math.abs(interp.nu))})] × (${U} − ${L}) = <b>${pc(irr)}</b></div>` : ''}
  <h3 style="margin:22px 0 4px">Annual cash flows</h3>${barChart({ labels: yrsL.map(i => 'Yr ' + i), series: [{ name: 'Cash inflow', values: cfs.map(c => Math.max(c, 0)), color: '#2563EB' }] })}
  <h3 style="margin:22px 0 4px">Cumulative cash flow (payback)</h3>${lineChart({ labels: ['0', ...yrsL.map(String)], series: [{ name: 'Cumulative cash flow', values: cum.map(c => c[0]), color: '#2563EB' }, { name: 'Cumulative discounted cash flow', values: cum.map(c => c[1]), color: '#16A34A' }], xTitle: 'Year', tipX: l => 'Year ' + l })}
  <h3 style="margin:22px 0 4px">NPV profile</h3>${lineChart({ labels: rates.map(x => x + '%'), series: [{ name: 'NPV', values: rates.map(x => F.npvAt(x / 100, cfs, ii)), color: '#0F172A' }], xTitle: 'Discount rate', area: false, tipX: l => 'At ' + l })}
  <div class="btn-row no-print"><button class="btn secondary" onclick="window.print()">Print / Save PDF</button><a class="btn primary" href="#/working-capital">Next: Working Capital →</a></div>`;
}

/* ======================================================= */
/*  MODULE 3: WORKING CAPITAL                              */
/* ======================================================= */
const WC_BENCH = { inv: 60, deb: 45, cred: 45 };
function pageWC() {
  return head('Working Capital', 'Understand how long cash is locked in your operating cycle and how to release it.', stepper(3)) + `
  <div class="grid-2"><div class="card"><div class="card-h"><h3>Business figures</h3><div class="toggle" id="dayToggle"><button data-v="365" class="on">365 days</button><button data-v="360">360 days</button></div></div>
    <h3 style="font-size:14px;color:var(--text2);margin-bottom:10px">Costs &amp; sales (annual)</h3>
    <div class="row2">${field('prodCost', 'Production cost', { pre: '₹' })}${field('creditSales', 'Credit sales', { pre: '₹' })}</div>
    ${field('purchases', 'Raw-material consumption / credit purchases', { pre: '₹', help: 'Used for raw-material holding and creditors period' })}
    <h3 style="font-size:14px;color:var(--text2);margin:6px 0 10px">Short-term assets</h3>
    <div class="row2">${field('rmStock', 'Raw material stock', { pre: '₹' })}${field('wip', 'Work-in-progress', { pre: '₹' })}${field('fg', 'Finished goods', { pre: '₹' })}${field('debtors', 'Debtors (receivables)', { pre: '₹' })}</div>
    ${field('cash', 'Cash balance (optional)', { pre: '₹', ph: '0' })}
    <h3 style="font-size:14px;color:var(--text2);margin:6px 0 10px">Short-term liabilities</h3>
    <div class="row2">${field('creditors', 'Creditors (unpaid suppliers)', { pre: '₹' })}${field('otherLiab', 'Other short-term liabilities (optional)', { pre: '₹', ph: '0' })}</div>
    <h3 style="font-size:14px;color:var(--text2);margin:6px 0 10px">Benchmarks (editable, days)</h3>
    <div class="row3">${field('bInv', 'Inventory', { suf: 'd', value: WC_BENCH.inv })}${field('bDeb', 'Debtors', { suf: 'd', value: WC_BENCH.deb })}${field('bCred', 'Creditors', { suf: 'd', value: WC_BENCH.cred })}</div>
    <div class="btn-row"><button class="btn primary" id="calcBtn">Calculate Working Capital</button><button class="btn ghost" id="resetBtn">Reset</button><button class="btn secondary" id="sampleBtn">Load Sample Data</button></div></div>
    <div class="card result" id="result">${emptyState('Your working-capital analysis will appear here', 'Enter costs, sales, stock and creditor balances to see cycle lengths and recommendations.', 'Calculate Now', 'calcBtn', 'wc')}</div></div>
  <div class="card mt"><h3>Formulas used</h3>
    ${formulaBox('Raw material period = Raw material stock ÷ Annual RM consumption × Days')}
    ${formulaBox('WIP period = WIP ÷ Annual production cost × Days  ·  Finished goods period = Finished goods ÷ Annual production cost × Days')}
    ${formulaBox('Inventory Holding Period = Raw material + WIP + Finished goods periods')}
    ${formulaBox('Debtors Collection Period = Debtors ÷ Annual credit sales × Days')}
    ${formulaBox('Creditors Payment Period = Creditors ÷ Annual credit purchases × Days')}
    ${formulaBox('Operating Cycle = Inventory period + Debtors period  ·  Cash Conversion Cycle = Operating Cycle − Creditors period')}
    ${formulaBox('Net Working Capital = Short-term assets − Short-term liabilities')}</div>
  ${sustainPanel([['Less inventory waste', 'Leaner stock cuts spoilage, obsolescence and storage energy — good for margins and the environment.'], ['Pay suppliers fairly', 'Stretching creditors beyond agreed terms hurts small suppliers; MSME rules expect payment within statutory timelines.'], ['Sustainable sourcing', 'Local, verified suppliers shorten lead times and reduce the safety stock you need to hold.']])}`;
}
function initWC() {
  let d = 365;
  $('#dayToggle').onclick = e => { const b = e.target.closest('button'); if (!b) return; d = Number(b.dataset.v); $$('#dayToggle button').forEach(x => x.classList.toggle('on', x === b)); };
  $('#resetBtn').onclick = () => { $('#view').innerHTML = pageWC(); initWC(); };
  $('#sampleBtn').onclick = () => {
    const v = { prodCost: 6000000, creditSales: 8000000, purchases: 3600000, rmStock: 400000, wip: 150000, fg: 300000, debtors: 1200000, creditors: 450000, cash: 100000, otherLiab: 50000 };
    Object.entries(v).forEach(([k, x]) => { $('#' + k).value = x; });
    $$('.field input').forEach(i => i.dispatchEvent(new Event('input', { bubbles: true })));
    toast('Sample data loaded — press Calculate Working Capital.', 'info');
  };
  $('#calcBtn').onclick = () => runCalc('result', () => computeWC(d));
}
function computeWC(d) {
  const g = (id, o = {}) => readNum(id, 'amount', o);
  const v = { days: d, prodCost: g('prodCost', { gt0: true }), creditSales: g('creditSales', { gt0: true }), purchases: g('purchases', { gt0: true }), rmStock: g('rmStock'), wip: g('wip'), fg: g('fg'), debtors: g('debtors'), creditors: g('creditors') };
  const opt = id => { const x = ($('#' + id).value || '').trim(); return x === '' ? 0 : g(id); };
  v.cash = opt('cash'); v.otherLiab = opt('otherLiab'); v.rmConsumption = v.purchases;
  const bInv = g('bInv'), bDeb = g('bDeb'), bCred = g('bCred');
  if (anyErr) return null;
  const r = F.workingCapital(v);
  logCalc('Working Capital', 'Cash cycle ' + days(r.ccc), '#/working-capital');
  const seg = [['Raw material', r.rm, '#60A5FA'], ['WIP', r.wip, '#3B82F6'], ['Finished goods', r.fg, '#2563EB'], ['Debtors', r.debtors, '#1E3A8A']];
  const tot = r.operating || 1;
  const recs = [];
  if (r.inventory > bInv) recs.push(['High', 'bad', 'Reduce inventory holding', `Inventory period is ${days(r.inventory)} vs benchmark ${bInv}. Adopt just-in-time ordering, trim safety stock, and speed up production scheduling. Cutting ${days(r.inventory - bInv)} frees about ${inr(v.prodCost / d * (r.inventory - bInv))}.`]);
  if (r.debtors > bDeb) recs.push(['High', 'bad', 'Collect receivables faster', `Debtors take ${days(r.debtors)} vs benchmark ${bDeb}. Tighten credit terms, offer early-payment discounts, send automated reminders and screen customer credit. Closing the gap releases about ${inr(v.creditSales / d * (r.debtors - bDeb))}.`]);
  if (r.creditors < bCred) recs.push(['Medium', 'warn', 'Negotiate longer supplier terms', `You pay suppliers in ${days(r.creditors)} vs benchmark ${bCred}. Negotiate extended terms (while staying within MSME/statutory timelines) — each extra day finances about ${inr(v.purchases / d)} of operations.`]);
  if (r.wip > r.fg * 1.5) recs.push(['Medium', 'warn', 'Shorten production cycle', `WIP (${days(r.wip)}) is large relative to finished goods. Balance production lines and cut bottlenecks to reduce work-in-progress.`]);
  if (r.ccc < 0) recs.push(['Low', 'ok', 'Negative cash cycle', 'Suppliers are financing your operations. Make sure supplier relationships and payment ethics stay healthy.']);
  if (!recs.length) recs.push(['Low', 'ok', 'Cycle is within benchmarks', 'Your working-capital cycle is at or better than the benchmarks. Keep monitoring monthly and review seasonality.']);
  return `<div class="hero-num"><small>Cash Conversion Cycle</small><div class="big">${days(r.ccc)}</div><div class="sm">Net Working Capital ${inr(r.nwc)} · Operating cycle ${days(r.operating)}</div></div>
  <div class="cards">
    <div class="mc"><small>Inventory Holding Period</small><b>${days(r.inventory)}</b><div class="note">RM ${days(r.rm)} · WIP ${days(r.wip)} · FG ${days(r.fg)}</div></div>
    <div class="mc"><small>Debtors Collection Period</small><b>${days(r.debtors)}</b></div>
    <div class="mc"><small>Creditors Payment Period</small><b>${days(r.creditors)}</b></div>
    <div class="mc"><small>Operating Cycle</small><b>${days(r.operating)}</b></div>
    <div class="mc"><small>Cash Conversion Cycle</small><b>${days(r.ccc)}</b></div>
    <div class="mc"><small>Net Working Capital</small><b>${inr(r.nwc)}</b><div class="note">Assets ${inr(r.assets)} − Liabilities ${inr(r.liabilities)}</div></div></div>
  <h3 style="margin:6px 0 6px">Cycle timeline</h3><div class="cycle"><div class="bars">${seg.map(s => `<div style="flex:${Math.max(s[1], .01)};background:${s[2]}" data-tip="${s[0]}: ${days(s[1])}">${s[1] / tot > .08 ? s[0] + ' ' + Math.round(s[1]) + 'd' : ''}</div>`).join('')}</div>
    <div class="off" style="width:${Math.min(100, r.creditors / tot * 100)}%">Creditors pay-out ${Math.round(r.creditors)}d</div></div>
  <div class="note">Cash is locked up for <b>${days(r.ccc)}</b> — the gap between paying suppliers and collecting from customers.</div>
  <h3 style="margin:20px 0 4px">Current vs benchmark</h3>
  ${barChart({ labels: ['Inventory', 'Debtors', 'Creditors'], series: [{ name: 'Current', values: [r.inventory, r.debtors, r.creditors], color: '#2563EB', fmtTip: x => days(x) }, { name: 'Benchmark', values: [bInv, bDeb, bCred], color: '#94A3B8', fmtTip: x => days(x) }], fmt: x => Math.round(x) + 'd' })}
  <h3 style="margin:20px 0 10px">Optimization recommendations</h3>
  ${recs.map(x => `<div class="rec"><span class="badge ${x[1]} pr">${x[0]}</span><div><b>${x[2]}</b><p>${x[3]}</p></div></div>`).join('')}
  <div class="card flat" style="background:var(--bg)"><b>What if I improve by <span id="whd">5</span> days?</b><input type="range" id="whs" min="0" max="30" value="5"><div id="whr" class="note"></div></div>
  <span hidden data-wh='${JSON.stringify({ p: v.prodCost, s: v.creditSales, u: v.purchases, d, c: r.ccc })}'></span>
  <div class="btn-row no-print"><button class="btn secondary" onclick="window.print()">Print / Save PDF</button><a class="btn primary" href="#/sustainability">Sustainability Insights →</a></div>`;
}
document.addEventListener('input', e => {
  if (e.target.id !== 'whs') return;
  const h = $('[data-wh]'); if (!h) return;
  const o = JSON.parse(h.dataset.wh), x = Number(e.target.value);
  $('#whd').textContent = x;
  const a = o.p / o.d * x, b = o.s / o.d * x, c = o.u / o.d * x;
  $('#whr').innerHTML = `Inventory −${x}d releases <b>${inr(a)}</b> · Debtors −${x}d releases <b>${inr(b)}</b> · Creditors +${x}d finances <b>${inr(c)}</b><br>Total cash released ≈ <b>${inr(a + b + c)}</b> · New cash cycle ≈ <b>${days(o.c - 3 * x)}</b>`;
});

/* ======================================================= */
/*  TVM TOOLS                                              */
/* ======================================================= */
const yrsAxis = n => Array.from({ length: n + 1 }, (_, i) => i);
const TV = {
  'future-value': {
    icon: 'fv', title: 'Future Value', sub: 'See what your money could become over time.', formula: 'FV = P(1+r)^n',
    fields: [['p', 'Principal amount', { pre: '₹', ph: '50,000' }, 'amount'], ['r', 'Annual interest rate', { suf: '%', ph: '8' }, 'rate'], ['n', 'Time period', { suf: 'years', ph: '5' }, 'time']],
    example: { p: 50000, r: 8, n: 5 }, btn: 'Calculate Future Value',
    how: 'Each year your balance earns interest on the full amount so far (principal + past interest). Multiply the principal by (1 + r) once per year.',
    run(v) { const f = F.fv(v.p, v.r, v.n); return { hero: ['Future Value', inr2(f)], cards: [['Initial Investment', inr2(v.p)], ['Interest Earned', inr2(f - v.p)], ['Rate', pc(v.r)], ['Period', v.n + ' years']], log: inr2(f), chart: tvLine(v.n, y => F.fv(v.p, v.r, y), 'Value', 'Principal', v.p) }; }
  },
  'present-value': {
    icon: 'pv', title: 'Present Value', sub: 'Understand what a future amount is worth today.', formula: 'PV = FV / (1+r)^n',
    fields: [['p', 'Future value', { pre: '₹', ph: '1,00,000' }, 'amount'], ['r', 'Discount rate', { suf: '%', ph: '10' }, 'rate'], ['n', 'Time period', { suf: 'years', ph: '5' }, 'time']],
    example: { p: 100000, r: 10, n: 5 }, btn: 'Calculate Present Value',
    how: 'A rupee received later is worth less than a rupee today because today’s money can earn the discount rate. Divide the future amount by (1 + r)^n.',
    run(v) { const x = F.pv(v.p, v.r, v.n); return { hero: ['Present Value', inr2(x)], cards: [['Future Amount', inr2(v.p)], ['Discount Effect', inr2(v.p - x)], ['Discount Rate', pc(v.r)], ['Period', v.n + ' years']], log: inr2(x), chart: lineChart({ labels: yrsAxis(v.n).map(i => 'Yr ' + i), series: [{ name: 'Value in today’s money', values: yrsAxis(v.n).map(t => F.pv(v.p, v.r, t)), color: '#2563EB', fmtTip: inr2 }], xTitle: 'Years until received' }) }; }
  },
  'simple-interest': {
    icon: 'si', title: 'Simple Interest', sub: 'Interest earned on the principal alone.', formula: 'SI = P × r × n',
    fields: [['p', 'Principal', { pre: '₹', ph: '1,00,000' }, 'amount'], ['r', 'Annual interest rate', { suf: '%', ph: '7' }, 'rate'], ['n', 'Time', { suf: 'years', ph: '3' }, 'time']],
    example: { p: 100000, r: 7, n: 3 }, btn: 'Calculate Simple Interest',
    how: 'Interest is always charged on the original principal only, so the same amount is added every year. Maturity value = Principal + Interest.',
    run(v) { const i = F.si(v.p, v.r, v.n); return { hero: ['Interest Earned', inr2(i)], cards: [['Principal', inr2(v.p)], ['Maturity Value', inr2(v.p + i)], ['Rate', pc(v.r)], ['Time', v.n + ' years']], log: inr2(i), chart: tvLine(v.n, y => v.p + F.si(v.p, v.r, y), 'Maturity value', 'Principal', v.p) }; }
  },
  'compound-interest': {
    icon: 'ci', title: 'Compound Interest', sub: 'Interest on interest — see the power of compounding.', formula: 'FV = P(1+r/m)^(mn)',
    fields: [['p', 'Principal', { pre: '₹', ph: '1,00,000' }, 'amount'], ['r', 'Annual interest rate', { suf: '%', ph: '8' }, 'rate'], ['n', 'Time', { suf: 'years', ph: '5' }, 'time'], ['m', 'Compounding frequency', { select: [[1, 'Annual'], [2, 'Semi-Annual'], [4, 'Quarterly'], [12, 'Monthly'], [365, 'Daily']], value: 1 }, 'pick']],
    example: { p: 100000, r: 8, n: 5, m: 4 }, btn: 'Calculate Compound Interest',
    how: 'Interest is added to the balance every period (m times a year) and then earns interest itself. More frequent compounding gives slightly more growth.',
    run(v) { const f = F.ci(v.p, v.r, v.n, v.m), si = v.p + F.si(v.p, v.r, v.n); return { hero: ['Maturity Value', inr2(f)], cards: [['Compound Interest', inr2(f - v.p)], ['Total Growth', pc((f / v.p - 1) * 100)], ['vs Simple Interest', '+' + inr2(f - si)], ['Compounding', { 1: 'Annual', 2: 'Semi-Annual', 4: 'Quarterly', 12: 'Monthly', 365: 'Daily' }[v.m]]], log: inr2(f), chart: lineChart({ labels: yrsAxis(v.n).map(i => 'Yr ' + i), series: [{ name: 'Compound interest', values: yrsAxis(v.n).map(y => F.ci(v.p, v.r, y, v.m)), color: '#2563EB', fmtTip: inr2 }, { name: 'Simple interest', values: yrsAxis(v.n).map(y => v.p + F.si(v.p, v.r, y)), color: '#94A3B8', dash: true, fmtTip: inr2 }], xTitle: 'Years' }) }; }
  },
  'emi': {
    icon: 'emi', title: 'EMI Calculator', sub: 'Understand your monthly loan commitment before you borrow.', formula: 'EMI = P·r·(1+r)ⁿ / ((1+r)ⁿ − 1)   (r = monthly rate, n = months)',
    fields: [['p', 'Loan amount', { pre: '₹', ph: '10,00,000' }, 'amount'], ['r', 'Interest rate (p.a.)', { suf: '%', ph: '9' }, 'rate'], ['n', 'Loan tenure', { ph: '5' }, 'time'], ['u', 'Tenure unit', { select: [['y', 'Years'], ['m', 'Months']], value: 'y' }, 'pick']],
    example: { p: 1000000, r: 9, n: 5, u: 'y' }, btn: 'Calculate EMI',
    how: 'The EMI is a fixed monthly amount that pays both the monthly interest and a growing share of principal so that the loan reaches zero at the end of the tenure.',
    run(v) { const mo = v.u === 'y' ? v.n * 12 : v.n; const e = F.emi(v.p, v.r, mo), tot = e * mo, intr = tot - v.p; return { hero: ['Monthly EMI', inr(e)], cards: [['Principal', inr(v.p)], ['Total Interest', inr(intr)], ['Total Payment', inr(tot)], ['Tenure', mo + ' months']], log: inr(e) + '/month', chart: donut([{ label: 'Principal', value: v.p, color: '#2563EB' }, { label: 'Interest', value: intr, color: '#0F172A' }], 'Total Payment', sh(tot)) + `<div class="stackbar"><div style="flex:${v.p};background:#2563EB">Principal ${(v.p / tot * 100).toFixed(0)}%</div><div style="flex:${intr};background:#0F172A">Interest ${(intr / tot * 100).toFixed(0)}%</div></div>` }; }
  }
};
function tvLine(n, fn, name, base, baseVal) {
  const ys = yrsAxis(n);
  return lineChart({ labels: ys.map(i => 'Yr ' + i), series: [{ name, values: ys.map(fn), color: '#2563EB', fmtTip: inr2 }, { name: base, values: ys.map(() => baseVal), color: '#94A3B8', dash: true, fmtTip: inr2 }], area: true, xTitle: 'Years' });
}
function pageTool(id) {
  const t = TV[id];
  return head(t.title, t.sub) + `<div class="grid-2"><div class="stack"><div class="card"><div class="card-h"><h3>Enter details</h3><span class="badge info">${t.formula.split('  ')[0]}</span></div>
    ${t.fields.map(f => field(f[0], f[1], { ...f[2] })).join('')}
    <div class="btn-row"><button class="btn primary" id="calcBtn">${t.btn}</button><button class="btn ghost" id="resetBtn">Reset</button><button class="btn secondary" id="sampleBtn">Try Example</button></div></div>
    <div class="card"><h3>How this works</h3><p class="note" style="font-size:14px;margin:8px 0">${t.how}</p>${formulaBox(t.formula)}</div></div>
    <div class="card result" id="result">${emptyState()}</div></div>`;
}
function initTool(id) {
  const t = TV[id];
  $('#sampleBtn').onclick = () => { Object.entries(t.example).forEach(([k, x]) => { $('#' + k).value = x; }); $$('.field input').forEach(i => i.dispatchEvent(new Event('input', { bubbles: true }))); };
  $('#resetBtn').onclick = () => { $('#view').innerHTML = pageTool(id); initTool(id); };
  $('#calcBtn').onclick = () => runCalc('result', () => {
    const v = {};
    t.fields.forEach(f => { const k = f[0]; if (f[3] === 'pick') v[k] = isNaN(Number($('#' + k).value)) ? $('#' + k).value : Number($('#' + k).value); else v[k] = readNum(k, f[3], f[3] === 'rate' ? { gt0: false, max: 100 } : f[3] === 'amount' ? { gt0: true } : {}); });
    if (anyErr) return null;
    const o = t.run(v);
    logCalc(t.title, o.log, '#/' + id);
    return `<div class="hero-num"><small>${o.hero[0]}</small><div class="big">${o.hero[1]}</div></div><div class="cards">${o.cards.map(c => `<div class="mc"><small>${c[0]}</small><b style="font-size:17px">${c[1]}</b></div>`).join('')}</div>${o.chart}`;
  });
}

/* ---------- Amortization ---------- */
function pageAmort() {
  return head('Loan Amortization Schedule', 'Track how every EMI contributes toward interest and principal repayment.') + `
  <div class="card"><div class="row3">${field('p', 'Loan amount', { pre: '₹', ph: '10,00,000' })}${field('r', 'Interest rate (p.a.)', { suf: '%', ph: '9' })}${field('n', 'Tenure', { suf: 'years', ph: '5' })}</div>
  <div class="btn-row"><button class="btn primary" id="calcBtn">Generate Schedule</button><button class="btn ghost" id="resetBtn">Reset</button><button class="btn secondary" id="sampleBtn">Try Example</button></div></div>
  <div class="mt" id="result">${'<div class="card">' + emptyState('No repayment schedule yet', 'Enter the loan details and generate the schedule to see every monthly payment.', 'Generate Schedule', 'calcBtn', 'am') + '</div>'}</div>`;
}
function renderAmort() {
  const L = S.loan, per = 12, pages = Math.ceil(L.rows.length / per), pg = S.amortPage;
  const rows = L.rows.slice(pg * per, pg * per + per);
  $('#amTbl').innerHTML = rows.map(r => `<tr class="${r.m === 1 ? 'first' : r.m === L.rows.length ? 'last' : ''} ${S.sel === r.m ? 'sel' : ''}" data-m="${r.m}"><td>${r.m}</td><td>${inr(r.open)}</td><td>${inr(r.interest)}</td><td>${inr(r.principal)}</td><td>${inr(r.emi)}</td><td>${inr(r.close)}</td></tr>`).join('');
  $('#pgInfo').textContent = `Page ${pg + 1} of ${pages} · Months ${pg * per + 1}–${Math.min(L.rows.length, pg * per + per)} of ${L.rows.length}`;
  $('#pgPrev').disabled = pg === 0; $('#pgNext').disabled = pg >= pages - 1;
}
function initAmort() {
  $('#sampleBtn').onclick = () => { $('#p').value = 1000000; $('#r').value = 9; $('#n').value = 5; $$('.field input').forEach(i => i.dispatchEvent(new Event('input', { bubbles: true }))); };
  $('#resetBtn').onclick = () => { $('#view').innerHTML = pageAmort(); initAmort(); };
  $('#calcBtn').onclick = () => {
    resetErr();
    const p = readNum('p', 'amount', { gt0: true }), r = readNum('r', 'rate', { max: 50 }), n = readNum('n', 'time', { max: 40 });
    if (anyErr) { toast('Please correct the highlighted fields.', 'error'); return; }
    const months = Math.round(n * 12), s = F.schedule(p, r, months), totInt = s.rows.reduce((a, x) => a + x.interest, 0);
    S.loan = { p, r, n, rows: s.rows, emi: s.emi, totInt }; S.amortPage = 0; S.sel = null;
    logCalc('Loan Amortization', inr(s.emi) + '/month', '#/amortization'); note('info', 'Loan schedule generated.');
    $('#result').innerHTML = `<div class="loading"><div class="proc"><i>${ic('calc', 18)}</i><b>→</b><i>⚙</i><b>→</b><i>₹</i></div>Calculating your result...</div>`;
    setTimeout(() => {
      const L = S.loan;
      $('#result').innerHTML = `<div class="success-banner">✓ Schedule Generated</div><div class="cards reveal">${[['Loan Amount', inr(L.p)], ['Interest Rate', pc(L.r)], ['Tenure', L.rows.length + ' months'], ['Monthly EMI', inr(L.emi)], ['Total Interest', inr(L.totInt)], ['Total Payment', inr(L.p + L.totInt)]].map(c => `<div class="mc"><small>${c[0]}</small><b style="font-size:17px">${c[1]}</b></div>`).join('')}</div>
      <div class="card"><div class="card-h"><h3>Repayment schedule</h3><div class="btn-row no-print" style="margin:0"><button class="btn secondary sm" onclick="window.print()">Print Schedule</button><button class="btn secondary sm" id="dl">Download Schedule</button></div></div>
      <div class="tbl-wrap"><table><thead><tr><th>Month</th><th>Opening Balance</th><th>Interest</th><th>Principal Repaid</th><th>EMI</th><th>Closing Balance</th></tr></thead><tbody id="amTbl"></tbody></table></div>
      <div class="pager"><span id="pgInfo"></span><button id="pgPrev">← Prev</button><button id="pgNext">Next →</button></div></div>
      <div class="card mt"><h3>Outstanding Loan Balance</h3>${lineChart({ labels: ['0', ...L.rows.map(r => String(r.m))], series: [{ name: 'Outstanding balance', values: [L.p, ...L.rows.map(r => r.close)], color: '#2563EB', fmtTip: inr }], area: true, xTitle: 'Month', tipX: l => 'Month ' + l })}</div>`;
      renderAmort();
      $('#pgPrev').onclick = () => { S.amortPage--; renderAmort(); }; $('#pgNext').onclick = () => { S.amortPage++; renderAmort(); };
      $('#amTbl').onclick = e => { const tr = e.target.closest('tr'); if (tr) { S.sel = Number(tr.dataset.m); renderAmort(); } };
      $('#dl').onclick = () => {
        const csv = 'Month,Opening Balance,Interest,Principal Repaid,EMI,Closing Balance\n' + L.rows.map(r => [r.m, r.open, r.interest, r.principal, r.emi, r.close].map((x, i) => i ? x.toFixed(2) : x).join(',')).join('\n');
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'amortization-schedule.csv'; a.click(); toast('Schedule downloaded.', 'success');
      };
    }, 600);
  };
}

/* ---------- Scenario analysis ---------- */
const RATES = [8, 10, 12, 15];
function pageScenario() {
  return head('Scenario Analysis', 'See how different interest-rate assumptions can change your financial outcome.') + `
  <div class="card"><div class="row2">${field('p', 'Initial amount', { pre: '₹', ph: '1,00,000' })}${field('n', 'Time period', { suf: 'years', ph: '10' })}</div>
  <div class="btn-row"><button class="btn primary" id="calcBtn">Compare Scenarios</button><button class="btn ghost" id="resetBtn">Reset</button><button class="btn secondary" id="sampleBtn">Try Example</button></div></div>
  <div class="mt" id="result"><div class="card">${emptyState('Your scenarios will appear here', 'Enter an amount and period to compare 8%, 10%, 12% and 15%.', 'Compare Now', 'calcBtn', 'sc')}</div></div>`;
}
function initScenario() {
  $('#sampleBtn').onclick = () => { $('#p').value = 100000; $('#n').value = 10; $$('.field input').forEach(i => i.dispatchEvent(new Event('input', { bubbles: true }))); };
  $('#resetBtn').onclick = () => { $('#view').innerHTML = pageScenario(); initScenario(); };
  $('#calcBtn').onclick = () => {
    resetErr();
    const p = readNum('p', 'amount', { gt0: true }), n = readNum('n', 'time', { max: 60 });
    if (anyErr) { toast('Please correct the highlighted fields.', 'error'); return; }
    const out = RATES.map(r => ({ r, f: F.fv(p, r, n) })), colors = ['#60A5FA', '#2563EB', '#1E3A8A', '#0F172A'];
    logCalc('Scenario Analysis', inr(out[3].f) + ' @15%', '#/scenario');
    $('#result').innerHTML = `<div class="loading"><div class="proc"><i>${ic('calc', 18)}</i><b>→</b><i>⚙</i><b>→</b><i>₹</i></div>Calculating your result...</div>`;
    setTimeout(() => {
      const ys = yrsAxis(n);
      $('#result').innerHTML = `<div class="success-banner">✓ Calculation Complete</div><div class="grid-4 reveal">${out.map((o, i) => `<div class="card" style="border-top:4px solid ${colors[i]}"><small class="note">Interest Rate</small><div style="font-size:26px;font-weight:800;color:var(--navy)">${o.r}%</div><hr class="s" style="margin:10px 0"><small class="note">Future Value</small><div class="val" style="font-size:19px;font-weight:700">${inr(o.f)}</div><div class="note mt" style="margin-top:8px">Interest earned <b>${inr(o.f - p)}</b><br>Growth <b>${pc((o.f / p - 1) * 100, 1)}</b></div></div>`).join('')}</div>
      <div class="grid-2 mt"><div class="card"><h3>Future Value by Interest Rate</h3>${barChart({ labels: out.map(o => o.r + '%'), series: [{ name: 'Future value', values: out.map(o => o.f), colors, fmtTip: inr }] })}</div>
      <div class="card"><h3>Growth Over Time</h3>${lineChart({ labels: ys.map(i => 'Yr ' + i), series: RATES.map((r, i) => ({ name: r + '%', values: ys.map(y => F.fv(p, r, y)), color: colors[i] === '#0F172A' ? '#16A34A' : colors[i] })), xTitle: 'Years' })}</div></div>`;
    }, 600);
  };
}

/* ---------- Compare ---------- */
function pageCompare() {
  const col = (k, t) => `<div class="card"><h3 style="margin-bottom:12px">${t}</h3>${field(k + 'p', 'Initial amount', { pre: '₹' })}${field(k + 'r', 'Annual rate', { suf: '%' })}${field(k + 'n', 'Time', { suf: 'years' })}</div>`;
  return head('Compare Calculations', 'Put two investments side by side and see which one grows more.') + `<div class="grid-2">${col('a', 'Investment A')}${col('b', 'Investment B')}</div>
  <div class="btn-row"><button class="btn primary" id="calcBtn">Compare</button><button class="btn ghost" id="resetBtn">Reset</button><button class="btn secondary" id="sampleBtn">Try Example</button></div>
  <div class="mt" id="result"><div class="card">${emptyState('Nothing to compare yet', 'Fill in both investments and press Compare.', 'Compare Now', 'calcBtn', 'cmp')}</div></div>`;
}
function initCompare() {
  $('#sampleBtn').onclick = () => { const v = { ap: 100000, ar: 8, an: 10, bp: 80000, br: 12, bn: 10 }; Object.entries(v).forEach(([k, x]) => { $('#' + k).value = x; }); $$('.field input').forEach(i => i.dispatchEvent(new Event('input', { bubbles: true }))); };
  $('#resetBtn').onclick = () => { $('#view').innerHTML = pageCompare(); initCompare(); };
  $('#calcBtn').onclick = () => {
    resetErr();
    const g = k => ({ p: readNum(k + 'p', 'amount', { gt0: true }), r: readNum(k + 'r', 'rate'), n: readNum(k + 'n', 'time', { max: 60 }) });
    const A = g('a'), B = g('b');
    if (anyErr) { toast('Please correct the highlighted fields.', 'error'); return; }
    const fa = F.fv(A.p, A.r, A.n), fb = F.fv(B.p, B.r, B.n), better = fa > fb ? 'A' : fb > fa ? 'B' : 'Tie';
    logCalc('Compare Calculations', 'Better: ' + better, '#/compare');
    const row = (l, a, b) => `<tr><td>${l}</td><td>${a}</td><td>${b}</td></tr>`;
    $('#result').innerHTML = `<div class="card reveal"><div class="success-banner">✓ ${better === 'Tie' ? 'Both investments end at the same value' : 'Investment ' + better + ' gives the higher final value (by ' + inr(Math.abs(fa - fb)) + ')'}</div>
    <div class="tbl-wrap"><table><thead><tr><th>Measure</th><th>Investment A</th><th>Investment B</th></tr></thead><tbody>${row('Initial Amount', inr(A.p), inr(B.p))}${row('Rate', pc(A.r), pc(B.r))}${row('Time', A.n + ' yrs', B.n + ' yrs')}${row('Final Value', inr(fa), inr(fb))}${row('Interest Earned', inr(fa - A.p), inr(fb - B.p))}${row('Growth', pc((fa / A.p - 1) * 100, 1), pc((fb / B.p - 1) * 100, 1))}</tbody></table></div>
    <div class="mt">${barChart({ labels: ['Initial', 'Final value', 'Interest'], series: [{ name: 'Investment A', values: [A.p, fa, fa - A.p], color: '#2563EB' }, { name: 'Investment B', values: [B.p, fb, fb - B.p], color: '#0F172A' }] })}</div></div>`;
  };
}

/* ---------- Concepts, Sustainability, Help ---------- */
const CONCEPTS = [
  ['coc', 'Cost of Equity', 'Return shareholders expect for bearing risk.', 'Ke = D₁/P₀ × 100 + g', 'If a share costs ₹100, pays ₹6 next year and grows 5%, Ke = 11%.'],
  ['coc', 'Cost of Debt', 'Effective interest cost of borrowing, usually after the tax shield.', 'Kd = (Interest / Net proceeds)(1 − T)', '10% debentures with 25% tax cost about 7.65% after tax.'],
  ['coc', 'WACC', 'Average cost of all long-term funds weighted by their share in capital.', 'WACC = We·Ke + Wp·Kp + Wd·Kd', 'A 50:20:30 mix of equity, preference and debt gives about 9.69%.'],
  ['cb', 'Payback & Discounted Payback', 'Time taken to recover the initial investment (undiscounted or discounted).', 'Payback = Full years + (I.I − cumulative)/next CF', 'Investing ₹10L and earning ₹3.5L a year pays back in about 2.9 years.'],
  ['cb', 'ARR', 'Average accounting profit as a percentage of average investment.', 'ARR = Avg profit / ((I.I + Scrap)/2)', 'Profit ₹3.5L on average investment ₹5.5L gives 63.6%.'],
  ['cb', 'NPV', 'Value created by a project after discounting all cash flows.', 'NPV = ΣPV − I.I', 'Positive NPV means the project beats the required return — accept.'],
  ['cb', 'IRR', 'The discount rate at which NPV becomes zero.', 'IRR = L + NPV_L/(NPV_L+NPV_U) × (U−L)', 'Accept if IRR exceeds the cost of capital.'],
  ['cb', 'Profitability Index', 'Present value of inflows per rupee invested.', 'PI = ΣPV / I.I', 'PI of 1.32 means ₹1.32 of value for every ₹1 invested.'],
  ['wc', 'Operating & Cash Cycle', 'How long cash is tied up from buying materials to collecting from customers.', 'CCC = Inventory + Debtors − Creditors period', 'A 77-day cycle means cash is locked for about 2.5 months.'],
  ['fv', 'Time Value of Money', 'A rupee today is worth more than a rupee tomorrow.', 'FV = P(1+r)ⁿ · PV = FV/(1+r)ⁿ', '₹50,000 at 8% becomes ₹73,466 in 5 years.'],
  ['ci', 'Compound Interest', 'Interest earned on both principal and accumulated interest.', 'FV = P(1+r/m)^(mn)', 'Quarterly compounding beats annual at the same rate.'],
  ['emi', 'EMI & Amortization', 'Fixed monthly instalment; early EMIs are mostly interest.', 'EMI = P·r(1+r)ⁿ/((1+r)ⁿ−1)', '₹10L at 9% for 5 years has an EMI of ₹20,758.']
];
function pageConcepts() {
  return `<section class="hero" style="grid-template-columns:1.3fr .7fr"><div><span class="hi">Learn</span><h1>Understand the Numbers Behind the Calculation</h1><p>Plain-English definitions, formulas and Indian examples for every concept used in FINOVA.</p></div>
  <svg viewBox="0 0 220 180" fill="none"><circle cx="70" cy="50" r="22" fill="#60A5FA"/><path d="M36 150c0-26 14-46 34-46s34 20 34 46" fill="#2563EB"/><rect x="118" y="60" width="86" height="90" rx="10" fill="#0F172A" stroke="#475569"/><path d="M128 135l20-22 16 10 28-36" stroke="#4ADE80" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="176" cy="40" r="22" fill="#2563EB" stroke="#93C5FD" stroke-width="2"/><text x="176" y="49" text-anchor="middle" font-size="26" font-weight="800" fill="#fff">₹</text></svg></section>
  <div class="grid-3 mt">${CONCEPTS.map(c => `<div class="card concept"><div class="bx">${ic(c[0], 22)}</div><h3>${c[1]}</h3><p>${c[2]}</p>${formulaBox(c[3]).replace('class="formula"', 'class="formula sm"')}<div class="more"><b>Example:</b> ${c[4]}</div><button class="pill-btn" data-more style="align-self:flex-start">Learn More</button></div>`).join('')}</div>`;
}
const CHECK = ['Use ESG-linked or green financing where available', 'Include environmental & compliance costs in capex cash flows', 'Evaluate at least one energy-efficient or renewable alternative for major capex', 'Pay suppliers within agreed / statutory timelines', 'Reduce inventory waste through demand planning and JIT', 'Prefer local, verified suppliers to shorten the supply chain', 'Publish a simple annual sustainability / governance statement', 'Track working-capital days monthly and review for seasonality'];
function pageSustain() {
  return head('Sustainability & Responsible Business', 'Ways to make the firm’s finances more sustainable and responsible.') + `<div class="grid-2"><div class="card"><div class="card-h"><h3>Responsible practices checklist</h3><svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="none" stroke="#E2E8F0" stroke-width="10"/><circle id="ringArc" cx="50" cy="50" r="40" fill="none" stroke="#16A34A" stroke-width="10" stroke-linecap="round" stroke-dasharray="0 251" transform="rotate(-90 50 50)"/><text id="ringTxt" x="50" y="56" text-anchor="middle" font-size="18" font-weight="800" fill="#0F172A">0%</text></svg></div>
  ${CHECK.map((c, i) => `<label class="chk"><input type="checkbox" data-chk="${i}"><span>${c}</span></label>`).join('')}</div>
  <div class="stack"><div class="eco"><b>Cost of capital</b><br>Green bonds and ESG-linked loans can lower Kd; good governance lowers the return equity investors demand.</div>
  <div class="eco"><b>Capital budgeting</b><br>Appraise green capex (solar, efficient machinery, waste reduction) with NPV and payback next to the base project — savings in energy and compliance cost are real cash flows.</div>
  <div class="eco"><b>Working capital</b><br>Fair, timely supplier payments, lower inventory waste and sustainable sourcing improve both the cash cycle and the firm’s reputation.</div>
  <a class="btn primary" href="#/ke">Run the three modules →</a></div></div>`;
}
const FAQ = [
  ['What is Time Value of Money?', 'Money available now is worth more than the same amount later because it can earn a return. FV and PV convert amounts across time.'],
  ['How is Future Value calculated?', 'FV = P(1+r)^n, where P is principal, r the annual rate (as a decimal) and n the number of years.'],
  ['How is Present Value calculated?', 'PV = FV / (1+r)^n. It discounts a future amount back to today at the discount rate.'],
  ['How does compound interest work?', 'Interest is added to the balance each period and then earns interest itself: FV = P(1+r/m)^(mn).'],
  ['How is EMI calculated?', 'EMI = P·r·(1+r)^n / ((1+r)^n − 1), with r the monthly rate and n the number of months.'],
  ['What is loan amortization?', 'A schedule showing, month by month, how each EMI splits into interest and principal and how the balance falls to zero.'],
  ['What is scenario analysis?', 'Re-running a calculation under different assumptions — here 8%, 10%, 12% and 15% — to see how sensitive the outcome is.'],
  ['How is WACC calculated?', 'Compute the cost of each source (Ke, Kp, Kd after tax), weight each by its share of total capital and add: WACC = We·Ke + Wp·Kp + Wd·Kd.'],
  ['When is a project accepted?', 'Accept if NPV > 0, PI > 1, IRR is above the cost of capital and payback meets the target. FINOVA scores all criteria and gives a verdict.'],
  ['What do the working-capital cycles mean?', 'Inventory period + debtors period is the operating cycle. Subtracting the creditors period gives the cash conversion cycle — the days your cash is tied up.']
];
function pageHelp() {
  return head('Help & FAQ', 'Quick answers about the formulas and how to use FINOVA.') + `<div class="search" style="max-width:520px;margin-bottom:18px;background:#fff"><input id="faqSearch" placeholder="Search for help..." aria-label="Search help"></div><div id="faqList">${FAQ.map(f => `<div class="faq"><button>${f[0]}</button><div class="a">${f[1]}</div></div>`).join('')}</div>`;
}

/* ======================================================= */
/*  ROUTER + SHELL                                         */
/* ======================================================= */
function buildNav() {
  let html = '', last = null;
  PAGES.forEach(p => {
    if (p.group !== last) { if (p.group) html += `<div class="grp">${p.group}</div>`; last = p.group; }
    html += `<a class="nav-i ${p.core ? 'core' : ''}" href="#/${p.id}" data-id="${p.id}" data-t="${p.title}">${ic(p.icon)}<span>${p.title}</span></a>`;
  });
  $('#nav').innerHTML = html;
  $('#newCalcMenu').innerHTML = `<div class="dh">Cost of capital</div>${PAGES.filter(p => p.group === 'Cost of Capital').map(m => `<a href="#/${m.id}">${ic(m.icon, 18)}${m.title}</a>`).join('')}<div class="dh">Capital budgeting</div>${PAGES.filter(p => p.group === 'Capital Budgeting').map(m => `<a href="#/${m.id}">${ic(m.icon, 18)}${m.title}</a>`).join('')}<div class="dh">TVM tools</div>${TOOLS.map(m => `<a href="#/${m.id}">${ic(m.icon, 18)}${m.title}</a>`).join('')}`;
}
function route() {
  const [raw, qs] = (location.hash.replace(/^#\/?/, '') || 'dashboard').split('?');
  const ALIAS = { 'cost-of-capital': 'wacc' };
  const id = ALIAS[raw] || raw;
  if (id === 'tools') return;
  S.pendingQ = new URLSearchParams(qs || '').get('q');
  const p = PAGES.find(x => x.id === id) || PAGES[0];
  $('#view').innerHTML = p.render();
  p.init && p.init();
  $$('.nav-i').forEach(a => a.classList.toggle('active', a.dataset.id === p.id));
  $('#crumbs').innerHTML = `<a href="#/dashboard">Home</a>${p.id === 'dashboard' ? '' : ` / ${p.group ? p.group + ' / ' : ''}<b>${p.title}</b>`}`;
  document.title = p.title + ' · FINOVA';
  $('#app').classList.remove('open');
  closeMenus(); window.scrollTo(0, 0);
}
function closeMenus() { ['newCalcMenu', 'notifMenu'].forEach(i => $('#' + i).hidden = true); $('#searchResults').hidden = true; }
window.addEventListener('hashchange', route);

/* collapse / mobile menu */
$('#collapseBtn').onclick = () => $('#app').classList.toggle('collapsed');
$('#menuBtn').onclick = () => $('#app').classList.add('open');
$('#scrim').onclick = () => $('#app').classList.remove('open');
if (innerWidth <= 1024 && innerWidth > 860) $('#app').classList.add('collapsed');

/* dropdowns */
$('#newCalcBtn').onclick = e => { e.stopPropagation(); const h = $('#newCalcMenu').hidden; closeMenus(); $('#newCalcMenu').hidden = !h; };
$('#bellBtn').onclick = e => {
  e.stopPropagation(); const h = $('#notifMenu').hidden; closeMenus();
  const lbl = { success: 'Success', warning: 'Warning', error: 'Error', info: 'Information' };
  $('#notifMenu').innerHTML = `<div class="dh">Notifications</div>` + (S.notes.length ? S.notes.map(n => `<div class="nt ${n.type}"><i></i><div>${n.text}<small>${lbl[n.type]} · ${n.t.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</small></div></div>`).join('') : '<div class="nt info"><i></i><div>No notifications yet. Run a calculation to see updates here.</div></div>');
  $('#notifMenu').hidden = !h; $('#bellDot').hidden = true;
};
document.addEventListener('click', e => { if (!e.target.closest('.dd-wrap') && !e.target.closest('.search')) closeMenus(); });

/* global search */
const si = $('#searchInput'), sr = $('#searchResults');
const SEARCH_EXTRA = [['wacc weighted average', 'coc', 'WACC — Weighted Average Cost of Capital', 'wacc', 'Concept'], ['ke kp kd cost of equity debt preference', 'coc', 'Specific costs — Ke, Kp, Kd', 'ke', 'Concept'], ['questions practice bank', 'learn', 'Practice Question Bank', 'question-bank', 'Practice'], ['time value of money', 'fv', 'Time Value of Money', 'concepts', 'Concept'], ['cash conversion cycle', 'wc', 'Cash Conversion Cycle', 'working-capital', 'Concept']];
function doSearch() {
  const q = si.value.trim().toLowerCase();
  if (!q) { sr.hidden = true; return; }
  let res = PAGES.filter(p => (p.title + ' ' + p.desc + ' ' + p.group).toLowerCase().includes(q)).map(p => ({ icon: p.icon, title: p.title, desc: p.desc, cat: p.group || 'Overview', id: p.id }));
  SEARCH_EXTRA.forEach(x => { if (x[0].includes(q) || x[2].toLowerCase().includes(q)) res.push({ icon: x[1], title: x[2], desc: 'Jump to related calculator', cat: x[4], id: x[3] }); });
  sr.innerHTML = res.length ? res.slice(0, 8).map(r => `<a class="sr" href="#/${r.id}"><span class="bx">${ic(r.icon, 18)}</span><span><b>${r.title}</b><small>${r.desc}</small></span><span class="cat">${r.cat}</span></a>`).join('') : `<div class="empty" style="padding:20px"><h3>No results</h3><p>Try “NPV”, “EMI” or “working capital”.</p></div>`;
  sr.hidden = false;
}
si.oninput = doSearch; si.onfocus = doSearch;
si.onkeydown = e => { if (e.key === 'Enter') { const a = $('.sr', sr); if (a) { location.hash = a.getAttribute('href'); si.value = ''; sr.hidden = true; si.blur(); } } if (e.key === 'Escape') { sr.hidden = true; si.blur(); } };
sr.addEventListener('click', () => { si.value = ''; sr.hidden = true; });

