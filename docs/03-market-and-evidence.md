# Market analysis and evidence policy

## The policy, first

This repository contains **no market-size figures, no adoption statistics, no
demand estimates and no competitor pricing for Bangladesh**.

That is not an omission. No credible source could be found for the size of the
enterprise private-AI market here, for what a comparable on-premises deployment
sells for locally, or for how many organisations have an approved AI budget
line. Those numbers do not exist publicly. Inventing them would have made this
plan feel authoritative and be worthless — and worse, it would have been found
out in the first serious conversation with a buyer.

Everything here is labelled as one of four things:

| Label | Meaning |
|---|---|
| **Verified** | From the manufacturer datasheet or an independent published measurement, cited |
| **Reasoned** | Derived from structure: who has the problem, who signs, what blocks them |
| **Assumption** | A business judgement, editable in the app, stated as a judgement |
| **Unknown** | Named explicitly, with the plan for finding out |

## Sector ranking

Ranked by the probability of producing a **paying customer in the first year**,
not by how large the opportunity sounds. Full detail is on the Market Analysis
screen in the app.

| # | Sector | Cycle | Confidence |
|---|---|---|---|
| 1 | Banks and financial institutions | 6–12 months | Reasoned |
| 2 | ISP, data centres, IT infrastructure | 2–4 months | Reasoned |
| 3 | Garments and manufacturing | 3–6 months | Assumption |
| 4 | Corporate enterprises | 4–8 months | Reasoned |
| 5 | Software and IT services | 1–3 months | Reasoned |
| 6 | Healthcare | 6–12 months | Assumption |
| 7 | Universities and research | 6–18 months | Assumption |

Banks rank first on **value** and last-but-two on **speed**. The recommended
order of attack is therefore different from the ranking:

**Start with ISPs and data centres.** It is the one room where this team is the
most credible vendor present. The buyer decides on the demonstration rather
than on a brand, the cycle is two to four months, and Partner 1 has spent years
inside exactly these operations centres — which means the demo can be built on
real NOC problems rather than a generic chatbot.

**Then corporate enterprises**, where the HR and policy assistant is the easiest
thing in the world to demonstrate: load fifty of their own documents and let
the HR head ask their own questions.

**Approach banks third**, with a named reference already behind you. Going
there first means six months in a security review with nothing to show.

**Treat universities as marketing**, not revenue. One placement near cost, for
the credibility and the graduates.

## Competition

| Competitor | Their strength | How we position |
|---|---|---|
| Public cloud AI | Better models, no capital cost, already in informal use | Do not claim the local model is better. It is not. For the documents that cannot leave, it is the only option — propose using both |
| Local integrators and resellers | Relationships, credit lines, purchase-order history | Several are channel partners, not rivals. They have the relationship; we have what makes the box useful |
| Nvidia GPU servers | Higher performance, a brand procurement trusts | Concede performance immediately. Compete on total cost and on installing in a cupboard next week |
| The client's own IT team | Free in cash terms, tools are open source | The real competitor. Respect it. Assembling a stack is a weekend; making it answer correctly over a company's documents, with access control and evaluation, is not |

## The five things we do not know

The first ninety days exist to answer these. Until then, every revenue figure
in the model is a hypothesis.

1. **How many Bangladeshi enterprises have an approved AI budget line this
   financial year.** No credible local survey found.
2. **What a comparable on-premises AI deployment sells for locally, if anyone
   is selling one at all.** No competitor pricing could be sourced.
3. **Whether retrieval over Bengali-language documents is good enough to sell.**
   Testable on the demo unit in week one. Nothing should be promised in Bengali
   until it is.
4. **Whether corporate buyers will accept a four-week paid pilot, or expect a
   free proof of concept.** This single question decides whether the cash plan
   works.
5. **How much the DRAM shortage moves the hardware cost over the next twelve
   months.** It moved roughly 75% during 2026.

## What is verified

Only the hardware. See [`01-product-assessment.md`](01-product-assessment.md)
for the datasheet analysis and the independent benchmark and price sources.
