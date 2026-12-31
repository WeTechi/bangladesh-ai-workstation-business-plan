/**
 * Bangladesh B2B market analysis.
 *
 * EVIDENCE DISCIPLINE. This file contains no market sizes, no adoption
 * statistics, no competitor prices and no demand figures, because none could
 * be sourced reliably for enterprise private-AI deployment in Bangladesh.
 * Inventing them would make the plan feel authoritative and be worthless.
 *
 * What is here instead is structural reasoning: who has the problem, who signs,
 * what stops them, and how to reach them. Each sector carries an explicit
 * confidence note. Where a number would normally sit, there is a question for
 * the first ninety days to answer with real conversations.
 */

export type Confidence = "reasoned" | "assumption" | "unknown";

export interface Sector {
  rank: number;
  name: string;
  useCases: string[];
  painPoints: string[];
  decisionMakers: string[];
  budget: string;
  salesCycle: string;
  barriers: string[];
  entry: string;
  acquisition: string;
  confidence: Confidence;
  confidenceNote: string;
}

export const SECTORS: Sector[] = [
  {
    rank: 1,
    name: "Banks and financial institutions",
    useCases: [
      "Circular and policy assistant for branch staff",
      "Internal audit and compliance document search",
      "Credit file and KYC document summarisation",
      "IT and information-security policy assistant",
    ],
    painPoints: [
      "Regulatory and internal circulars accumulate faster than anyone can read them",
      "Branch staff phone head office for answers that already exist in writing",
      "Public cloud AI is difficult or impossible to approve for customer data",
    ],
    decisionMakers: ["Head of IT", "Chief Information Security Officer", "Head of Operations", "Board IT committee for anything material"],
    budget: "The largest budgets of any sector on this list, and the slowest to release. Expect a formal tender or at least three quotations.",
    salesCycle: "Six to twelve months. Nothing moves without an information-security review.",
    barriers: [
      "Security and data-residency review is mandatory and thorough",
      "Procurement favours vendors with a track record and audited accounts",
      "A two-person company may be screened out on vendor-qualification criteria alone",
    ],
    entry:
      "Do not lead here. Win a reference client in an easier sector first, then approach banks with a named deployment behind you. When you do, lead with the security story: the model runs on their hardware, inside their network, and the logs prove nothing left.",
    acquisition:
      "Warm introductions through Partner 2's existing hardware customers. A seminar for bank IT heads is worth more than fifty cold calls.",
    confidence: "reasoned",
    confidenceNote:
      "The pain is real and well understood. Whether a Bangladeshi bank will buy it from a new company at this price is completely untested.",
  },
  {
    rank: 2,
    name: "ISP, data centres and IT infrastructure",
    useCases: [
      "NOC shift reporting and handover summaries",
      "Firewall and device log analysis",
      "Incident classification and first-pass triage",
      "Root cause analysis drafting",
      "Runbook and documentation assistant",
    ],
    painPoints: [
      "Engineers spend hours a week writing reports nobody enjoys writing",
      "Tribal knowledge lives in the heads of two or three senior people",
      "Log volume far exceeds what a human can read during an incident",
    ],
    decisionMakers: ["Head of Network Operations", "CTO", "Managing Director in owner-run ISPs"],
    budget: "Smaller than a bank's, but released far faster. An owner-run ISP can decide in one meeting.",
    salesCycle: "Two to four months. Technical buyers who evaluate on the demo, not the brochure.",
    barriers: [
      "They will ask hard technical questions and expect real answers",
      "Many have tried a cloud chatbot already and formed an opinion",
      "Tight margins make them price-sensitive",
    ],
    entry:
      "Start here. Partner 1 has spent years in exactly these operations centres, which means the demo can be built on real NOC problems rather than a generic chatbot. This is the one sector where the team is unambiguously the most credible vendor in the room.",
    acquisition:
      "Direct approach through the existing professional network. Publish one genuinely useful technical write-up and let it do the qualifying.",
    confidence: "reasoned",
    confidenceNote:
      "The strongest match between what the team can build and what the buyer needs. Pricing tolerance is the open question.",
  },
  {
    rank: 3,
    name: "Garments and manufacturing",
    useCases: [
      "Buyer compliance and audit document search",
      "Standard operating procedure assistant for line supervisors",
      "Purchase order and invoice data extraction",
      "Safety and quality documentation",
    ],
    painPoints: [
      "Buyer audits demand documents nobody can locate quickly",
      "Compliance paperwork is enormous and mostly unsearchable",
      "Clerical staff re-key the same data from PDFs every day",
    ],
    decisionMakers: ["Director or owner", "Head of Compliance", "IT Manager where one exists"],
    budget: "Decided by the owner. If the owner is convinced, the money appears; if not, no amount of process helps.",
    salesCycle: "Three to six months, almost entirely dependent on reaching the decision-maker.",
    barriers: [
      "Low digital maturity in many factories; documents may be on paper",
      "Scepticism toward software that has disappointed before",
      "Bengali-language documents, which must be tested honestly before promising anything",
    ],
    entry:
      "Lead with the document-extraction use case, because the saving is countable in hours. Run the pilot on one department, not the whole group.",
    acquisition:
      "Owner-to-owner introductions. Industry association events. One satisfied factory in a group brings the rest of the group.",
    confidence: "assumption",
    confidenceNote:
      "Bengali-language retrieval quality on real factory documents has not been tested. Test it on the demo unit before quoting anyone.",
  },
  {
    rank: 4,
    name: "Corporate enterprises and conglomerates",
    useCases: [
      "HR policy and employee handbook assistant",
      "Procurement policy and approval-process assistant",
      "Contract summarisation",
      "Internal helpdesk deflection",
    ],
    painPoints: [
      "HR answers the same twenty questions every week",
      "Policy documents are scattered across shared drives and email",
      "New joiners take months to learn where anything is",
    ],
    decisionMakers: ["Head of HR", "Head of IT", "Group CFO for the budget"],
    budget: "Mid-range, with a real appetite for anything that reduces headcount pressure.",
    salesCycle: "Four to eight months.",
    barriers: [
      "AI projects get assigned to whoever is least busy, then stall",
      "Internal IT may prefer a cloud product they already pay for",
    ],
    entry:
      "The cleanest demo of all: load fifty of their own policy documents and let the HR head ask their own questions. The pilot sells itself or it does not, and either way you find out in four weeks.",
    acquisition: "Referral from the first reference client. A short executive briefing, not a product pitch.",
    confidence: "reasoned",
    confidenceNote: "Highest-probability second sector after ISP. The use case is universal.",
  },
  {
    rank: 5,
    name: "Software and IT services companies",
    useCases: [
      "Local coding assistance where client contracts forbid cloud AI",
      "Internal documentation and codebase assistant",
      "A platform for their own AI product development",
    ],
    painPoints: [
      "Offshore clients increasingly prohibit sending source code to public AI services",
      "Per-seat cloud AI subscriptions in dollars are painful at current exchange rates",
    ],
    decisionMakers: ["CTO", "Head of Engineering", "Managing Director"],
    budget: "Modest, but they understand the technology and waste nobody's time.",
    salesCycle: "One to three months. The shortest cycle on this list.",
    barriers: [
      "They can and will evaluate the hardware themselves",
      "Some will simply buy the box and skip the services, which is the low-margin outcome",
    ],
    entry:
      "Useful as an early, fast reference even at a thin margin. Be explicit that this sector is bought for the logo and the learning, not the profit.",
    acquisition: "Developer community, technical meetups, a well-written benchmark post.",
    confidence: "reasoned",
    confidenceNote:
      "The contractual pressure against cloud AI in outsourced development is real and growing. Its strength in Bangladesh specifically is not measured.",
  },
  {
    rank: 6,
    name: "Healthcare organisations",
    useCases: [
      "Clinical protocol and formulary assistant",
      "Medical records summarisation, strictly on-premises",
      "Insurance and billing document processing",
    ],
    painPoints: [
      "Patient data cannot go to a public cloud service",
      "Protocols and formularies change and nobody reads the circular",
    ],
    decisionMakers: ["Hospital Director", "Head of IT", "Medical Superintendent"],
    budget: "Varies enormously between a corporate hospital chain and a single clinic.",
    salesCycle: "Six to twelve months.",
    barriers: [
      "Patient safety raises the bar for accuracy far above any other sector",
      "A wrong answer here has consequences that a wrong HR answer does not",
      "Regulatory position on AI in clinical settings is unsettled",
    ],
    entry:
      "Approach only for administrative and back-office use cases to begin with. Do not go near clinical decision support. Say so in the first meeting; the restraint builds more trust than the pitch would.",
    acquisition: "Through the IT head, not the clinical side.",
    confidence: "assumption",
    confidenceNote: "Attractive on paper, slow and risky in practice. Deliberately ranked low.",
  },
  {
    rank: 7,
    name: "Universities and research institutions",
    useCases: [
      "A shared research compute resource for an AI or data science department",
      "Library and thesis search",
      "Administrative document assistant",
    ],
    painPoints: [
      "No affordable local compute for students working with modern models",
      "Cloud GPU credits in dollars are out of reach for most departments",
    ],
    decisionMakers: ["Department head", "Vice-Chancellor's office", "Procurement committee"],
    budget: "Small, grant-dependent, and tied to an annual cycle.",
    salesCycle: "Six to eighteen months, and governed by the budget calendar rather than by need.",
    barriers: [
      "Public procurement rules",
      "Payment delays that a company this size cannot absorb",
      "Price is usually the deciding criterion, which erases the services margin",
    ],
    entry:
      "Not a revenue sector in the first two years. Worth one placement at near cost for the credibility and the graduates it introduces you to.",
    acquisition: "Academic contacts, a guest lecture, a student competition.",
    confidence: "assumption",
    confidenceNote: "Treated as marketing spend rather than as a sales channel.",
  },
];

export const UNKNOWNS = [
  "How many Bangladeshi enterprises have an approved budget line for AI in the coming financial year. No credible local survey was found.",
  "What a comparable on-premises AI deployment currently sells for locally, if anyone is selling one at all. No competitor pricing could be sourced.",
  "Whether retrieval over Bengali-language documents performs well enough on this hardware to be sold. Testable on the demo unit in week one, and nothing should be promised in Bengali until it is.",
  "Whether corporate buyers will accept a four-week paid pilot, or expect a free proof of concept. This single question decides whether the cash plan works.",
  "How much the DRAM shortage will move the hardware cost over the next twelve months. It moved roughly 75% during 2026.",
];

export const COMPETITION = [
  {
    who: "Public cloud AI (ChatGPT, Claude, Gemini, Copilot)",
    strength: "Better models, no capital cost, already in use informally by staff",
    weakness: "Data leaves the building. Priced in dollars. No control over what the model is shown.",
    position:
      "Do not argue that the local model is better, because it is not. Argue that for the documents that cannot leave, it is the only option — and propose using both.",
  },
  {
    who: "Local system integrators and hardware resellers",
    strength: "Established relationships, credit lines, purchase-order history with the client",
    weakness: "No AI delivery capability; they can sell the box but not make it useful",
    position:
      "Several of them are potential channel partners rather than rivals. They have the relationship; we have the thing that makes the box work.",
  },
  {
    who: "Nvidia-based GPU servers from a traditional vendor",
    strength: "Higher performance per box, a brand procurement already trusts",
    weakness: "Multiple times the price, needs a rack, power and cooling the client may not have",
    position:
      "Concede the performance point immediately. Compete on total cost and on the fact that it can be installed in a cupboard next week.",
  },
  {
    who: "An internal IT team doing it themselves",
    strength: "Free in cash terms; the tools are open source",
    weakness:
      "Assembling a stack is a weekend; making it answer correctly over a company's own documents, with access control and evaluation, is not",
    position:
      "This is the real competitor and it should be respected. The honest answer is that the hardware is the easy part and the knowledge pipeline is the work.",
  },
];
