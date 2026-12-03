/* FINOVA — page registry + startup. Loaded last so every module's pages exist. */
'use strict';

const sec = id => ({ render: () => secPage(SECS[id]), init: () => secInit(SECS[id]) });
const PAGES = [
  { id: 'dashboard', title: 'Dashboard', icon: 'dash', group: '', desc: 'Overview, tools and growth chart', render: pageDashboard, init: () => { const b = $('#goCoc'); if (b) b.onclick = () => (location.hash = '#/ke'); } },
  { id: 'question-bank', title: 'Question Bank', icon: 'learn', group: '', desc: 'All practice questions with one-click solutions', render: pageQB, init: initQB },

  { id: 'ke', title: 'Cost of Equity (Ke)', icon: 'coc', group: 'Cost of Capital', core: 1, desc: 'Dividend growth, D₀/D₁, flotation, CAPM, retained earnings', ...sec('ke') },
  { id: 'kp', title: 'Cost of Preference (Kp)', icon: 'coc', group: 'Cost of Capital', core: 1, desc: 'Irredeemable and redeemable preference shares', ...sec('kp') },
  { id: 'kd', title: 'Cost of Debt (Kd)', icon: 'coc', group: 'Cost of Capital', core: 1, desc: 'After-tax cost of loans and debentures', ...sec('kd') },
  { id: 'wacc', title: 'WACC', icon: 'coc', group: 'Cost of Capital', core: 1, desc: 'Amount + cost table for equity, preference and debt; compare plans', render: pageWACC, init: initWACC },

  { id: 'payback', title: 'Payback Period', icon: 'cb', group: 'Capital Budgeting', core: 1, desc: 'Equal and uneven cash inflows, cut-off test', ...sec('payback') },
  { id: 'discounted-payback', title: 'Discounted Payback', icon: 'cb', group: 'Capital Budgeting', core: 1, desc: 'Discount factors, cumulative PV, cut-off', ...sec('discounted-payback') },
  { id: 'arr', title: 'ARR', icon: 'cb', group: 'Capital Budgeting', core: 1, desc: 'Accounting rate of return, minimum profit for target', ...sec('arr') },
  { id: 'npv', title: 'NPV', icon: 'cb', group: 'Capital Budgeting', core: 1, desc: 'Net present value, annuity factor, mutually exclusive projects', ...sec('npv') },
  { id: 'pi', title: 'Profitability Index', icon: 'cb', group: 'Capital Budgeting', core: 1, desc: 'PI, NPV from PI, capital rationing', ...sec('pi') },
  { id: 'irr', title: 'IRR', icon: 'cb', group: 'Capital Budgeting', core: 1, desc: 'Trial rates, annuity factors and interpolation', ...sec('irr') },
  { id: 'capital-budgeting', title: 'Full Project Appraisal', icon: 'cb', group: 'Capital Budgeting', desc: 'All six measures on one project with a verdict', render: pageCB, init: initCB },

  { id: 'working-capital', title: 'Working Capital', icon: 'wc', group: 'Working Capital', core: 1, desc: 'Operating and cash conversion cycle', render: pageWC, init: initWC },
  ...TOOLS.filter(t => TV[t.id]).map(t => ({ id: t.id, title: t.title, icon: t.icon, group: 'TVM Tools', desc: t.blurb, render: () => pageTool(t.id), init: () => initTool(t.id) })),
  { id: 'amortization', title: 'Loan Amortization', icon: 'am', group: 'TVM Tools', desc: 'Month-wise repayment schedule', render: pageAmort, init: initAmort },
  { id: 'scenario', title: 'Scenario Analysis', icon: 'sc', group: 'TVM Tools', desc: 'Compare 8%, 10%, 12%, 15%', render: pageScenario, init: initScenario },
  { id: 'concepts', title: 'Financial Concepts', icon: 'learn', group: 'Planning', desc: 'Definitions, formulas and examples', render: pageConcepts, init: () => { $('#view').addEventListener('click', e => { const b = e.target.closest('[data-more]'); if (b) { const c = b.closest('.concept'); c.classList.toggle('open'); b.textContent = c.classList.contains('open') ? 'Show Less' : 'Learn More'; } }); } },
  { id: 'compare', title: 'Compare Calculations', icon: 'cmp', group: 'Planning', desc: 'Investment A vs B', render: pageCompare, init: initCompare },
  { id: 'sustainability', title: 'Sustainability Insights', icon: 'leaf', group: 'Planning', desc: 'Responsible business practices', render: pageSustain, init: () => { $$('[data-chk]').forEach(c => c.onchange = () => { const k = $$('[data-chk]:checked').length / CHECK.length; $('#ringArc').setAttribute('stroke-dasharray', `${k * 251.3} 251.3`); $('#ringTxt').textContent = Math.round(k * 100) + '%'; }); } },
  { id: 'help', title: 'Help & FAQ', icon: 'help', group: 'System', desc: 'Answers about formulas and usage', render: pageHelp, init: () => { $('#faqList').addEventListener('click', e => { const b = e.target.closest('.faq button'); if (b) b.parentElement.classList.toggle('open'); }); $('#faqSearch').oninput = e => { const q = e.target.value.toLowerCase(); $$('.faq').forEach(f => f.hidden = !f.textContent.toLowerCase().includes(q)); }; } }
];

buildNav();
route();
