# Testing

```bash
npm test            # 57 tests, ~0.5s
npm run test:watch
```

Vitest, Node environment, no DOM. The tests target the **finance engine and
the pricing maths**, because that is where a quiet error does real damage: a
wrong colour is visible, a wrong margin is not.

## What is covered, and why each one exists

### Pricing (17 tests)

- **Margin and markup are not the same thing.** Round-trip conversions across
  nine values, and the explicit case that a 25% markup on Tk 550,000 gives
  Tk 687,500 while a 25% margin needs Tk 733,333.
- **Input validation.** A 100% gross margin implies zero cost and is rejected.
  Negative costs, negative percentages, `NaN` and `Infinity` all throw with a
  useful message. A zero cost does not divide by zero.
- **Quotation integrity.** The parts sum to the whole; hardware profit plus
  service profit equals project profit; VAT changes the total but never the
  profit; unit count scales hardware but not per-project services.
- **The warranty reserve is a cost, not profit.** Adding it raises the client
  price and leaves the gross margin exactly where it was.
- **The warnings fire.** Hardware-heavy quotes and sub-12% hardware margins
  both produce the warning a salesperson needs to see.

### Engine (40 tests)

Most run against a deliberately trivial world — one lead, every conversion at
100%, everything else switched off — so a single deal can be traced through the
whole machine and checked against an exact number rather than a trend.

- **Revenue is not profit.** Revenue > gross profit ≥ EBITDA ≥ EBIT ≥ net
  profit, every month, in every scenario. Every revenue line sums to the total.
- **Recurring revenue is not double counted.** For one contract, AMC revenue is
  exactly `annual / 12` for exactly twelve months, the twelve months sum to the
  annual price, and no single month ever equals it.
- **Partner capital is financing.** Tk 1,000,000 appears once, in the financing
  line, in month 1; month 1 revenue is zero; cumulative *operating* cash is
  negative in month 1 even though the bank balance is healthy.
- **Inventory and capex.** The supplier is paid before the sale is recognised;
  the demo unit is capex with total depreciation equal to its cost and zero
  cost of sales; consignment measurably improves the cash trough; stock sits on
  the books between purchase and sale.
- **Cash flow is internally consistent.** Opening + net = closing for all 36
  months, each month's opening equals the previous closing, and net cash flow
  equals the sum of its declared components.
- **Negative cash is surfaced.** A deliberately broken plan produces a negative
  trough, a quantified funding requirement, and a warning on the affected
  months.
- **The three break-even measures differ.** Operating break-even is never later
  than payback; payback is the first month cumulative operating cash reaches
  the capital invested, and the month before it does not; ROI is measured
  against capital, not revenue.
- **The unconfirmed Tk 550,000.** Both readings are tested: as a client price
  the cost is derived, flagged, and lower; as a cost the sell price is higher.
  The two produce materially different economics. Import logistics apply on top
  of an ex-works cost.
- **Tax.** Early losses shelter the first profitable month; a zero rate charges
  nothing; a lower rate yields more net profit.
- **Capacity.** With no billable staff everything is subcontracted and warned
  about; with a full bench nothing is.
- **Degenerate inputs.** No customers at all, a one-month projection, and
  100,000 leads a month all produce finite numbers and no `NaN` anywhere.
  Payment terms that do not sum to 100%, partner contributions that do not
  match the stated investment, and ownership that does not sum to 100% each
  raise a specific warning.
- **The shipped scenarios are coherent** and rank in the order their names
  promise.

## Two bugs these tests actually caught

Worth recording, because they are the argument for writing them:

1. **Supplier payments were silently vanishing.** With an inventory lead time
   long enough to push an order before month 1, `addAt` dropped the outflow
   instead of clamping it. The plan understated the cash it needed. Fixed with
   `addAtClamped`.

2. **A blended margin test was wrong, not the code.** The assertion assumed the
   hardware-plus-accessories margin would be unchanged by the warranty reserve.
   It legitimately shifts, because accessories carry a different margin and the
   mix moves. The test was corrected to isolate the workstation line; the
   engine was right.

## Not covered

No component or browser tests. The UI was verified by rendering every one of
the fourteen screens in a real browser, in both light and dark mode, and
inspecting the result — which caught three genuine defects that a type checker
could not: charts rendering empty because of mount animation, a count axis
formatted as currency, and a funnel that did not narrow because every stage was
being read from the same lead cohort.
