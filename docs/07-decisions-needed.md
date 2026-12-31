# Decisions that cannot be deferred

Nine things. The first three block everything else.

---

### 1. Is Tk 550,000 our cost or the client's price? — **Partner 2, this week**

Everything in the model inverts on the answer. Settings has a switch for both
readings; run it both ways before a single quotation leaves the office. Get it
in writing, not in conversation.

### 2. Will the demo unit be bought or consigned? — **Both partners**

Buying it puts Tk 600,000 — 60% of the fund — into one machine in week one and
is the largest single cause of the month-7 cash shortfall. Consignment, with
Partner 2's hardware business retaining ownership until the unit is sold into a
client, keeps that money working. Measured on the Investment Planning screen,
this one decision moves the cash trough by roughly Tk 600,000.

### 3. Advance replacement, or a spare on the shelf? — **Partner 2**

The full-unit warranty is one year and is serviced in Shenzhen. A dead board at
a client site means three to six weeks of downtime. Either negotiate advance
replacement with the supplier in writing, or budget a swap-out unit from the
second project. Without one of the two, the annual support contract is a
promise that cannot be kept.

---

### 4. What does the company pay Partner 2's hardware business per unit?

Agree the transfer price in writing before the first order. This is the most
likely source of a future dispute between two people who currently get along.

### 5. When do the partners start drawing, and how much?

The model defaults to month 13 at Tk 120,000 combined. Deferring to month 19
improves payback by several months. Equal drawings regardless of hours worked —
otherwise the resentment starts in month four.

### 6. Who breaks a tie?

Name the mechanism now, while it is theoretical. Equal ownership works only
with unequal, written decision rights: Partner 1 has final say on what is
technically promised, Partner 2 on what is bought and at what price, and an
agreed neutral third party for anything unresolved after a week.

### 7. Paid pilot or free proof of concept?

The model assumes Tk 175,000 for a four-week paid pilot. If the market refuses
to pay, shorten the pilot rather than making it free — there is one demo unit
and a free pilot has no commitment behind it. But find out in the first twenty
conversations, not in month eight.

### 8. Does Bengali-language retrieval work well enough to sell?

Test it on the demo unit in week one on real documents. If it falls short, sell
English-document use cases only and say so plainly. Discovering this inside a
pilot is far more expensive than discovering it in week one.

### 9. Who is the first engineer, and when?

The Base Case hires in month 3 at Tk 95,000. Capacity utilisation passes 100%
around month 18 and 120% by month 30, at which point the model starts
subcontracting at a higher day rate. Watch that figure on the Financial
Projection screen; above roughly 120% sustained, hire rather than subcontract.

---

## What to do with this repository

1. Both partners read the Executive Overview and Investment Planning screens
   together, in one sitting.
2. Settle decisions 1, 2 and 3.
3. Change the assumptions in Settings to match what was decided, export the
   CSV, and keep it as the agreed baseline.
4. Commit the agreed numbers to `src/lib/assumptions.ts` so the repository and
   the decision never drift apart.
5. Revisit at day 90 with real data and correct everything that was wrong.
