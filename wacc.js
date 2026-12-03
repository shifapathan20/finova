/* FINOVA — WACC from a table of amount + cost for each source of finance.
   Covers the "WACC Real-Life Application Problems" worksheet (Problems 1–8). */
'use strict';

const WTYPES = [['equity', 'Equity shares'], ['retained', 'Retained earnings'], ['preference', 'Preference shares'], ['debt', 'Debt (loan / debentures / bonds)']];
const WCOL = { equity: '#2563EB', retained: '#60A5FA', preference: '#1E3A8A', debt: '#0F172A' };
const wRow = (name, type, amount = '', cost = '') => ({ name, type, amount, cost, bt: true });
const wPlan = (name, rows) => ({ name, rows });
const WFRESH = () => ({ mode: 'calc', tax: '', unit: '₹', plans: [wPlan('Plan A', [wRow('Equity shares', 'equity'), wRow('Preference shares', 'preference'), wRow('Debentures / bank loan', 'debt')])], tests: [], wknown: '', q: null });

const WQ = [
  { n: 1, text: 'Sunrise Manufacturing Ltd. — new machine. Equity ₹12,00,000 @15%, Preference ₹3,00,000 @11%, Bank loan ₹5,00,000 @10%. Tax 30%. Find total capital, weights, after-tax cost of debt and WACC.',
    load: { tax: 30, unit: '₹', plans: [wPlan('Sunrise Manufacturing', [wRow('Equity shares', 'equity', 1200000, 15), wRow('Preference shares', 'preference', 300000, 11), wRow('Bank loan', 'debt', 500000, 10)])] } },
  { n: 2, text: 'TrendMart Ltd. — new retail outlet. Equity ₹20 lakh @16%, Retained earnings ₹8 lakh @14%, Term loan ₹12 lakh @9%. Tax 25%. Calculate WACC and explain why the outlet’s return should be compared with WACC.',
    load: { tax: 25, unit: '₹ lakh', plans: [wPlan('TrendMart', [wRow('Equity', 'equity', 20, 16), wRow('Retained earnings', 'retained', 8, 14), wRow('Term loan', 'debt', 12, 9)])] },
    disc: ['WACC (12.83%) is the minimum return the outlet must earn to pay every provider of finance their required return.', 'If the outlet earns less than WACC it destroys shareholder value — even if it shows an accounting profit — so WACC acts as the hurdle rate.'] },
  { n: 3, text: 'GreenSpark Energy Ltd. — rooftop solar plant (₹1.5 crore). Equity ₹60 lakh @17%, Green energy loan ₹60 lakh @9%, Corporate bonds ₹30 lakh @12%. Tax 25%. Expected return 13.5%.',
    load: { tax: 25, unit: '₹ lakh', plans: [wPlan('GreenSpark Energy', [wRow('Equity', 'equity', 60, 17), wRow('Green energy loan', 'debt', 60, 9), wRow('Corporate bonds', 'debt', 30, 12)])], tests: [{ name: 'Solar power plant', ret: 13.5, risk: 'moderate' }] },
    disc: ['13.5% exceeds the WACC of 11.30% by 2.20 percentage points, so the project clears the benchmark.', 'Exceeding WACC is not sufficient on its own: WACC reflects the firm’s average risk, while this project’s risk, the timing of its cash flows (NPV/IRR) and how quickly the investment is recovered (payback) must also be checked.', '<span class="note">Note: the worksheet’s answer key shows 13.35%, but the weights × after-tax costs above give 11.30% (0.40×17 + 0.40×6.75 + 0.20×9).</span>'] },
  { n: 4, text: 'QuickKart Ltd. — automated warehouse (₹80 lakh). Equity ₹32 lakh @18%, Retained earnings ₹16 lakh @15%, Bank borrowing ₹32 lakh @11%. Tax 30%. Expected return 12.5%.',
    load: { tax: 30, unit: '₹ lakh', plans: [wPlan('QuickKart', [wRow('Equity shares', 'equity', 32, 18), wRow('Retained earnings', 'retained', 16, 15), wRow('Bank borrowing', 'debt', 32, 11)])], tests: [{ name: 'Warehouse automation', ret: 12.5, risk: 'moderate' }] },
    disc: ['12.5% is below the WACC of 13.28%, so the project fails the initial benchmark.', 'Recommendation: do not proceed on this comparison alone — reconsider only if there are measurable benefits not in the 12.5% (e.g. delivery-time gains) or the financing can be made cheaper.', '<span class="note">Note: the worksheet’s answer key shows 12.84%, but the weights × after-tax costs above give 13.28% (0.40×18 + 0.20×15 + 0.40×7.70).</span>'] },
  { n: 5, text: 'MediCare Diagnostics — new diagnostic centre (₹2 crore). Equity ₹80 lakh @16%, Preference ₹40 lakh @12%, Term loan ₹80 lakh @10%. Tax 25%. Expected return 11.5%.',
    load: { tax: 25, unit: '₹ lakh', plans: [wPlan('MediCare Diagnostics', [wRow('Equity', 'equity', 80, 16), wRow('Preference shares', 'preference', 40, 12), wRow('Term loan', 'debt', 80, 10)])], tests: [{ name: 'Diagnostic centre', ret: 11.5, risk: 'moderate' }] },
    disc: ['11.5% is below the WACC of 11.80%, so the centre does not meet the benchmark on financial return alone.', 'Additional factor to consider: expected patient demand and utilisation, regulatory approvals, or strategic/community value that is not captured in the 11.5% figure.', '<span class="note">Note: the worksheet’s answer key shows 12.70%, but the weights × after-tax costs above give 11.80% (0.40×16 + 0.20×12 + 0.40×7.50).</span>'] },
  { n: 6, text: 'VoltDrive Components Ltd. — EV component facility (₹5 crore). Equity ₹2 crore @18%, Preference ₹50 lakh @13%, Debentures ₹1.5 crore @11%, Bank loan ₹1 crore @10%. Tax 30%. Expected return 14%.',
    load: { tax: 30, unit: '₹ lakh', plans: [wPlan('VoltDrive Components', [wRow('Equity', 'equity', 200, 18), wRow('Preference shares', 'preference', 50, 13), wRow('Debentures', 'debt', 150, 11), wRow('Bank loan', 'debt', 100, 10)])], tests: [{ name: 'EV component facility', ret: 14, risk: 'high' }] },
    disc: ['14% exceeds the WACC of 12.21% by 1.79 percentage points — acceptable on this first screen, but EV technology and demand risk mean the project may deserve a higher hurdle than the firm-wide WACC.', 'Why several debt sources: spreads refinancing and lender-concentration risk, lets maturities match asset life, mixes cheaper secured loans with longer-term debentures, and keeps unused borrowing capacity with each lender.', '<span class="note">Note: the worksheet’s answer key shows 13.41%, but the weights × after-tax costs above give 12.21% (0.40×18 + 0.10×13 + 0.30×7.70 + 0.20×7).</span>'] },
  { n: 7, text: 'AI software startup needs ₹1 crore. Alternative A: Equity ₹70 lakh @22% + Bank loan ₹30 lakh @12%. Alternative B: Equity ₹40 lakh @22% + Bank loan ₹60 lakh @12%. Tax 25%. Compare WACC.',
    load: { tax: 25, unit: '₹ lakh', plans: [wPlan('Alternative A (equity-heavy)', [wRow('Equity from investors', 'equity', 70, 22), wRow('Bank loan', 'debt', 30, 12)]), wPlan('Alternative B (debt-heavy)', [wRow('Equity from investors', 'equity', 40, 22), wRow('Bank loan', 'debt', 60, 12)])] },
    disc: ['Alternative B has the lower WACC (14.20% vs 18.10%) because more of the funding comes from cheaper, tax-deductible debt.', 'The startup may still choose A: its cash flows are uncertain, and ₹60 lakh of debt brings fixed interest and repayment obligations, possible collateral/covenants and a higher risk of financial distress.', 'The 12% loan cost is also unlikely to stay constant — lenders charge more as leverage rises. The price of A is ownership dilution.'] },
  { n: 8, text: 'Nova Foods Ltd. — WACC is 12%. Project A: expected return 15%, moderate risk. Project B: expected return 17%, high risk. Both ₹50 lakh for 5 years. Compare with WACC.',
    load: { mode: 'known', wknown: 12, tests: [{ name: 'Project A', ret: 15, risk: 'moderate' }, { name: 'Project B', ret: 17, risk: 'high' }] },
    disc: ['Both projects exceed the 12% WACC; Project B offers the higher expected return (17% vs 15%).', 'Choosing B only for its higher return can mislead: WACC reflects the company’s average risk, and a high-risk project should be judged against a higher, risk-adjusted required return — which 17% may not clear.', 'To calculate and compare NPVs you also need: the yearly cash-flow amounts and their timing, any terminal/salvage value and working-capital release, and a risk-adjusted discount rate for each project.'] }
];

const WS = () => S.wc || (S.wc = WFRESH());
const wf = x => { const s = x.toFixed(4).replace(/0+$/, ''); return s.split('.')[1].length < 2 ? x.toFixed(2) : s; };
function wcell(id, value, o = {}) {
  return `<div class="field cellf ${value !== '' && value != null ? 'filled' : ''}" data-f="${id}"><div class="inp">${o.pre ? `<span class="pre">${o.pre}</span>` : ''}<input id="${id}" inputmode="decimal" autocomplete="off" value="${esc(value)}" placeholder="${o.ph || ''}" aria-label="${o.aria || ''}">${o.suf ? `<span class="suf">${o.suf}</span>` : ''}</div><small class="errm" id="${id}-err"></small></div>`;
}
function planBlock(st, p) {
  const pl = st.plans[p], u = st.unit === '₹' ? '₹' : st.unit;
  return `<div class="src"><div class="src-h"><input class="pname" id="WP${p}_name" value="${esc(pl.name)}" aria-label="Plan name">${st.plans.length > 1 ? `<button type="button" class="x" data-wact="rmplan" data-p="${p}" aria-label="Remove plan">×</button>` : ''}</div>
  <div class="wrow whead"><span>Source of finance</span><span>Type</span><span>Amount (${u})</span><span>Cost</span><span></span></div>
  ${pl.rows.map((r, i) => `<div class="wrow">
    <input class="txt" id="W${p}_${i}_name" value="${esc(r.name)}" aria-label="Source name">
    <select id="W${p}_${i}_type" aria-label="Type">${WTYPES.map(([k, l]) => `<option value="${k}" ${r.type === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
    ${wcell(`W${p}_${i}_amount`, r.amount, { aria: 'Amount' })}
    ${wcell(`W${p}_${i}_cost`, r.cost, { suf: '%', aria: 'Cost' })}
    <button type="button" class="x" data-wact="rmrow" data-p="${p}" data-i="${i}" aria-label="Remove source">×</button>
    ${r.type === 'debt' ? `<label class="btchk"><input type="checkbox" id="W${p}_${i}_bt" ${r.bt ? 'checked' : ''}> Cost is before tax — apply (1 − T)</label>` : ''}
  </div>`).join('')}
  <button type="button" class="btn ghost sm" data-wact="addrow" data-p="${p}">+ Add source</button></div>`;
}
function waccForm(st) {
  const tests = `<h3 class="sub-h">Projects to test against WACC <span class="note">(optional)</span></h3>
    ${st.tests.map((t, i) => `<div class="wrow tests"><input class="txt" id="T${i}_name" value="${esc(t.name)}" aria-label="Project name">${wcell(`T${i}_ret`, t.ret, { suf: '%', aria: 'Expected return' })}<select id="T${i}_risk" aria-label="Risk level">${['low', 'moderate', 'high'].map(r => `<option value="${r}" ${t.risk === r ? 'selected' : ''}>${r[0].toUpperCase() + r.slice(1)} risk</option>`).join('')}</select><button type="button" class="x" data-wact="rmtest" data-i="${i}" aria-label="Remove">×</button></div>`).join('')}
    <button type="button" class="btn ghost sm" data-wact="addtest">+ Add project return</button>`;
  if (st.mode === 'known') return `${field('wknown', 'Known WACC', { suf: '%', value: st.wknown ?? '' })}${tests}`;
  const fill = Object.keys(S.costs).length ? `<button type="button" class="pill-btn" data-wact="fill">Fill costs from Ke / Kp / Kd calculators (${Object.keys(S.costs).map(k => k[0].toUpperCase() + k.slice(1) + ' ' + pc(S.costs[k])).join(', ')})</button>` : '';
  return `<div class="row2">${field('wtax', 'Corporate tax rate T', { suf: '%', value: st.tax ?? '', help: 'Applied to debt rows marked “before tax”' })}
    <div class="field"><label for="wunit">Amounts entered in</label><div class="inp"><select id="wunit">${['₹', '₹ lakh', '₹ crore'].map(u => `<option ${st.unit === u ? 'selected' : ''}>${u}</option>`).join('')}</select></div><small class="help">Weights don’t depend on the unit</small></div></div>
    ${fill}${st.plans.map((_, p) => planBlock(st, p)).join('')}
    ${st.plans.length < 3 ? `<button type="button" class="btn secondary sm add-p" data-wact="addplan">+ Add another financing plan to compare</button>` : ''}
    <hr class="s">${tests}`;
}
function pageWACC() {
  const st = WS(), q = WQ.find(x => x.n == st.q);
  return head('Weighted Average Cost of Capital', 'Enter the amount and cost of each source — equity, retained earnings, preference and debt — to get the weights and WACC.', stepper(1)) +
    `<div class="flowbar"><span><b>Step 1</b> Find each cost separately →</span><a class="pill-btn" href="#/ke">Ke</a><a class="pill-btn" href="#/kp">Kp</a><a class="pill-btn" href="#/kd">Kd</a><span>→ <b>Step 2</b> Put amount + cost here to get WACC</span></div>` +
    `<div class="qbar card flat"><label for="qPick">${ic('learn', 18)} Real-life problems</label><select id="qPick"><option value="">Load a WACC problem and solve it…</option>${WQ.map(x => `<option value="${x.n}" ${x.n == st.q ? 'selected' : ''}>Problem ${x.n}. ${esc(trunc(x.text, 95))}</option>`).join('')}</select></div>
  <div class="grid-2"><div class="card">${q ? `<div class="qcard"><b>Problem ${q.n}.</b> ${q.text}</div>` : ''}
    <div class="card-h"><h3>Inputs</h3></div><div class="mb"><div class="toggle" id="wMode"><button data-v="calc" class="${st.mode === 'calc' ? 'on' : ''}">Calculate WACC</button><button data-v="known" class="${st.mode === 'known' ? 'on' : ''}">WACC already known</button></div></div>
    <div id="wform">${waccForm(st)}</div>
    <div class="btn-row"><button class="btn primary" id="calcBtn">Calculate WACC</button><button class="btn ghost" id="resetBtn">Reset</button></div></div>
    <div class="card result" id="result">${emptyState('Your WACC will appear here', 'Enter amount and cost for each source, or load one of the real-life problems.', 'Calculate WACC', 'calcBtn', 'coc')}</div></div>
  <div class="card mt"><h3>Formulas used</h3>${formulaBox('WACC = We·Ke + Wr·Kr + Wp·Kp + Wd·Kd', 'WACC')}${formulaBox('Weight of a source = Amount of that source ÷ Total capital', 'Weights')}${formulaBox('After-tax cost of debt = Before-tax cost × (1 − Tax rate)', 'Debt')}
    <p class="note" style="margin-top:10px">Need the individual costs first? Use the <a class="pill-btn" href="#/ke">Ke</a> <a class="pill-btn" href="#/kp">Kp</a> <a class="pill-btn" href="#/kd">Kd</a> calculators and press “Save for WACC”.</p></div>
  ${sustainPanel([['Green financing', 'ESG-linked loans and green bonds can carry lower interest, reducing Kd and WACC.'], ['Governance & Ke', 'Transparent reporting and stable dividends build investor trust and can lower the return equity holders demand.'], ['Retain responsibly', 'Retained earnings are not free — reinvest them only in projects that earn above Ke.']])}`;
}
function initWACC() {
  const st = WS(), rr = () => { $('#view').innerHTML = pageWACC(); initWACC(); };
  const wf = $('#wform');
  const upd = e => {
    const t = e.target; if (!t.id) return; const v = t.type === 'checkbox' ? t.checked : t.value; let m;
    if ((m = t.id.match(/^W(\d+)_(\d+)_(\w+)$/))) { st.plans[+m[1]].rows[+m[2]][m[3]] = v; if (m[3] === 'type') rr(); }
    else if ((m = t.id.match(/^WP(\d+)_name$/))) st.plans[+m[1]].name = v;
    else if ((m = t.id.match(/^T(\d+)_(\w+)$/))) st.tests[+m[1]][m[2]] = v;
    else if (t.id === 'wtax') st.tax = v; else if (t.id === 'wknown') st.wknown = v;
    else if (t.id === 'wunit') st.unit = v;
  };
  wf.addEventListener('input', upd); wf.addEventListener('change', e => { if (e.target.tagName === 'SELECT' || e.target.type === 'checkbox') upd(e); });
  wf.addEventListener('click', e => {
    const b = e.target.closest('[data-wact]'); if (!b) return; const a = b.dataset.wact, p = +b.dataset.p, i = +b.dataset.i;
    if (a === 'addrow') st.plans[p].rows.push(wRow('New source', 'equity'));
    else if (a === 'rmrow') { st.plans[p].rows.splice(i, 1); if (!st.plans[p].rows.length) st.plans[p].rows.push(wRow('Equity shares', 'equity')); }
    else if (a === 'addplan') st.plans.push(wPlan('Plan ' + 'ABC'[st.plans.length], clone(st.plans[0].rows).map(r => ({ ...r, amount: '' }))));
    else if (a === 'rmplan') st.plans.splice(p, 1);
    else if (a === 'addtest') st.tests.push({ name: 'Project ' + (st.tests.length + 1), ret: '', risk: 'moderate' });
    else if (a === 'rmtest') st.tests.splice(i, 1);
    else if (a === 'fill') {
      st.plans[0].rows.forEach(r => {
        if ((r.type === 'equity' || r.type === 'retained') && S.costs.ke != null) r.cost = +S.costs.ke.toFixed(2);
        if (r.type === 'preference' && S.costs.kp != null) r.cost = +S.costs.kp.toFixed(2);
        if (r.type === 'debt' && S.costs.kd != null) { r.cost = +S.costs.kd.toFixed(2); r.bt = false; }
      });
      toast('Costs filled. Debt rows now use the after-tax Kd.', 'success');
    } else return;
    rr();
  });
  $('#wMode').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.mode = b.dataset.v; rr(); };
  $('#qPick').onchange = () => loadWQ($('#qPick').value);
  $('#resetBtn').onclick = () => { S.wc = WFRESH(); rr(); };
  $('#calcBtn').onclick = () => runCalc('result', computeWACC, () => { const q = WQ.find(x => x.n == WS().q); if (q && q.disc) $('#result').insertAdjacentHTML('beforeend', discBox(q.disc)); });
  if (S.pendingQ) { const n = S.pendingQ; S.pendingQ = null; loadWQ(n); }
}
function loadWQ(n) {
  const q = WQ.find(x => x.n == n);
  S.wc = q ? Object.assign(WFRESH(), clone(q.load), { q: q.n }) : Object.assign(WS(), { q: null });
  $('#view').innerHTML = pageWACC(); initWACC();
  if (q) $('#calcBtn').click();
}
function computeWACC() {
  const st = WS(), u = st.unit, amt = x => u === '₹' ? inr(x) : `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(x)} ${u.split(' ')[1]}`;
  const tests = st.tests.map((t, i) => ({ name: t.name || 'Project ' + (i + 1), ret: readNum(`T${i}_ret`, 'rate'), risk: t.risk }));
  let plans = [], out = '';
  if (st.mode === 'known') {
    const w = readNum('wknown', 'rate', { gt0: true });
    if (anyErr) return null;
    if (!tests.length) { toast('Add at least one project return to compare with the known WACC.', 'error'); anyErr = true; return null; }
    plans = [{ name: 'Given', wacc: w }];
    out += heroN('WACC (given)', pc(w), 'Hurdle rate for average-risk projects');
  } else {
    const needTax = st.plans.some(p => p.rows.some(r => r.type === 'debt' && r.bt));
    const T = needTax ? readNum('wtax', 'rate') : (String(st.tax).trim() === '' ? 0 : readNum('wtax', 'rate'));
    st.plans.forEach((pl, p) => {
      const rows = pl.rows.map((r, i) => ({ name: r.name || 'Source ' + (i + 1), type: r.type, amount: readNum(`W${p}_${i}_amount`, 'amount', { gt0: true }), cost: readNum(`W${p}_${i}_cost`, 'rate'), beforeTax: r.type === 'debt' && !!r.bt }));
      plans.push({ name: pl.name || 'Plan ' + (p + 1), rows });
    });
    if (anyErr) return null;
    const multi = plans.length > 1;
    plans.forEach(pl => {
      const R = F.waccTable(pl.rows, T); pl.wacc = R.wacc; pl.R = R;
      const steps = [`Total capital = ${R.rows.map(r => esc(r.name)).join(' + ')} = ${R.rows.map(r => amt(r.amount)).join(' + ')} = <b>${amt(R.total)}</b>`];
      R.rows.forEach(r => steps.push(`Weight of ${r.name} = ${amt(r.amount)} ÷ ${amt(R.total)} = <b>${wf(r.w)}</b> or ${+(r.w * 100).toFixed(2)}%`));
      R.rows.filter(r => r.type === 'debt').forEach(r => steps.push(r.beforeTax ? `After-tax cost of ${r.name} = ${pc(r.cost)} × (1 − ${f2(T / 100)}) = <b>${pc(r.after)}</b>` : `${r.name}: cost ${pc(r.cost)} is already after tax`));
      steps.push(`WACC = ${R.rows.map(r => ({ equity: '(We × Ke)', retained: '(Wr × Kr)', preference: '(Wp × Kp)', debt: '(Wd × Kd)' })[r.type]).join(' + ')}`, `WACC = ${R.rows.map(r => `(${wf(r.w)} × ${+r.after.toFixed(2)}%)`).join(' + ')}`, `WACC = ${R.rows.map(r => +r.weighted.toFixed(4) + '%').join(' + ')} = <b>${pc(R.wacc)}</b>`);
      const inner = (multi ? '' : heroN('Weighted Average Cost of Capital', pc(R.wacc), `on total capital of ${amt(R.total)}${T ? ' · tax ' + pc(T, 0) : ''}`)) +
        table(['Source', 'Type', 'Amount', 'Weight', 'Cost', 'After-tax cost', 'Weighted cost'], [
          ...R.rows.map(r => tr([r.name, `<span class="chip ${r.type === 'retained' ? 'equity' : r.type}">${r.type === 'retained' ? 'retained' : r.type}</span>`, amt(r.amount), wf(r.w), pc(r.cost), pc(r.after), pc(r.weighted)])),
          tr(['Total', '', amt(R.total), '1.0000', '', '', pc(R.wacc)], 'tot')]) +
        work(steps) +
        `<h3 style="margin:16px 0 8px">Capital structure</h3>${donut(R.rows.map((r, i) => ({ label: r.name, value: r.amount, color: ['#2563EB', '#60A5FA', '#1E3A8A', '#0F172A', '#94A3B8', '#3B82F6'][i % 6] })), 'Total capital', multi ? pc(R.wacc) : (u === '₹' ? sh(R.total) : amt(R.total)), amt)}
        <h3 style="margin:16px 0 4px">Contribution to WACC</h3><div class="stackbar">${R.rows.map((r, i) => `<div style="flex:${Math.max(r.weighted, 0.001)};background:${['#2563EB', '#60A5FA', '#1E3A8A', '#0F172A', '#94A3B8', '#3B82F6'][i % 6]}" data-tip="${esc(r.name)}: ${pc(r.weighted)} of ${pc(R.wacc)}">${r.weighted / R.wacc > .1 ? pc(r.weighted, 1) : ''}</div>`).join('')}</div>`;
      out += pblock(`${pl.name} — WACC ${pc(R.wacc)}`, inner, multi);
    });
    if (multi) {
      const best = plans.reduce((a, b) => b.wacc < a.wacc ? b : a);
      out = heroN('Lowest WACC', pc(best.wacc), best.name) + kpis(plans.map(p => [p.name, pc(p.wacc), null, 'Debt share ' + pc(p.R.rows.filter(r => r.type === 'debt').reduce((a, r) => a + r.w, 0) * 100, 0)])) +
        barChart({ labels: plans.map(p => p.name.length > 18 ? p.name.slice(0, 16) + '…' : p.name), series: [{ name: 'WACC', values: plans.map(p => p.wacc), colors: plans.map(p => p === best ? '#16A34A' : '#2563EB'), fmtTip: x => pc(x) }], fmt: x => x.toFixed(0) + '%', h: 220 }) + out;
    }
    S.wacc = plans[0].wacc;
  }
  if (tests.length) {
    const rows = [];
    plans.forEach(pl => tests.forEach(t => {
      const spread = t.ret - pl.wacc, ok = spread > 0;
      rows.push(tr([t.name + (plans.length > 1 ? ` <span class="note">vs ${esc(pl.name)}</span>` : ''), pc(t.ret), pc(pl.wacc), `<b style="color:${ok ? 'var(--ok)' : 'var(--err)'}">${spread >= 0 ? '+' : ''}${f2(spread)} pp</b>`, t.risk, ok ? '<span class="badge ok">Exceeds WACC</span>' : spread === 0 ? '<span class="badge warn">Equal</span>' : '<span class="badge bad">Below WACC</span>']));
    }));
    const hi = tests.filter(t => t.risk === 'high');
    out += `<h3 style="margin:20px 0 10px">Expected return vs WACC</h3>` + table(['Project', 'Expected return', 'WACC', 'Spread', 'Risk', 'Screen'], rows) +
      `<div class="alert warn" style="margin-top:12px">WACC is a first screen for <b>average-risk</b> projects. ${hi.length ? `<b>${hi.map(t => esc(t.name)).join(', ')}</b> ${hi.length > 1 ? 'are' : 'is'} high-risk, so ${hi.length > 1 ? 'they' : 'it'} should be judged against a higher, risk-adjusted rate. ` : ''}Confirm with NPV/IRR using actual cash flows before accepting.</div>`;
  }
  logCalc('WACC', st.mode === 'known' ? 'Return test' : 'WACC ' + pc(plans[0].wacc), '#/wacc');
  return out + (st.mode === 'calc' ? `<div class="btn-row"><a class="btn primary" href="#/npv">Use this WACC as the NPV discount rate →</a></div>` : '');
}
