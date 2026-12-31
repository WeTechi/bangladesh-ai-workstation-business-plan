# Product assessment — Focuscom AI Workstation

**Source for every datasheet claim:** the 15-page *Datasheet for AI WorkStation*
supplied by the hardware partner (Focuscom, Shenzhen; hotline 0755-86366755;
en.focuscom.com.cn). **Manufacturer performance claims are not treated as
verified.** Where an independent measurement exists, it is given alongside.

---

## 1. What the box is

| | |
|---|---|
| Processor | AMD Ryzen AI Max+ 395, Zen 5, 16 cores / 32 threads |
| Graphics | Radeon 8060S, 40 compute units, RDNA 3.5 |
| NPU | XDNA 2, 50 TOPS; 126 TOPS claimed in total |
| Memory | 128GB LPDDR5X 8000MT/s, **onboard**, 96GB usable as VRAM |
| Storage | 1TB NVMe; 2× M.2 2280 PCIe 4.0 ×4, up to 8TB |
| Networking | 10GbE + 2.5GbE, Wi-Fi 7, Bluetooth 5.4 |
| Power | 140W sustained, 160W peak, 300W adapter |
| Size | 185 × 185 × 75.5 mm, all-metal, dual turbo fans |
| Environment | 0–50 °C operating, 95% humidity at 40 °C |
| OS | Windows 11 Pro pre-installed, "Linux compatible" |

This is a real, current AMD part — not a relabel. The specification is
internally consistent and the vendor is a genuine Shenzhen manufacturer.

---

## 2. The number the datasheet does not give you

Nowhere in fifteen pages is **memory bandwidth** stated, and for serving a
language model it is the only hardware number that really matters.

A 256-bit bus at 8000 MT/s gives roughly **256 GB/s** on paper. Independent
testers measure around **215 GB/s** in practice.

That single figure explains the entire performance table, because generating
one token requires reading the active weights once:

| Model | Active weights at 4-bit | Ceiling at 256 GB/s |
|---|---|---|
| Dense 70–72B | ~40 GB | ~6 tokens/sec |
| Sparse 120B, ~5B active | ~4 GB | ~50 tokens/sec before overheads |

---

## 3. The vendor's own benchmark table, read properly

Page 6, marked *"Data from Focuscom Lab. Actual performance may vary."*
Re-sorted here by architecture, which the original does not do:

| Model | Architecture | Vendor tok/s | Independent check |
|---|---|---|---|
| GPT-OSS 20B | Sparse MoE | 94.01 | — |
| GLM-4.7-Flash 3B | Dense (tiny) | 60.15 | — |
| Qwen3.6 35B-A3B | Sparse MoE | 55.84 | — |
| Qwen3.5 35B-A3B | Sparse MoE | 53.54 | AMD's ROCm team reports 42.0 for this class at Q4_K_M |
| Gemma4 26B-A4B | Sparse MoE | 49.63 | — |
| GPT-OSS 120B | Sparse MoE | 35.07 | Independent testers: 31–34. Slightly optimistic, broadly honest |
| Qwen3.5 122B-A10B | Sparse MoE | 23.50 | — |
| DeepSeek-R1 Llama 70B | **Dense** | 8.91 | Independent dense-70B results cluster at 4.5–7. Suggests a smaller quantisation than Q4; the datasheet does not say which |
| Qwen2.5 72B Instruct | **Dense** | **4.99** | Matches independent dense-70B measurements almost exactly |

**Conclusion: this is a mixture-of-experts machine.** Every fast result is a
sparse model; every slow result is dense. A 122B sparse model beats a 72B dense
model by nearly five times. Sell MoE models, build every demo on them, and if a
client's consultant insists on a dense 70B, that is a deal to decline rather
than to win.

A useful secondary finding: where the vendor's table can be checked against
public third-party testing, it holds up. That is worth knowing about a supplier
you are about to depend on.

---

## 4. The weakness nobody mentions: prompt processing

Generation speed is only half the experience. Before the first word appears,
the machine has to read the prompt. Independent measurement puts this box at
roughly **340 tokens/sec of prompt processing**, against about **1,700** for an
Nvidia DGX Spark.

For a document assistant this matters enormously, because retrieval stuffs
thousands of tokens of context into every single question:

| Retrieved context | Delay before the answer starts |
|---|---|
| 1,000 tokens | ~3 seconds |
| 4,000 tokens | ~12 seconds |
| 8,000 tokens | **~24 seconds** |
| 16,000 tokens | ~47 seconds |

Nobody in a boardroom waits 24 seconds. **This is the most likely way a good
pilot dies**, and it is an engineering problem rather than a hardware one:

- Retrieve three chunks, not twenty. Rank hard; pass little.
- Cache the system prompt and reuse the prefix across turns.
- Keep the model resident; never let it unload between questions.
- Warm the machine before any demonstration.
- Stream the response so the first token is the perceived latency.

Measure all of this on the demo unit in week one and record the numbers.

---

## 5. The RTX 4090 claim

Page 3 claims **2.2× an RTX 4090 at 80% less power**, with no workload named
and no methodology given.

An RTX 4090 has roughly **four times** this machine's memory bandwidth, but
only **24GB** of it. So:

- For any model that fits in 24GB, the 4090 is far faster. Not slower.
- For a model that does not fit, the 4090 must spill to system memory over
  PCIe and collapses.

The claim is therefore true only in that second case. That is a real and
defensible position, and it should be stated in the honest form:

> This box is not faster than an RTX 4090. It runs models an RTX 4090 cannot
> hold, at a fraction of the power, in a space with no rack.

The power claim does hold up: 140W sustained against roughly 600W for a 4090
workstation is about 77% less.

A technical buyer who catches the brochure version of this claim will stop
trusting everything else in the proposal. Get there first.

---

## 6. Low power is a real advantage here

140W sustained, 300W adapter, 0–50 °C operating, 95% humidity at 40 °C,
185 mm square.

- A 1.5kVA online UPS carries it through a load-shedding window.
- It lives in an ordinary cupboard, not a cooled rack.
- Running cost is a few hundred taka a month.
- It survives a server room whose air conditioner has failed, and a factory
  office in Gazipur in June.

A comparable GPU server needs 1.5–2kW, rack space, and cooling that itself
needs power. For a mid-sized company in Gazipur or Chattogram with no data
centre, that difference is the difference between a project and a non-starter.
**This should be the opening line of the pitch outside Dhaka.**

---

## 7. Two things to fix in every unit before it ships

**The 1TB SSD is not enough.** One 120B model plus alternates plus a retrieval
index will fill it. Running out of disk in month three of a support contract is
an avoidable embarrassment. Add a 4TB drive to the standard build; the second
M.2 slot is there.

**The pre-installed software has to go.** Page 14 lists an "AI Desktop
Assistant" with a local inference engine, integrations with **Lark, DingTalk,
WeCom and QQ**, and a one-click "OpenClaw" agent mode. None of it is
documented. On a machine being sold to a bank on the promise that data never
leaves the building, that is a finding waiting to happen in a security review.

Wipe every unit, install a known-good image, and be able to show exactly what
is installed and what talks to the network.

---

## 8. Warranty: the biggest commercial risk in the plan

Page 15, read carefully:

| Component | Cover |
|---|---|
| Motherboard, memory, fan, SSD | 2 years |
| Power adapter | 1 year |
| **Full unit** | **1 year** |

Accessories, software and the operating system are excluded. Only
non-human-induced damage is covered. Service runs through Shenzhen.

The headline says two years; the unit itself is covered for one. A failed board
on a client's production assistant means air freight, customs, and realistically
**three to six weeks without the service**. No annual support contract survives
that unanswered.

Two mitigations, and the business needs at least one:

1. **Advance replacement, agreed with the supplier in writing** before the first
   order.
2. **A spare unit on the shelf** from the second project onward, used as a
   swap-out.

The financial model reserves a percentage of every deal against this. That
reserve is a cost, not profit, and it must not be spent.

---

## 9. Price context

Comparable 128GB Ryzen AI Max+ 395 mini workstations were listed
internationally in late December 2026 at roughly:

| Machine | Listed |
|---|---|
| Framework Desktop (128GB, no SSD) | ~USD 3,449 |
| GMKtec EVO-X2 (128GB / 1TB) | ~USD 3,499 |
| Minisforum MS-S1 Max | ~USD 3,959 |
| Beelink GTR9 Pro | ~USD 4,139–4,309 |

At roughly 122 BDT/USD, **Tk 550,000 is about USD 4,500** — at or slightly
above the top of that range.

Two things follow. First, if Tk 550,000 is the landed cost it is defensible,
but it leaves limited headroom, and a buyer who searches the part number will
find those figures. Quote one solution price, never an itemised box.

Second, and more important: these prices **rose from around USD 2,000 earlier
in 2026** on the back of a DRAM shortage — roughly 75% in a year. The memory
market will move the hardware margin faster than any negotiation will. That is
the strongest possible argument for ordering against confirmed client advances
rather than holding stock.

---

## Sources

Datasheet: *Datasheet for AI WorkStation*, Focuscom, 15 pages, supplied by the
hardware partner.

Independent price and benchmark references, accessed 31 December 2026:

- [Ryzen AI Max+ 395 mini PC comparison — ComputingForGeeks](https://computingforgeeks.com/ryzen-ai-max-395-mini-pc-comparison/)
- [Best Strix Halo mini PC for local AI — LocalAIMaster](https://localaimaster.com/blog/best-strix-halo-mini-pc)
- [GMKtec EVO-X2 review — MyMiningRig](https://myminingrig.com/ai-rigs/ai-pcs/gmktec-evo-x2/)
- [Which Strix Halo mini PC to buy — OpenClawDC](https://openclawdc.com/blog/which-strix-halo-mini-pc-to-buy/)
- [Strix Halo tokens per second 2026, dense vs MoE — DataHardware](https://datahardware.ai/blog/strix-halo-tokens-per-second-2026)
- [AMD Strix Halo local LLM benchmarks 2026 — Presenc](https://presenc.ai/research/amd-strix-halo-local-llm-benchmarks-2026)
- [Strix Halo for local LLMs — vdf.ai](https://vdf.ai/blog/strix-halo-local-llm/)
- [Strix Halo local LLM benchmarks, 178 measured configs — Tokenmark](https://tokenmark.app/hardware/strix-halo)

These are community and vendor-adjacent benchmarks with varying quantisations
and backends. They agree with each other and with the arithmetic implied by the
memory bandwidth, which is why they are cited — but **none of it replaces
measuring the actual demo unit in week one.**
