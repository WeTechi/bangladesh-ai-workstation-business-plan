# "We already have servers — why not just run it on a VM?"

Every technically competent buyer asks this, and an ISP or data centre asks it
first, because by definition they have spare virtualization. It is a fair
question and it deserves a measured answer rather than a sales answer.

This document is that answer. The numbers below come from measuring two real
production hypervisors in a working ISP estate — read-only, with permission.
Host names, addresses and serial numbers are deliberately omitted; the hardware
is what matters.

> **Where this is honest:** for small models and batch work, a VM genuinely is
> enough. Denying that loses the room. The case for dedicated hardware is
> narrower than a vendor would like, and stating the boundary precisely is what
> makes the rest of the argument credible.

---

## The one number that decides everything

Not CPU cores. Not RAM capacity. **Memory bandwidth.**

Generating each token requires reading the model's active weights out of
memory. The arithmetic is close to:

```
tokens/second  ≈  memory bandwidth  ÷  bytes read per token
```

So a machine with three times the bandwidth produces roughly three times the
tokens, whatever its core count. This is why the workstation's weakest-looking
spec sheet line — an integrated GPU — outruns a 36-core server.

---

## What two real servers measured

Both are Dell PowerEdge R730-class, 2U, dual-socket, Xeon E5-2600 v4 era.
Typical of what a mid-size operator is actually running today.

| | Host A (R730xd) | Host B (R730) |
|---|---|---|
| Sockets / cores / threads | 2 / 36 / 72 @ 2.3 GHz | 2 / 16 / 32 @ 2.1 GHz |
| RAM installed | 128 GiB — 4 × 32GB DDR4-2133 | 32 GiB — 4 × 8GB DDR4-2400 |
| RAM committed | **92%** | 38% |
| RAM free | **~10 GB** | ~19 GB |
| CPU utilisation | 17% | 7.5% |
| NUMA nodes | 2 | 2 |
| **Memory channels populated** | **2 of 4 per socket** | **2 of 4 per socket** |
| Running VMs | 17 | 2 |
| PCIe slots | 6 (two x16) | 7 (one x16) |

### Finding 1 — the memory channels are half empty

This is the one nobody checks. These platforms have **four memory channels per
socket**, but only two DIMMs per socket were fitted. Two channels sit idle, and
memory bandwidth is halved as a direct result.

| | Bandwidth per socket, theoretical |
|---|---|
| Host A — 2 channels × 2133 MT/s × 8 bytes | ~34 GB/s |
| Host B — 2 channels × 2400 MT/s × 8 bytes | ~38 GB/s |
| **AI workstation (LPDDR5X, 256-bit)** | **~215–256 GB/s** |

**Roughly 6–8× in the workstation's favour** — and the real gap is wider,
because a CPU never achieves its theoretical bandwidth, and the two sockets do
not add up: a model spanning both pays a NUMA penalty crossing the interconnect,
which `llama.cpp` handles poorly. In practice you get one socket's bandwidth.

### Finding 2 — the busy host is out of RAM, not out of CPU

Host A is at 17% CPU and 92% RAM. There is no room to place a meaningful AI VM,
and that is not a tuning problem. This pattern is common: virtualization estates
are sized by RAM, and the spare CPU capacity is a mirage for this workload.

### Finding 3 — the host with room is doing something that cannot be disturbed

Host B has headroom and is lightly loaded, but it carries production DNS. Free
capacity existing somewhere in an estate is not the same as free capacity you
are allowed to use.

---

## So what can a VM actually do?

| Workload | On a CPU-only VM |
|---|---|
| Small model (7–14B), short prompts | **Yes** — usable |
| Classification, tagging, short summaries | **Yes** |
| Overnight batch: RCA drafts, shift reports, alert triage | **Yes** — nobody is waiting |
| Interactive chat with a person at a keyboard | No |
| Large model (70B+, or a 120B MoE) | No — bandwidth |
| RAG over a real document set | **No — and this is the wall** |

### Prompt processing is the wall, not token speed

Token generation degrades gracefully: three times slower is annoying, not fatal.
Prompt processing — reading the question and its retrieved context before the
first word comes out — is compute-bound, and CPUs are far weaker at it than even
a modest integrated GPU.

The workstation is itself weak here (~340 tok/s prefill, against ~1,700 for an
Nvidia DGX Spark). A CPU-only VM is another step down. Since every RAG query
carries a large context, this turns into **minutes of silence before an answer**,
not seconds.

A document assistant that takes two minutes to start replying is not a slow
product. It is an unused one.

> These throughput expectations are arithmetic from measured bandwidth, not
> benchmark results. Measure the specific host before quoting any figure to a
> client.

---

## The three honest options

**1. CPU-only VM on existing hardware — free, and the right first step where
capacity exists.** Restrict it to batch work and small models. The value is
real: overnight incident summaries and alert triage do not need interactivity.
But check free RAM first — the measurement above found none on the busy host.

**2. Add a GPU to an existing host.** Both servers measured are 2U with at least
one x16 slot, so it is physically plausible. Before promising it: confirm a free
x16 slot, the vendor GPU enablement kit (power cabling and shroud), PSU
headroom, and hypervisor passthrough support. Model size is then capped by VRAM
— a 24GB card will not hold a 120B model. A production host also has to be
rebooted to fit the card, which is its own negotiation.

**3. Dedicated hardware.** ~96GB usable for models, ~140W, no rack, no server
room, no cooling, and a fixed price that can be quoted and supported as a line
item. "We will borrow some of your spare VM capacity" is not a product and
cannot carry a support contract.

---

## How to use this in a sales conversation

Do not argue. Offer to measure.

> "Before we propose anything, let us check what your estate can actually do —
> memory channels populated, free RAM per host, spare PCIe slots. If a VM is
> enough for what you need, we will tell you so."

This inverts the conversation. It costs an afternoon, it produces a document the
client keeps, and it is frequently the first time anyone has shown them that half
their memory channels are empty — a finding worth money to them whether or not
they ever buy an AI workstation.

It also qualifies hard. A client whose estate genuinely can host the workload is
a client who was never going to buy hardware, and finding that out in week one is
a saving, not a loss.

Two outcomes, both useful:

- **The estate can carry it.** Sell the solution — integration, retrieval,
  evaluation, support — without the hardware line. Lower revenue per deal, no
  inventory risk, faster close.
- **The estate cannot carry it.** The hardware proposal now rests on the client's
  own measured numbers rather than on a brochure.

The assessment itself is worth packaging: free or near-free, a fixed half-day,
a written report. It is the cheapest qualified way into a pilot this plan has.
