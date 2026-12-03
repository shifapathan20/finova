/* FINOVA — Capital budgeting, one section per method:
   Payback · Discounted Payback · ARR · NPV · PI · IRR  (+ Practice Question Bank page).
   Discount factors are rounded to 4 decimals, as in the course formula sheet. */
'use strict';

const rateField = (st, id = 'rate', label = 'Discount rate / cost of capital') =>
  fx(st, id, label, { suf: '%', help: S.wacc ? `<button type="button" class="pill-btn" data-usewacc="${id}">Use WACC ${pc(S.wacc)}</button>` : 'Tip: calculate WACC first to reuse it here' });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-usewacc]'); if (!b || S.wacc == null) return;
  const el = $('#' + b.dataset.usewacc); el.value = S.wacc.toFixed(2); el.dispatchEvent(new Event('input', { bubbles: true }));
});
const cbFresh = (x = {}) => ({ v: {}, mode: null, q: null, projects: [newProj(0)], rows: [], ...x });
const rankNote = (arr, key, better, fmt, label) => {
  const s = [...arr].sort((a, b) => better === 'low' ? a[key] - b[key] : b[key] - a[key]);
  return s.map((x, i) => `${i + 1}. ${esc(x.name)} — ${fmt(x[key])}`).join(' · ');
};

/* ---------- shared cumulative tables ---------- */
function cumRows(p, k) {
  let cum = 0; const rows = [tr(['0', inr(-p.ii), '', inr(-p.ii)], 'first')];
  p.cfs.forEach((c, i) => { cum += c; rows.push(tr([i + 1, inr(c), inr(cum), inr(cum - p.ii)], i + 1 === k ? 'hl' : '')); });
  return table(['Year', 'Cash inflow', 'Cumulative inflow', 'Balance (cum − I.I)'], rows);
}
function pvRows(p, rate, k) {
  const T = F.pvTable(p.cfs, rate), rows = [tr(['0', inr(-p.ii), '1.0000', inr(-p.ii), inr(-p.ii)], 'first')];
  T.forEach(r => rows.push(tr([r.t, inr(r.cf), f4(r.df), inr(r.pv), inr(r.cum - p.ii)], r.t === k ? 'hl' : '')));
  return { T, html: table(['Year', 'Cash flow', `DF @ ${rate}%`, 'PV', 'Cumulative PV − I.I'], rows) };
}
function recoverySteps(d, ii, unit, names = ['cash inflow', 'cumulative inflows']) {
  if (d.pb === null) return [`Total ${names[1]} = ${inr(d.total)} which is less than the investment of ${inr(ii)} → <b>Not recovered</b> within the project life.`];
  return [`${names[1][0].toUpperCase() + names[1].slice(1)} first reach ${inr(ii)} during <b>Year ${d.k}</b>, so full years before recovery = ${d.k - 1}.`,
    `Unrecovered amount at the start of Year ${d.k} = ${inr(ii)} − ${inr(d.prev)} = ${inr(d.unrec)}`,
    `${unit} = ${d.k - 1} + ${inr(d.unrec)} ÷ ${inr(d.flow)} = ${d.k - 1} + ${f4(d.unrec / d.flow)} = <b>${f2(d.pb)} years</b> (≈ ${ym(d.pb)})`];
}

/* ======================================================= */
/*  1. PAYBACK PERIOD                                      */
/* ======================================================= */
SECS.payback = {
  id: 'payback', title: 'Payback Period', sub: 'How long it takes for undiscounted cash inflows to recover the initial investment.', icon: 'cb', btn: 'Calculate Payback', badge: 'Capital Budgeting · 1 of 6',
  fresh: cbFresh(), example: { projects: [PJ('Project A', 240000, [60000, 70000, 80000, 90000, 50000])] },
  form: st => projList(st) + '<hr class="s">' + fx(st, 'cut', 'Maximum acceptable payback (optional)', { suf: 'yrs', ph: 'e.g. 3' }),
  formulas: [['Equal inflows', 'Payback = Initial investment ÷ Annual cash inflow'], ['Uneven inflows', 'Payback = Full years before recovery + (Unrecovered investment at start of recovery year ÷ Cash inflow during recovery year)']],
  questions: [
    { n: 1, text: 'A company invests ₹1,50,000 in a machine that generates equal annual cash inflows of ₹30,000 for 8 years. Calculate the payback period.', load: { projects: [PJ('Machine', 150000, { cf: 30000, n: 8 })] } },
    { n: 2, text: 'ABC Ltd. invests ₹2,40,000. Expected inflows are Year 1 ₹60,000; Year 2 ₹70,000; Year 3 ₹80,000; Year 4 ₹90,000; Year 5 ₹50,000. Calculate the payback period.', load: { projects: [PJ('ABC Ltd.', 240000, [60000, 70000, 80000, 90000, 50000])] } },
    { n: 3, text: 'A project costs ₹3,60,000 and generates inflows of ₹90,000, ₹1,10,000, ₹1,20,000, ₹1,00,000 and ₹80,000 over five years. Determine the payback period.', load: { projects: [PJ('Project', 360000, [90000, 110000, 120000, 100000, 80000])] } },
    { n: 4, text: 'Two projects each require ₹2,00,000. Project A generates ₹50,000 annually for 6 years. Project B generates ₹80,000, ₹60,000, ₹40,000, ₹30,000 and ₹20,000 in Years 1–5. Calculate and compare their payback periods.', load: { projects: [PJ('Project A', 200000, { cf: 50000, n: 6 }), PJ('Project B', 200000, [80000, 60000, 40000, 30000, 20000])] } },
    { n: 5, text: 'A firm’s maximum acceptable payback is 3 years. Project P costs ₹1,80,000 and generates ₹50,000, ₹60,000, ₹70,000 and ₹80,000 in Years 1–4. Project Q costs ₹2,10,000 and generates ₹70,000 annually for 4 years. Calculate payback and identify which meets the criterion.', load: { v: { cut: 3 }, projects: [PJ('Project P', 180000, [50000, 60000, 70000, 80000]), PJ('Project Q', 210000, { cf: 70000, n: 4 })] } },
    { n: 6, text: 'A project costs ₹4,00,000 and generates ₹1,00,000, ₹1,20,000, ₹1,40,000 and ₹1,60,000 in Years 1–4. Calculate payback and state whether the full investment is recovered within the project life.', load: { projects: [PJ('Project', 400000, [100000, 120000, 140000, 160000])] } }
  ],
  compute(st) {
    const P = st.projects.map((_, i) => readProj(st, i)), cut = optNum('cut', 'time');
    if (anyErr) return null;
    const multi = P.length > 1;
    const R = P.map(p => {
      const life = p.cfs.length, d = F.paybackDetail(p.cfs, p.ii);
      let steps, tbl = '';
      if (p.even) {
        const raw = p.ii / p.cfs[0];
        steps = [`Payback = Initial investment ÷ Annual cash inflow = ${inr(p.ii)} ÷ ${inr(p.cfs[0])} = <b>${f2(raw)} years</b> (≈ ${ym(raw)})`];
        if (raw > life + 1e-9) steps.push(`This is longer than the ${life}-year life → the investment is <b>not recovered</b>.`);
        else if (multi || life <= 10) tbl = cumRows(p, Math.ceil(raw - 1e-9));
        d.pb = raw <= life + 1e-9 ? raw : null;
      } else { tbl = cumRows(p, d.k); steps = recoverySteps(d, p.ii, 'Payback'); }
      const meets = cut === null ? null : d.pb !== null && d.pb <= cut + 1e-9;
      const life2 = d.pb !== null ? `Recovered within the ${life}-year life` : `Not recovered within ${life} years`;
      if (meets !== null) steps.push(`Cut-off ${cut} years → ${meets ? '<b>meets</b>' : '<b>does not meet</b>'} the criterion.`);
      return { ...p, pb: d.pb, meets, life, inner: kpis([['Payback period', d.pb !== null ? f2(d.pb) + ' yrs' : 'Not recovered', meets, d.pb !== null ? ym(d.pb) : ''], ['Total inflows', inr(p.cfs.reduce((a, b) => a + b, 0)), null, life2], ['Project life', life + ' years']]) + tbl + work(steps) };
    });
    logCalc('Payback Period', R.map(r => r.pb !== null ? f2(r.pb) + ' yrs' : 'Not recovered').join(' / '), '#/payback');
    let head2 = '';
    if (multi) {
      const ok = R.filter(r => r.pb !== null), best = ok.length ? ok.reduce((a, b) => b.pb < a.pb ? b : a) : null;
      const tied = best ? ok.filter(r => Math.abs(r.pb - best.pb) < 1e-9).map(r => esc(r.name)).join(' & ') : '';
      head2 = heroN('Shortest payback', best ? f2(best.pb) + ' yrs' : '—', best ? tied + (tied.includes('&') ? ' (tie)' : '') : 'No project recovers its investment') +
        table(['Project', 'Investment', 'Payback', cut !== null ? `Within ${cut} yrs?` : 'Recovered?'], R.map(r => tr([esc(r.name), inr(r.ii), r.pb !== null ? f2(r.pb) + ' yrs' : 'Not recovered', cut !== null ? (r.meets ? '<span class="badge ok">✓ Yes</span>' : '<span class="badge bad">✕ No</span>') : (r.pb !== null ? 'Yes' : 'No')]))) +
        concl('ok', 'Comparison', `Ranking (shorter is better): ${rankNote(ok, 'pb', 'low', x => f2(x) + ' yrs')}.${cut !== null ? ` Meets the ${cut}-year criterion: <b>${R.filter(r => r.meets).map(r => esc(r.name)).join(', ') || 'none'}</b>.` : ''} Note: payback ignores cash flows after recovery and the time value of money.`);
    } else {
      const r = R[0];
      head2 = heroN('Payback Period', r.pb !== null ? f2(r.pb) + ' years' : 'Not recovered', r.pb !== null ? `≈ ${ym(r.pb)} · recovered within the ${r.life}-year life` : `Investment not recovered within ${r.life} years`);
    }
    return head2 + R.map(r => pblock(esc(r.name), r.inner, multi)).join('');
  }
};

/* ======================================================= */
/*  2. DISCOUNTED PAYBACK PERIOD                           */
/* ======================================================= */
SECS['discounted-payback'] = {
  id: 'discounted-payback', title: 'Discounted Payback Period', sub: 'Payback using present values — discount each year’s cash flow first, then accumulate.', icon: 'cb', btn: 'Calculate Discounted Payback', badge: 'Capital Budgeting · 2 of 6',
  fresh: cbFresh(), example: { v: { rate: 10 }, projects: [PJ('Machine', 200000, [80000, 70000, 60000, 50000])] },
  form: st => `<div class="row2">${rateField(st)}${fx(st, 'cut', 'Discounted payback cut-off (optional)', { suf: 'yrs' })}</div><div class="field"><label for="dfm">Discount factor to 4 decimals</label><div class="inp"><select id="dfm"><option value="round" ${st.v.dfm !== 'trunc' ? 'selected' : ''}>Rounded (1/1.1 = 0.9091, as in PV tables)</option><option value="trunc" ${st.v.dfm === 'trunc' ? 'selected' : ''}>Cut off / truncated (1/1.1 = 0.9090)</option></select></div></div>` + projList(st),
  formulas: [['Discounting factor', 'DF = 1 ÷ (1 + r)ⁿ   (4 decimals)'], ['Discounted cash flow', 'PV = Cash flow × Discounting factor'], ['Discounted payback', 'DPB = Full years + (Initial investment − Cumulative DCF before recovery year) ÷ DCF of recovery year']],
  notes: 'If cumulative discounted cash flows never reach the investment, the answer is “Not recovered”.',
  questions: [
    { n: 37, text: '(Class notes) The initial investment is ₹12,00,000 and the discount rate is 10%. Cash flows: Year 1 ₹3,00,000; Year 2 ₹3,50,000; Year 3 ₹5,00,000; Year 4 ₹6,00,000. Find the discounted payback period.', load: { v: { rate: 10, dfm: 'trunc' }, projects: [PJ('Option B', 1200000, [300000, 350000, 500000, 600000])] } },
    { n: 7, text: 'A project requires ₹1,50,000 and generates equal annual inflows of ₹50,000 for 5 years. Cost of capital is 10%. Calculate discounted payback.', load: { v: { rate: 10 }, projects: [PJ('Project', 150000, { cf: 50000, n: 5 })] } },
    { n: 8, text: 'A machine costs ₹2,00,000 and generates ₹80,000, ₹70,000, ₹60,000 and ₹50,000 over four years. At 10%, calculate discounted payback.', load: { v: { rate: 10 }, projects: [PJ('Machine', 200000, [80000, 70000, 60000, 50000])] } },
    { n: 9, text: 'A project costs ₹3,00,000 and generates ₹1,00,000 annually for 5 years. Required return is 12%. Calculate discounted payback and determine whether recovery occurs within five years.', load: { v: { rate: 12 }, projects: [PJ('Project', 300000, { cf: 100000, n: 5 })] } },
    { n: 10, text: 'Project A costs ₹2,50,000 and generates ₹1,00,000 annually for four years. Project B costs ₹2,50,000 and generates ₹60,000, ₹90,000, ₹1,10,000 and ₹1,20,000 in Years 1–4. At 10%, calculate and compare discounted payback.', load: { v: { rate: 10 }, projects: [PJ('Project A', 250000, { cf: 100000, n: 4 }), PJ('Project B', 250000, [60000, 90000, 110000, 120000])] } },
    { n: 11, text: 'A project requires ₹4,00,000 and generates ₹1,20,000, ₹1,40,000, ₹1,60,000 and ₹1,80,000 over four years. Calculate discounted payback at 15%.', load: { v: { rate: 15 }, projects: [PJ('Project', 400000, [120000, 140000, 160000, 180000])] } },
    { n: 12, text: 'A company has a discounted payback cut-off of 3 years. Project X costs ₹2,00,000 and generates ₹90,000 annually for 4 years. Project Y costs ₹2,00,000 and generates ₹50,000, ₹80,000, ₹1,00,000 and ₹1,10,000 in Years 1–4. At 10%, identify which meets the cut-off.', load: { v: { rate: 10, cut: 3 }, projects: [PJ('Project X', 200000, { cf: 90000, n: 4 }), PJ('Project Y', 200000, [50000, 80000, 100000, 110000])] } }
  ],
  compute(st) {
    const rate = readNum('rate', 'rate', { max: 100 }), cut = optNum('cut', 'time'), P = st.projects.map((_, i) => readProj(st, i));
    if (anyErr) return null;
    const multi = P.length > 1;
    const trunc = st.v.dfm === 'trunc';
    const dfOf = t => { const x = 1 / Math.pow(1 + rate / 100, t); return trunc ? Math.floor(x * 1e4) / 1e4 : F.r4(x); };
    const base = f2(1 + rate / 100).replace(/0+$/, '').replace(/\.$/, '');
    const R = P.map(p => {
      let cum = 0;
      const T = p.cfs.map((c, i) => { const df = dfOf(i + 1), pv = c * df; cum += pv; return { t: i + 1, cf: c, df, pv, cum }; });
      const d = F.paybackDetail(T.map(r => r.pv), p.ii), totalPV = cum;
      const html = table(['Year', 'Cash flow', 'Discounting factor', 'DCF (PV) = CF × DF', 'Cumulative DCF'],
        T.map(r => tr([r.t, inr(r.cf), `1 / (${base})<sup>${r.t}</sup> = <b>${f4(r.df)}</b>`, `${inr(r.cf)} × ${f4(r.df)} = <b>${inr(r.pv)}</b>`, `<b>${inr(r.cum)}</b>`], r.t === d.k ? 'hl' : '')));
      const steps = [`Initial investment = <b>${inr(p.ii)}</b>, discount rate r = ${rate}%`,
        `Discounting factor = 1 / (1 + r)<sup>n</sup> = 1 / (1 + ${rate / 100})<sup>n</sup> = 1 / (${base})<sup>n</sup> — ${trunc ? 'cut off' : 'rounded'} to 4 decimals`,
        `Discounted cash flow (PV) = Cash flow × Discounting factor; then add them up year by year (cumulative)`];
      if (d.pb === null) steps.push(`Total cumulative DCF = ${inr(totalPV)}, which is less than ${inr(p.ii)} → <b>Not recovered</b> within ${p.cfs.length} years.`);
      else {
        steps.push(`Cumulative DCF crosses ${inr(p.ii)} in <b>Year ${d.k}</b> → full years = ${d.k - 1}`);
        steps.push(`Discounted payback = Full years + (Initial investment − Cumulative DCF of Year ${d.k - 1}) ÷ DCF of Year ${d.k}`);
        steps.push(`= ${d.k - 1} + (${inr(p.ii)} − ${inr(d.prev)}) ÷ ${inr(d.flow)}`);
        steps.push(`= ${d.k - 1} + ${inr(d.unrec)} ÷ ${inr(d.flow)}`);
        steps.push(`= ${d.k - 1} + ${f2(d.unrec / d.flow)} = <b>${f2(d.pb)} years</b> (≈ ${ym(d.pb)})`);
      }
      const meets = cut === null ? null : d.pb !== null && d.pb <= cut + 1e-9;
      if (meets !== null) steps.push(`Cut-off ${cut} years → ${meets ? '<b>meets</b>' : '<b>does not meet</b>'} the criterion.`);
      const simple = F.paybackDetail(p.cfs, p.ii).pb;
      return { ...p, pb: d.pb, meets, inner: kpis([['Discounted payback', d.pb !== null ? f2(d.pb) + ' yrs' : 'Not recovered', meets, d.pb !== null ? ym(d.pb) : `within ${p.cfs.length} years`], ['Simple payback', simple !== null ? f2(simple) + ' yrs' : 'Not recovered', null, 'for comparison'], ['Total discounted cash flow', inr(totalPV), null, 'NPV ' + inr(totalPV - p.ii)]]) + html + work(steps) };
    });
    logCalc('Discounted Payback', R.map(r => r.pb !== null ? f2(r.pb) + ' yrs' : 'Not recovered').join(' / '), '#/discounted-payback');
    let top;
    if (multi) {
      const ok = R.filter(r => r.pb !== null), best = ok.length ? ok.reduce((a, b) => b.pb < a.pb ? b : a) : null;
      top = heroN('Shortest discounted payback', best ? f2(best.pb) + ' yrs' : '—', best ? `${esc(best.name)} · at ${pc(rate)}` : 'No project recovers its investment') +
        table(['Project', 'Investment', 'Discounted payback', cut !== null ? `Within ${cut} yrs?` : 'Recovered?'], R.map(r => tr([esc(r.name), inr(r.ii), r.pb !== null ? f2(r.pb) + ' yrs' : 'Not recovered', cut !== null ? (r.meets ? '<span class="badge ok">✓ Yes</span>' : '<span class="badge bad">✕ No</span>') : (r.pb !== null ? 'Yes' : 'No')]))) +
        concl('ok', 'Comparison', `Ranking (shorter is better): ${rankNote(ok, 'pb', 'low', x => f2(x) + ' yrs') || 'none recovered'}.${cut !== null ? ` Meets the ${cut}-year cut-off: <b>${R.filter(r => r.meets).map(r => esc(r.name)).join(', ') || 'none'}</b>.` : ''}`);
    } else top = heroN('Discounted Payback Period', R[0].pb !== null ? f2(R[0].pb) + ' years' : 'Not recovered', R[0].pb !== null ? `≈ ${ym(R[0].pb)} at ${pc(rate)} — recovered within the project life` : `Not recovered within ${R[0].cfs.length} years at ${pc(rate)}`);
    return top + R.map(r => pblock(esc(r.name), r.inner, multi)).join('');
  }
};

/* ======================================================= */
/*  3. ACCOUNTING RATE OF RETURN                           */
/* ======================================================= */
const ARR_O = {
  avg: { scrap: true, noFlows: true, extra: [['avg', 'Average annual profit after depreciation', { pre: '₹' }]] },
  yearly: { scrap: true, forceUneven: true, flowLabel: 'Profit after depreciation' },
  cash: { scrap: true, flowLabel: 'Cash inflow' },
  required: { scrap: true, noFlows: true }
};
SECS.arr = {
  id: 'arr', title: 'Accounting Rate of Return (ARR)', sub: 'Average annual accounting profit (after depreciation) as a percentage of average investment.', icon: 'cb', btn: 'Calculate ARR', badge: 'Capital Budgeting · 3 of 6',
  modes: [['avg', 'Average profit given'], ['yearly', 'Year-wise profits'], ['cash', 'From cash inflows'], ['required', 'Minimum profit for target ARR']],
  fresh: cbFresh({ mode: 'avg' }), example: { mode: 'avg', projects: [PJ('Machine', 200000, null, { scrap: 20000, avg: 36000 })] },
  form: st => {
    const tgt = fx(st, 'target', st.mode === 'required' ? 'Required ARR' : 'Target / required ARR (optional)', { suf: '%' });
    const note = st.mode === 'cash' ? '<p class="note mb">Depreciation (straight-line) = (Cost − Scrap) ÷ Life is deducted from each year’s cash inflow to get accounting profit.</p>' : '';
    return note + projList(st, ARR_O[st.mode]) + '<hr class="s">' + tgt;
  },
  formulas: [['ARR', 'ARR = (Average annual accounting profit ÷ Average investment) × 100'], ['Average investment', 'Average investment = (Initial investment + Scrap / residual value) ÷ 2'], ['Depreciation (SLM)', 'Depreciation = (Cost − Scrap) ÷ Useful life   ·   Profit = Cash inflow − Depreciation'], ['Minimum profit', 'Required average profit = Target ARR × Average investment']],
  questions: [
    { n: 13, text: 'A machine costs ₹2,00,000, has a useful life of 5 years and scrap value of ₹20,000. Average annual accounting profit after depreciation is ₹36,000. Calculate ARR using average investment.', load: { mode: 'avg', projects: [PJ('Machine', 200000, null, { scrap: 20000, avg: 36000 })] } },
    { n: 14, text: 'Project A requires ₹3,00,000, scrap value ₹30,000 and average annual profit ₹54,000. Project B requires ₹2,50,000, scrap value ₹10,000 and average annual profit ₹48,000. Calculate and rank ARR.', load: { mode: 'avg', projects: [PJ('Project A', 300000, null, { scrap: 30000, avg: 54000 }), PJ('Project B', 250000, null, { scrap: 10000, avg: 48000 })] } },
    { n: 15, text: 'Equipment costs ₹5,00,000, has a 5-year life and scrap value ₹50,000. Average annual accounting profit after depreciation is ₹90,000. Calculate ARR and comment if target ARR is 20%.', load: { mode: 'avg', v: { target: 20 }, projects: [PJ('Equipment', 500000, null, { scrap: 50000, avg: 90000 })] } },
    { n: 16, text: 'A project costs ₹4,00,000 and has residual value ₹40,000 after 6 years. Profits after depreciation are Year 1 ₹45,000; Year 2 ₹55,000; Year 3 ₹65,000; Year 4 ₹70,000; Year 5 ₹75,000; Year 6 ₹80,000. Calculate average annual profit, average investment and ARR.', load: { mode: 'yearly', projects: [PJ('Project', 400000, [45000, 55000, 65000, 70000, 75000, 80000], { scrap: 40000 })] } },
    { n: 17, text: 'Machine P costs ₹3,60,000, scrap value ₹60,000 and average annual profit ₹72,000. Machine Q costs ₹4,00,000, scrap value ₹40,000 and average annual profit ₹84,000. Calculate ARR and advise which is preferable on ARR grounds.', load: { mode: 'avg', projects: [PJ('Machine P', 360000, null, { scrap: 60000, avg: 72000 }), PJ('Machine Q', 400000, null, { scrap: 40000, avg: 84000 })] } },
    { n: 18, text: 'A project costs ₹6,00,000, has scrap value ₹60,000 and a 5-year life. Management requires ARR of at least 18%. Calculate the minimum average annual accounting profit required.', load: { mode: 'required', v: { target: 18 }, projects: [PJ('Project', 600000, null, { scrap: 60000 })] } }
  ],
  compute(st) {
    const o = ARR_O[st.mode], P = st.projects.map((_, i) => readProj(st, i, o));
    const avgs = st.mode === 'avg' ? st.projects.map((_, i) => readNum(`P${i}_avg`, 'any')) : [];
    const target = st.mode === 'required' ? readNum('target', 'rate', { gt0: true, max: 1000 }) : optNum('target', 'rate', { max: 1000 });
    if (anyErr) return null;
    const multi = P.length > 1;
    const R = P.map((p, i) => {
      const ai = (p.ii + p.scrap) / 2, steps = [`Average investment = (${inr(p.ii)} + ${inr(p.scrap)}) ÷ 2 = <b>${inr(ai)}</b>`];
      if (st.mode === 'required') {
        const need = target / 100 * ai;
        steps.push(`Minimum average annual profit = ${pc(target, 2)} × ${inr(ai)} = <b>${inr2(need)}</b>`);
        return { ...p, ai, need, inner: kpis([['Minimum average profit', inr2(need), null, `for ARR of ${pc(target)}`], ['Average investment', inr(ai)]]) + work(steps) };
      }
      let avg, tbl = '';
      if (st.mode === 'avg') avg = avgs[i];
      else if (st.mode === 'yearly') {
        const tot = p.cfs.reduce((a, b) => a + b, 0); avg = tot / p.cfs.length;
        tbl = table(['Year', 'Profit after depreciation'], [...p.cfs.map((c, j) => tr([j + 1, inr(c)])), tr(['Total', inr(tot)], 'tot')]);
        steps.unshift(`Average annual profit = Total profit ÷ Years = ${inr(tot)} ÷ ${p.cfs.length} = <b>${inr2(avg)}</b>`);
      } else {
        const n = p.cfs.length, dep = (p.ii - p.scrap) / n, prof = p.cfs.map(c => c - dep), tot = prof.reduce((a, b) => a + b, 0); avg = tot / n;
        tbl = table(['Year', 'Cash inflow', 'Depreciation', 'Accounting profit'], [...p.cfs.map((c, j) => tr([j + 1, inr(c), inr(dep), inr(prof[j])])), tr(['Total', inr(p.cfs.reduce((a, b) => a + b, 0)), inr(dep * n), inr(tot)], 'tot')]);
        steps.unshift(`Depreciation = (${inr(p.ii)} − ${inr(p.scrap)}) ÷ ${n} = ${inr2(dep)} per year`, `Average annual profit = ${inr(tot)} ÷ ${n} = <b>${inr2(avg)}</b>`);
      }
      const arr = avg / ai * 100;
      steps.push(`ARR = ${inr2(avg)} ÷ ${inr(ai)} × 100 = <b>${pc(arr)}</b>`);
      const ok = target === null ? null : arr >= target;
      if (ok !== null) steps.push(`Target ARR ${pc(target, 1)} → ${ok ? '<b>accept</b> (ARR is at or above target)' : '<b>reject</b> (ARR is below target)'}`);
      return { ...p, ai, avg, arr, ok, inner: kpis([['ARR', pc(arr), ok], ['Average annual profit', inr2(avg)], ['Average investment', inr(ai)]]) + tbl + work(steps) };
    });
    logCalc('ARR', st.mode === 'required' ? 'Min profit ' + inr(R[0].need) : R.map(r => pc(r.arr)).join(' / '), '#/arr');
    let top;
    if (st.mode === 'required') top = heroN('Minimum average annual profit', inr2(R[0].need), `to earn ${pc(target)} on average investment of ${inr(R[0].ai)}`);
    else if (multi) {
      const best = R.reduce((a, b) => b.arr > a.arr ? b : a);
      top = heroN('Highest ARR', pc(best.arr), esc(best.name)) + table(['Rank', 'Project', 'Avg profit', 'Avg investment', 'ARR'], [...R].sort((a, b) => b.arr - a.arr).map((r, i) => tr([i + 1, esc(r.name), inr2(r.avg), inr(r.ai), `<b>${pc(r.arr)}</b>`], i === 0 ? 'last' : ''))) +
        concl('ok', 'Recommendation', `On ARR grounds, <b>${esc(best.name)}</b> is preferable. Remember ARR uses accounting profit and ignores the time value of money.`);
    } else top = heroN('Accounting Rate of Return', pc(R[0].arr), R[0].ok === null ? 'on average investment' : R[0].ok ? `Meets the ${pc(target, 1)} target — accept` : `Below the ${pc(target, 1)} target — reject`);
    return top + R.map(r => pblock(esc(r.name), r.inner, multi)).join('');
  }
};

/* ======================================================= */
/*  4. NET PRESENT VALUE                                   */
/* ======================================================= */
function npvProfile(p, rate) {
  const ex = F.irrExact(p.cfs, p.ii), maxR = Math.max(30, Math.ceil(((ex ?? 0.2) * 100 * 1.6) / 5) * 5), xs = [];
  for (let x = 0; x <= maxR; x += 5) xs.push(x);
  return lineChart({ labels: xs.map(x => x + '%'), series: [{ name: 'NPV', values: xs.map(x => F.npvAt(x / 100, p.cfs, p.ii)), color: '#0F172A' }], xTitle: 'Discount rate', tipX: l => 'At ' + l });
}
function npvOf(p, rate) {
  const steps = []; let pvIn, tbl;
  if (p.even) {
    const af = F.annuity4(rate, p.cfs.length); pvIn = p.cfs[0] * af;
    steps.push(`PV annuity factor at ${rate}% for ${p.cfs.length} years = [1 − (1 + ${rate / 100})^−${p.cfs.length}] ÷ ${rate / 100} = <b>${f4(af)}</b>`);
    steps.push(`PV of inflows = ${inr(p.cfs[0])} × ${f4(af)} = <b>${inr2(pvIn)}</b>`);
    tbl = pvRows(p, rate).html;
  } else {
    const r = pvRows(p, rate); tbl = r.html; pvIn = r.T.reduce((a, x) => a + x.pv, 0);
    steps.push(`PV of each year = Cash flow × DF @ ${rate}% (table). Total PV of inflows = <b>${inr2(pvIn)}</b>`);
  }
  const npv = pvIn - p.ii;
  steps.push(`NPV = ${inr2(pvIn)} − ${inr(p.ii)} = <b>${inr2(npv)}</b>`);
  steps.push(npv > 0 ? 'NPV > 0 → <b>Accept</b>' : npv < 0 ? 'NPV < 0 → <b>Reject</b>' : 'NPV = 0 → <b>Indifferent</b>');
  return { pvIn, npv, pi: pvIn / p.ii, steps, tbl };
}
SECS.npv = {
  id: 'npv', title: 'Net Present Value (NPV)', sub: 'Present value of all cash inflows minus the initial investment.', icon: 'cb', btn: 'Calculate NPV', badge: 'Capital Budgeting · 4 of 6',
  fresh: cbFresh(), example: { v: { rate: 12 }, projects: [PJ('Machine', 150000, [50000, 60000, 70000, 80000])] },
  form: st => rateField(st) + projList(st),
  formulas: [['NPV', 'NPV = Total present value of cash inflows − Initial investment'], ['PV of Year-t cash flow', 'PV = Cash flow in Year t ÷ (1 + r)^t'], ['Equal inflows', 'PV of inflows = Annual cash inflow × PV annuity factor'], ['Decision', 'Accept if NPV > 0 · Reject if NPV < 0 · Indifferent if NPV = 0']],
  questions: [
    { n: 19, text: 'A project costs ₹1,00,000 and generates equal annual inflows of ₹30,000 for 5 years. Discount rate is 10%. Calculate NPV using the annuity factor.', load: { v: { rate: 10 }, projects: [PJ('Project', 100000, { cf: 30000, n: 5 })] } },
    { n: 20, text: 'A machine requires ₹1,50,000 and generates ₹50,000, ₹60,000, ₹70,000 and ₹80,000 in Years 1–4. Calculate NPV at 12%.', load: { v: { rate: 12 }, projects: [PJ('Machine', 150000, [50000, 60000, 70000, 80000])] } },
    { n: 21, text: 'A project costs ₹2,00,000 and generates annual inflows of ₹45,000 for 5 years. Required return is 12%. Calculate NPV and recommend acceptance or rejection.', load: { v: { rate: 12 }, projects: [PJ('Project', 200000, { cf: 45000, n: 5 })] } },
    { n: 22, text: 'A project requires ₹2,50,000 and generates ₹80,000, ₹90,000, ₹1,00,000 and ₹1,10,000 in Years 1–4. Calculate NPV at 10%.', load: { v: { rate: 10 }, projects: [PJ('Project', 250000, [80000, 90000, 100000, 110000])] } },
    { n: 23, text: 'Project A requires ₹3,00,000 and generates ₹1,00,000 annually for 4 years. Project B requires ₹3,00,000 and generates ₹60,000, ₹90,000, ₹1,20,000 and ₹1,50,000 in Years 1–4. At 10%, calculate NPV and recommend one if mutually exclusive.', load: { v: { rate: 10 }, projects: [PJ('Project A', 300000, { cf: 100000, n: 4 }), PJ('Project B', 300000, [60000, 90000, 120000, 150000])] } },
    { n: 24, text: 'A project requires ₹5,00,000 and generates ₹1,50,000, ₹1,60,000, ₹1,70,000, ₹1,80,000 and ₹1,90,000 over five years. Cost of capital is 12%. Calculate and interpret NPV.', load: { v: { rate: 12 }, projects: [PJ('Project', 500000, [150000, 160000, 170000, 180000, 190000])] },
      disc: ['A positive NPV means the project earns more than the 12% cost of capital and adds that amount (in today’s rupees) to shareholder wealth.'] }
  ],
  compute(st) {
    const rate = readNum('rate', 'rate', { max: 100 }), P = st.projects.map((_, i) => readProj(st, i));
    if (anyErr) return null;
    const multi = P.length > 1;
    const R = P.map(p => { const o = npvOf(p, rate); return { ...p, ...o, inner: kpis([['NPV', inr2(o.npv), o.npv > 0], ['PV of inflows', inr2(o.pvIn)], ['Profitability Index', f2(o.pi), o.pi > 1]]) + o.tbl + work(o.steps) }; });
    logCalc('NPV', R.map(r => inr(r.npv)).join(' / '), '#/npv');
    let top;
    if (multi) {
      const best = R.reduce((a, b) => b.npv > a.npv ? b : a);
      top = heroN('Highest NPV', inr2(best.npv), `${esc(best.name)} · at ${pc(rate)}`) +
        table(['Project', 'Investment', 'PV of inflows', 'NPV', 'PI', 'Decision'], R.map(r => tr([esc(r.name), inr(r.ii), inr2(r.pvIn), `<b>${inr2(r.npv)}</b>`, f2(r.pi), r.npv > 0 ? '<span class="badge ok">Accept</span>' : '<span class="badge bad">Reject</span>'], r === best ? 'last' : ''))) +
        concl(best.npv > 0 ? 'ok' : 'bad', 'If mutually exclusive', best.npv > 0 ? `Choose <b>${esc(best.name)}</b> — it adds the most value (${inr2(best.npv)}).` : 'No project has a positive NPV — reject all.') +
        `<h3 style="margin:18px 0 4px">NPV comparison</h3>${barChart({ labels: R.map(r => r.name), series: [{ name: 'NPV', values: R.map(r => Math.max(r.npv, 0)), colors: R.map(r => r === best ? '#16A34A' : '#2563EB'), fmtTip: inr2 }], h: 220 })}`;
    } else top = heroN('Net Present Value', inr2(R[0].npv), R[0].npv > 0 ? `Positive at ${pc(rate)} → Accept` : R[0].npv < 0 ? `Negative at ${pc(rate)} → Reject` : 'Zero → Indifferent') + `<h3 style="margin:4px 0">NPV profile</h3>${npvProfile(R[0], rate)}`;
    return top + R.map(r => pblock(esc(r.name), r.inner, multi)).join('');
  }
};

/* ======================================================= */
/*  5. PROFITABILITY INDEX                                 */
/* ======================================================= */
const PI_COLS = {
  pv: [['ii', 'Initial investment', { pre: '₹' }], ['pv', 'PV of cash inflows', { pre: '₹' }]],
  fromPI: [['ii', 'Initial investment', { pre: '₹' }], ['pi', 'Profitability Index', { ph: '1.18' }]],
  fromNPV: [['ii', 'Initial investment', { pre: '₹' }], ['npv', 'NPV', { pre: '₹' }]],
  ration: [['ii', 'Cost', { pre: '₹' }], ['pv', 'PV of cash inflows', { pre: '₹' }]]
};
const piRow = (i) => ({ name: 'Project ' + 'ABCDEFGHIJ'[i], ii: '', pv: '', pi: '', npv: '' });
SECS.pi = {
  id: 'pi', title: 'Profitability Index (PI)', sub: 'Present value of inflows per rupee invested — useful for ranking under capital rationing.', icon: 'cb', btn: 'Calculate PI', badge: 'Capital Budgeting · 5 of 6',
  modes: [['pv', 'PV of inflows given'], ['flows', 'From cash flows'], ['fromPI', 'PI given → PV & NPV'], ['fromNPV', 'NPV given → PI'], ['ration', 'Capital rationing']],
  fresh: cbFresh({ mode: 'pv', rows: [piRow(0)] }), newRow: i => piRow(i),
  onMode: st => { if (!st.rows.length) st.rows = [piRow(0)]; },
  example: { mode: 'pv', rows: [{ name: 'Project', ii: 100000, pv: 125000 }] },
  form: st => st.mode === 'flows' ? rateField(st) + projList(st) : (st.mode === 'ration' ? fx(st, 'budget', 'Capital budget available', { pre: '₹' }) : '') + rowList(st, PI_COLS[st.mode]),
  formulas: [['PI', 'PI = Present value of cash inflows ÷ Initial investment'], ['Using NPV', 'PI = 1 + (NPV ÷ Initial investment)'], ['Decision', 'Accept if PI > 1 · Reject if PI < 1 · Indifferent if PI = 1'], ['Capital rationing', 'Rank by PI, then choose the combination of projects within the budget that maximises total NPV']],
  questions: [
    { n: 25, text: 'PV of expected cash inflows is ₹1,25,000 and initial investment is ₹1,00,000. Calculate PI and state the decision.', load: { mode: 'pv', rows: [{ name: 'Project', ii: 100000, pv: 125000 }] } },
    { n: 26, text: 'A project requires ₹2,40,000 and PV of future inflows is ₹2,76,000. Calculate PI and NPV and comment on acceptance.', load: { mode: 'pv', rows: [{ name: 'Project', ii: 240000, pv: 276000 }] } },
    { n: 27, text: 'Project A requires ₹1,50,000 and has PV of inflows ₹1,95,000. Project B requires ₹2,00,000 and has PV of inflows ₹2,50,000. Calculate and rank their PI.', load: { mode: 'pv', rows: [{ name: 'Project A', ii: 150000, pv: 195000 }, { name: 'Project B', ii: 200000, pv: 250000 }] } },
    { n: 28, text: 'A firm has a capital budget of ₹3,00,000. Project P costs ₹1,00,000 with PV inflows ₹1,30,000; Q costs ₹1,50,000 with PV inflows ₹1,80,000; R costs ₹2,00,000 with PV inflows ₹2,50,000. Calculate PI and identify the combination of independent projects that maximises total NPV within the budget.', load: { mode: 'ration', v: { budget: 300000 }, rows: [{ name: 'Project P', ii: 100000, pv: 130000 }, { name: 'Project Q', ii: 150000, pv: 180000 }, { name: 'Project R', ii: 200000, pv: 250000 }] } },
    { n: 29, text: 'A project requires ₹4,00,000 and has PI of 1.18. Calculate PV of cash inflows and NPV.', load: { mode: 'fromPI', rows: [{ name: 'Project', ii: 400000, pi: 1.18 }] } },
    { n: 30, text: 'Project X has initial investment ₹2,00,000 and NPV ₹40,000. Project Y has initial investment ₹4,00,000 and NPV ₹68,000. Calculate PI and discuss whether the higher-PI project must always be selected when projects are mutually exclusive.', load: { mode: 'fromNPV', rows: [{ name: 'Project X', ii: 200000, npv: 40000 }, { name: 'Project Y', ii: 400000, npv: 68000 }] },
      disc: ['Project X has the higher PI (1.20 vs 1.17) but Project Y has the higher NPV (₹68,000 vs ₹40,000).', 'For mutually exclusive projects of different sizes, PI and NPV can conflict. NPV measures the absolute increase in wealth, so Y should normally be chosen if funds are not limited.', 'The higher-PI project is preferred only when capital is rationed and the money saved could be invested elsewhere at a positive NPV.'] }
  ],
  compute(st) {
    const dec = pi => pi > 1 ? '<span class="badge ok">Accept</span>' : pi < 1 ? '<span class="badge bad">Reject</span>' : '<span class="badge warn">Indifferent</span>';
    if (st.mode === 'flows') {
      const rate = readNum('rate', 'rate', { max: 100 }), P = st.projects.map((_, i) => readProj(st, i));
      if (anyErr) return null;
      const R = P.map(p => { const o = npvOf(p, rate); o.steps.splice(-1, 1, `PI = ${inr2(o.pvIn)} ÷ ${inr(p.ii)} = <b>${f2(o.pi)}</b> → ${o.pi > 1 ? 'Accept' : o.pi < 1 ? 'Reject' : 'Indifferent'}`); return { ...p, ...o }; });
      logCalc('Profitability Index', R.map(r => 'PI ' + f2(r.pi)).join(' / '), '#/pi');
      const multi = R.length > 1;
      return (multi ? heroN('Highest PI', f2(R.reduce((a, b) => b.pi > a.pi ? b : a).pi), esc(R.reduce((a, b) => b.pi > a.pi ? b : a).name)) : heroN('Profitability Index', f2(R[0].pi), R[0].pi > 1 ? 'PI > 1 → Accept' : 'PI ≤ 1 → Reject')) +
        R.map(r => pblock(esc(r.name), kpis([['PI', f2(r.pi), r.pi > 1], ['PV of inflows', inr2(r.pvIn)], ['NPV', inr2(r.npv), r.npv > 0]]) + r.tbl + work(r.steps), multi)).join('');
    }
    const rows = st.rows.map((r, i) => {
      const o = { name: r.name || 'Project ' + (i + 1), ii: readNum(`R${i}_ii`, 'amount', { gt0: true }) };
      if (st.mode === 'pv' || st.mode === 'ration') o.pv = readNum(`R${i}_pv`, 'amount');
      if (st.mode === 'fromPI') o.pi = readNum(`R${i}_pi`, 'any');
      if (st.mode === 'fromNPV') o.npv = readNum(`R${i}_npv`, 'any');
      return o;
    });
    const budget = st.mode === 'ration' ? readNum('budget', 'amount', { gt0: true }) : 0;
    if (anyErr) return null;
    const steps = [];
    rows.forEach(r => {
      if (st.mode === 'pv' || st.mode === 'ration') { r.pi = r.pv / r.ii; r.npv = r.pv - r.ii; steps.push(`${esc(r.name)}: PI = ${inr(r.pv)} ÷ ${inr(r.ii)} = <b>${f2(r.pi)}</b>; NPV = ${inr(r.pv)} − ${inr(r.ii)} = ${inr(r.npv)}`); }
      if (st.mode === 'fromPI') { r.pv = r.pi * r.ii; r.npv = r.pv - r.ii; steps.push(`${esc(r.name)}: PV of inflows = PI × Investment = ${r.pi} × ${inr(r.ii)} = <b>${inr(r.pv)}</b>; NPV = ${inr(r.pv)} − ${inr(r.ii)} = <b>${inr(r.npv)}</b>`); }
      if (st.mode === 'fromNPV') { r.pi = 1 + r.npv / r.ii; r.pv = r.ii + r.npv; steps.push(`${esc(r.name)}: PI = 1 + (${inr(r.npv)} ÷ ${inr(r.ii)}) = 1 + ${f4(r.npv / r.ii)} = <b>${f2(r.pi)}</b>`); }
    });
    const ranked = [...rows].sort((a, b) => b.pi - a.pi);
    const tbl = table(['Rank (by PI)', 'Project', 'Investment', 'PV of inflows', 'NPV', 'PI', 'Decision'], ranked.map((r, i) => tr([i + 1, esc(r.name), inr(r.ii), inr(r.pv), inr(r.npv), `<b>${f2(r.pi)}</b>`, dec(r.pi)])));
    logCalc('Profitability Index', rows.map(r => 'PI ' + f2(r.pi)).join(' / '), '#/pi');
    if (st.mode === 'ration') {
      const cand = rows.filter(r => r.pi > 1).map(r => ({ name: r.name, cost: r.ii, pv: r.pv }));
      const combos = F.bestCombo(cand, budget), best = combos[0];
      let used = 0; const greedy = [];
      ranked.filter(r => r.pi > 1).forEach(r => { if (used + r.ii <= budget + 1e-9) { greedy.push(r.name); used += r.ii; } });
      steps.push(`Projects with PI > 1 are candidates. Every combination whose total cost ≤ ${inr(budget)} is tested (projects are indivisible).`);
      if (best) steps.push(`Best combination: <b>${best.names.map(esc).join(' + ')}</b> — cost ${inr(best.cost)}, total NPV <b>${inr(best.npv)}</b>${best.cost < budget ? `, leaving ${inr(budget - best.cost)} unused` : ''}.`);
      steps.push(`Simple PI ranking (fill the budget in PI order) would select: ${greedy.map(esc).join(' + ') || 'none'}.`);
      return heroN('Best combination within budget', best ? best.names.map(esc).join(' + ') : 'None', best ? `Total NPV ${inr(best.npv)} · uses ${inr(best.cost)} of ${inr(budget)}` : 'No affordable project has PI > 1') + tbl +
        `<h3 style="margin:18px 0 10px">Feasible combinations</h3>` + table(['Combination', 'Total cost', 'Total PV', 'Total NPV'], combos.map((c, i) => tr([c.names.map(esc).join(' + '), inr(c.cost), inr(c.pv), `<b>${inr(c.npv)}</b>`], i === 0 ? 'last' : ''))) + work(steps);
    }
    const one = rows.length === 1, r0 = rows[0];
    const top = one ? heroN(st.mode === 'fromPI' ? 'PV of cash inflows' : 'Profitability Index', st.mode === 'fromPI' ? inr(r0.pv) : f2(r0.pi), st.mode === 'fromPI' ? `NPV ${inr(r0.npv)} · PI ${f2(r0.pi)}` : `NPV ${inr(r0.npv)} · ${r0.pi > 1 ? 'PI > 1 → Accept' : r0.pi < 1 ? 'PI < 1 → Reject' : 'Indifferent'}`)
      : heroN('Highest PI', f2(ranked[0].pi), esc(ranked[0].name));
    let note = '';
    if (!one) {
      const byNpv = [...rows].sort((a, b) => b.npv - a.npv)[0];
      note = byNpv !== ranked[0] ? concl('warn', 'PI and NPV rankings conflict', `${esc(ranked[0].name)} has the higher PI, but ${esc(byNpv.name)} has the higher NPV. For mutually exclusive projects without capital rationing, prefer the higher NPV (${esc(byNpv.name)}).`)
        : concl('ok', 'Ranking', `${esc(ranked[0].name)} ranks first on both PI and NPV.`);
    }
    return top + (one ? kpis([['PI', f2(r0.pi), r0.pi > 1], ['PV of inflows', inr(r0.pv)], ['NPV', inr(r0.npv), r0.npv > 0]]) : '') + (one ? '' : tbl) + note + work(steps);
  }
};

/* ======================================================= */
/*  6. INTERNAL RATE OF RETURN                             */
/* ======================================================= */
const irrRow = i => ({ name: 'Year ' + (i + 1), cf: '', dl: '', dh: '' });
SECS.irr = {
  id: 'irr', title: 'Internal Rate of Return (IRR)', sub: 'The discount rate at which NPV = 0 — found by trial rates and interpolation.', icon: 'cb', btn: 'Calculate IRR', badge: 'Capital Budgeting · 6 of 6',
  modes: [['flows', 'From cash flows'], ['annuity', 'Equal inflows + annuity factors'], ['factors', 'Uneven inflows + given PV factors']],
  fresh: cbFresh({ mode: 'flows', rows: [irrRow(0), irrRow(1), irrRow(2)] }), newRow: i => irrRow(i),
  example: { mode: 'flows', v: { L: 15, H: 20 }, projects: [PJ('Project', 200000, [80000, 90000, 100000])] },
  form(st) {
    const req = fx(st, 'req', 'Required return / cost of capital (optional)', { suf: '%' });
    if (st.mode === 'flows') return projList(st, { max: 1 }) + `<div class="row2">${fx(st, 'L', 'Lower trial rate L (optional)', { suf: '%', ph: 'auto' })}${fx(st, 'H', 'Higher trial rate H (optional)', { suf: '%', ph: 'auto' })}</div>` + req;
    if (st.mode === 'annuity') return `<div class="row2">${fx(st, 'ii', 'Initial investment', { pre: '₹' })}${fx(st, 'cf', 'Equal annual cash inflow', { pre: '₹' })}</div>${fx(st, 'n', 'Number of years', { suf: 'yrs' })}
      <div class="row2">${fx(st, 'L', 'Lower rate L', { suf: '%' })}${fx(st, 'FL', 'Annuity factor at L (optional)', { ph: 'auto' })}</div><div class="row2">${fx(st, 'H', 'Higher rate H', { suf: '%' })}${fx(st, 'FH', 'Annuity factor at H (optional)', { ph: 'auto' })}</div>` + req;
    return `<div class="row3">${fx(st, 'ii', 'Initial investment', { pre: '₹' })}${fx(st, 'L', 'Lower rate L', { suf: '%' })}${fx(st, 'H', 'Higher rate H', { suf: '%' })}</div>
      <p class="note mb">Enter the PV factors from your table, or leave them blank to compute them.</p>` + rowList(st, [['cf', 'Cash inflow', { pre: '₹' }], ['dl', 'PV factor at L', { ph: 'auto' }], ['dh', 'PV factor at H', { ph: 'auto' }]], '+ Add year') + req;
  },
  formulas: [['Definition', 'IRR = discount rate at which NPV = 0   (PV of inflows = Initial investment)'], ['Interpolation', 'IRR ≈ L + [NPV at L ÷ (NPV at L + |NPV at H|)] × (H − L)'], ['Equal inflows', 'Required factor = Initial investment ÷ Annual inflow; IRR ≈ L + (F_L − F_required) ÷ (F_L − F_H) × (H − L)'], ['Single inflow', 'IRR = (Cash inflow ÷ Investment − 1) × 100']],
  notes: 'L should give a positive NPV and H a negative NPV. If both trial rates give the same sign, the same straight-line formula extrapolates — FINOVA flags this and also shows the exact IRR.',
  questions: [
    { n: 31, text: 'A project costs ₹1,00,000 and generates equal annual inflows of ₹30,000 for 5 years. The annuity factor required is 3.3333. At 15%, factor is 3.3522; at 16%, factor is 3.2743. Estimate IRR by interpolation.', load: { mode: 'annuity', v: { ii: 100000, cf: 30000, n: 5, L: 15, FL: 3.3522, H: 16, FH: 3.2743 } } },
    { n: 32, text: 'A project costs ₹1,00,000 and generates ₹40,000 in each of the next 3 years. At 9%, PV factors are 0.9174, 0.8417, 0.7722; at 10%, factors are 0.9091, 0.8264, 0.7513. Calculate NPVs and estimate IRR.', load: { mode: 'factors', v: { ii: 100000, L: 9, H: 10 }, rows: [{ name: 'Year 1', cf: 40000, dl: 0.9174, dh: 0.9091 }, { name: 'Year 2', cf: 40000, dl: 0.8417, dh: 0.8264 }, { name: 'Year 3', cf: 40000, dl: 0.7722, dh: 0.7513 }] } },
    { n: 33, text: 'A project requires ₹1,50,000 and generates ₹60,000 annually for 3 years. Annuity factor at 10% for 3 years is 2.4869 and at 12% is 2.4018. Calculate NPVs at both rates and estimate IRR.', load: { mode: 'annuity', v: { ii: 150000, cf: 60000, n: 3, L: 10, FL: 2.4869, H: 12, FH: 2.4018 } } },
    { n: 34, text: 'A project requires ₹80,000 and will generate a single cash inflow of ₹1,00,000 at the end of one year. Calculate IRR directly.', load: { mode: 'flows', projects: [PJ('Project', 80000, [100000])] } },
    { n: 35, text: 'A project costs ₹2,00,000 and generates ₹80,000, ₹90,000 and ₹1,00,000 in Years 1–3. Calculate NPV at 15% and 20% using appropriate factors, then estimate IRR by interpolation.', load: { mode: 'flows', v: { L: 15, H: 20 }, projects: [PJ('Project', 200000, [80000, 90000, 100000])] } },
    { n: 36, text: 'A project requires ₹3,00,000 and generates ₹1,20,000 annually for 4 years. Annuity factor at 18% is 2.6901 and at 20% is 2.5887. Calculate NPVs and estimate IRR. If required return is 16%, recommend whether to accept.', load: { mode: 'annuity', v: { ii: 300000, cf: 120000, n: 4, L: 18, FL: 2.6901, H: 20, FH: 2.5887, req: 16 } } }
  ],
  compute(st) {
    const steps = []; let ii, cfs, L, H, nl, nh, tbl = '', exact, direct = null;
    const req = optNum('req', 'rate', { max: 100 });
    if (st.mode === 'flows') {
      const p = readProj(st, 0), Lin = optNum('L', 'rate', { max: 1000 }), Hin = optNum('H', 'rate', { max: 1000 });
      if (anyErr) return null;
      ii = p.ii; cfs = p.cfs; exact = F.irrExact(cfs, ii);
      if (cfs.length === 1) { direct = (cfs[0] / ii - 1) * 100; steps.push(`Single inflow after one year: IRR = (${inr(cfs[0])} ÷ ${inr(ii)} − 1) × 100 = <b>${pc(direct)}</b>`, `Check: ${inr(cfs[0])} ÷ (1 + ${f4(direct / 100)}) = ${inr(cfs[0] / (1 + direct / 100))} = investment ✓`); }
      if (Lin !== null && Hin !== null) { if (Lin >= Hin) { setErr('L', 'L must be lower than H.'); anyErr = true; return null; } L = Lin; H = Hin; }
      else if (exact !== null) { L = Math.floor(exact * 100); H = L + 1; steps.unshift(`Trial rates chosen automatically around the exact IRR: L = ${L}%, H = ${H}%.`); }
      else { L = 10; H = 20; }
      nl = F.npv4(L, cfs, ii); nh = F.npv4(H, cfs, ii);
      tbl = table(['Year', 'Cash flow', `DF @ ${L}%`, `PV @ ${L}%`, `DF @ ${H}%`, `PV @ ${H}%`], [
        ...cfs.map((c, i) => tr([i + 1, inr(c), f4(F.df4(L, i + 1)), inr(c * F.df4(L, i + 1)), f4(F.df4(H, i + 1)), inr(c * F.df4(H, i + 1))])),
        tr(['Less', 'I.I', '', inr(-ii), '', inr(-ii)]), tr(['NPV', '', '', inr2(nl), '', inr2(nh)], 'tot')]);
    } else if (st.mode === 'annuity') {
      ii = readNum('ii', 'amount', { gt0: true }); const cf = readNum('cf', 'amount', { gt0: true }), n = readNum('n', 'time', { int: true, max: 50 });
      L = readNum('L', 'rate', { max: 1000 }); H = readNum('H', 'rate', { max: 1000 });
      let FL = optNum('FL', 'any'), FH = optNum('FH', 'any');
      if (anyErr) return null;
      if (L >= H) { setErr('L', 'L must be lower than H.'); anyErr = true; return null; }
      FL = FL ?? F.annuity4(L, n); FH = FH ?? F.annuity4(H, n); cfs = Array(n).fill(cf); exact = F.irrExact(cfs, ii);
      const need = ii / cf; nl = cf * FL - ii; nh = cf * FH - ii;
      steps.push(`Required annuity factor = ${inr(ii)} ÷ ${inr(cf)} = <b>${f4(need)}</b> — IRR lies where the ${n}-year annuity factor equals this.`);
      steps.push(`NPV at ${L}% = ${inr(cf)} × ${f4(FL)} − ${inr(ii)} = ${inr2(cf * FL)} − ${inr(ii)} = <b>${inr2(nl)}</b>`);
      steps.push(`NPV at ${H}% = ${inr(cf)} × ${f4(FH)} − ${inr(ii)} = ${inr2(cf * FH)} − ${inr(ii)} = <b>${inr2(nh)}</b>`);
      steps.push(`Factor method: IRR = ${L} + (${f4(FL)} − ${f4(need)}) ÷ (${f4(FL)} − ${f4(FH)}) × (${H} − ${L}) = <b>${pc(L + (FL - need) / (FL - FH) * (H - L))}</b>`);
    } else {
      ii = readNum('ii', 'amount', { gt0: true }); L = readNum('L', 'rate', { max: 1000 }); H = readNum('H', 'rate', { max: 1000 });
      const rows = st.rows.map((r, i) => ({ cf: readNum(`R${i}_cf`, 'any'), dl: optNum(`R${i}_dl`, 'any'), dh: optNum(`R${i}_dh`, 'any') }));
      if (anyErr) return null;
      if (L >= H) { setErr('L', 'L must be lower than H.'); anyErr = true; return null; }
      rows.forEach((r, i) => { r.dl = r.dl ?? F.df4(L, i + 1); r.dh = r.dh ?? F.df4(H, i + 1); });
      cfs = rows.map(r => r.cf); exact = F.irrExact(cfs, ii);
      const pl = rows.reduce((a, r) => a + r.cf * r.dl, 0), ph = rows.reduce((a, r) => a + r.cf * r.dh, 0); nl = pl - ii; nh = ph - ii;
      tbl = table(['Year', 'Cash flow', `DF @ ${L}%`, `PV @ ${L}%`, `DF @ ${H}%`, `PV @ ${H}%`], [...rows.map((r, i) => tr([i + 1, inr(r.cf), f4(r.dl), inr2(r.cf * r.dl), f4(r.dh), inr2(r.cf * r.dh)])), tr(['Total PV', '', '', inr2(pl), '', inr2(ph)]), tr(['Less', 'I.I', '', inr(-ii), '', inr(-ii)]), tr(['NPV', '', '', inr2(nl), '', inr2(nh)], 'tot')]);
    }
    const irr = direct ?? F.irrSecant(L, nl, H, nh);
    if (direct === null) {
      if (st.mode !== 'annuity') steps.push(`NPV at L = ${L}%: <b>${inr2(nl)}</b>; NPV at H = ${H}%: <b>${inr2(nh)}</b> (see trial table).`);
      const bracket = nl >= 0 && nh <= 0;
      steps.push(bracket
        ? `IRR = ${L} + [${inr2(nl)} ÷ (${inr2(nl)} + ${inr2(Math.abs(nh))})] × (${H} − ${L}) = ${L} + ${f4(nl / (nl - nh))} × ${H - L} = <b>${pc(irr)}</b>`
        : `IRR = ${L} + [${inr2(nl)} ÷ (${inr2(nl)} − (${inr2(nh)}))] × (${H} − ${L}) = <b>${pc(irr)}</b> <span class="badge warn">extrapolated</span>`);
    }
    let warn = '';
    if (direct === null && !(nl >= 0 && nh <= 0)) warn = `<div class="alert warn">The trial rates ${L}% and ${H}% do not bracket the IRR (NPV is ${nl > 0 ? 'positive' : 'negative'} at both), so the result is an <b>extrapolation</b>. The true IRR lies ${nl > 0 ? `above ${H}%` : `below ${L}%`}${exact !== null ? ` — exact IRR ≈ <b>${pc(exact * 100)}</b>` : ''}. Pick rates where NPV changes sign for a textbook answer.</div>`;
    if (req !== null) steps.push(`Required return ${pc(req)} → IRR ${irr > req ? '>' : '<'} required return → <b>${irr > req ? 'Accept' : 'Reject'}</b>`);
    logCalc('IRR', pc(irr), '#/irr');
    return heroN('Internal Rate of Return', pc(irr), direct !== null ? 'Calculated directly (single cash inflow)' : `${nl >= 0 && nh <= 0 ? 'Interpolated between' : 'Extrapolated from'} ${L}% and ${H}%${exact !== null ? ` · exact IRR ≈ ${pc(exact * 100)}` : ''}`) +
      kpis([...(direct === null ? [[`NPV at ${L}%`, inr2(nl)], [`NPV at ${H}%`, inr2(nh)]] : []), ...(req !== null ? [['vs required return', pc(req), irr > req, irr > req ? 'Accept' : 'Reject']] : [])]) +
      warn + tbl + work(steps) + (cfs.length > 1 ? `<h3 style="margin:18px 0 4px">NPV profile</h3>${npvProfile({ cfs, ii })}` : '');
  }
};

/* ======================================================= */
/*  QUESTION BANK PAGE                                     */
/* ======================================================= */
const QB_GROUPS = [['payback', 'Payback Period'], ['discounted-payback', 'Discounted Payback Period'], ['arr', 'Accounting Rate of Return'], ['npv', 'Net Present Value'], ['pi', 'Profitability Index'], ['irr', 'Internal Rate of Return']];
function pageQB() {
  const grp = (title, href, items, pre) => `<div class="card mt qb-g"><div class="card-h"><h3>${title}</h3><a class="pill-btn" href="#/${href}">Open calculator →</a></div>${items.map(q => `<a class="qb-i" href="#/${href}?q=${q.n}"><span class="badge info">${pre}${q.n}</span><span>${q.text}</span><b>Solve →</b></a>`).join('')}</div>`;
  return head('Practice Question Bank', 'Every question opens in its own calculator with the data filled in and a full step-by-step solution.') +
    `<div class="search" style="max-width:520px;background:#fff"><input id="qbSearch" placeholder="Search questions — e.g. 'annuity', 'scrap', 'Problem 7'" aria-label="Search questions"></div>` +
    [['ke', 'Cost of Equity (Ke)'], ['kp', 'Cost of Preference Shares (Kp)'], ['kd', 'Cost of Debt (Kd)']].map(([id, t]) => grp(t, id, SECS[id].questions, 'Q')).join('') +
    grp('WACC — Real-Life Application Problems', 'wacc', WQ, 'P') + QB_GROUPS.map(([id, t]) => grp(t, id, SECS[id].questions, 'Q')).join('');
}
function initQB() { $('#qbSearch').oninput = e => { const q = e.target.value.toLowerCase(); $$('.qb-i').forEach(a => a.hidden = !a.textContent.toLowerCase().includes(q.replace('problem ', 'p'))); $$('.qb-g').forEach(g => g.hidden = !$$('.qb-i', g).some(a => !a.hidden)); }; }
