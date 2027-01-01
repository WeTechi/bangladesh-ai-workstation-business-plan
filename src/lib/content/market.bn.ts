/**
 * Bangla twin of market.ts. Same shapes, same order, same count.
 *
 * The evidence discipline carries over unchanged: no market sizes, no
 * adoption statistics, no competitor prices. Translating a number that was
 * never sourced would not make it true.
 */

import type { Sector } from "./market";

export const SECTORS: Sector[] = [
  {
    rank: 1,
    name: "ব্যাংক ও আর্থিক প্রতিষ্ঠান",
    useCases: [
      "শাখার কর্মীদের জন্য circular ও policy assistant",
      "Internal audit ও compliance নথি খোঁজা",
      "Credit file ও KYC নথির সারসংক্ষেপ",
      "IT ও information-security policy assistant",
    ],
    painPoints: [
      "নিয়ন্ত্রক ও অভ্যন্তরীণ circular যত দ্রুত জমে, কেউ তত দ্রুত পড়ে উঠতে পারে না",
      "যে উত্তর আগে থেকেই লিখিত আছে, শাখার কর্মীরা সেটার জন্য হেড অফিসে ফোন করেন",
      "Public cloud AI-তে গ্রাহকের data তোলার অনুমোদন পাওয়া কঠিন, অনেক সময় অসম্ভব",
    ],
    decisionMakers: ["Head of IT", "Chief Information Security Officer", "Head of Operations", "বড় কিছু হলে Board IT committee"],
    budget: "এই তালিকার মধ্যে সবচেয়ে বড় বাজেট, আর ছাড় হতে সবচেয়ে ধীর। আনুষ্ঠানিক দরপত্র, নয়তো অন্তত তিনটি quotation লাগবে ধরে নিন।",
    salesCycle: "ছয় থেকে বারো মাস। Information-security review ছাড়া কিছুই এগোয় না।",
    barriers: [
      "নিরাপত্তা ও data কোথায় থাকবে — এই পর্যালোচনা বাধ্যতামূলক ও খুঁটিনাটি",
      "Procurement এমন vendor পছন্দ করে যাদের অতীত রেকর্ড আর নিরীক্ষিত হিসাব আছে",
      "দুই জনের কোম্পানি vendor-qualification-এর শর্তেই বাদ পড়ে যেতে পারে",
    ],
    entry:
      "এখান থেকে শুরু করবেন না। আগে সহজ কোনো খাতে একটা reference client জিতুন, তারপর নাম ধরে একটা deployment পেছনে নিয়ে ব্যাংকে যান। যখন যাবেন, নিরাপত্তার গল্প দিয়েই শুরু করুন: model চলে তাদের নিজের hardware-এ, তাদের নিজের network-এর ভেতরে, আর log-ই প্রমাণ করে কিছু বাইরে যায়নি।",
    acquisition:
      "Partner 2-এর বিদ্যমান hardware client-দের মাধ্যমে পরিচিতি। ব্যাংকের IT প্রধানদের জন্য একটা seminar পঞ্চাশটা cold call-এর চেয়েও দামি।",
    confidence: "reasoned",
    confidenceNote:
      "সমস্যাটা সত্যি এবং সবাই বোঝে। কিন্তু বাংলাদেশের কোনো ব্যাংক একটা নতুন কোম্পানির কাছ থেকে এই দামে এটা কিনবে কিনা, সেটা একেবারেই অপরীক্ষিত।",
  },
  {
    rank: 2,
    name: "ISP, data centre ও IT infrastructure",
    useCases: [
      "NOC-এর shift report ও handover-এর সারসংক্ষেপ",
      "Firewall ও device log বিশ্লেষণ",
      "Incident শ্রেণিবিন্যাস ও প্রথম ধাপের triage",
      "Root cause analysis-এর খসড়া",
      "Runbook ও documentation assistant",
    ],
    painPoints: [
      "Engineer-রা সপ্তাহে ঘণ্টার পর ঘণ্টা এমন report লেখেন, যা লিখতে কারোরই ভালো লাগে না",
      "গুরুত্বপূর্ণ জ্ঞানটা দুই-তিনজন সিনিয়রের মাথায় থাকে, কোথাও লেখা নেই",
      "Incident-এর সময় log-এর পরিমাণ একজন মানুষের পড়ার ক্ষমতার অনেক বাইরে",
    ],
    decisionMakers: ["Head of Network Operations", "CTO", "মালিক-চালিত ISP-তে Managing Director"],
    budget: "ব্যাংকের চেয়ে ছোট, কিন্তু ছাড় হয় অনেক দ্রুত। মালিক-চালিত একটা ISP এক মিটিংয়েই সিদ্ধান্ত নিতে পারে।",
    salesCycle: "দুই থেকে চার মাস। Technical buyer, যারা brochure নয় — demo দেখে বিচার করেন।",
    barriers: [
      "কঠিন technical প্রশ্ন করবেন আর সত্যিকারের উত্তর আশা করবেন",
      "অনেকেই আগে cloud chatbot চেষ্টা করেছেন আর একটা মত তৈরি করে ফেলেছেন",
      "Margin কম বলে দামের ব্যাপারে সংবেদনশীল",
    ],
    entry:
      "এখান থেকেই শুরু করুন। Partner 1 বছরের পর বছর ঠিক এই operations centre গুলোতেই কাজ করেছেন, তাই demo-টা সাধারণ chatbot নয় — সত্যিকারের NOC সমস্যার উপর বানানো যায়। এটাই একমাত্র খাত, যেখানে ঘরের মধ্যে আমরাই নিঃসন্দেহে সবচেয়ে বিশ্বাসযোগ্য vendor।",
    acquisition:
      "বিদ্যমান পেশাগত পরিচিতির মাধ্যমে সরাসরি যোগাযোগ। সত্যিই কাজের একটা technical লেখা প্রকাশ করুন, সেটাই lead বাছাই করে দেবে।",
    confidence: "reasoned",
    confidenceNote:
      "দল যা বানাতে পারে আর buyer-এর যা দরকার — এই দুইয়ের সবচেয়ে ভালো মিল এখানেই। খোলা প্রশ্ন একটাই: তারা কত দাম দিতে রাজি।",
  },
  {
    rank: 3,
    name: "গার্মেন্টস ও উৎপাদন",
    useCases: [
      "Buyer compliance ও audit নথি খোঁজা",
      "লাইন সুপারভাইজারদের জন্য SOP assistant",
      "Purchase order ও invoice থেকে data বের করা",
      "নিরাপত্তা ও মান সংক্রান্ত নথিপত্র",
    ],
    painPoints: [
      "Buyer audit-এ এমন নথি চাওয়া হয়, যা কেউ দ্রুত খুঁজে বের করতে পারে না",
      "Compliance-এর কাগজপত্র বিশাল, আর বেশিরভাগই খোঁজা যায় না",
      "কেরানিরা প্রতিদিন একই data PDF থেকে আবার টাইপ করেন",
    ],
    decisionMakers: ["পরিচালক বা মালিক", "Head of Compliance", "যেখানে আছে, সেখানে IT Manager"],
    budget: "মালিক ঠিক করেন। মালিক বুঝলে টাকা বেরিয়ে আসে; না বুঝলে যত প্রক্রিয়াই থাক, কিছু হয় না।",
    salesCycle: "তিন থেকে ছয় মাস, আর প্রায় পুরোটাই নির্ভর করে সিদ্ধান্তদাতার কাছে পৌঁছানোর উপর।",
    barriers: [
      "অনেক কারখানায় digital অভ্যাস কম; নথি কাগজেও থাকতে পারে",
      "আগে হতাশ করা software নিয়ে সন্দেহ",
      "বাংলা নথি — কাউকে কথা দেওয়ার আগে এটা সৎভাবে পরীক্ষা করতেই হবে",
    ],
    entry:
      "নথি থেকে data বের করার use case দিয়ে শুরু করুন, কারণ সেখানে সাশ্রয়টা ঘণ্টায় গুনে দেখানো যায়। Pilot চালান একটা বিভাগে, পুরো গ্রুপে নয়।",
    acquisition:
      "মালিকের কাছ থেকে মালিকের পরিচয়। শিল্প সমিতির অনুষ্ঠান। একটা গ্রুপে একটা কারখানা খুশি হলে বাকি গ্রুপটাও আসে।",
    confidence: "assumption",
    confidenceNote:
      "সত্যিকারের কারখানার নথিতে বাংলা retrieval কেমন কাজ করে, তা পরীক্ষা করা হয়নি। কাউকে দাম বলার আগে demo unit-এ পরীক্ষা করে নিন।",
  },
  {
    rank: 4,
    name: "কর্পোরেট প্রতিষ্ঠান ও গ্রুপ অব কোম্পানিজ",
    useCases: [
      "HR policy ও কর্মী handbook assistant",
      "Procurement policy ও অনুমোদন প্রক্রিয়ার assistant",
      "চুক্তির সারসংক্ষেপ",
      "Internal helpdesk-এর চাপ কমানো",
    ],
    painPoints: [
      "HR প্রতি সপ্তাহে একই বিশটা প্রশ্নের উত্তর দেয়",
      "Policy-র নথি shared drive আর email-এ ছড়িয়ে ছিটিয়ে আছে",
      "নতুন কর্মীদের কোথায় কী আছে শিখতেই মাসের পর মাস লেগে যায়",
    ],
    decisionMakers: ["Head of HR", "Head of IT", "বাজেটের জন্য Group CFO"],
    budget: "মাঝারি, আর জনবলের চাপ কমায় এমন যেকোনো কিছুতে সত্যিকারের আগ্রহ আছে।",
    salesCycle: "চার থেকে আট মাস।",
    barriers: [
      "AI project সবচেয়ে কম ব্যস্ত লোকটার ঘাড়ে পড়ে, তারপর আটকে থাকে",
      "ভেতরের IT হয়তো এমন cloud পণ্য পছন্দ করবে যার টাকা তারা এমনিতেই দিচ্ছে",
    ],
    entry:
      "সবচেয়ে পরিষ্কার demo এটাই: তাদের নিজের পঞ্চাশটা policy নথি তুলে দিন আর HR প্রধানকে তাঁর নিজের প্রশ্ন করতে দিন। Pilot হয় নিজেই বিক্রি হয়ে যাবে, নয়তো হবে না — দুই ক্ষেত্রেই চার সপ্তাহে জেনে যাবেন।",
    acquisition: "প্রথম reference client-এর referral। পণ্যের pitch নয়, সংক্ষিপ্ত একটা executive briefing।",
    confidence: "reasoned",
    confidenceNote: "ISP-র পরে দ্বিতীয় সবচেয়ে সম্ভাবনাময় খাত। Use case-টা সর্বজনীন।",
  },
  {
    rank: 5,
    name: "Software ও IT service কোম্পানি",
    useCases: [
      "যেসব client চুক্তিতে cloud AI নিষেধ, সেখানে স্থানীয় coding সহায়তা",
      "অভ্যন্তরীণ documentation ও codebase assistant",
      "তাদের নিজেদের AI পণ্য বানানোর platform",
    ],
    painPoints: [
      "বিদেশি client ক্রমেই source code public AI service-এ পাঠানো নিষেধ করছে",
      "বর্তমান বিনিময় হারে ডলারে per-seat cloud AI subscription কষ্টকর",
    ],
    decisionMakers: ["CTO", "Head of Engineering", "Managing Director"],
    budget: "সামান্য, তবে তাঁরা প্রযুক্তিটা বোঝেন আর কারো সময় নষ্ট করেন না।",
    salesCycle: "এক থেকে তিন মাস। এই তালিকার সবচেয়ে ছোট চক্র।",
    barriers: [
      "তাঁরা নিজেরাই hardware যাচাই করতে পারেন, করবেনও",
      "কেউ কেউ শুধু বাক্সটা কিনে service বাদ দেবেন — সেটাই কম margin-এর পরিণতি",
    ],
    entry:
      "কম margin-এও দ্রুত একটা প্রাথমিক reference হিসেবে কাজে লাগে। পরিষ্কার করে বলুন — এই খাত থেকে লাভ নয়, নামটা আর শেখাটা নেওয়া হচ্ছে।",
    acquisition: "Developer community, technical meetup, ভালোভাবে লেখা একটা benchmark পোস্ট।",
    confidence: "reasoned",
    confidenceNote:
      "Outsourced development-এ cloud AI-এর বিরুদ্ধে চুক্তিগত চাপ সত্যি এবং বাড়ছে। তবে বাংলাদেশে এর জোর কতটা, তা মাপা হয়নি।",
  },
  {
    rank: 6,
    name: "স্বাস্থ্যসেবা প্রতিষ্ঠান",
    useCases: [
      "Clinical protocol ও formulary assistant",
      "রোগীর নথির সারসংক্ষেপ, কঠোরভাবে on-premises",
      "বিমা ও বিলিং নথি প্রক্রিয়াকরণ",
    ],
    painPoints: [
      "রোগীর data public cloud service-এ যেতে পারে না",
      "Protocol আর formulary বদলায়, কিন্তু circular কেউ পড়ে না",
    ],
    decisionMakers: ["হাসপাতাল পরিচালক", "Head of IT", "Medical Superintendent"],
    budget: "কর্পোরেট হাসপাতাল চেইন আর একক ক্লিনিকের মধ্যে আকাশ-পাতাল পার্থক্য।",
    salesCycle: "ছয় থেকে বারো মাস।",
    barriers: [
      "রোগীর নিরাপত্তার কারণে নির্ভুলতার মান অন্য যেকোনো খাতের চেয়ে অনেক উঁচু",
      "এখানে একটা ভুল উত্তরের যে পরিণতি, HR-এর ভুল উত্তরে তা নেই",
      "Clinical ক্ষেত্রে AI নিয়ে নিয়ন্ত্রক অবস্থান এখনো স্থির হয়নি",
    ],
    entry:
      "শুরুতে কেবল প্রশাসনিক ও back-office use case নিয়ে যান। Clinical সিদ্ধান্তে সহায়তার ধারেকাছেও যাবেন না। প্রথম মিটিংয়েই সেটা বলে দিন — এই সংযমটা pitch-এর চেয়ে বেশি আস্থা তৈরি করে।",
    acquisition: "Clinical দিক নয়, IT প্রধানের মাধ্যমে।",
    confidence: "assumption",
    confidenceNote: "কাগজে আকর্ষণীয়, বাস্তবে ধীর ও ঝুঁকিপূর্ণ। ইচ্ছে করেই নিচে রাখা হয়েছে।",
  },
  {
    rank: 7,
    name: "বিশ্ববিদ্যালয় ও গবেষণা প্রতিষ্ঠান",
    useCases: [
      "AI বা data science বিভাগের জন্য ভাগাভাগি করা গবেষণা compute",
      "লাইব্রেরি ও থিসিস খোঁজা",
      "প্রশাসনিক নথির assistant",
    ],
    painPoints: [
      "আধুনিক model নিয়ে কাজ করা শিক্ষার্থীদের জন্য সাশ্রয়ী স্থানীয় compute নেই",
      "ডলারে cloud GPU credit বেশিরভাগ বিভাগের নাগালের বাইরে",
    ],
    decisionMakers: ["বিভাগীয় প্রধান", "উপাচার্যের দপ্তর", "ক্রয় কমিটি"],
    budget: "ছোট, অনুদান-নির্ভর, আর বার্ষিক চক্রের সাথে বাঁধা।",
    salesCycle: "ছয় থেকে আঠারো মাস, আর প্রয়োজনের চেয়ে বাজেট ক্যালেন্ডারই এটা নিয়ন্ত্রণ করে।",
    barriers: [
      "সরকারি ক্রয়ের নিয়মকানুন",
      "পেমেন্টে দেরি, যা এত ছোট একটা কোম্পানি সামলাতে পারে না",
      "সাধারণত দামই শেষ কথা, যাতে service-এর margin মুছে যায়",
    ],
    entry:
      "প্রথম দুই বছরে এটা revenue-র খাত নয়। বিশ্বাসযোগ্যতা আর যেসব গ্র্যাজুয়েটের সাথে পরিচয় হবে — তার জন্য খরচের কাছাকাছি দামে একটা স্থাপন করা যেতে পারে।",
    acquisition: "একাডেমিক পরিচিতি, একটা অতিথি বক্তৃতা, শিক্ষার্থীদের একটা প্রতিযোগিতা।",
    confidence: "assumption",
    confidenceNote: "বিক্রির channel নয়, marketing খরচ হিসেবেই ধরা হয়েছে।",
  },
];

export const UNKNOWNS = [
  "আগামী অর্থবছরে বাংলাদেশের কতগুলো প্রতিষ্ঠানের AI-এর জন্য অনুমোদিত বাজেট আছে। বিশ্বাসযোগ্য কোনো স্থানীয় জরিপ পাওয়া যায়নি।",
  "একই রকম on-premises AI deployment এখানে কত দামে বিক্রি হয় — আদৌ কেউ বিক্রি করছে কিনা। প্রতিযোগীর কোনো দাম সংগ্রহ করা যায়নি।",
  "এই hardware-এ বাংলা নথির retrieval বিক্রি করার মতো ভালো কাজ করে কিনা। প্রথম সপ্তাহেই demo unit-এ পরীক্ষা করা যায়, আর তার আগে বাংলা নিয়ে কোনো কথা দেওয়া উচিত নয়।",
  "কর্পোরেট buyer চার সপ্তাহের paid pilot মেনে নেবে, নাকি বিনা পয়সায় proof of concept চাইবে। এই একটা প্রশ্নই ঠিক করে দেয় cash-এর পরিকল্পনা কাজ করবে কিনা।",
  "আগামী বারো মাসে DRAM-এর সংকট hardware-এর দাম কতটা নড়াবে। ২০২৬-এ এটা প্রায় ৭৫% নড়েছিল।",
];

export const COMPETITION = [
  {
    who: "Public cloud AI (ChatGPT, Claude, Gemini, Copilot)",
    strength: "ভালো model, কোনো মূলধনী খরচ নেই, কর্মীরা এমনিতেই অনানুষ্ঠানিকভাবে ব্যবহার করছেন",
    weakness: "Data ভবনের বাইরে চলে যায়। দাম ডলারে। Model-কে কী দেখানো হচ্ছে তার উপর কোনো নিয়ন্ত্রণ নেই।",
    position:
      "স্থানীয় model ভালো — এই তর্ক করবেন না, কারণ সেটা সত্যি নয়। যুক্তিটা হলো: যেসব নথি বাইরে যেতে পারে না, তাদের জন্য এটাই একমাত্র উপায় — আর প্রস্তাব দিন দুটোই ব্যবহার করতে।",
  },
  {
    who: "স্থানীয় system integrator ও hardware reseller",
    strength: "প্রতিষ্ঠিত সম্পর্ক, credit line, client-এর সাথে আগের purchase order-এর ইতিহাস",
    weakness: "AI delivery-র সক্ষমতা নেই; তাঁরা বাক্সটা বেচতে পারেন, কাজে লাগাতে পারেন না",
    position:
      "এঁদের কয়েকজন প্রতিদ্বন্দ্বী নন, সম্ভাব্য channel partner। সম্পর্কটা তাঁদের; বাক্সটাকে কাজের করে তোলে এমন জিনিসটা আমাদের।",
  },
  {
    who: "প্রচলিত vendor-এর Nvidia-ভিত্তিক GPU server",
    strength: "প্রতি বাক্সে বেশি পারফরম্যান্স, আর procurement আগে থেকেই ব্র্যান্ডটা বিশ্বাস করে",
    weakness: "কয়েক গুণ দাম, লাগে rack, বিদ্যুৎ আর cooling — যা client-এর নাও থাকতে পারে",
    position:
      "পারফরম্যান্সের কথাটা সাথে সাথেই মেনে নিন। প্রতিযোগিতা করুন মোট খরচে, আর এই বাস্তবতায় যে এটা আগামী সপ্তাহেই একটা আলমারিতে বসিয়ে দেওয়া যায়।",
  },
  {
    who: "Client-এর নিজের IT team নিজেরাই করছে",
    strength: "নগদে বিনামূল্যে; tool গুলো open source",
    weakness:
      "একটা stack জোড়া লাগানো এক সপ্তাহান্তের কাজ; কিন্তু সেটাকে প্রতিষ্ঠানের নিজের নথির উপর ঠিকঠাক উত্তর দেওয়ানো, access control আর evaluation সহ — সেটা নয়",
    position:
      "আসল প্রতিযোগী এটাই, আর একে সম্মান করা উচিত। সৎ উত্তরটা হলো: hardware-টাই সহজ অংশ, আসল কাজ knowledge pipeline।",
  },
];
