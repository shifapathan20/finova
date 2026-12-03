/* FINOVA — pure financial calculation functions (no DOM). Formulas follow the course notes. */
(function (root) {
  'use strict';

  /* ---------- Cost of capital ---------- */
  // Ke = (D1 / P0) x 100 + g
  const costEquity = (d1, p0, g) => (d1 / p0) * 100 + g;
  // Kp = (Annual preference dividend / Net proceeds) x 100 ; dividend = face value x dividend rate
  const costPref = (face, ratePct, net) => ((face * ratePct / 100) / net) * 100;
  // Kd = (Annual interest / Net proceeds) x (1 - T) x 100 ; interest = face value x interest rate
  const costDebt = (face, ratePct, net, taxPct, afterTax) => {
    const k = ((face * ratePct / 100) / net) * 100;
    return afterTax ? k * (1 - taxPct / 100) : k;
  };
  // WACC = We.Ke + Wp.Kp + Wd.Kd  (each source weighted by amount / total)
  function wacc(sources) {
    const total = sources.reduce((a, s) => a + s.amount, 0);
    const rows = sources.map(s => ({ ...s, weight: s.amount / total * 100, weighted: s.amount / total * s.cost }));
    const w = rows.reduce((a, r) => a + r.weighted, 0);
    const byType = {};
    rows.forEach(r => {
      const t = byType[r.type] || (byType[r.type] = { amount: 0, weighted: 0 });
      t.amount += r.amount; t.weighted += r.amount * r.cost;
    });
    Object.values(byType).forEach(t => { t.cost = t.weighted / t.amount; t.weight = t.amount / total * 100; });
    return { total, rows, wacc: w, byType };
  }

  /* ---------- Capital budgeting ---------- */
  const npvAt = (r, cfs, ii) => cfs.reduce((a, c, i) => a + c / Math.pow(1 + r, i + 1), 0) - ii;

  // Payback: full years before recovery + (II - previous cumulative) / current year's cash flow
  function paybackOf(flows, ii) {
    let cum = 0;
    for (let i = 0; i < flows.length; i++) {
      if (flows[i] > 0 && cum + flows[i] >= ii - 1e-9) return i + (ii - cum) / flows[i];
      cum += flows[i];
    }
    return null; // not recovered within project life
  }
  const paybackEven = (ii, cf) => ii / cf;               // Initial investment / annual cash flow
  const discountedFlows = (cfs, r) => cfs.map((c, i) => c / Math.pow(1 + r, i + 1));
  // ARR = average annual accounting profit / average investment
  const arrOf = (cfs, ii, scrap) => ((cfs.reduce((a, b) => a + b, 0) / cfs.length) / ((ii + scrap) / 2)) * 100;

  function irrExact(cfs, ii) {
    let lo = -0.95, hi = 10;
    let flo = npvAt(lo, cfs, ii), fhi = npvAt(hi, cfs, ii);
    if (flo * fhi > 0) return null;
    for (let i = 0; i < 200; i++) {
      const mid = (lo + hi) / 2, fm = npvAt(mid, cfs, ii);
      if (flo * fm <= 0) { hi = mid; fhi = fm; } else { lo = mid; flo = fm; }
    }
    return (lo + hi) / 2;
  }
  // IRR = L + [NPV_L / (NPV_L + NPV_U)] x (U - L)   (NPV_U taken as a magnitude)
  function irrInterp(cfs, ii, Lpct, Upct) {
    const nl = npvAt(Lpct / 100, cfs, ii), nu = npvAt(Upct / 100, cfs, ii);
    if (!(nl > 0 && nu < 0)) return null;
    return { irr: Lpct + (nl / (nl + Math.abs(nu))) * (Upct - Lpct), nl, nu };
  }
  function autoBracket(cfs, ii) {
    const ex = irrExact(cfs, ii);
    if (ex === null || ex <= 0) return null;
    let L = Math.floor(ex * 100 / 5) * 5, U = L + 5;
    if (L === 0 && npvAt(0, cfs, ii) <= 0) return null;
    return { L, U, exact: ex * 100 };
  }

  /* ---------- Working capital ---------- */
  function workingCapital(v) {
    const d = v.days;
    const rm = v.rmStock / v.rmConsumption * d;
    const wip = v.wip / v.prodCost * d;
    const fg = v.fg / v.prodCost * d;
    const inventory = rm + wip + fg;
    const debtors = v.debtors / v.creditSales * d;
    const creditors = v.creditors / v.purchases * d;
    const operating = inventory + debtors;
    const ccc = operating - creditors;
    const assets = v.rmStock + v.wip + v.fg + v.debtors + (v.cash || 0);
    const liabilities = v.creditors + (v.otherLiab || 0);
    return { rm, wip, fg, inventory, debtors, creditors, operating, ccc, assets, liabilities, nwc: assets - liabilities };
  }

  /* ---------- Time value of money ---------- */
  const fv = (p, r, n) => p * Math.pow(1 + r / 100, n);
  const pv = (f, r, n) => f / Math.pow(1 + r / 100, n);
  const si = (p, r, n) => p * r / 100 * n;
  const ci = (p, r, n, m) => p * Math.pow(1 + r / 100 / m, m * n);
  function emi(loan, annualPct, months) {
    const r = annualPct / 1200;
    if (r === 0) return loan / months;
    const k = Math.pow(1 + r, months);
    return loan * r * k / (k - 1);
  }
  function schedule(loan, annualPct, months) {
    const e = emi(loan, annualPct, months), r = annualPct / 1200;
    const rows = []; let bal = loan;
    for (let m = 1; m <= months; m++) {
      const interest = bal * r;
      let principal = e - interest;
      if (m === months) principal = bal;            // clear rounding residue
      const emiPaid = principal + interest;
      const close = Math.max(0, bal - principal);
      rows.push({ m, open: bal, interest, principal, emi: emiPaid, close });
      bal = close;
    }
    return { emi: e, rows };
  }


  /* ---------- Textbook helpers (4-dp discount factors) ---------- */
  const r4 = x => Math.round(x * 1e4) / 1e4;
  const df4 = (rPct, t) => r4(1 / Math.pow(1 + rPct / 100, t));
  const annuity4 = (rPct, n) => rPct === 0 ? n : r4((1 - Math.pow(1 + rPct / 100, -n)) / (rPct / 100));
  // Year-by-year PV table using 4-dp factors
  function pvTable(cfs, rPct) {
    let cum = 0;
    return cfs.map((c, i) => { const d = df4(rPct, i + 1), pv = c * d; cum += pv; return { t: i + 1, cf: c, df: d, pv, cum }; });
  }
  const npv4 = (rPct, cfs, ii) => cfs.reduce((a, c, i) => a + c * df4(rPct, i + 1), 0) - ii;
  // Payback with full working details
  function paybackDetail(flows, ii) {
    let cum = 0;
    for (let i = 0; i < flows.length; i++) {
      if (flows[i] > 0 && cum + flows[i] >= ii - 1e-9) return { pb: i + (ii - cum) / flows[i], k: i + 1, prev: cum, unrec: ii - cum, flow: flows[i] };
      cum += flows[i];
    }
    return { pb: null, total: cum };
  }
  // Linear interpolation / extrapolation between two trial rates
  // IRR = L + NPV_L / (NPV_L − NPV_H) × (H − L)  ==  L + NPV_L / (NPV_L + |NPV_H|) × (H − L) when NPV_H < 0
  const irrSecant = (L, nl, H, nh) => nl === nh ? null : L + nl / (nl - nh) * (H - L);

  /* ---------- Specific costs ---------- */
  const capm = (rf, beta, rm) => rf + beta * (rm - rf);
  // Redeemable securities: [Annual payment + (RV − NP)/n] / [(RV + NP)/2] × 100
  const kRedeem = (annual, rv, np, n) => (annual + (rv - np) / n) / ((rv + np) / 2) * 100;

  // WACC from amount + cost table. Debt rows flagged beforeTax get × (1 − T)
  function waccTable(rows, taxPct) {
    const total = rows.reduce((a, r) => a + r.amount, 0);
    const out = rows.map(r => {
      const after = r.type === 'debt' && r.beforeTax ? r.cost * (1 - taxPct / 100) : r.cost;
      const w = r.amount / total;
      return { ...r, after, w, weighted: w * after };
    });
    return { total, rows: out, wacc: out.reduce((a, r) => a + r.weighted, 0) };
  }

  /* ---------- Capital rationing (indivisible projects) ---------- */
  function bestCombo(projects, budget) {
    const n = projects.length, combos = [];
    for (let m = 1; m < (1 << n); m++) {
      const pick = projects.filter((_, i) => m & (1 << i));
      const cost = pick.reduce((a, p) => a + p.cost, 0);
      if (cost > budget + 1e-9) continue;
      combos.push({ names: pick.map(p => p.name), cost, npv: pick.reduce((a, p) => a + p.pv - p.cost, 0), pv: pick.reduce((a, p) => a + p.pv, 0) });
    }
    combos.sort((a, b) => b.npv - a.npv || a.cost - b.cost);
    return combos;
  }

  const api = { costEquity, costPref, costDebt, wacc, npvAt, paybackOf, paybackEven, discountedFlows, arrOf, irrExact, irrInterp, autoBracket, workingCapital, fv, pv, si, ci, emi, schedule,
    r4, df4, annuity4, pvTable, npv4, paybackDetail, irrSecant, capm, kRedeem, waccTable, bestCombo };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FIN = api;
})(typeof window !== 'undefined' ? window : globalThis);
