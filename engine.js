/* FINOVA — reusable "section" engine + specific cost calculators (Ke, Kp, Kd).
   A section = one calculator page with inputs, optional modes, practice questions,
   step-by-step working and a formula sheet. All maths comes from calc.js (window.FIN). */
'use strict';

const clone = o => JSON.parse(JSON.stringify(o));
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const f2 = n => (Math.round(n * 100) / 100).toFixed(2);
const f4 = n => n.toFixed(4);
const trunc = (s, n) => s.length > n ? s.slice(0, n - 1) + '…' : s;
function ym(y) { const Y = Math.floor(y + 1e-9); let M = Math.round((y - Y) * 12); let yy = Y; if (M === 12) { yy++; M = 0; } return `${yy} yr${yy === 1 ? '' : 's'}${M ? ' ' + M + ' mth' + (M === 1 ? '' : 's') : ''}`; }

const SECS = {};
const SS = def => S.sec[def.id] || (S.sec[def.id] = clone(def.fresh));
const fx = (st, id, label, o = {}) => field(id, label, { ...o, value: st.v[id] ?? o.def ?? '' });
function optNum(id, kind = 'amount', o = {}) {
  const el = $('#' + id);
  if (!el || String(el.value).trim() === '') { setErr(id, ''); return null; }
  return readNum(id, kind, o);
}

/* ---------- result building blocks ---------- */
const kpis = arr => `<div class="cards">${arr.map(([l, v, ok, sub]) => `<div class="mc ${ok === true ? 'ok' : ok === false ? 'bad' : ''}"><small>${l}</small><b>${v}</b>${ok === true ? '<span class="badge ok">✓ Pass</span>' : ok === false ? '<span class="badge bad">✕ Fail</span>' : ''}${sub ? `<div class="note">${sub}</div>` : ''}</div>`).join('')}</div>`;
const work = steps => `<div class="work"><b>Step-by-step working</b><ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol></div>`;
const table = (heads, rows) => `<div class="tbl-wrap"><table><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
const tr = (cells, cls = '') => `<tr class="${cls}">${cells.map(c => `<td>${c}</td>`).join('')}</tr>`;
const concl = (type, title, text) => `<div class="verdict ${type}"><div class="vt">${title}</div><div>${text}</div></div>`;
const heroN = (label, val, sub = '') => `<div class="hero-num"><small>${label}</small><div class="big">${val}</div>${sub ? `<div class="sm">${sub}</div>` : ''}</div>`;
const pblock = (title, inner, multi) => multi ? `<div class="pres"><h3>${title}</h3>${inner}</div>` : inner;
const discBox = items => `<div class="disc"><b>${ic('learn', 18)} Discussion / interpretation</b><ul>${items.map(i => `<li>${i}</li>`).join('')}</ul></div>`;

/* ---------- project input block (used by capital budgeting sections) ---------- */
const newProj = i => ({ name: 'Project ' + 'ABCDEFGH'[i], ii: '', scrap: '', mode: 'even', cf: '', n: '', years: 4, flows: [] });
// Builds a project for question data: PJ('A', 150000, {cf:30000, n:8}) or PJ('A', 240000, [60000, 70000])
const PJ = (name, ii, f, x = {}) => Array.isArray(f)
  ? { ...newProj(0), name, ii, mode: 'uneven', years: f.length, flows: f, ...x }
  : { ...newProj(0), name, ii, mode: f ? 'even' : 'even', cf: f ? f.cf : '', n: f ? f.n : '', ...x };

function projBlock(st, i, o = {}) {
  const p = st.projects[i];
  const pf = (k, l, x = {}) => field(`P${i}_${k}`, l, { ...x, value: p[k] ?? '' });
  const even = !o.forceUneven && p.mode === 'even';
  const lbl = o.flowLabel || 'Cash inflow';
  let flows = '';
  if (!o.noFlows) {
    const tog = o.forceUneven ? '' : `<div class="toggle sm mb">${[['even', 'Equal every year'], ['uneven', 'Different each year']].map(([k, l]) => `<button type="button" data-act="pmode" data-p="${i}" data-v="${k}" class="${p.mode === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    if (even) flows = tog + `<div class="row2">${pf('cf', 'Annual ' + lbl.toLowerCase(), { pre: '₹' })}${pf('n', 'Number of years', { suf: 'yrs' })}</div>`;
    else {
      const n = Math.max(1, +p.years || 1);
      while (p.flows.length < n) p.flows.push('');
      flows = tog + `<div class="yr-h"><span>${lbl} by year</span><div class="stepper-in sm"><button type="button" data-act="yminus" data-p="${i}" aria-label="Remove a year">−</button><span>${n} yr${n > 1 ? 's' : ''}</span><button type="button" data-act="yplus" data-p="${i}" aria-label="Add a year">+</button></div></div>
      <div class="row3">${Array.from({ length: n }, (_, j) => field(`P${i}_y${j}`, `Year ${j + 1}`, { pre: '₹', value: p.flows[j] ?? '' })).join('')}</div>`;
    }
  }
  return `<div class="src proj"><div class="src-h"><input class="pname" id="P${i}_name" value="${esc(p.name)}" aria-label="Project name">${st.projects.length > 1 ? `<button type="button" class="x" data-act="rmp" data-p="${i}" aria-label="Remove project">×</button>` : ''}</div>
    <div class="row2">${pf('ii', o.iiLabel || 'Initial investment', { pre: '₹' })}${o.scrap ? pf('scrap', 'Scrap / residual value', { pre: '₹', ph: '0' }) : ''}</div>
    ${(o.extra || []).map(([k, l, x]) => pf(k, l, x)).join('')}${flows}</div>`;
}
const projList = (st, o = {}) => st.projects.map((_, i) => projBlock(st, i, o)).join('') +
  (st.projects.length < (o.max || 4) ? `<button type="button" class="btn secondary sm add-p" data-act="addp">+ Add another project to compare</button>` : '');

function readProj(st, i, o = {}) {
  const p = st.projects[i], id = k => `P${i}_${k}`;
  const out = { name: p.name || 'Project ' + (i + 1), ii: readNum(id('ii'), 'amount', { gt0: true }), cfs: [], even: false };
  if (o.scrap) out.scrap = String(p.scrap ?? '').trim() === '' ? (setErr(id('scrap'), ''), 0) : readNum(id('scrap'), 'amount');
  if (o.noFlows) return out;
  if (!o.forceUneven && p.mode === 'even') {
    const cf = readNum(id('cf'), o.anyFlow ? 'any' : 'amount', { gt0: true }), n = readNum(id('n'), 'time', { int: true, max: 50 });
    out.even = true; out.cfs = isNaN(n) ? [] : Array(n).fill(cf);
  } else for (let j = 0; j < (+p.years || 1); j++) out.cfs.push(readNum(id('y' + j), 'any'));
  return out;
}

/* ---------- generic row list (name + a few numeric columns) ---------- */
function rowList(st, cols, addLabel = '+ Add project') {
  return st.rows.map((r, i) => `<div class="src proj"><div class="src-h"><input class="pname" id="R${i}_name" value="${esc(r.name)}" aria-label="Name">${st.rows.length > 1 ? `<button type="button" class="x" data-act="rmr" data-p="${i}" aria-label="Remove">×</button>` : ''}</div>
    <div class="row${cols.length > 2 ? 3 : 2}">${cols.map(([k, l, x]) => field(`R${i}_${k}`, l, { ...x, value: r[k] ?? '' })).join('')}</div></div>`).join('') +
    `<button type="button" class="btn secondary sm add-p" data-act="addr">${addLabel}</button>`;
}

/* ---------- page + init ---------- */
function secPage(def) {
  const st = SS(def), qs = def.questions || [], q = qs.find(x => x.n == st.q), P = def.qPrefix || 'Q';
  const modes = def.modes ? `<div class="toggle wrap" id="modeTog">${def.modes.map(([k, l]) => `<button data-v="${k}" class="${st.mode === k ? 'on' : ''}">${l}</button>`).join('')}</div>` : '';
  return head(def.title, def.sub, def.badge ? `<span class="badge info">${def.badge}</span>` : '') +
    (qs.length ? `<div class="qbar card flat"><label for="qPick">${ic('learn', 18)} Practice questions</label><select id="qPick"><option value="">Load a question from the bank and solve it…</option>${qs.map(x => `<option value="${x.n}" ${x.n == st.q ? 'selected' : ''}>${P}${x.n}. ${esc(trunc(x.text, 95))}</option>`).join('')}</select></div>` : '') +
    `<div class="grid-2"><div class="card">${q ? `<div class="qcard"><b>${P}${q.n}.</b> ${q.text}</div>` : ''}
      <div class="card-h"><h3>Inputs</h3></div>${modes ? `<div class="mb">${modes}</div>` : ''}
      <div id="form">${def.form(st)}</div>
      <div class="btn-row"><button class="btn primary" id="calcBtn">${def.btn || 'Calculate'}</button><button class="btn ghost" id="resetBtn">Reset</button>${def.example ? '<button class="btn secondary" id="sampleBtn">Try Example</button>' : ''}</div></div>
    <div class="card result" id="result">${emptyState('Your result will appear here', def.empty || 'Enter the details, or load a practice question, then calculate.', def.btn || 'Calculate', 'calcBtn', def.icon || 'calc')}</div></div>
    <div class="card mt"><h3>Formulas used</h3>${def.formulas.map(f => formulaBox(f[1], f[0])).join('')}${def.notes ? `<p class="note" style="margin-top:10px">${def.notes}</p>` : ''}</div>`;
}
function rerender(def) { $('#view').innerHTML = secPage(def); secInit(def); }
function loadQ(def, n) {
  const q = (def.questions || []).find(x => x.n == n);
  S.sec[def.id] = q ? Object.assign(clone(def.fresh), clone(q.load), { q: q.n }) : Object.assign(SS(def), { q: null });
  rerender(def);
  if (q) $('#calcBtn').click();
}
function secInit(def) {
  const st = SS(def), form = $('#form');
  const upd = e => {
    const t = e.target; if (!t.id) return;
    const v = t.type === 'checkbox' ? t.checked : t.value; let m;
    if ((m = t.id.match(/^P(\d+)_y(\d+)$/))) st.projects[+m[1]].flows[+m[2]] = v;
    else if ((m = t.id.match(/^P(\d+)_(\w+)$/))) st.projects[+m[1]][m[2]] = v;
    else if ((m = t.id.match(/^R(\d+)_(\w+)$/))) st.rows[+m[1]][m[2]] = v;
    else st.v[t.id] = v;
  };
  form.addEventListener('input', upd); form.addEventListener('change', upd);
  form.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const p = +b.dataset.p, a = b.dataset.act, pr = st.projects && st.projects[p];
    if (a === 'pmode') pr.mode = b.dataset.v;
    else if (a === 'yplus') pr.years = Math.min(20, (+pr.years || 1) + 1);
    else if (a === 'yminus') pr.years = Math.max(1, (+pr.years || 1) - 1);
    else if (a === 'addp') st.projects.push(newProj(st.projects.length));
    else if (a === 'rmp') st.projects.splice(p, 1);
    else if (a === 'addr') st.rows.push(def.newRow(st.rows.length, st));
    else if (a === 'rmr') st.rows.splice(p, 1);
    else return;
    rerender(def);
  });
  const mt = $('#modeTog');
  if (mt) mt.onclick = e => { const b = e.target.closest('button'); if (!b) return; st.mode = b.dataset.v; st.q = null; if (def.onMode) def.onMode(st); rerender(def); };
  const qp = $('#qPick'); if (qp) qp.onchange = () => loadQ(def, qp.value);
  $('#resetBtn').onclick = () => { S.sec[def.id] = clone(def.fresh); rerender(def); };
  if (def.example) $('#sampleBtn').onclick = () => { S.sec[def.id] = Object.assign(clone(def.fresh), clone(def.example)); rerender(def); toast(`Example loaded — press ${def.btn || 'Calculate'}.`, 'info'); };
  $('#calcBtn').onclick = () => runCalc('result', () => def.compute(SS(def)), () => {
    const q = (def.questions || []).find(x => x.n == SS(def).q);
    if (q && q.disc) $('#result').insertAdjacentHTML('beforeend', discBox(q.disc));
    if (def.after) def.after(SS(def));
  });
  if (S.pendingQ) { const n = S.pendingQ; S.pendingQ = null; loadQ(def, n); }
}

/* ======================================================= */
/*  COST OF EQUITY (Ke)                                    */
/* ======================================================= */
function useInWacc(key, value, label) {
  return `<div class="btn-row"><button class="btn secondary" data-usecost="${key}" data-val="${value}">Save ${label} for WACC</button><a class="btn primary" href="#/wacc">Go to WACC →</a></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-usecost]'); if (!b) return;
  S.costs[b.dataset.usecost] = Number(b.dataset.val);
  toast('Saved — use "Fill costs from calculators" on the WACC page.', 'success');
});

SECS.ke = {
  id: 'ke', title: 'Cost of Equity (Ke)', sub: 'Return equity shareholders expect — also gives the cost of retained earnings (Kr).', icon: 'coc', btn: 'Calculate Ke',
  modes: [['d1', 'Dividend given (D₁ / constant)'], ['d0', 'Dividend just paid (D₀) + growth'], ['capm', 'CAPM']],
  questions: [
    { n: 1, text: 'A share trades at ₹250 and pays a constant annual dividend of ₹20. Find Ke.', load: { mode: 'd1', v: { d1: 20, p0: 250, g: '' } } },
    { n: 2, text: 'A share has just paid a dividend of ₹24; price is ₹400 and growth is 6%. Find Ke.', load: { mode: 'd0', v: { d0: 24, p0: 400, g: 6 } } },
    { n: 3, text: 'Expected dividend next year is ₹6, market price ₹100 and dividends grow at 5% a year. Find Ke.', load: { mode: 'd1', v: { d1: 6, p0: 100, g: 5 } } },
    { n: 4, text: 'Risk-free rate is 7%, beta is 1.2 and the expected market return is 13%. Find Ke using CAPM.', load: { mode: 'capm', v: { rf: 7, beta: 1.2, rm: 13 } } }
  ],
  fresh: { v: {}, mode: 'd1', q: null },
  example: { mode: 'd1', v: { d1: 6, p0: 100, g: 5, fl: '' } },
  form(st) {
    if (st.mode === 'capm') return `<div class="row2">${fx(st, 'rf', 'Risk-free rate (Rf)', { suf: '%' })}${fx(st, 'beta', 'Beta (β)', { ph: '1.2' })}</div>${fx(st, 'rm', 'Expected market return (Rm)', { suf: '%' })}`;
    const d = st.mode === 'd1' ? fx(st, 'd1', 'Dividend D₁ (per share)', { pre: '₹', help: 'Next year’s dividend, or the constant annual dividend' }) : fx(st, 'd0', 'Current / last dividend D₀ (per share)', { pre: '₹', help: 'D₁ = D₀ × (1 + g) will be worked out' });
    return `${d}<div class="row2">${fx(st, 'p0', 'Current market price P₀', { pre: '₹' })}${fx(st, 'g', st.mode === 'd1' ? 'Growth rate g (leave blank if constant)' : 'Growth rate g', { suf: '%', ph: st.mode === 'd1' ? '0' : '' })}</div>${fx(st, 'fl', 'Flotation cost per share (optional)', { pre: '₹', ph: '0', help: 'For a new issue: Net proceeds = P₀ − flotation cost' })}`;
  },
  formulas: [['Constant dividend', 'Ke = (D₁ / P₀) × 100'], ['Ke (dividend growth)', 'Ke = (D₁ / P₀) × 100 + g'], ['D₁ from D₀', 'D₁ = D₀ × (1 + g)'], ['New equity issue', 'Ke = (D₁ / Net proceeds) × 100 + g   ·   Net proceeds = P₀ − flotation cost'], ['Retained earnings', 'Kr = (D₁ / P₀) × 100 + g   (no flotation cost)'], ['CAPM', 'Ke = Rf + β (Rm − Rf)']],
  compute(st) {
    const steps = [];
    if (st.mode === 'capm') {
      const rf = readNum('rf', 'rate'), b = readNum('beta', 'any'), rm = readNum('rm', 'rate');
      if (anyErr) return null;
      const ke = F.capm(rf, b, rm);
      steps.push(`Market risk premium = Rm − Rf = ${pc(rm)} − ${pc(rf)} = ${pc(rm - rf)}`);
      steps.push(`Ke = Rf + β(Rm − Rf) = ${pc(rf)} + ${b} × ${pc(rm - rf)} = <b>${pc(ke)}</b>`);
      logCalc('Cost of Equity', 'Ke ' + pc(ke), '#/ke');
      return heroN('Cost of Equity (Ke)', pc(ke), 'Capital Asset Pricing Model') + work(steps) + useInWacc('ke', ke, 'Ke');
    }
    let d1;
    if (st.mode === 'd1') d1 = readNum('d1', 'amount', { gt0: true });
    const d0 = st.mode === 'd0' ? readNum('d0', 'amount', { gt0: true }) : null;
    const p0 = readNum('p0', 'amount', { gt0: true }), g = st.mode === 'd1' ? (optNum('g', 'rate', { max: 50 }) ?? 0) : readNum('g', 'rate', { max: 50 }), fl = optNum('fl') ?? 0;
    if (anyErr) return null;
    if (fl >= p0) { setErr('fl', 'Flotation cost must be less than the market price.'); anyErr = true; return null; }
    if (st.mode === 'd0') { d1 = d0 * (1 + g / 100); steps.push(`D₁ = D₀ × (1 + g) = ₹${d0} × (1 + ${g / 100}) = <b>₹${f2(d1)}</b>`); }
    const kr = F.costEquity(d1, p0, g);
    if (g === 0) steps.push(`Constant dividend (no growth): Ke = (D₁ / P₀) × 100`, `Ke = (₹${f2(d1)} / ₹${p0}) × 100 = ${f4(d1 / p0)} × 100 = <b>${pc(kr)}</b>`);
    else steps.push(`Ke = (D₁ / P₀) × 100 + g`, `Ke = (₹${f2(d1)} / ₹${p0}) × 100 + ${g}% = ${f4(d1 / p0)} × 100 + ${g}% = ${f2(d1 / p0 * 100)}% + ${g}% = <b>${pc(kr)}</b>`);
    if (st.mode === 'd0') steps.push(`Note: some class notes put the dividend just paid straight into the formula as D₁: (${d0} / ${p0}) × 100 + ${g} = ${pc(d0 / p0 * 100 + g)}. Strictly, a dividend <i>just paid</i> is D₀, so D₁ = D₀ × (1 + g), which gives ${pc(kr)}. Follow your teacher’s convention.`);
    let ke = kr, cards = [['Ke on market price', pc(kr), null, 'Also the cost of retained earnings (Kr)']];
    if (fl > 0) {
      const np = p0 - fl; ke = F.costEquity(d1, np, g);
      steps.push(`Net proceeds = P₀ − flotation = ${p0} − ${fl} = ₹${f2(np)}`);
      steps.push(`Ke (new issue) = (${f2(d1)} / ${f2(np)}) × 100 + ${g} = <b>${pc(ke)}</b>`);
      cards.unshift(['Ke — new equity issue', pc(ke), null, 'Uses net proceeds after flotation']);
    }
    cards.push(['Dividend yield', pc(d1 / p0 * 100), null, 'D₁ ÷ P₀'], ['Growth rate', pc(g), null, '']);
    logCalc('Cost of Equity', 'Ke ' + pc(ke), '#/ke');
    return heroN('Cost of Equity (Ke)', pc(ke), fl > 0 ? 'New issue, after flotation cost' : g === 0 ? 'Constant dividend (no growth)' : 'Dividend growth (Gordon) model') + kpis(cards) + work(steps) + useInWacc('ke', ke, 'Ke');
  }
};

/* ======================================================= */
/*  COST OF PREFERENCE SHARES (Kp)                         */
/* ======================================================= */
SECS.kp = {
  id: 'kp', title: 'Cost of Preference Shares (Kp)', sub: 'Fixed dividend cost of preference capital — no tax adjustment, as dividends are not tax-deductible.', icon: 'coc', btn: 'Calculate Kp',
  modes: [['irr', 'Irredeemable'], ['red', 'Redeemable']],
  fresh: { v: {}, mode: 'irr', q: null },
  example: { mode: 'irr', v: { face: 100, rate: 9, np: 95 } },
  questions: [
    { n: 1, text: '10% preference shares of ₹100 are issued at net proceeds of ₹90. Find Kp.', load: { mode: 'irr', v: { face: 100, rate: 10, np: 90 } } },
    { n: 2, text: '9% preference shares of ₹100 are issued at ₹100 with flotation cost of ₹5 per share (net proceeds ₹95). Find Kp.', load: { mode: 'irr', v: { face: 100, rate: 9, np: 95 } } },
    { n: 3, text: '11% redeemable preference shares of ₹100, net proceeds ₹95, redeemable at ₹105 after 5 years. Find Kp.', load: { mode: 'red', v: { face: 100, rate: 11, np: 95, rv: 105, n: 5 } } }
  ],
  form(st) {
    return `<div class="row2">${fx(st, 'face', 'Face value (per share)', { pre: '₹' })}${fx(st, 'rate', 'Dividend rate', { suf: '%' })}</div>
    ${fx(st, 'np', 'Net proceeds (per share)', { pre: '₹', help: 'Issue price − flotation cost. Equals face value if issued at par with no cost.' })}
    ${st.mode === 'red' ? `<div class="row2">${fx(st, 'rv', 'Redemption value', { pre: '₹' })}${fx(st, 'n', 'Years to redemption', { suf: 'yrs' })}</div>` : ''}`;
  },
  formulas: [['Irredeemable', 'Kp = (Annual preference dividend / Net proceeds) × 100'], ['Annual dividend', 'D = Face value × Dividend rate'], ['Net proceeds', 'NP = Issue price − Flotation cost'], ['Redeemable', 'Kp = [D + (RV − NP) / n] ÷ [(RV + NP) / 2] × 100']],
  compute(st) {
    const face = readNum('face', 'amount', { gt0: true }), rate = readNum('rate', 'rate', { gt0: true }), np = readNum('np', 'amount', { gt0: true });
    const red = st.mode === 'red', rv = red ? readNum('rv', 'amount', { gt0: true }) : 0, n = red ? readNum('n', 'time') : 0;
    if (anyErr) return null;
    const D = face * rate / 100, steps = [`Kp = (Annual dividend / Net proceeds) × 100`, `Annual dividend = ${inr2(face)} × ${rate}% = <b>${inr2(D)}</b>`, `Net proceeds = ${inr2(np)}`];
    let kp;
    if (!red) { kp = D / np * 100; steps.push(`Kp = (${inr2(D)} / ${inr2(np)}) × 100 = ${f4(D / np)} × 100 = <b>${pc(kp)}</b>`); }
    else {
      kp = F.kRedeem(D, rv, np, n);
      steps.push(`Annual amortised premium/discount = (RV − NP) / n = (${inr2(rv)} − ${inr2(np)}) / ${n} = ${inr2((rv - np) / n)}`);
      steps.push(`Average capital = (RV + NP) / 2 = ${inr2((rv + np) / 2)}`);
      steps.push(`Kp = [${inr2(D)} + ${inr2((rv - np) / n)}] ÷ ${inr2((rv + np) / 2)} × 100 = <b>${pc(kp)}</b>`);
    }
    logCalc('Cost of Preference', 'Kp ' + pc(kp), '#/kp');
    return heroN('Cost of Preference Shares (Kp)', pc(kp), red ? 'Redeemable preference shares' : 'Irredeemable preference shares') +
      kpis([['Annual dividend', inr2(D)], ['Net proceeds', inr2(np)], ['Dividend rate', pc(rate)]]) + work(steps) + useInWacc('kp', kp, 'Kp');
  }
};

/* ======================================================= */
/*  COST OF DEBT (Kd)                                      */
/* ======================================================= */
SECS.kd = {
  id: 'kd', title: 'Cost of Debt (Kd)', sub: 'Interest is tax-deductible, so the effective cost of debt is the after-tax rate.', icon: 'coc', btn: 'Calculate Kd',
  modes: [['rate', 'Before-tax rate known'], ['irr', 'Irredeemable debentures'], ['red', 'Redeemable debentures']],
  fresh: { v: {}, mode: 'rate', q: null },
  example: { mode: 'rate', v: { kdb: 10, tax: 30 } },
  questions: [
    { n: 1, text: '12% debentures of ₹5,00,000 are issued at par; tax rate is 30%. Find before- and after-tax Kd.', load: { mode: 'irr', v: { face: 500000, rate: 12, np: 500000, tax: 30 } } },
    { n: 2, text: 'A bank loan costs 10% before tax and the corporate tax rate is 30%. Find the after-tax cost of debt.', load: { mode: 'rate', v: { kdb: 10, tax: 30 } } },
    { n: 3, text: '10% debentures of ₹1,000 are issued at net proceeds of ₹980; tax rate 25%. Find Kd.', load: { mode: 'irr', v: { face: 1000, rate: 10, np: 980, tax: 25 } } },
    { n: 4, text: '10% debentures of ₹100, net proceeds ₹95, redeemable at par after 10 years; tax 30%. Find Kd.', load: { mode: 'red', v: { face: 100, rate: 10, np: 95, rv: 100, n: 10, tax: 30 } } }
  ],
  form(st) {
    if (st.mode === 'rate') return `<div class="row2">${fx(st, 'kdb', 'Before-tax cost of debt / interest rate', { suf: '%' })}${fx(st, 'tax', 'Tax rate T', { suf: '%' })}</div>`;
    return `<div class="row2">${fx(st, 'face', 'Face value (per debenture)', { pre: '₹' })}${fx(st, 'rate', 'Coupon / interest rate', { suf: '%' })}</div>
    ${fx(st, 'np', 'Net proceeds', { pre: '₹', help: 'Issue price − flotation cost. Same as face value if issued at par.' })}
    <div class="row2">${fx(st, 'tax', 'Tax rate T', { suf: '%' })}${st.mode === 'red' ? fx(st, 'rv', 'Redemption value', { pre: '₹' }) : ''}</div>
    ${st.mode === 'red' ? fx(st, 'n', 'Years to redemption', { suf: 'yrs' }) : ''}`;
  },
  formulas: [['After-tax cost', 'Kd (after tax) = Before-tax cost × (1 − T)'], ['Irredeemable', 'Kd = (Annual interest / Net proceeds) × (1 − T) × 100'], ['Annual interest', 'I = Face value × Interest rate'], ['Redeemable', 'Kd = [I(1 − T) + (RV − NP) / n] ÷ [(RV + NP) / 2] × 100']],
  compute(st) {
    const steps = [];
    if (st.mode === 'rate') {
      const kdb = readNum('kdb', 'rate', { gt0: true }), t = readNum('tax', 'rate');
      if (anyErr) return null;
      const kd = kdb * (1 - t / 100);
      steps.push(`Kd (after tax) = ${pc(kdb)} × (1 − ${f2(t / 100)}) = ${pc(kdb)} × ${f2(1 - t / 100)} = <b>${pc(kd)}</b>`);
      logCalc('Cost of Debt', 'Kd ' + pc(kd), '#/kd');
      return heroN('After-tax Cost of Debt (Kd)', pc(kd), `Before tax ${pc(kdb)} · Tax ${pc(t, 0)}`) + kpis([['Before-tax Kd', pc(kdb)], ['Tax saving', pc(kdb - kd)], ['After-tax Kd', pc(kd)]]) + work(steps) + useInWacc('kd', kd, 'Kd');
    }
    const face = readNum('face', 'amount', { gt0: true }), rate = readNum('rate', 'rate', { gt0: true }), np = readNum('np', 'amount', { gt0: true }), t = readNum('tax', 'rate');
    const red = st.mode === 'red', rv = red ? readNum('rv', 'amount', { gt0: true }) : 0, n = red ? readNum('n', 'time') : 0;
    if (anyErr) return null;
    const I = face * rate / 100;
    steps.push(`Annual interest = ${inr(face)} × ${rate}% = ${inr(face)} × ${rate / 100} = <b>${inr(I)}</b>`, `Net proceeds = ${inr(np)}`);
    let kdb, kd;
    if (!red) {
      kdb = I / np * 100; kd = kdb * (1 - t / 100);
      steps.push(`(a) Before tax: Kd = (Annual interest / Net proceeds) × 100 = (${inr(I)} / ${inr(np)}) × 100 = <b>${pc(kdb)}</b>`, `(b) After tax: Kd = Before-tax Kd × (1 − T) = ${pc(kdb)} × (1 − ${f2(t / 100)}) = ${pc(kdb)} × ${f2(1 - t / 100)} = <b>${pc(kd)}</b>`);
    } else {
      kdb = F.kRedeem(I, rv, np, n); kd = F.kRedeem(I * (1 - t / 100), rv, np, n);
      steps.push(`I(1 − T) = ${inr2(I)} × ${f2(1 - t / 100)} = ${inr2(I * (1 - t / 100))}`);
      steps.push(`(RV − NP) / n = (${inr2(rv)} − ${inr2(np)}) / ${n} = ${inr2((rv - np) / n)}`);
      steps.push(`(RV + NP) / 2 = ${inr2((rv + np) / 2)}`);
      steps.push(`Kd = [${inr2(I * (1 - t / 100))} + ${inr2((rv - np) / n)}] ÷ ${inr2((rv + np) / 2)} × 100 = <b>${pc(kd)}</b>`);
      steps.push(`(Before-tax equivalent, using I instead of I(1 − T): ${pc(kdb)})`);
    }
    logCalc('Cost of Debt', 'Kd ' + pc(kd), '#/kd');
    return heroN('After-tax Cost of Debt (Kd)', pc(kd), red ? 'Redeemable debentures' : 'Irredeemable debentures') +
      kpis([['Before-tax Kd', pc(kdb)], ['After-tax Kd', pc(kd)], ['Annual interest', inr(I)], ['Net proceeds', inr(np)]]) + work(steps) + useInWacc('kd', kd, 'Kd');
  }
};
