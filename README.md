# FINOVA — Financial Decision & Time Value of Money Suite

## Run in VS Code
1. Unzip, then open the `finova` folder in VS Code.
2. Open `index.html` in a browser — double-click it, or use the **Live Server** extension (right-click `index.html` → *Open with Live Server*).
No build step or install is needed; it's plain HTML/CSS/JS.

## Files
| File | What it holds |
|---|---|
| `index.html` | Page shell (top bar, sidebar, script tags) |
| `style.css` | All styling |
| `calc.js` | Pure formulas (no DOM) — Ke, Kp, Kd, WACC, payback, DPB, ARR, NPV, PI, IRR, TVM |
| `app.js` | Shared UI helpers, charts, dashboard, Full Project Appraisal, Working Capital, TVM tools, router |
| `engine.js` | Reusable calculator-section engine + **Ke, Kp, Kd** calculators |
| `wacc.js` | **WACC** page (amount + cost table) + WACC real-life Problems 1–8 |
| `capbud.js` | **Payback, Discounted Payback, ARR, NPV, PI, IRR** sections + Question Bank (Q1–36) |
| `boot.js` | Page list / sidebar order and start-up |

## How to use Cost of Capital
1. Open **Cost of Equity (Ke)**, **Cost of Preference (Kp)** and **Cost of Debt (Kd)** from the sidebar and solve each one separately (every page has practice questions, including the notebook ones).
2. Press **Save for WACC** on each, then open **WACC** → *Fill costs from calculators*, or type the amount + cost of each source directly.

If you still see a single “Cost of Capital” page under “Core Modules”, you are opening the old files. Delete the old folder and open this one.

## Modules
- **Cost of Capital** — separate pages for Ke (dividend growth with D₁ or D₀, flotation, CAPM), Kp (irredeemable/redeemable), Kd (before-tax rate known, irredeemable, redeemable), and WACC (amount + cost per source, after-tax debt, compare financing plans, test project returns).
- **Capital Budgeting** — one page per method, each with practice questions that load and solve in one click, showing tables and step-by-step working. Discount factors are rounded to 4 decimals as per the formula sheet.
- **Question Bank** — every question with a "Solve →" link (also reachable by URL, e.g. `index.html#/npv?q=23`).

## Note on the WACC worksheet answer key
The answer key in the worksheet is wrong for Problems 3–6 (its after-tax debt costs are correct, but its WACC figures aren't). Weights × after-tax costs give:
P3 = 11.30%, P4 = 13.28%, P5 = 11.80%, P6 = 12.21%. The app shows the correct values and notes the difference.
