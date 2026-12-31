/**
 * Technical assessment of the Focuscom AI Workstation.
 *
 * Source for every "datasheet" claim: the 15-page Focuscom AI WorkStation
 * datasheet supplied by the hardware partner. Source for every "independent"
 * note: public third-party benchmarks, cited in docs/01-product-assessment.md.
 *
 * Manufacturer performance claims are NOT treated as verified. Where an
 * independent figure exists it is shown next to the vendor's.
 */

export interface SpecRow {
  item: string;
  datasheet: string;
  comment: string;
  flag?: "good" | "watch" | "problem";
}

export const SPECS: SpecRow[] = [
  {
    item: "Processor",
    datasheet: "AMD Ryzen AI Max+ 395, Zen 5, 16 cores / 32 threads",
    comment: "A real part, not a relabel. Plenty of CPU for everything around the model.",
    flag: "good",
  },
  {
    item: "Graphics",
    datasheet: "Radeon 8060S, 40 compute units, RDNA 3.5",
    comment:
      "This, not the NPU, is what runs the language model under Ollama or llama.cpp today.",
    flag: "good",
  },
  {
    item: "NPU",
    datasheet: "XDNA 2, 50 TOPS; 126 TOPS claimed in total",
    comment:
      "The mainstream local-LLM stacks do not use the NPU. The vendor's own token speeds come from the iGPU, so treat 126 TOPS as a number for the brochure, not for sizing.",
    flag: "watch",
  },
  {
    item: "Memory",
    datasheet: "128GB LPDDR5X 8000MT/s, onboard; 96GB usable as VRAM",
    comment:
      "Soldered. There is no upgrade path, ever. 96GB of model budget is the single best thing about this box.",
    flag: "watch",
  },
  {
    item: "Memory bandwidth",
    datasheet: "Not stated anywhere in the 15 pages",
    comment:
      "The most important number for serving a model, and it is missing. A 256-bit bus at 8000MT/s works out to roughly 256 GB/s on paper, and independent testers measure around 215 GB/s in practice. Every token-speed figure below follows from this.",
    flag: "problem",
  },
  {
    item: "Storage",
    datasheet: "1TB NVMe standard, 2x M.2 2280 PCIe 4.0 x4, up to 8TB",
    comment:
      "1TB is not enough. One 120B model plus a working set of alternates and a RAG index will fill it. Budget a second drive into every deal.",
    flag: "problem",
  },
  {
    item: "Power",
    datasheet: "140W sustained, 160W peak, 300W adapter",
    comment:
      "The strongest argument for this box in Bangladesh. A 1.5kVA online UPS carries it through a load-shedding window. No rack, no three-phase, no room cooling.",
    flag: "good",
  },
  {
    item: "Environment",
    datasheet: "0-50 C operating, 95% humidity at 40 C",
    comment:
      "Survives a server cupboard with a failed air conditioner, and a factory office in Gazipur in June.",
    flag: "good",
  },
  {
    item: "Networking",
    datasheet: "10GbE + 2.5GbE, Wi-Fi 7, Bluetooth 5.4",
    comment: "Drops straight onto an existing switch. 10G is more than this workload needs.",
    flag: "good",
  },
  {
    item: "Size",
    datasheet: "185 x 185 x 75.5 mm, all-metal, dual turbo fans",
    comment:
      "Sits on a desk or a shelf. For a client with no data centre this removes an entire objection.",
    flag: "good",
  },
  {
    item: "Operating system",
    datasheet: "Windows 11 Pro pre-installed, 'Linux compatible'",
    comment:
      "Compatible is not certified. Validate the exact Linux distribution and GPU driver stack on the demo unit before promising it to anyone.",
    flag: "watch",
  },
  {
    item: "Pre-installed software",
    datasheet:
      "'AI Desktop Assistant' with a local inference engine; integrations listed as Lark, DingTalk, WeCom and QQ; one-click 'OpenClaw' agent mode",
    comment:
      "Wipe and reimage every unit before it reaches a client. A bank's security review will not accept an assistant with undocumented integrations to foreign messaging platforms on a box being sold on data privacy.",
    flag: "problem",
  },
  {
    item: "Warranty",
    datasheet:
      "Major components 2 years; power adapter 1 year; FULL UNIT 1 year. Accessories, software and OS excluded. Non-human-induced damage only.",
    comment:
      "The headline says two years; the unit itself is covered for one. Service is from Shenzhen, so a dead board is air freight and weeks of downtime. This is the largest commercial risk in the whole plan.",
    flag: "problem",
  },
];

export interface BenchRow {
  model: string;
  kind: "Dense" | "Sparse MoE";
  vendorTokensPerSec: number;
  independent?: string;
}

/** Page 6 of the datasheet, marked "Data from Focuscom Lab. Actual performance may vary." */
export const VENDOR_BENCH: BenchRow[] = [
  { model: "GPT-OSS 20B", kind: "Sparse MoE", vendorTokensPerSec: 94.01 },
  { model: "GLM-4.7-Flash 3B", kind: "Dense", vendorTokensPerSec: 60.15 },
  { model: "Qwen3.6 35B-A3B", kind: "Sparse MoE", vendorTokensPerSec: 55.84 },
  { model: "Qwen3.5 35B-A3B", kind: "Sparse MoE", vendorTokensPerSec: 53.54, independent: "AMD's own ROCm testing reports 42.0 tok/s for the same class of model at Q4_K_M" },
  { model: "Gemma4 26B-A4B", kind: "Sparse MoE", vendorTokensPerSec: 49.63 },
  { model: "GPT-OSS 120B", kind: "Sparse MoE", vendorTokensPerSec: 35.07, independent: "Independent testers measure 31-34 tok/s. The vendor is a little optimistic but broadly honest." },
  { model: "Qwen3.5 122B-A10B", kind: "Sparse MoE", vendorTokensPerSec: 23.5 },
  { model: "DeepSeek-R1 Llama 70B", kind: "Dense", vendorTokensPerSec: 8.91, independent: "Independent dense-70B results cluster at 4.5-7 tok/s. 8.91 suggests a smaller quantisation than Q4; the datasheet does not say which." },
  { model: "Qwen2.5 72B Instruct", kind: "Dense", vendorTokensPerSec: 4.99, independent: "Matches independent dense-70B measurements almost exactly. This number is credible, and it is unusable for interactive work." },
];

export const FINDINGS = [
  {
    title: "This is a mixture-of-experts machine, and that is the whole product story",
    body:
      "Read the vendor's own table by model type and the pattern is unmistakable. Every fast result is a sparse MoE model, where only a few billion parameters activate per token. Every slow result is dense. A 122-billion-parameter MoE runs at 23.5 tok/s; a 72-billion-parameter dense model runs at 4.99. The reason is memory bandwidth, roughly 215-256 GB/s: a dense 70B model at 4-bit has to pull about 40GB through that pipe for every single token, which caps it near 6 tok/s no matter what else is true. Sell MoE models. Build every demo on them. If a client's consultant insists on a dense 70B, that is a deal to walk away from, not to win.",
  },
  {
    title: "Prompt processing is the weakness the datasheet does not mention",
    body:
      "Generation speed is only half the experience. Before the first word appears, the machine has to read the prompt, and independent measurements put this box at roughly 340 tokens per second against about 1,700 for an Nvidia DGX Spark. For a document assistant that matters enormously, because retrieval stuffs thousands of tokens of context into every question. Eight thousand tokens of retrieved policy text is about twenty-four seconds of silence before the answer starts. Nobody in a boardroom waits that long. The fix is engineering, not hardware: retrieve three chunks rather than twenty, cache the system prompt, keep a model resident, and warm the box before a demo. Getting this wrong is the most likely way a good pilot dies.",
  },
  {
    title: "The RTX 4090 comparison is true only in one narrow case",
    body:
      "Page 3 claims 2.2x the performance of an RTX 4090 at 80% less power, with no workload named and no methodology. An RTX 4090 has roughly four times this machine's memory bandwidth, so for any model that fits inside its 24GB it is far faster, not slower. The claim can only hold where the model does not fit in 24GB and the 4090 has to spill to system memory, at which point it collapses. That is a real and defensible position, and it is worth saying out loud in the honest form: this box is not faster than a 4090, it runs models a 4090 cannot hold. A technical buyer who catches the brochure version will stop trusting everything else in the proposal.",
  },
  {
    title: "Low power is a genuine Bangladesh advantage, not a footnote",
    body:
      "140W sustained means a 1.5kVA online UPS keeps the service running through a load-shedding window, the unit lives in an ordinary cupboard rather than a cooled rack, and the running cost is a few hundred taka a month. A comparable GPU server needs 1.5 to 2kW, rack space, and cooling that itself needs power. For a mid-sized company in Gazipur or Chattogram with no data centre, that difference is the difference between a project and a non-starter.",
  },
  {
    title: "Two things must be fixed in every unit before it ships to a client",
    body:
      "First, the stock 1TB SSD. A single 120B model plus alternates plus a retrieval index will fill it, and running out of disk in month three of a support contract is an avoidable embarrassment. Add a 4TB drive to the standard build. Second, the pre-installed assistant. The datasheet lists integrations with Lark, DingTalk, WeCom and QQ and a one-click agent mode, none of it documented. On a machine sold to a bank on the promise that data never leaves the building, that software is a finding waiting to happen in a security review. Wipe the unit, install a known-good image, and be able to show exactly what is on it.",
  },
  {
    title: "Warranty is the commercial risk, and it is bigger than the margin",
    body:
      "Read page 15 carefully. Motherboard, memory, fan and SSD carry two years; the power adapter carries one; the full unit carries one. Accessories, software and the operating system are excluded, and only non-human-induced damage is covered. Service runs through Shenzhen. A failed board on a client's production assistant therefore means air freight, customs, and realistically three to six weeks without the service. No annual support contract can survive that unanswered. Either hold a spare unit in stock as a swap-out from the second project onward, or negotiate advance replacement with the supplier in writing. The model reserves a percentage of every deal against this; the reserve is not profit.",
  },
  {
    title: "The price sits at the top of the international range",
    body:
      "Comparable 128GB Ryzen AI Max+ 395 mini workstations were listed internationally between roughly 3,450 and 4,300 US dollars in late December 2026, having risen from about 2,000 dollars earlier in the year on the back of a DRAM shortage. At around 122 taka to the dollar, Tk 550,000 is close to 4,500 dollars. If that figure is the landed cost it is defensible but leaves limited headroom, and the memory market is the thing to watch: prices moving either way will swing the hardware margin faster than any negotiation. This is the strongest argument for ordering against confirmed client advances rather than holding stock.",
  },
];

export const SOLUTIONS = [
  {
    code: "A",
    name: "Enterprise Private AI Assistant",
    pitch: "Your own documents, answered on your own hardware, with nothing leaving the building.",
    scope: [
      "Local LLM deployment on the workstation, sized to a sparse MoE model",
      "Corporate knowledge base built from policies, SOPs and handbooks",
      "Private document search with citations back to the source page",
      "Internal chat interface, on the company network only",
      "Role-based access so finance documents are not visible to the factory floor",
      "Query logging and an evaluation set so answer quality can be measured, not argued about",
    ],
    firstBuyer: "Corporate HR, compliance and IT",
    why: "It is the easiest thing to demonstrate and the easiest thing to value: staff stop interrupting each other to ask where a policy is.",
  },
  {
    code: "B",
    name: "AI Network Operations Assistant",
    pitch: "The one where our own fifteen years of network operations is the product.",
    scope: [
      "Read-only integration with existing monitoring: Zabbix, LibreNMS, Cacti, syslog",
      "Firewall and device log summarisation",
      "Incident classification and first-pass triage",
      "Root cause analysis drafts an engineer edits rather than writes",
      "Automated shift and daily NOC reports",
      "A searchable assistant over the team's own runbooks",
    ],
    firstBuyer: "ISP and data-centre heads of operations, enterprise IT managers",
    why: "No competitor in this market can build it credibly. Read-only at the start: the assistant never touches a firewall rule or a router configuration.",
  },
  {
    code: "C",
    name: "Enterprise AI Automation",
    pitch: "Paper in, structured data out, with a human approving every step that matters.",
    scope: [
      "Invoice and purchase-order data extraction with OCR",
      "Procurement document processing and comparison",
      "HR workflow automation: leave, onboarding, letters",
      "Document classification and contract summarisation",
      "Approval workflows with a mandatory human checkpoint",
    ],
    firstBuyer: "Finance and procurement heads in manufacturing and logistics",
    why: "The hardest to deliver and the easiest to prove a return on, because the before-and-after is measured in hours of clerical work.",
  },
  {
    code: "D",
    name: "AI Infrastructure Services",
    pitch: "The wrapper that turns the other three into a business rather than a series of projects.",
    scope: [
      "Workstation supply, configured and imaged",
      "Platform installation and hardening",
      "Advisory on model selection, sizing and data governance",
      "Managed private AI: we run it, tune it, and swap models as better ones ship",
      "Annual maintenance with a defined response time",
    ],
    firstBuyer: "Whoever signed the first project",
    why: "Recurring revenue is what makes the third year worth more than the first two put together.",
  },
];
