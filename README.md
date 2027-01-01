# Bangladesh AI Workstation — Business Plan & Financial Model

An interactive 36-month financial model, pricing calculator, sales-pipeline
planner and go-to-market plan for launching an **enterprise AI solutions
business in Bangladesh**, built around the Focuscom AI Workstation (AMD Ryzen
AI Max+ 395, 128GB).

It is a working application, not a document. Every figure on every screen is
computed by the engine in [`src/lib/finance/engine.ts`](src/lib/finance/engine.ts)
from an editable assumption set. Nothing in the UI is a hardcoded number.

**It reads in Bangla or English**, and Bangla is the default. The toggle sits in
the top bar beside the theme switch. Bangla mode is not a half-translation: the
digits are Bangla too, money is grouped in lakh and crore (৳ ৪,১৫,৮৩,১৮৪ rather
than Tk 41,583,184), month axes read জানু ২০২৭, and the analysis essays — the
datasheet assessment, the market sections, the risk register — are written
twice rather than machine-translated. Model names, part numbers and units stay
in English inside the Bangla sentence, so a figure can still be checked against
the datasheet.

**Published:** <https://wetechi.github.io/bangladesh-ai-workstation-business-plan/>

---

## The three things this model found

**1. The plan as first drafted runs out of money in month 7.**
Even in the Base Case, Tk 1,000,000 is not enough: the model shows a shortfall
of roughly Tk 745,000. Not because the business fails — because Tk 550,000 of a
Tk 1,000,000 fund goes into one demo machine in week one, and stock is paid for
before clients pay us. Four changes that cost nothing close the gap completely,
and the Investment Planning screen measures each one by re-running the whole
model: take the demo unit on consignment, order only against a cleared client
advance, raise the advance to 60%, and defer partner drawings.

**2. Nobody has confirmed what Tk 550,000 actually means.**
Our cost, or the client's price? Everything inverts depending on the answer.
The model refuses to guess: there is a switch in Settings, and when it is set
to "client price" the derived cost is flagged on every screen that uses it.
**Ask the hardware partner this week, in writing.**

**3. The hardware is a mixture-of-experts machine, and that is the product.**
The vendor's own benchmark table, read by model architecture, is unambiguous: a
122-billion-parameter sparse model runs at 23.5 tokens/sec while a 72-billion
dense model runs at 4.99. The constraint is memory bandwidth. Separately — and
this is not in the datasheet at all — prompt processing runs at roughly 340
tokens/sec, which means about 24 seconds of silence before a large
retrieval-augmented answer begins. That single number should shape how every
demo is built. Full analysis in [`docs/01-product-assessment.md`](docs/01-product-assessment.md).

---

## Running it

Requires **Node.js 22 or newer** (the app uses the built-in `node:sqlite`
module, so there is no native addon to compile and no build toolchain needed).

```bash
npm install
npm run dev          # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm test` | Run the finance test suite (57 tests) |
| `npm run test:watch` | Tests in watch mode |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |

Copy `.env.example` to `.env.local` if you want to move the SQLite file. The
app runs fine without it.

### The published build

[`.github/workflows/pages.yml`](.github/workflows/pages.yml) publishes the same
app to GitHub Pages on every push to `main`. Pages has no Node process, so that
build drops the two route handlers and exports plain HTML; the app detects this
through `NEXT_PUBLIC_STATIC_EXPORT` and hides the save/load-to-server buttons,
leaving the CSV export as the way to move a working set between machines.
Everything else — all fourteen screens, both languages, the live recalculation
— works identically, because the engine runs in the browser.

To reproduce that build locally:

```bash
mv src/app/api /tmp/api
STATIC_EXPORT=1 PAGES_BASE_PATH=bangladesh-ai-workstation-business-plan npm run build
mv /tmp/api src/app/api
```

---

## What is in it

**Fourteen screens**, deep-linkable by hash (`/#cash`, `/#pricing`, …):

| | Screen | What it answers |
|---|---|---|
| 1 | Executive Overview | Is this a business? |
| 2 | Business Strategy | What are we selling, and can the hardware carry it? |
| 3 | Market Analysis | Who buys it, who signs, and what stops them |
| 4 | Investment Planning | Where the Tk 1,000,000 goes, and the four levers that make it enough |
| 5 | Financial Projection | The full statement, monthly / quarterly / annual |
| 6 | Revenue Forecast | Which streams, and how much of it repeats |
| 7 | Profit & Loss | Revenue, gross profit, EBITDA and net profit kept apart |
| 8 | Cash Flow | What actually moves through the bank |
| 9 | ROI & Break-even | Three different break-even questions, answered separately |
| 10 | Pricing Calculator | Build a client quotation from cost upward |
| 11 | Sales Pipeline | The ten-stage funnel that drives every revenue number |
| 12 | Risk Analysis | Twelve risks, scored, each with an owner |
| 13 | Business Roadmap | 90 days, 12 months, 3 years |
| 14 | Settings | Every assumption, editable |

**Three scenarios** — Conservative, Base Case, Optimistic — differing in lead
volume and conversion rate, both of which the partners control. Edit any
assumption and all three recompute instantly.

**Export**: CSV from the projection, cash flow, pipeline and assumptions;
print-to-PDF from the browser, with a print stylesheet that drops the
navigation. Add `?theme=dark` to share or print in dark mode.

---

## How the money is counted

The accounting rules are enforced by the engine and covered by tests, because
getting any of them wrong turns a plan into a comfortable fiction:

- **Revenue is recognised when work is delivered; cash is counted when it
  arrives.** The two are tracked separately and never added together.
- **An annual maintenance contract is invoiced twelve months in advance and
  recognised one twelfth a month.** The annual invoice appears once in cash and
  never once in revenue.
- **Stock is a cash outflow when the supplier is paid and a cost of sales only
  when the unit is sold.** It sits on the books as inventory in between — that
  gap is the largest claim on working capital in this business.
- **The demo unit is capital expenditure**, depreciated over 36 months. It is
  never a cost of sales, because it is never sold.
- **The partners' Tk 1,000,000 is financing.** It is not revenue, not income
  and not profit, and appears only in the financing line.
- **Billable salary is a cost of sale; everyone else is an overhead.** That
  split is what makes the gross margin mean anything.
- **Operating break-even** (EBITDA turns positive) and **investment payback**
  (the business has returned the capital in cash) are different events and are
  reported separately, along with cumulative-profit break-even.
- **Corporate tax carries losses forward**, so tax does not appear the moment
  EBIT turns positive.
- **Negative cash raises a warning** on the month it happens and quantifies the
  shortfall, rather than being left for the reader to notice.

---

## Evidence discipline

This repository contains **no market-size figures, no adoption statistics and
no competitor pricing**, because none could be sourced reliably for enterprise
private-AI deployment in Bangladesh. Inventing them would make the plan feel
authoritative and be worthless.

What is here instead:

- **Verified** — hardware specifications from the manufacturer datasheet, and
  independent third-party benchmarks where they exist. Sources in
  [`docs/01-product-assessment.md`](docs/01-product-assessment.md).
- **Reasoned** — sector analysis built from structure: who has the problem, who
  signs, what blocks them. Labelled as such on each sector.
- **Assumption** — every price, rate and conversion figure in
  [`src/lib/assumptions.ts`](src/lib/assumptions.ts). All editable, all stated.
- **Unknown** — five open questions listed on the Market Analysis screen and in
  [`docs/03-market-and-evidence.md`](docs/03-market-and-evidence.md). The first
  ninety days exist to answer them.

Manufacturer performance claims are **not** treated as verified. Where an
independent measurement exists it is shown beside the vendor's figure.

---

## Documentation

| Document | Contents |
|---|---|
| [`docs/01-product-assessment.md`](docs/01-product-assessment.md) | Full datasheet analysis, independent benchmark comparison, sources |
| [`docs/02-financial-model.md`](docs/02-financial-model.md) | How the engine works, every accounting rule, how to change an assumption |
| [`docs/03-market-and-evidence.md`](docs/03-market-and-evidence.md) | Sector analysis, competition, and what is not known |
| [`docs/04-go-to-market.md`](docs/04-go-to-market.md) | The first ninety days, week by week |
| [`docs/05-deployment.md`](docs/05-deployment.md) | Install, run, deploy, and the PostgreSQL migration path |
| [`docs/06-testing.md`](docs/06-testing.md) | What the tests cover and why each one exists |
| [`docs/07-decisions-needed.md`](docs/07-decisions-needed.md) | The nine decisions that cannot be deferred |
| [`docs/08-why-not-a-virtual-machine.md`](docs/08-why-not-a-virtual-machine.md) | The "why not just use a VM?" objection, answered with measurements from two real servers |

---

## Architecture

```
src/
  app/                    Next.js App Router
    page.tsx              Shell: sidebar, scenario selector, hash routing
    api/scenarios/        Save and load an assumption set (SQLite)
    api/health/           Database reachability
  lib/
    types.ts              Every domain type, documented
    assumptions.ts        The three scenarios
    finance/
      engine.ts           36-month projection engine
      pricing.ts          Margin/markup primitives and the quotation calculator
      metrics.ts          Funnel, CAC, LTV, capital allocation
    content/              Product, market and strategy analysis as data
    db/sqlite.ts          node:sqlite persistence (server only)
    format.ts, csv.ts     BDT formatting, CSV export
  components/
    ui.tsx                Cards, KPIs, tables, fields, banners
    charts.tsx            Recharts layer, validated palette, table fallbacks
    sections/             The fourteen screens
  state/
    persistence.ts        localStorage as an external store
    store.tsx             Context + useSyncExternalStore
tests/                    Vitest: 57 tests over the finance engine
db/schema.sql             SQLite schema, with the PostgreSQL path documented
```

**Stack**: Next.js 16, React 19, TypeScript (strict), Tailwind CSS 4,
Recharts 3, Vitest 5, `node:sqlite`.

### Chart colours

The categorical palette is a validated set: all adjacent pairs clear the
colour-vision-deficiency separation threshold in both light and dark mode, and
dark mode uses its own steps rather than an automatic inversion. Several light
-mode hues sit below 3:1 contrast against white, so **every chart ships with a
legend and a table view** — identity is never carried by colour alone. Chart
animation is disabled throughout, because an animating chart printed to PDF
comes out empty.

---

## Status

Build passes, typecheck passes, lint passes, 57/57 tests pass. Both the server
build and the static export build pass. Verified in a real browser in light and
dark mode, in Bangla and English, at 1366 px and at 390 px — no sideways page
scroll at phone width; wide tables scroll inside their own frame.

This is a planning instrument, not advice. Confirm the hardware cost, the tax
rates and local pricing tolerance before using any figure here in a commitment
to a client, a lender or a partner.
