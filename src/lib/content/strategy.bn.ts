/**
 * Bangla twin of strategy.ts.
 *
 * Same exported shapes, same order, same number of entries — the types are
 * imported from the English file, so if the two ever drift apart the build
 * fails rather than a page rendering half-translated.
 *
 * Technical vocabulary stays in English inside the Bangla sentence: pilot,
 * margin, cash, EBITDA, RAG, warranty, stock. Translating those would make
 * the plan harder to read, not easier.
 */

import type { Risk } from "./strategy";

export const VALUE_PROPOSITION = {
  oneLine:
    "আপনার প্রতিষ্ঠানের নিজের জ্ঞান, নিজের ভবনের ভেতরেই উত্তর দেয়, আপনার নিজের hardware-এ — আর সেটা বসিয়ে দেয় ও চালিয়ে রাখে এমন লোক, যারা বছরের পর বছর বাংলাদেশে production infrastructure চালিয়েছে।",
  for: "বাংলাদেশের সেইসব প্রতিষ্ঠান, যাদের নথি public cloud-এর AI service-এ তোলা যায় না",
  unlike:
    "ডলারে দাম দেওয়া cloud subscription, বা এমন GPU server যার জন্য rack, three-phase বিদ্যুৎ আর cooling লাগে",
  we: "১৪০ ওয়াটের একটা workstation বসিয়ে দিই, তাতে প্রতিষ্ঠানের নিজের নথি তুলে দিই, আর সেটাকে উৎস দেখিয়ে প্রশ্নের উত্তর দেওয়ার মতো করে তুলি",
  proof:
    "client-এর নিজের সত্যিকারের নথির উপর চার সপ্তাহের একটা paid pilot, আগে-পরে মেপে দেখানো — hardware কেনার কোনো কথা ওঠার আগেই",
};

export const CANVAS = [
  { block: "Customer segment", items: ["ISP ও data centre", "কর্পোরেট প্রতিষ্ঠান ও গ্রুপ অব কোম্পানিজ", "ব্যাংক ও NBFI", "গার্মেন্টস ও উৎপাদন", "যেসব software house-এর client চুক্তিতে cloud নিষেধ"] },
  { block: "Value proposition", items: ["গোপনীয় নথি ভবনের বাইরে যায় না", "ডলারের subscription নেই, rack নেই, cooling নেই", "উৎস দেখিয়ে উত্তর — আন্দাজে বলা chatbot নয়", "এমন supplier, যে একই দিনে আপনার অফিসে পৌঁছাতে পারে"] },
  { block: "Channel", items: ["Partner 2-এর বিদ্যমান hardware client তালিকা", "Partner 1-এর সরাসরি technical বিক্রি", "প্রতিটি reference client থেকে referral", "ত্রৈমাসিকে একটি technical seminar", "লিখিত technical content, যা inbound lead বাছাই করে দেয়"] },
  { block: "Client সম্পর্ক", items: ["চালু demo নিয়ে পরামর্শমূলক pre-sales", "Hardware-এর কোনো প্রতিশ্রুতির আগেই paid pilot", "প্রতিটি বার্ষিক চুক্তিতে নির্দিষ্ট একজন engineer", "ত্রৈমাসিক পর্যালোচনা — assistant-কে আসলে কী জিজ্ঞেস করা হচ্ছে"] },
  { block: "Revenue stream", items: ["Workstation ও accessories", "Paid pilot", "Implementation", "বার্ষিক রক্ষণাবেক্ষণ চুক্তি (AMC)", "Managed private AI subscription", "Training ও পরামর্শের দিন"] },
  { block: "মূল সম্পদ", items: ["Demo workstation-টি", "বারবার ব্যবহারযোগ্য deployment stack", "Partner 1-এর operations অভিজ্ঞতা", "Partner 2-এর import, credit ও client সম্পর্ক", "নাম ব্যবহার করতে দিতে রাজি একজন reference client"] },
  { block: "মূল কাজ", items: ["Pilot delivery", "Knowledge-pipeline engineering", "Benchmark করা ও model বাছাই", "Pre-sales demonstration", "Support ও model হালনাগাদ"] },
  { block: "মূল অংশীদার", items: ["Focuscom, hardware প্রস্তুতকারক", "স্থানীয় system integrator, channel হিসেবে", "OCR ও বাংলা NLP-তে একজন freelance বিশেষজ্ঞ", "একজন হিসাবরক্ষক ও একজন company secretary"] },
  { block: "খরচের কাঠামো", items: ["Delivery engineer — সবচেয়ে বড় খাত", "Hardware-এর কেনা দাম", "Warranty সংরক্ষণ", "Sales ও marketing", "Overhead — প্রথম বছরে ইচ্ছে করেই কম"] },
];

export const SWOT = {
  strengths: [
    "Partner 1 বছরের পর বছর production network ও operations চালিয়েছেন — এতে Solution B এমন বিশ্বাসযোগ্যতা পায়, যা কোনো প্রতিযোগী দ্রুত নকল করতে পারবে না",
    "Partner 2 আগে থেকেই hardware import করেন, supplier সম্পর্ক আছে, আর হাতে কর্পোরেট client-এর তালিকা আছে",
    "পণ্যটা এখানকার আসল সীমাবদ্ধতার সাথে সত্যিই মেলে: কম বিদ্যুৎ, rack লাগে না, cooling লাগে না",
    "দুই জনের কোম্পানির প্রায় কোনো fixed খরচ নেই, তাই ধীর প্রথম বছরেও টিকে যাবে — যেটা টাকা তোলা প্রতিযোগীকে মেরে ফেলত",
  ],
  weaknesses: [
    "প্রথম দিনে AI delivery-র কোনো অভিজ্ঞতার রেকর্ড নেই, reference client-ও নেই",
    "Hardware-এর stock বয়ে নিয়ে চলা ব্যবসার জন্য ১০,০০,০০০ টাকা পাতলা",
    "দুই partner-এর কেউই পূর্ণকালীন software engineer নন; knowledge pipeline-এর জন্য নিয়োগ বা contractor লাগবে",
    "ব্যাংকের vendor যাচাইয়ে এত নতুন কোম্পানি পিচ শোনার আগেই বাদ পড়ে যেতে পারে",
  ],
  opportunities: [
    "Data কোথায় থাকবে তা নিয়ে চাপ বাড়ছে, আর নিয়ন্ত্রিত data-র জন্য public cloud AI অনুমোদন করানো কঠিন",
    "ডলারে দাম দেওয়া cloud AI বর্তমান বিনিময় হারে ক্রমেই কষ্টকর হয়ে উঠছে",
    "On-premises enterprise AI-কে প্যাকেজ করা service হিসেবে বিক্রি করছে — এমন প্রতিষ্ঠিত স্থানীয় প্রতিযোগী পাওয়া যায়নি",
    "প্রতিটি deployment একটা support annuity তৈরি করে, যেটা জমতে থাকে",
  ],
  threats: [
    "২০২৬ সালে DRAM-এর দাম প্রায় ৭৫% নড়েছে, আর যেকোনো দিকে আবার নড়তে পারে",
    "টাকা তোলা কোনো প্রতিযোগী বা বড় integrator একই জায়গায় ঢুকে পড়া",
    "Cloud provider স্থানীয় data-residency সুবিধা দিলে মূল যুক্তিটাই চলে যাবে",
    "Production deployment-এ একটা warranty ব্যর্থতা, আর service তিন থেকে ছয় সপ্তাহ দূরে শেনজেনে",
    "Model যে গতিতে এগোচ্ছে, তাতে দুই বছরের মধ্যে ৯৬GB মেমোরির সীমা ছোট মনে হতে পারে",
  ],
};

export const POSITIONING = {
  statement:
    "যেসব প্রতিষ্ঠানের নথি ভবনের বাইরে যেতে পারে না, তাদের private AI কোম্পানি।",
  notThis: [
    "Hardware reseller নই। বাক্সটা service-এর একটা উপকরণ, কখনোই শিরোনাম নয়।",
    "Cloud AI-এর প্রতিযোগী নই। যা কিছু cloud-এ যেতে পারে, তার জন্য cloud-ই ভালো — এবং সেটা আমাদের বলে দেওয়া উচিত।",
    "কাস্টম software house নই। তিনটি productised solution, বারবার একইভাবে — প্রতিবার নতুন করে বানানো নয়।",
  ],
  priceStance:
    "একটাই solution price দিন। Workstation-টা কখনো আলাদা করে দেখাবেন না — যে buyer part number খুঁজে বের করতে পারে, সে পুরো মিটিং বাক্স নিয়ে দরদাম করেই কাটাবে, ফলাফল নিয়ে আলোচনা করবে না।",
};

export const PLAN_90 = [
  {
    phase: "দিন ১–১৫",
    goal: "Brochure যা বলছে, hardware সত্যিই তা করে কিনা প্রমাণ করুন",
    actions: [
      "বিক্রেতার নিজের টেবিলের সাথে মিলিয়ে demo unit-টা benchmark করুন, প্রতিটি সংখ্যা লিখে রাখুন",
      "১k, ৪k, ৮k ও ১৬k token context-এ prompt-processing গতি মাপুন; demo কীভাবে সাজাবেন তা এটাই ঠিক করে দেবে",
      "বাংলা নথির উপর retrieval কেমন কাজ করে পরীক্ষা করুন, আর সৎ ফলাফলটা লিখে রাখুন",
      "৫, ১০ ও ২০ জন একসাথে ব্যবহার করলে কী হয় দেখুন — কোথায় গিয়ে উত্তরের সময় ভেঙে পড়ে",
      "Unit-টা পরিষ্কার image দিয়ে নতুন করে সাজান, আর ঠিক কী কী ইনস্টল আছে তা নথিভুক্ত করুন",
      "কোম্পানি নিবন্ধন, ব্যাংক হিসাব খোলা, ট্রেড লাইসেন্স ও BIN-এর আবেদন",
    ],
    exit: "এক পাতার একটা benchmark sheet, যা কোনো technical buyer-এর হাতে লজ্জা ছাড়াই দেওয়া যায়",
  },
  {
    phase: "দিন ১৬–৩৫",
    goal: "এমন একটা demo বানান, যা দেখতে মানুষ পথ পাড়ি দেবে",
    actions: [
      "বাস্তবসম্মত কৃত্রিম policy নথির উপর Solution A বানান: পঞ্চাশটি নথি, role অনুযায়ী access, উৎসসহ উত্তর",
      "Partner 1-এর নিজের অভিজ্ঞতা থেকে নেওয়া বেনামি NOC log ও runbook-এর উপর Solution B বানান",
      "Evaluation set লিখুন: জানা সঠিক উত্তরসহ ত্রিশটি প্রশ্ন, আগে-পরে নম্বর দিয়ে মাপা",
      "যারা মিটিংয়ে বসবেন না, তাদের জন্য ছয় মিনিটের একটা screen recording করুন",
      "Standard build ঠিক করুন, আর SSD upgrade ও UPS-এর দাম বের করে রাখুন",
    ],
    exit: "এমন একটা demo, যা technical buyer-এর কঠিন প্রশ্নেও টিকে যায়",
  },
  {
    phase: "দিন ৩৬–৫৫",
    goal: "বিশটি যাচাই করা প্রতিষ্ঠানের সামনে পৌঁছান",
    actions: [
      "Target তালিকা বানান: নাম ধরে বিশটি প্রতিষ্ঠান, অগ্রাধিকারের প্রতিটি খাত থেকে পাঁচটি, প্রত্যেকটিতে নাম ধরে একজন যোগাযোগ",
      "Partner 2 তাঁর বিদ্যমান hardware client তালিকা থেকে পরিচয় করিয়ে দেবেন",
      "বড় model স্থানীয়ভাবে চালানো নিয়ে একটা technical লেখা প্রকাশ করুন, আসল সংখ্যাসহ",
      "Proposal template, pilot-এর scope of work, আর এক পাতার capability sheet বানান",
      "Pilot-এর দাম ঠিক করুন, আর বিনা পয়সায় proof of concept করতে রাজি হবেন না",
    ],
    exit: "আট থেকে দশটি discovery meeting ঠিক হওয়া",
  },
  {
    phase: "দিন ৫৬–৭৫",
    goal: "মিটিংগুলোকে paid pilot-এ রূপ দিন",
    actions: [
      "যেখানে সম্ভব, client-এর নিজের নমুনা নথি দিয়ে তাদের অফিসেই demo চালান",
      "ঠিক করা দামে দুই থেকে তিনটি pilot proposal দিন",
      "Supplier-এর সাথে advance-replacement warranty লিখিতভাবে ঠিক করুন",
      "৫,৫০,০০০ টাকা আমাদের cost না client-এর দাম — নিশ্চিত করুন, আর সেই অনুযায়ী model ঠিক করুন",
    ],
    exit: "অন্তত একটি সই হওয়া paid pilot, advance হাতে পাওয়া",
  },
  {
    phase: "দিন ৭৬–৯০",
    goal: "এমনভাবে pilot শেষ করুন যাতে সেটা reference হয়",
    actions: [
      "প্রথম pilot-টা শুরু থেকে শেষ পর্যন্ত করুন, আর আগে-পরের পার্থক্য সৎভাবে মাপুন",
      "লিখিত reference আর client-এর নাম ব্যবহারের অনুমতি চান",
      "Pilot-টাকে hardware সহ পূর্ণ project proposal-এ রূপ দিন",
      "প্রথম নব্বই দিন আসলে যা দেখাল, তার সাথে মিলিয়ে এই model-এর প্রতিটি assumption আবার দেখুন",
    ],
    exit: "একজন reference client, একটি project proposal জমা, আর বাস্তবতা দিয়ে শুধরে নেওয়া একটা financial model",
  },
];

export const ROADMAP_12 = [
  { quarter: "Q1", theme: "প্রমাণ ও প্যাকেজ", milestones: ["কোম্পানি নিবন্ধিত ও ব্যাংক হিসাব চালু", "Benchmark sheet প্রকাশিত", "দুটি demo তৈরি", "প্রথম paid pilot সই"] },
  { quarter: "Q2", theme: "প্রথম reference", milestones: ["প্রথম pilot সম্পন্ন ও reference পাওয়া", "Hardware সহ প্রথম পূর্ণ project সই", "প্রথম AI engineer নিয়োগ", "Advance-replacement warranty লিখিতভাবে ঠিক"] },
  { quarter: "Q3", theme: "বারবার করার ক্ষমতা", milestones: ["Deployment একটা লিখিত, পুনরাবৃত্তিযোগ্য প্রক্রিয়ায় নামিয়ে আনা", "তিনটি project চালু", "কোনো ISP-কে Solution B বিক্রি", "দ্বিতীয় engineer নিয়োগ"] },
  { quarter: "Q4", theme: "Recurring revenue", milestones: ["প্রথম AMC গুলো renew হতে শুরু", "Managed service চালু", "ছয় থেকে আটটি project সম্পন্ন", "Run-rate হিসাবে EBITDA positive"] },
];

export const ROADMAP_3Y = [
  {
    year: "১ম বছর",
    title: "বিশ্বাস অর্জন করুন",
    body:
      "একজন reference client revenue-র চেয়েও বেশি দামি। Fixed খরচ কম রাখুন, বিনা পয়সায় proof of concept করবেন না, আর প্রতিটি pilot ঠিকভাবে শেষ করুন। প্রথম বছরটা টাকা কামানোর নয় — model-টা কাজ করে কিনা প্রমাণ করার বছর, এটা ধরে নিয়েই চলুন।",
  },
  {
    year: "২য় বছর",
    title: "Delivery-কে পুনরাবৃত্তিযোগ্য করুন",
    body:
      "প্রথম deployment গুলোকে এমন একটা প্রক্রিয়ায় নামিয়ে আনুন, যা নতুন একজন engineer দেখে দেখে করতে পারে। Support annuity গড়ে তুলুন। এই বছরেই ঠিক হয় ব্যবসাটা operating leverage পাবে, নাকি hardware-এর সাইড ব্যবসা সহ দুই জনের consultancy হয়েই থাকবে।",
  },
  {
    year: "৩য় বছর",
    title: "স্থানীয়ভাবে এই খাতটা নিজের করে নিন",
    body:
      "Recurring revenue দিয়েই fixed খরচ উঠে আসা উচিত, যাতে project গুলো টিকে থাকার শর্ত না হয়ে বাড়তি লাভ হয়। যাদের ৯৬GB-তে আর কুলোয় না, তাদের জন্য দ্বিতীয় একটা hardware স্তর যোগ করুন, আর যেসব system integrator-এর সম্পর্ক আছে কিন্তু সক্ষমতা নেই, তাদের মাধ্যমে একটা channel ভেবে দেখুন।",
  },
];

export const PARTNERSHIP = [
  { topic: "মালিকানা", position: "৫০ / ৫০, Settings-এ বদলানো যায়। সমান মালিকানা কেবল তখনই কাজ করে, যখন সিদ্ধান্তের অধিকার অসমান ও লিখিত।" },
  { topic: "Partner 1 — Technical", position: "Solution architecture, delivery, integration, support, engineer নিয়োগ ও পরিচালনা। Client-কে technically কী কথা দেওয়া হবে, তার চূড়ান্ত সিদ্ধান্ত।" },
  { topic: "Partner 2 — Commercial", position: "Hardware সংগ্রহ, import, vendor ব্যবস্থাপনা, stock, hardware লাইনের দাম, বাণিজ্যিক পরিচালনা। কী কেনা হবে আর কত দামে, তার চূড়ান্ত সিদ্ধান্ত।" },
  { topic: "মতবিরোধ", position: "এখনই ঠিক করুন কে মীমাংসা করবে, যখন বিষয়টা কেবল তাত্ত্বিক। এক সপ্তাহে যা দুজনে মেটাতে পারবেন না, তার জন্য আগেই ঠিক করা একজন নিরপেক্ষ তৃতীয় পক্ষ।" },
  { topic: "টাকা তোলা", position: "Settings-এ ঠিক করা মাসের আগে কোনো partner টাকা তুলবেন না। কে কত ঘণ্টা দিলেন তা না দেখে সমান সমান তোলা — নয়তো চতুর্থ মাস থেকেই মনোমালিন্য শুরু হবে।" },
  { topic: "Demo unit", position: "সুপারিশ: মালিকানা Partner 2-এর কাছে থাকুক, consignment-এ দিন। এতে প্রায় ৬,০০,০০০ টাকা working capital কোম্পানিতেই থেকে যায় — এই pages-এর সবচেয়ে দামি সিদ্ধান্ত এটাই।" },
  { topic: "Hardware transfer price", position: "প্রথম order-এর আগেই লিখিতভাবে ঠিক করুন, কোম্পানি Partner 2-এর hardware ব্যবসাকে প্রতি unit কত দেবে। ভবিষ্যতে ঝগড়ার সবচেয়ে সম্ভাব্য উৎস এটাই।" },
  { topic: "বেরিয়ে যাওয়া", position: "Recurring revenue-র একটা গুণিতকের ভিত্তিতে শুরুতেই ঠিক করা সহজ একটা buyout সূত্র, পরে যত সদিচ্ছাই থাকুক তার চেয়ে বেশি কাজে দেয়।" },
];

export const RISKS: Risk[] = [
  {
    id: "R1",
    category: "বাণিজ্যিক",
    risk: "৫,৫০,০০০ টাকা শেষমেশ client-এর দাম বেরোল, আমাদের cost নয় — তাতে hardware-এর margin মুছে গেল",
    likelihood: "Medium",
    impact: "Severe",
    mitigation:
      "অফিস থেকে কোনো quotation বের হওয়ার আগেই লিখিতভাবে নিশ্চিত করুন। Model-এ দুই পাঠেরই switch আছে; প্রথম সপ্তাহেই দুইভাবে চালিয়ে দেখুন ব্যবসাটা কেমন দাঁড়ায়।",
    owner: "Partner 2",
  },
  {
    id: "R2",
    category: "Cash",
    risk: "সাত মাসের দিকে plan-এ টাকা ফুরিয়ে যায়",
    likelihood: "High",
    impact: "Severe",
    mitigation:
      "Demo unit consignment-এ নিন, client-এর advance ব্যাংকে ঢোকার পরেই stock-এর order দিন, advance ৬০% করুন, আর partner-দের টাকা তোলা পেছান। বিনিয়োগ পরিকল্পনা pages-এ একসাথে মেপে দেখা গেছে, এই চারটা পরিবর্তনেই ঘাটতি মিটে যায়।",
    owner: "দুজনেই",
  },
  {
    id: "R3",
    category: "Technical",
    risk: "Prompt processing এত ধীর যে document-assistant-এর demo বিশ্বাসযোগ্য হয় না",
    likelihood: "Medium",
    impact: "High",
    mitigation:
      "প্রথম সপ্তাহেই মেপে নিন। সেটা মাথায় রেখেই demo সাজান: বিশটা নয়, তিনটা chunk আনুন; system prompt cache করুন; model চালু রাখুন; demo-র আগে মেশিন গরম করে নিন।",
    owner: "Partner 1",
  },
  {
    id: "R4",
    category: "Technical",
    risk: "বাংলা নথিতে retrieval-এর মান বিক্রি করার মতো ভালো নয়",
    likelihood: "Medium",
    impact: "High",
    mitigation:
      "প্রথম সপ্তাহেই সত্যিকারের নথিতে পরীক্ষা করুন। কম পড়লে কেবল ইংরেজি নথির use case বিক্রি করুন আর সেটা খোলাখুলি বলুন — pilot-এর মাঝখানে গিয়ে আবিষ্কার করার চেয়ে ঢের ভালো।",
    owner: "Partner 1",
  },
  {
    id: "R5",
    category: "সরবরাহ",
    risk: "একটা warranty ব্যর্থতায় client-এর production service সপ্তাহের পর সপ্তাহ বন্ধ থাকে",
    likelihood: "Medium",
    impact: "Severe",
    mitigation:
      "Advance replacement লিখিতভাবে ঠিক করুন। দ্বিতীয় project থেকে একটা swap-out unit stock-এ রাখুন। প্রতিটি deal-এ reserve-টা দামের ভেতরে ধরুন, আর সেটা কখনো খরচ করবেন না।",
    owner: "Partner 2",
  },
  {
    id: "R6",
    category: "সরবরাহ",
    risk: "DRAM-এর দাম আবার হঠাৎ নড়ে যায় — ২০২৬-এ একবার প্রায় ৭৫% নড়েছে",
    likelihood: "High",
    impact: "Medium",
    mitigation:
      "অনুমানে stock ধরে রাখবেন না। Quotation-এ চৌদ্দ দিনের মেয়াদ লিখুন। কেবল নিশ্চিত advance-এর বিপরীতে order দিন।",
    owner: "Partner 2",
  },
  {
    id: "R7",
    category: "নিরাপত্তা",
    risk: "আগে থেকে ইনস্টল করা assistant আর তার অনথিভুক্ত integration গুলো client-এর security review-তে আটকে যায়",
    likelihood: "High",
    impact: "High",
    mitigation:
      "প্রতিটি unit মুছে নতুন করে image দিন। একটা লিখিত standard build রাখুন, আর ঠিক কী ইনস্টল আছে ও কী network-এ কথা বলে তা দেখাতে পারুন।",
    owner: "Partner 1",
  },
  {
    id: "R8",
    category: "বাজার",
    risk: "Buyer বিনা পয়সায় proof of concept আশা করে, pilot-এর টাকা দিতে চায় না",
    likelihood: "Medium",
    impact: "High",
    mitigation:
      "Paid pilot-এ অটল থাকুন; বিনা পয়সার pilot-এর পেছনে কোনো দায়বদ্ধতা থাকে না, আর একমাত্র demo unit-টাও আটকে যায়। বাজার সত্যিই রাজি না হলে pilot-টা ছোট করুন, বিনা পয়সায় করবেন না।",
    owner: "দুজনেই",
  },
  {
    id: "R9",
    category: "Delivery",
    risk: "বিক্রি delivery-র ক্ষমতাকে ছাড়িয়ে যায় আর মান ভেঙে পড়ে",
    likelihood: "Medium",
    impact: "High",
    mitigation:
      "Projection-এর capacity utilisation সংখ্যাটার দিকে নজর রাখুন। ১০০%-এর উপরে model বেশি দিন-রেটে subcontract করে; টানা প্রায় ১২০%-এর উপরে গেলে subcontract নয়, নিয়োগ দিন।",
    owner: "Partner 1",
  },
  {
    id: "R10",
    category: "অংশীদারত্ব",
    risk: "Hardware transfer price নিয়ে, বা পরিশ্রম বনাম প্রাপ্তি নিয়ে দুই partner-এর মতবিরোধ",
    likelihood: "Medium",
    impact: "High",
    mitigation:
      "প্রথম order-এর আগেই transfer price, টাকা তোলার নিয়ম আর মতবিরোধ মেটানোর পদ্ধতি লিখিতভাবে ঠিক করুন। এখনকার ছোট একটা কাগজ পরে বড় একটা ঝগড়া ঠেকিয়ে দেয়।",
    owner: "দুজনেই",
  },
  {
    id: "R11",
    category: "Technical",
    risk: "Model বড় হতে হতে ৯৬GB মেমোরির সীমাটা বাধা হয়ে দাঁড়ায়",
    likelihood: "Medium",
    impact: "Medium",
    mitigation:
      "মেমোরি সোল্ডার করা, তাই upgrade-এর কোনো পথ নেই। আজ যেসব model পাওয়া যায় সেগুলোর মাপে প্রতিটি deployment ঠিক করুন, আর তৃতীয় বছরের জন্য দ্বিতীয় একটা hardware স্তরের পরিকল্পনা রাখুন।",
    owner: "Partner 1",
  },
  {
    id: "R12",
    category: "বাজার",
    risk: "কোনো cloud provider স্থানীয় data residency দিলে মূল যুক্তিটাই চলে যায়",
    likelihood: "Low",
    impact: "High",
    mitigation:
      "ব্যবসাটা কেবল data-residency যুক্তির উপর নয়, delivery-র সক্ষমতা আর support annuity-র উপর দাঁড় করান। Knowledge pipeline-টাই আসল রক্ষাকবচ।",
    owner: "দুজনেই",
  },
];
