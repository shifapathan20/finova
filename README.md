<div align="center">

<img src="https://img.shields.io/badge/₹-FINOVA-0F172A?style=for-the-badge&labelColor=2563EB" alt="FINOVA" height="42"/>

# FINOVA
### Financial Decision & Time Value of Money Suite

**Calculate it. Understand it. Decide with it.**
An interactive web app that solves corporate-finance problems step by step — from the cost of each source of capital to WACC, capital budgeting and working capital.

<br/>

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![No Dependencies](https://img.shields.io/badge/dependencies-0-16A34A?style=flat-square)
![Responsive](https://img.shields.io/badge/responsive-mobile%20%7C%20desktop-2563EB?style=flat-square)
![Deploy](https://img.shields.io/badge/deploy-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

[**🚀 Live Demo**](https://your-project.vercel.app) · [**📘 Formulas**](#-formula-reference) · [**🧮 Question Bank**](#-practice-question-bank) · [**⚙️ Run Locally**](#️-run-locally)

</div>

---

## 📌 Table of Contents
- [About the Project](#-about-the-project)
- [Screenshots](#-screenshots)
- [Key Features](#-key-features)
- [How the Modules Connect](#-how-the-modules-connect)
- [Module Guide](#-module-guide)
- [Formula Reference](#-formula-reference)
- [Practice Question Bank](#-practice-question-bank)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Run Locally](#️-run-locally)
- [Deploy on Vercel](#-deploy-on-vercel)
- [Accuracy & Conventions](#-accuracy--conventions)
- [Roadmap](#-roadmap)
- [Team](#-team)

---

## 💡 About the Project

Most finance calculators give you **just a number**. FINOVA shows the **whole working** — the same way you would write it in an exam:

> Total capital → Weights → After-tax cost of debt → WACC = (We × Ke) + (Wp × Kp) + (Wd × Kd)

It was built as a Financial Management course project to cover three core decisions every business makes:

| Decision | Question it answers | FINOVA module |
|---|---|---|
| 💰 **Financing** | *What does our money cost us?* | Cost of Capital — Ke, Kp, Kd, WACC |
| 🏗️ **Investment** | *Is this project worth doing?* | Capital Budgeting — Payback, DPB, ARR, NPV, PI, IRR |
| 🔄 **Liquidity** | *How long is our cash locked up?* | Working Capital — operating & cash conversion cycle |

Plus a **Time Value of Money toolkit** (FV, PV, SI, CI, EMI, amortization, scenarios).

---

## 📸 Screenshots

> Add your own screenshots to a `screenshots/` folder in the repo with these names and they will appear here automatically.

| Dashboard | WACC — step-by-step |
|:---:|:---:|
| ![Dashboard](screenshots/dashboard.png) | ![WACC](screenshots/wacc.png) |
| **Discounted Payback** | **IRR with interpolation** |
| ![Discounted Payback](screenshots/discounted-payback.png) | ![IRR](screenshots/irr.png) |

---

## ✨ Key Features

<table>
<tr>
<td width="50%" valign="top">

### 🧾 Exam-style working
Every result shows the formula, the substituted values and each intermediate step — not just the final answer.

### 📚 One-click practice questions
56 built-in questions. Choose one from the dropdown and it **fills the inputs and solves it** instantly.

### ⚖️ Compare projects side by side
Add Project A, B, C… and get rankings, comparison tables and a recommendation.

</td>
<td width="50%" valign="top">

### 🔗 Connected modules
Calculate Ke, Kp, Kd separately → **Save for WACC** → use WACC as the NPV discount rate.

### 📊 Built-in charts (pure SVG)
NPV profile, cumulative cash flow, capital-structure donut, WACC contribution bar — no chart library.

### 🛡️ Input validation
Clear field-level errors (negative amounts, invalid rates, L ≥ H in IRR) before anything is calculated.

</td>
</tr>
</table>

---

## 🔗 How the Modules Connect

```mermaid
flowchart LR
    subgraph COC["💰 Cost of Capital"]
        KE["Cost of Equity<br/>Ke"]
        KP["Cost of Preference<br/>Kp"]
        KD["Cost of Debt<br/>Kd after tax"]
        W["WACC<br/>amount + cost table"]
        KE -->|Save for WACC| W
        KP -->|Save for WACC| W
        KD -->|Save for WACC| W
    end

    subgraph CB["🏗️ Capital Budgeting"]
        PB["Payback"]
        DPB["Discounted Payback"]
        ARR["ARR"]
        NPV["NPV"]
        PI["Profitability Index"]
        IRR["IRR"]
    end

    W -->|"discount rate"| NPV
    W -->|"discount rate"| DPB
    W -->|"hurdle rate"| IRR
    NPV --> PI
    CB --> WC["🔄 Working Capital"]
    WC --> V{{"✅ Financial decision"}}
```

---

## 🧭 Module Guide

<details open>
<summary><b>1️⃣ Cost of Capital</b> — four separate calculators</summary>

<br/>

| Page | Methods supported | Example |
|---|---|---|
| **Ke** | Constant dividend · D₁ + growth · D₀ + growth · flotation cost · CAPM | ₹20 dividend, price ₹250 → **8%** |
| **Kp** | Irredeemable · Redeemable | 10% pref of ₹100, NP ₹90 → **11.11%** |
| **Kd** | Before-tax rate given · Irredeemable · Redeemable debentures | 12% debentures, tax 30% → **8.40%** |
| **WACC** | Amount + cost table, after-tax debt, compare financing plans, test project returns | Sunrise Mfg. → **12.40%** |

```mermaid
flowchart TD
    A["Enter amount + cost<br/>of every source"] --> B["Total capital = Σ amounts"]
    B --> C["Weight = Amount ÷ Total"]
    C --> D{"Debt source?"}
    D -- yes --> E["Kd = Cost × (1 − T)"]
    D -- no --> F["Use cost as given"]
    E --> G["Weighted cost = W × K"]
    F --> G
    G --> H["WACC = Σ (W × K)"]
    H --> I{"Project return > WACC?"}
    I -- yes --> J["✅ Clears hurdle — confirm with NPV"]
    I -- no --> K["❌ Below hurdle"]
```
</details>

<details>
<summary><b>2️⃣ Capital Budgeting</b> — one page per method</summary>

<br/>

| Method | What you enter | What you get |
|---|---|---|
| **Payback** | Investment, equal or year-wise inflows, optional cut-off | Cumulative table, payback in years & months |
| **Discounted Payback** | + discount rate | DF table `1/(1+r)ⁿ`, CF × DF, cumulative DCF |
| **ARR** | Avg profit / year-wise profits / cash inflows / target ARR | ARR %, ranking, minimum profit required |
| **NPV** | Rate + inflows (annuity factor for equal inflows) | PV table, NPV, decision, NPV profile chart |
| **PI** | PV given / cash flows / PI given / NPV given / budget | PI ranking, **capital rationing** best combination |
| **IRR** | Cash flows / annuity factors / given PV factors | Trial table, interpolation, exact IRR check |

```mermaid
flowchart LR
    CF["Cash flows<br/>Year 1 … n"] --> DF["× Discount factor<br/>1 / (1+r)ⁿ"]
    DF --> PV["Present values"]
    PV --> CUM["Cumulative PV"] --> DPB["Discounted Payback"]
    PV --> SUM["Σ PV"] --> NPV["NPV = Σ PV − I.I"]
    SUM --> PI["PI = Σ PV ÷ I.I"]
    NPV --> TRIAL["NPV at L and H"] --> IRR["IRR by interpolation"]
```
</details>

<details>
<summary><b>3️⃣ Working Capital</b></summary>

<br/>

Calculates raw-material, WIP, finished-goods, debtor and creditor periods, then the **operating cycle**, the **cash conversion cycle** and **net working capital**. It also compares them with editable benchmarks, gives prioritised recommendations and has a *"what if I improve by X days?"* slider.

```mermaid
flowchart LR
    RM["Raw material"] --> WIP["Work in progress"] --> FG["Finished goods"] --> DR["Debtors"] --> CASH["💵 Cash"]
    CR["Creditors pay-out"] -. reduces .-> CASH
```
</details>

<details>
<summary><b>4️⃣ Time Value of Money toolkit</b></summary>

<br/>

Future Value · Present Value · Simple Interest · Compound Interest (any frequency) · EMI · Loan Amortization schedule (with CSV download) · Scenario Analysis (8% / 10% / 12% / 15%) · Investment comparison.
</details>

---

## 📐 Formula Reference

| Concept | Formula |
|---|---|
| Cost of equity | `Ke = (D₁ / P₀) × 100 + g` |
| Cost of equity (CAPM) | `Ke = Rf + β (Rm − Rf)` |
| Cost of preference | `Kp = (Annual dividend / Net proceeds) × 100` |
| Cost of debt (after tax) | `Kd = (Annual interest / Net proceeds) × (1 − T) × 100` |
| Redeemable securities | `K = [Payment + (RV − NP)/n] ÷ [(RV + NP)/2] × 100` |
| WACC | `WACC = We·Ke + Wp·Kp + Wd·Kd` |
| Payback (uneven) | `Full years + Unrecovered amount ÷ Next year's inflow` |
| Discount factor | `DF = 1 / (1 + r)ⁿ` |
| ARR | `Average annual profit ÷ ((I.I + Scrap) / 2) × 100` |
| NPV | `Σ PV of inflows − Initial investment` |
| Profitability Index | `Σ PV ÷ I.I = 1 + NPV ÷ I.I` |
| IRR (interpolation) | `L + [NPV_L ÷ (NPV_L + │NPV_H│)] × (H − L)` |
| Cash conversion cycle | `Inventory period + Debtors period − Creditors period` |
| EMI | `P·r·(1+r)ⁿ / ((1+r)ⁿ − 1)` |

---

## 🧮 Practice Question Bank

| Topic | Questions | Highlights |
|---|:---:|---|
| Cost of Equity | 4 | Constant dividend, D₀ vs D₁, CAPM |
| Cost of Preference | 3 | Irredeemable & redeemable |
| Cost of Debt | 4 | At par, at discount, redeemable |
| WACC real-life cases | 8 | Manufacturing, retail, solar, EV, startup financing |
| Payback | 6 | Equal / uneven inflows, cut-off test |
| Discounted Payback | 7 | Incl. class-notes example (₹12,00,000 @ 10% → **3.64 yrs**) |
| ARR | 6 | Ranking, target ARR, minimum profit |
| NPV | 6 | Annuity factor, mutually exclusive projects |
| PI | 6 | Capital rationing with best combination |
| IRR | 6 | Annuity factors, given PV factors, direct IRR |

Any question can be opened straight from a URL, e.g. `/#/npv?q=23` or `/#/wacc?q=7`.

---

## 🏛️ Architecture

FINOVA is a **zero-dependency single-page app**. All the maths sits in one pure module, separate from the UI. That makes the formulas easy to audit and test.

```mermaid
flowchart TB
    U(["👤 User"]) --> R["Hash router<br/>#/page?q=n"]
    R --> UI["UI layer<br/>app.js · engine.js · wacc.js · capbud.js"]
    UI -->|"calls"| CALC["calc.js<br/>pure financial functions<br/>(no DOM)"]
    CALC -->|"numbers"| UI
    UI --> OUT["Results<br/>KPIs · tables · step-by-step working · SVG charts"]
    UI <--> ST[("In-memory state<br/>saved costs, WACC, history")]
```

| Design choice | Why |
|---|---|
| Plain HTML/CSS/JS | Runs anywhere — just open `index.html`; deploys as a static site |
| `calc.js` has no DOM code | Formulas can be unit-tested with Node (`require('./calc.js')`) |
| Section engine (`engine.js`) | Every calculator shares the same inputs → validate → solve → explain flow |
| Hand-made SVG charts | No chart library; small, fast and printable |
| 4-decimal discount factors | Matches the PV tables used in exams |

---

## 📁 Project Structure

```text
finova/
├── index.html      # App shell — top bar, sidebar, script loading
├── style.css       # Design system, layout, responsive & print styles
├── calc.js         # 🧮 Pure finance formulas (Ke, Kp, Kd, WACC, NPV, IRR, TVM …)
├── app.js          # Shared UI helpers, charts, dashboard, working capital, TVM, router
├── engine.js       # Reusable calculator engine + Ke / Kp / Kd pages
├── wacc.js         # WACC page + real-life problems 1–8
├── capbud.js       # Payback, DPB, ARR, NPV, PI, IRR + question bank
├── boot.js         # Page registry, sidebar order, startup
└── README.md
```

---

## ⚙️ Run Locally

No installation, no build step.

```bash
git clone https://github.com/<your-username>/finova.git
cd finova
```

Then **either**
- double-click `index.html`, **or**
- open the folder in VS Code → right-click `index.html` → **Open with Live Server**.

Optional — check the formulas from the terminal:
```bash
node -e "const F=require('./calc.js'); console.log(F.npv4(10,[30000,30000,30000,30000,30000],100000))"
# → 13721  (sum of 4-dp year factors; the annuity-factor method gives 13,724)
```

---

## 🚀 Deploy on Vercel

```mermaid
flowchart LR
    A["Push code<br/>to GitHub"] --> B["vercel.com<br/>Add New → Project"]
    B --> C["Import the<br/>finova repo"]
    C --> D["Framework: Other<br/>No build command"]
    D --> E["Deploy"]
    E --> F["🌐 your-project.vercel.app"]
```

1. Push this project to GitHub (`index.html` must be at the **root** of the repo).
2. Sign in at **vercel.com** with your GitHub account.
3. Click **Add New… → Project** and **Import** the `finova` repository.
4. In *Configure Project*:
   - **Framework Preset:** `Other`
   - **Build Command:** leave empty
   - **Output Directory:** leave empty (or `.`)
5. Click **Deploy**. In about 30 seconds you get a live URL.
6. Every `git push` to `main` redeploys automatically.

---

## ✅ Accuracy & Conventions

- Cash flows occur at the **end of each year**; the investment is at **Year 0**.
- Discount factors are **rounded to 4 decimals** (0.9091). A *truncated* option (0.9090) is available on the Discounted Payback page for class-notes style.
- IRR uses **trial rates + interpolation**. If the trial rates don't bracket the IRR, the app flags it as an **extrapolation** and shows the exact IRR as well.
- A dividend that has **just been paid** is treated as **D₀**, so D₁ = D₀(1 + g).
- All 56 built-in questions were checked against hand calculations. Where the source worksheet's answer key had errors (WACC Problems 3–6), the app shows the correct value with a note.

---

## 🗺️ Roadmap

- [ ] Export any solution as a PDF worksheet
- [ ] Save calculations in the browser across sessions
- [ ] Sensitivity analysis on NPV (± cash flow / rate)
- [ ] Dark mode
- [ ] Hindi / Marathi language toggle

---

## 👥 Team

| Name | Role |
|---|---|
| Bhavesh Gudlani | Development & financial logic |
| _Teammate_ | _Role_ |
| _Teammate_ | _Role_ |

**Course:** Financial Management
**Institute:** MIT Vishwaprayag University, Solapur

---

<div align="center">

Made with 💙 and a lot of discount factors.
⭐ **Star this repo if it helped you understand finance!**

</div>
