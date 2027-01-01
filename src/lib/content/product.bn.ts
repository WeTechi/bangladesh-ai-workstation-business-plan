/**
 * Bangla twin of product.ts. Same shapes, same order, same count.
 *
 * Model names, part numbers and units stay exactly as the datasheet prints
 * them — a reader checking a figure against the PDF must find the same
 * string. Technical vocabulary stays English inside the Bangla sentence.
 */

import type { BenchRow, SpecRow } from "./product";

export const SPECS: SpecRow[] = [
  {
    item: "Processor",
    datasheet: "AMD Ryzen AI Max+ 395, Zen 5, 16 cores / 32 threads",
    comment: "সত্যিকারের একটা part, নাম বদলানো কিছু নয়। Model-এর চারপাশের সব কাজের জন্য যথেষ্ট CPU।",
    flag: "good",
  },
  {
    item: "Graphics",
    datasheet: "Radeon 8060S, 40 compute units, RDNA 3.5",
    comment:
      "আজকের দিনে Ollama বা llama.cpp-তে language model আসলে এটাই চালায় — NPU নয়।",
    flag: "good",
  },
  {
    item: "NPU",
    datasheet: "XDNA 2, 50 TOPS; সব মিলিয়ে ১২৬ TOPS দাবি",
    comment:
      "প্রচলিত local-LLM stack গুলো NPU ব্যবহারই করে না। বিক্রেতার নিজের token গতির সংখ্যাগুলোও iGPU থেকে আসা। তাই ১২৬ TOPS-কে brochure-এর সংখ্যা ধরুন, মাপজোকের নয়।",
    flag: "watch",
  },
  {
    item: "Memory",
    datasheet: "128GB LPDDR5X 8000MT/s, onboard; ৯৬GB VRAM হিসেবে ব্যবহারযোগ্য",
    comment:
      "সোল্ডার করা। কখনোই upgrade করা যাবে না। Model-এর জন্য ৯৬GB জায়গা — এই বাক্সের সবচেয়ে ভালো দিক এটাই।",
    flag: "watch",
  },
  {
    item: "Memory bandwidth",
    datasheet: "১৫ পাতার কোথাও লেখা নেই",
    comment:
      "Model চালানোর জন্য সবচেয়ে গুরুত্বপূর্ণ সংখ্যাটাই অনুপস্থিত। ৮০০০MT/s-এ ২৫৬-bit bus মানে কাগজে-কলমে প্রায় ২৫৬ GB/s, আর স্বাধীন পরীক্ষকেরা বাস্তবে প্রায় ২১৫ GB/s মাপেন। নিচের প্রতিটি token-গতির সংখ্যা এটা থেকেই আসে।",
    flag: "problem",
  },
  {
    item: "Storage",
    datasheet: "1TB NVMe standard, 2x M.2 2280 PCIe 4.0 x4, সর্বোচ্চ 8TB",
    comment:
      "1TB যথেষ্ট নয়। একটা 120B model, সাথে বিকল্প কয়েকটা model আর একটা RAG index — এতেই ভরে যাবে। প্রতিটি deal-এ দ্বিতীয় একটা drive ধরে রাখুন।",
    flag: "problem",
  },
  {
    item: "Power",
    datasheet: "১৪০W টানা, ১৬০W সর্বোচ্চ, ৩০০W adapter",
    comment:
      "বাংলাদেশে এই বাক্সের পক্ষে সবচেয়ে জোরালো যুক্তি। ১.৫kVA online UPS লোডশেডিংয়ের সময়টুকু চালিয়ে নিতে পারে। Rack লাগে না, three-phase লাগে না, ঘর ঠান্ডা করাও লাগে না।",
    flag: "good",
  },
  {
    item: "পরিবেশ",
    datasheet: "০–৫০ °C-এ চলে, ৪০ °C-এ ৯৫% আর্দ্রতা",
    comment:
      "এসি নষ্ট হয়ে যাওয়া server cupboard-এও টেকে, জুন মাসে গাজীপুরের কারখানার অফিসেও টেকে।",
    flag: "good",
  },
  {
    item: "Networking",
    datasheet: "10GbE + 2.5GbE, Wi-Fi 7, Bluetooth 5.4",
    comment: "সোজা বিদ্যমান switch-এ লাগিয়ে দেওয়া যায়। এই কাজের জন্য 10G বরং বেশিই।",
    flag: "good",
  },
  {
    item: "আকার",
    datasheet: "১৮৫ x ১৮৫ x ৭৫.৫ মিমি, পুরো ধাতব, দুটি turbo ফ্যান",
    comment:
      "টেবিলে বা তাকে রাখা যায়। যে client-এর data centre নেই, তার একটা গোটা আপত্তি এতেই মিটে যায়।",
    flag: "good",
  },
  {
    item: "Operating system",
    datasheet: "Windows 11 Pro আগে থেকে দেওয়া, 'Linux compatible'",
    comment:
      "Compatible মানে certified নয়। কাউকে কথা দেওয়ার আগে demo unit-এ ঠিক কোন Linux distribution আর GPU driver চলে তা যাচাই করে নিন।",
    flag: "watch",
  },
  {
    item: "আগে থেকে দেওয়া software",
    datasheet:
      "স্থানীয় inference engine সহ 'AI Desktop Assistant'; integration হিসেবে লেখা আছে Lark, DingTalk, WeCom ও QQ; এক ক্লিকে 'OpenClaw' agent mode",
    comment:
      "Client-এর কাছে যাওয়ার আগে প্রতিটি unit মুছে নতুন করে image দিন। Data গোপন থাকার প্রতিশ্রুতিতে বিক্রি হওয়া একটা বাক্সে বিদেশি messaging platform-এর অনথিভুক্ত integration সহ assistant — ব্যাংকের security review এটা মানবে না।",
    flag: "problem",
  },
  {
    item: "Warranty",
    datasheet:
      "প্রধান যন্ত্রাংশ ২ বছর; power adapter ১ বছর; পুরো UNIT ১ বছর। Accessories, software ও OS বাদ। কেবল মানুষের কারণে নয় এমন ক্ষতি।",
    comment:
      "শিরোনামে লেখা দুই বছর; কিন্তু unit-টা নিজে এক বছরের জন্য ঢাকা। Service হয় শেনজেন থেকে, তাই একটা board নষ্ট হলে মানে air freight আর সপ্তাহের পর সপ্তাহ বন্ধ। পুরো plan-এর সবচেয়ে বড় বাণিজ্যিক ঝুঁকি এটাই।",
    flag: "problem",
  },
];

/** ডেটাশিটের ৬ নম্বর পাতা, যেখানে লেখা "Data from Focuscom Lab. Actual performance may vary." */
export const VENDOR_BENCH: BenchRow[] = [
  { model: "GPT-OSS 20B", kind: "Sparse MoE", vendorTokensPerSec: 94.01 },
  { model: "GLM-4.7-Flash 3B", kind: "Dense", vendorTokensPerSec: 60.15 },
  { model: "Qwen3.6 35B-A3B", kind: "Sparse MoE", vendorTokensPerSec: 55.84 },
  { model: "Qwen3.5 35B-A3B", kind: "Sparse MoE", vendorTokensPerSec: 53.54, independent: "AMD-র নিজের ROCm পরীক্ষায় একই শ্রেণির model-এ Q4_K_M-এ ৪২.০ tok/s পাওয়া গেছে" },
  { model: "Gemma4 26B-A4B", kind: "Sparse MoE", vendorTokensPerSec: 49.63 },
  { model: "GPT-OSS 120B", kind: "Sparse MoE", vendorTokensPerSec: 35.07, independent: "স্বাধীন পরীক্ষকেরা ৩১–৩৪ tok/s মাপেন। বিক্রেতা একটু আশাবাদী, তবে মোটের উপর সৎ।" },
  { model: "Qwen3.5 122B-A10B", kind: "Sparse MoE", vendorTokensPerSec: 23.5 },
  { model: "DeepSeek-R1 Llama 70B", kind: "Dense", vendorTokensPerSec: 8.91, independent: "স্বাধীন dense-70B ফলাফল ৪.৫–৭ tok/s-এ জমা হয়। ৮.৯১ দেখে মনে হয় Q4-এর চেয়ে ছোট quantisation ব্যবহার করা হয়েছে; ডেটাশিটে কোনটা তা লেখা নেই।" },
  { model: "Qwen2.5 72B Instruct", kind: "Dense", vendorTokensPerSec: 4.99, independent: "স্বাধীন dense-70B মাপের সাথে প্রায় হুবহু মেলে। সংখ্যাটা বিশ্বাসযোগ্য, আর ইন্টারঅ্যাকটিভ কাজের জন্য অব্যবহারযোগ্য।" },
];

export const FINDINGS = [
  {
    title: "এটা একটা mixture-of-experts মেশিন, আর পুরো পণ্যের গল্পটাই এই",
    body:
      "বিক্রেতার নিজের টেবিলটা model-এর ধরন অনুযায়ী সাজিয়ে পড়ুন, ছকটা স্পষ্ট হয়ে যাবে। যত দ্রুত ফলাফল, সবগুলোই sparse MoE model — যেখানে প্রতি token-এ মাত্র কয়েক বিলিয়ন parameter সক্রিয় হয়। যত ধীর ফলাফল, সবগুলোই dense। ১২২ বিলিয়ন parameter-এর একটা MoE চলে ২৩.৫ tok/s-এ; ৭২ বিলিয়ন parameter-এর একটা dense model চলে ৪.৯৯-এ। কারণ memory bandwidth, মোটামুটি ২১৫–২৫৬ GB/s: ৪-bit-এ একটা dense 70B model-কে প্রতিটি token-এর জন্য প্রায় ৪০GB ওই পাইপ দিয়ে টানতে হয়, যাতে আর যাই হোক গতি ৬ tok/s-এর আশেপাশেই আটকে যায়। MoE model বিক্রি করুন। প্রতিটি demo ওগুলোর উপরেই বানান। কোনো client-এর পরামর্শক যদি dense 70B-তে জেদ ধরেন, সেটা জেতার deal নয় — ছেড়ে আসার deal।",
  },
  {
    title: "Prompt processing-ই দুর্বল জায়গা, আর ডেটাশিট সেটার কথা বলেই না",
    body:
      "উত্তর তৈরির গতি অভিজ্ঞতার অর্ধেক মাত্র। প্রথম শব্দটা আসার আগে মেশিনকে prompt-টা পড়তে হয়, আর স্বাধীন মাপজোক বলছে এই বাক্স সেখানে প্রায় ৩৪০ token প্রতি সেকেন্ড — যেখানে Nvidia DGX Spark প্রায় ১,৭০০। Document assistant-এর জন্য এটা বিশাল ব্যাপার, কারণ retrieval প্রতিটি প্রশ্নের সাথে হাজার হাজার token context ঢুকিয়ে দেয়। আট হাজার token policy লেখা মানে উত্তর শুরু হওয়ার আগে প্রায় চব্বিশ সেকেন্ড নীরবতা। বোর্ডরুমে কেউ এতক্ষণ অপেক্ষা করে না। সমাধানটা hardware-এ নয়, engineering-এ: বিশটা নয় তিনটা chunk আনুন, system prompt cache করুন, model চালু রাখুন, আর demo-র আগে বাক্সটা গরম করে নিন। এটা ভুল করলেই একটা ভালো pilot মরে যাওয়ার সবচেয়ে বেশি সম্ভাবনা।",
  },
  {
    title: "RTX 4090-এর সাথে তুলনাটা কেবল একটা সরু ক্ষেত্রেই সত্যি",
    body:
      "৩ নম্বর পাতায় দাবি করা হয়েছে RTX 4090-এর ২.২ গুণ পারফরম্যান্স, ৮০% কম বিদ্যুতে — কোন কাজে, কীভাবে মাপা, কিছুই বলা নেই। RTX 4090-এর memory bandwidth এই মেশিনের প্রায় চার গুণ, তাই যে model ওর ২৪GB-তে আঁটে, সেখানে ও অনেক দ্রুত — ধীর নয়। দাবিটা কেবল তখনই টেকে যখন model ২৪GB-তে আঁটে না আর 4090-কে system memory-তে উপচে পড়তে হয়, তখন সেটা ভেঙে পড়ে। এটা সত্যিকারের ও রক্ষণীয় একটা অবস্থান, আর সৎ ভাষায় সেটা মুখেই বলা ভালো: এই বাক্স 4090-এর চেয়ে দ্রুত নয়, এটা এমন model চালায় যা 4090 ধরে রাখতেই পারে না। কোনো technical buyer brochure-এর সংস্করণটা ধরে ফেললে প্রস্তাবের বাকি সবকিছুতেই তাঁর আস্থা চলে যাবে।",
  },
  {
    title: "কম বিদ্যুৎ বাংলাদেশে সত্যিকারের সুবিধা, পাদটীকা নয়",
    body:
      "টানা ১৪০W মানে একটা ১.৫kVA online UPS লোডশেডিংয়ের সময়টুকু service চালু রাখে, unit-টা ঠান্ডা rack নয় — সাধারণ একটা আলমারিতেই থাকে, আর মাসে চলার খরচ কয়েকশো টাকা। একই মানের একটা GPU server-এর লাগে ১.৫ থেকে ২kW, rack-এর জায়গা, আর এমন cooling যার নিজেরও বিদ্যুৎ লাগে। গাজীপুর বা চট্টগ্রামের যে মাঝারি কোম্পানির data centre নেই, তার কাছে এই পার্থক্যটাই project আর অসম্ভবের মধ্যে পার্থক্য।",
  },
  {
    title: "Client-এর কাছে যাওয়ার আগে প্রতিটি unit-এ দুটো জিনিস ঠিক করতেই হবে",
    body:
      "এক, সাথে আসা 1TB SSD। একটা 120B model, সাথে বিকল্প model আর একটা retrieval index — এতেই ভরে যাবে, আর support চুক্তির তিন নম্বর মাসে disk ফুরিয়ে যাওয়াটা এড়ানো যায় এমন একটা লজ্জা। Standard build-এ একটা 4TB drive যোগ করুন। দুই, আগে থেকে দেওয়া assistant-টা। ডেটাশিটে Lark, DingTalk, WeCom ও QQ-এর সাথে integration আর এক ক্লিকের agent mode লেখা আছে, যার কোনোটারই নথি নেই। Data ভবনের বাইরে যায় না — এই প্রতিশ্রুতিতে ব্যাংকের কাছে বিক্রি হওয়া মেশিনে ওই software মানে security review-তে ধরা পড়ার অপেক্ষা। Unit মুছে ফেলুন, পরিচিত-ভালো একটা image দিন, আর ঠিক কী আছে তা দেখাতে পারুন।",
  },
  {
    title: "Warranty-ই বাণিজ্যিক ঝুঁকি, আর সেটা margin-এর চেয়েও বড়",
    body:
      "১৫ নম্বর পাতাটা মন দিয়ে পড়ুন। Motherboard, memory, ফ্যান ও SSD-তে দুই বছর; power adapter-এ এক বছর; পুরো unit-এ এক বছর। Accessories, software ও operating system বাদ, আর কেবল মানুষের কারণে নয় এমন ক্ষতিই ঢাকা। Service চলে শেনজেনের মাধ্যমে। তাই client-এর production assistant-এর একটা board নষ্ট হলে মানে air freight, শুল্ক, আর বাস্তবে তিন থেকে ছয় সপ্তাহ service বন্ধ। কোনো বার্ষিক support চুক্তি এর উত্তর ছাড়া টেকে না। হয় দ্বিতীয় project থেকে একটা বাড়তি unit swap-out হিসেবে stock-এ রাখুন, নয়তো supplier-এর সাথে advance replacement লিখিতভাবে ঠিক করুন। Model প্রতিটি deal থেকে এর জন্য একটা শতাংশ সরিয়ে রাখে; ওই সংরক্ষণটা লাভ নয়।",
  },
  {
    title: "দামটা আন্তর্জাতিক সীমার একেবারে উপরের দিকে",
    body:
      "২০২৬-এর ডিসেম্বরের শেষে একই রকম ১২৮GB Ryzen AI Max+ 395 mini workstation-এর আন্তর্জাতিক দাম ছিল মোটামুটি ৩,৪৫০ থেকে ৪,৩০০ মার্কিন ডলার — যা বছরের শুরুর দিকে প্রায় ২,০০০ ডলার ছিল, DRAM সংকটে বেড়েছে। ডলারপ্রতি প্রায় ১২২ টাকা ধরলে ৫,৫০,০০০ টাকা প্রায় ৪,৫০০ ডলার। এই সংখ্যাটা যদি landed cost হয় তবে সেটা রক্ষণীয়, তবে হাতে জায়গা কম থাকে — আর নজর রাখার জিনিসটা হলো memory-র বাজার: দাম যেদিকেই নড়ুক, যেকোনো দরকষাকষির চেয়ে দ্রুত hardware-এর margin নাড়িয়ে দেবে। Stock ধরে না রেখে নিশ্চিত client advance-এর বিপরীতে order দেওয়ার পক্ষে এটাই সবচেয়ে জোরালো যুক্তি।",
  },
];

export const SOLUTIONS = [
  {
    code: "A",
    name: "Enterprise Private AI Assistant",
    pitch: "আপনার নিজের নথি, আপনার নিজের hardware-এ উত্তর দেয়, কিছুই ভবনের বাইরে যায় না।",
    scope: [
      "Workstation-এ local LLM বসানো, sparse MoE model-এর মাপে",
      "Policy, SOP ও handbook থেকে প্রতিষ্ঠানের knowledge base তৈরি",
      "উৎস পাতায় ফিরিয়ে দেওয়া reference সহ ব্যক্তিগত নথি খোঁজা",
      "অভ্যন্তরীণ chat interface, কেবল কোম্পানির network-এ",
      "Role অনুযায়ী access, যাতে finance-এর নথি কারখানার ফ্লোরে না দেখা যায়",
      "Query log ও একটা evaluation set, যাতে উত্তরের মান নিয়ে তর্ক নয় — মাপ হয়",
    ],
    firstBuyer: "কর্পোরেট HR, compliance ও IT",
    why: "দেখানো সবচেয়ে সহজ, আর মূল্য বোঝানোও সবচেয়ে সহজ: policy কোথায় আছে জানতে কর্মীরা আর একে অন্যকে বিরক্ত করে না।",
  },
  {
    code: "B",
    name: "AI Network Operations Assistant",
    pitch: "এটাই সেই জায়গা, যেখানে আমাদের নিজেদের পনেরো বছরের network operations অভিজ্ঞতাটাই পণ্য।",
    scope: [
      "বিদ্যমান monitoring-এর সাথে read-only সংযোগ: Zabbix, LibreNMS, Cacti, syslog",
      "Firewall ও device log-এর সারসংক্ষেপ",
      "Incident শ্রেণিবিন্যাস ও প্রথম ধাপের triage",
      "Root cause analysis-এর খসড়া, যা engineer লেখেন না — কেবল সম্পাদনা করেন",
      "স্বয়ংক্রিয় shift ও দৈনিক NOC report",
      "দলের নিজের runbook-এর উপর খোঁজা যায় এমন একটা assistant",
    ],
    firstBuyer: "ISP ও data centre-এর operations প্রধান, enterprise IT manager",
    why: "এই বাজারে আর কোনো প্রতিযোগী এটা বিশ্বাসযোগ্যভাবে বানাতে পারবে না। শুরুতে read-only: assistant কখনো firewall rule বা router-এর configuration ছোঁয় না।",
  },
  {
    code: "C",
    name: "Enterprise AI Automation",
    pitch: "কাগজ ঢুকবে, সাজানো data বেরোবে — আর গুরুত্বপূর্ণ প্রতিটি ধাপে একজন মানুষ অনুমোদন দেবেন।",
    scope: [
      "OCR দিয়ে invoice ও purchase-order থেকে data বের করা",
      "Procurement নথি প্রক্রিয়াকরণ ও তুলনা",
      "HR workflow স্বয়ংক্রিয় করা: ছুটি, onboarding, চিঠি",
      "নথি শ্রেণিবিন্যাস ও চুক্তির সারসংক্ষেপ",
      "অনুমোদনের workflow, যেখানে মানুষের যাচাই বাধ্যতামূলক",
    ],
    firstBuyer: "উৎপাদন ও logistics-এ finance ও procurement প্রধান",
    why: "করা সবচেয়ে কঠিন, আর ফেরত প্রমাণ করা সবচেয়ে সহজ — কারণ আগে-পরের পার্থক্যটা কেরানির কত ঘণ্টা বাঁচল তাতেই মাপা যায়।",
  },
  {
    code: "D",
    name: "AI Infrastructure Services",
    pitch: "এই মোড়কটাই বাকি তিনটিকে কয়েকটা project থেকে একটা ব্যবসায় রূপ দেয়।",
    scope: [
      "Workstation সরবরাহ, configure করা ও image দেওয়া",
      "Platform বসানো ও নিরাপদ করা",
      "Model বাছাই, মাপ ঠিক করা ও data governance নিয়ে পরামর্শ",
      "Managed private AI: আমরাই চালাই, সুর বেঁধে দিই, আর ভালো model এলে বদলে দিই",
      "নির্দিষ্ট সাড়া দেওয়ার সময়সহ বার্ষিক রক্ষণাবেক্ষণ",
    ],
    firstBuyer: "প্রথম project-টা যিনি সই করেছেন",
    why: "Recurring revenue-ই তৃতীয় বছরটাকে প্রথম দুই বছরের যোগফলের চেয়েও দামি করে তোলে।",
  },
];
