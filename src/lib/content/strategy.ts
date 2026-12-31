/** Business strategy content: canvas, SWOT, positioning, roadmap, risk register. */

export const VALUE_PROPOSITION = {
  oneLine:
    "Your company's own knowledge, answered in your own building, on hardware you own — delivered and supported by people who have run production infrastructure in Bangladesh for years.",
  for: "Bangladeshi enterprises holding documents they cannot put into a public cloud AI service",
  unlike:
    "a cloud subscription priced in dollars, or a GPU server that needs a rack, three-phase power and cooling",
  we: "install a 140-watt workstation, load it with the company's own documents, and make it answer questions with citations",
  proof:
    "a four-week paid pilot on the client's real documents, with a measured before-and-after, before anyone buys hardware",
};

export const CANVAS = [
  { block: "Customer segments", items: ["ISPs and data centres", "Corporate enterprises and conglomerates", "Banks and NBFIs", "Garments and manufacturing", "Software houses with no-cloud client contracts"] },
  { block: "Value propositions", items: ["Confidential documents never leave the building", "No dollar subscription, no rack, no cooling", "Answers with citations, not a chatbot that guesses", "A supplier who can be in the building the same day"] },
  { block: "Channels", items: ["Partner 2's existing hardware customer base", "Direct technical selling by Partner 1", "Referral from each reference client", "One technical seminar a quarter", "Written technical content that qualifies inbound"] },
  { block: "Customer relationships", items: ["Consultative pre-sales with a working demo", "Paid pilot before any hardware commitment", "Named engineer on every annual contract", "Quarterly review of what the assistant is actually being asked"] },
  { block: "Revenue streams", items: ["Workstation and accessories", "Paid pilot", "Implementation", "Annual maintenance contract", "Managed private AI subscription", "Training and advisory days"] },
  { block: "Key resources", items: ["The demo workstation", "A repeatable deployment stack", "Partner 1's operations experience", "Partner 2's import, credit and client relationships", "A reference client willing to be named"] },
  { block: "Key activities", items: ["Pilot delivery", "Knowledge-pipeline engineering", "Benchmarking and model selection", "Pre-sales demonstration", "Support and model refresh"] },
  { block: "Key partners", items: ["Focuscom, the hardware manufacturer", "Local system integrators as a channel", "A freelance OCR and Bengali NLP specialist", "An accountant and a company secretary"] },
  { block: "Cost structure", items: ["Delivery engineers, the largest line", "Hardware cost of goods", "Warranty reserve", "Sales and marketing", "Overhead, deliberately low in year one"] },
];

export const SWOT = {
  strengths: [
    "Partner 1 has run production networks and operations for years, which makes Solution B credible in a way no competitor can copy quickly",
    "Partner 2 already imports hardware, holds supplier relationships and has an existing corporate customer list",
    "The product genuinely fits the constraint that matters locally: low power, no rack, no cooling",
    "A two-person company has almost no fixed cost, so it can survive a slow first year that would kill a funded competitor",
  ],
  weaknesses: [
    "No AI delivery track record and no reference client on day one",
    "Tk 1,000,000 is thin for a business that carries hardware stock",
    "Neither partner is a full-time software engineer; the knowledge pipeline needs a hire or a contractor",
    "Vendor qualification at a bank may screen out a company this new before the pitch is heard",
  ],
  opportunities: [
    "Data-residency pressure is rising, and public cloud AI is hard to approve for regulated data",
    "Cloud AI priced in dollars is increasingly painful at current exchange rates",
    "No established local competitor was found selling on-premises enterprise AI as a packaged service",
    "Every deployment creates a support annuity, which compounds",
  ],
  threats: [
    "DRAM prices moved roughly 75% during 2026 and can move again in either direction",
    "A funded competitor or a large integrator entering the same space",
    "Cloud providers offering a local data-residency option, which would remove the main argument",
    "A single warranty failure on a production deployment, with service three to six weeks away in Shenzhen",
    "Model progress making the 96GB memory ceiling look small within two years",
  ],
};

export const POSITIONING = {
  statement:
    "The private AI company for organisations whose documents cannot leave the building.",
  notThis: [
    "Not a hardware reseller. The box is a component of the service, never the headline.",
    "Not a cloud AI competitor. For anything that can go to the cloud, the cloud is better and we should say so.",
    "Not a custom software house. Three productised solutions, repeatable, not bespoke every time.",
  ],
  priceStance:
    "Quote one solution price. Never itemise the workstation, because a buyer who can search for the part number will spend the meeting negotiating the box instead of discussing the outcome.",
};

export const PLAN_90 = [
  {
    phase: "Days 1-15",
    goal: "Prove the hardware does what the brochure says",
    actions: [
      "Benchmark the demo unit against the vendor's own table and record every number",
      "Measure prompt-processing speed at 1k, 4k, 8k and 16k tokens of context; this decides the demo design",
      "Test retrieval quality on Bengali-language documents and write down the honest result",
      "Test five, ten and twenty concurrent users and find where response time breaks",
      "Rebuild the unit from a clean image and document exactly what is installed",
      "Register the company, open the bank account, apply for the trade licence and BIN",
    ],
    exit: "A one-page benchmark sheet that can be handed to a technical buyer without embarrassment",
  },
  {
    phase: "Days 16-35",
    goal: "Build one demo worth travelling to see",
    actions: [
      "Build Solution A on a realistic synthetic policy corpus: fifty documents, role-based access, citations",
      "Build Solution B on anonymised NOC logs and runbooks from Partner 1's own experience",
      "Write the evaluation set: thirty questions with known correct answers, scored before and after",
      "Record a six-minute screen capture for the people who will not take a meeting",
      "Decide the standard build and get the SSD upgrade and UPS costed",
    ],
    exit: "A demo that survives hostile questions from a technical buyer",
  },
  {
    phase: "Days 36-55",
    goal: "Get in front of twenty qualified companies",
    actions: [
      "Build the target list: twenty named companies, five from each priority sector, with a named contact",
      "Partner 2 introduces from the existing hardware customer base",
      "Publish one technical write-up on running large models locally, with the real numbers",
      "Produce the proposal template, the pilot scope of work, and a one-page capability sheet",
      "Agree the pilot price and refuse to do unpaid proofs of concept",
    ],
    exit: "Eight to ten discovery meetings booked",
  },
  {
    phase: "Days 56-75",
    goal: "Convert meetings into paid pilots",
    actions: [
      "Run on-site demonstrations using the client's own sample documents wherever possible",
      "Issue two to three pilot proposals at the agreed price",
      "Negotiate advance-replacement warranty terms with the supplier, in writing",
      "Confirm whether Tk 550,000 is the cost or the client price, and fix the model accordingly",
    ],
    exit: "At least one signed, paid pilot with an advance received",
  },
  {
    phase: "Days 76-90",
    goal: "Deliver a pilot that becomes a reference",
    actions: [
      "Deliver the first pilot end to end and measure the before-and-after honestly",
      "Ask for a written reference and permission to use the client's name",
      "Convert the pilot into a full project proposal with hardware",
      "Review every assumption in this model against what the first ninety days actually showed",
    ],
    exit: "One reference client, one project proposal issued, and a financial model corrected by reality",
  },
];

export const ROADMAP_12 = [
  { quarter: "Q1", theme: "Prove and package", milestones: ["Company registered and banked", "Benchmark sheet published", "Two demos built", "First paid pilot signed"] },
  { quarter: "Q2", theme: "First reference", milestones: ["First pilot delivered and referenced", "First full project with hardware signed", "First AI engineer hired", "Advance-replacement warranty agreed in writing"] },
  { quarter: "Q3", theme: "Repeatability", milestones: ["Deployment reduced to a documented, repeatable process", "Three projects live", "Solution B sold to an ISP", "Second engineer hired"] },
  { quarter: "Q4", theme: "Recurring revenue", milestones: ["First annual maintenance contracts renewing", "Managed service launched", "Six to eight projects delivered", "EBITDA positive on a run-rate basis"] },
];

export const ROADMAP_3Y = [
  {
    year: "Year 1",
    title: "Earn the right to be believed",
    body:
      "One reference client matters more than revenue. Keep fixed costs low, refuse unpaid proofs of concept, and finish every pilot properly. Expect the first year to be about proving the model rather than making money from it.",
  },
  {
    year: "Year 2",
    title: "Make delivery repeatable",
    body:
      "Turn the first deployments into a process a new engineer can follow. Build the support annuity. This is the year the business either develops operating leverage or stays a two-person consultancy with a hardware sideline.",
  },
  {
    year: "Year 3",
    title: "Own the category locally",
    body:
      "Recurring revenue should cover the fixed cost base, so projects become upside rather than survival. Add a second hardware tier for clients who outgrow 96GB, and consider a channel through system integrators who have the relationships but not the capability.",
  },
];

export const PARTNERSHIP = [
  { topic: "Ownership", position: "50 / 50, configurable in Settings. Equal ownership works only with unequal, written decision rights." },
  { topic: "Partner 1 — Technical", position: "Solution architecture, delivery, integration, support, hiring and managing engineers. Final say on what is technically promised to a client." },
  { topic: "Partner 2 — Commercial", position: "Hardware sourcing, import, vendor management, stock, pricing of the hardware line, commercial operations. Final say on what is bought and at what price." },
  { topic: "Deadlock", position: "Name the tie-breaker now, while it is theoretical. An agreed neutral third party for anything the two cannot resolve in a week." },
  { topic: "Drawings", position: "Neither partner draws until the month set in Settings. Equal drawings regardless of hours worked, or the resentment starts in month four." },
  { topic: "The demo unit", position: "Recommended: Partner 2 retains ownership and consigns it. This keeps roughly Tk 600,000 of working capital in the company and is the single highest-value decision on this page." },
  { topic: "Hardware transfer price", position: "Agree in writing what the company pays Partner 2's hardware business per unit, before the first order. This is the most likely source of a future dispute." },
  { topic: "Exit", position: "A simple buyout formula agreed at the start, based on a multiple of recurring revenue, is worth more than any amount of goodwill later." },
];

export interface Risk {
  id: string;
  category: string;
  risk: string;
  likelihood: "Low" | "Medium" | "High";
  impact: "Low" | "Medium" | "High" | "Severe";
  mitigation: string;
  owner: string;
}

export const RISKS: Risk[] = [
  {
    id: "R1",
    category: "Commercial",
    risk: "Tk 550,000 turns out to be the client price, not our cost, erasing the hardware margin",
    likelihood: "Medium",
    impact: "Severe",
    mitigation:
      "Confirm in writing before any quotation leaves the office. The model has a switch for both readings; run it both ways in the first week and see what the business looks like.",
    owner: "Partner 2",
  },
  {
    id: "R2",
    category: "Cash",
    risk: "The plan runs out of money around month seven",
    likelihood: "High",
    impact: "Severe",
    mitigation:
      "Take the demo unit on consignment, order stock only against a cleared client advance, raise the advance to 60%, and defer partner drawings. Measured together on the Investment Planning page, these four changes close the gap.",
    owner: "Both",
  },
  {
    id: "R3",
    category: "Technical",
    risk: "Prompt processing is too slow for a convincing document-assistant demo",
    likelihood: "Medium",
    impact: "High",
    mitigation:
      "Measure it in week one. Design around it: retrieve three chunks not twenty, cache the system prompt, keep the model resident, warm the machine before any demonstration.",
    owner: "Partner 1",
  },
  {
    id: "R4",
    category: "Technical",
    risk: "Bengali-language retrieval quality is not good enough to sell",
    likelihood: "Medium",
    impact: "High",
    mitigation:
      "Test on real documents in week one. If it falls short, sell English-document use cases only and say so plainly, rather than discovering it in a pilot.",
    owner: "Partner 1",
  },
  {
    id: "R5",
    category: "Supply",
    risk: "A warranty failure leaves a client's production service down for weeks",
    likelihood: "Medium",
    impact: "Severe",
    mitigation:
      "Negotiate advance replacement in writing. Hold a swap-out unit in stock from the second project. Price the reserve into every deal and never spend it.",
    owner: "Partner 2",
  },
  {
    id: "R6",
    category: "Supply",
    risk: "DRAM prices move sharply again, having moved roughly 75% during 2026",
    likelihood: "High",
    impact: "Medium",
    mitigation:
      "Do not hold speculative stock. Quote with a validity period of fourteen days. Order against confirmed advances only.",
    owner: "Partner 2",
  },
  {
    id: "R7",
    category: "Security",
    risk: "The pre-installed assistant and its undocumented integrations fail a client's security review",
    likelihood: "High",
    impact: "High",
    mitigation:
      "Wipe and reimage every unit. Maintain a documented standard build and be able to show exactly what is installed and what talks to the network.",
    owner: "Partner 1",
  },
  {
    id: "R8",
    category: "Market",
    risk: "Buyers expect a free proof of concept and will not pay for a pilot",
    likelihood: "Medium",
    impact: "High",
    mitigation:
      "Hold the line on a paid pilot; a free one has no commitment behind it and consumes the only demo unit. If the market genuinely refuses, shorten the pilot rather than making it free.",
    owner: "Both",
  },
  {
    id: "R9",
    category: "Delivery",
    risk: "Sales outruns delivery capacity and quality collapses",
    likelihood: "Medium",
    impact: "High",
    mitigation:
      "Watch the capacity utilisation figure in the projection. Above 100% the model subcontracts at a higher day rate; above about 120% sustained, hire rather than subcontract.",
    owner: "Partner 1",
  },
  {
    id: "R10",
    category: "Partnership",
    risk: "The two partners disagree about the hardware transfer price or about effort versus reward",
    likelihood: "Medium",
    impact: "High",
    mitigation:
      "Agree the transfer price, the drawing policy and the deadlock mechanism in writing before the first order. A short document now prevents a long argument later.",
    owner: "Both",
  },
  {
    id: "R11",
    category: "Technical",
    risk: "The 96GB memory ceiling becomes a limitation as models grow",
    likelihood: "Medium",
    impact: "Medium",
    mitigation:
      "Memory is soldered, so there is no upgrade. Size every deployment against models available today, and plan a second hardware tier for year three.",
    owner: "Partner 1",
  },
  {
    id: "R12",
    category: "Market",
    risk: "A cloud provider offers local data residency, removing the main argument",
    likelihood: "Low",
    impact: "High",
    mitigation:
      "Build the business on delivery capability and the support annuity, not on the data-residency argument alone. The knowledge pipeline is the defensible part.",
    owner: "Both",
  },
];
