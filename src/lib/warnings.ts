/**
 * The sentences behind the warning codes, in both languages.
 *
 * Kept out of the engine on purpose: the engine computes conditions, this file
 * says them. A warning is the most important thing the model produces — it is
 * how the reader learns the plan runs out of money — so it has to read
 * naturally in the language the reader chose, with the figures formatted the
 * same way as every other figure on the page.
 *
 * Technical vocabulary stays English inside the Bangla sentence: cash, margin,
 * subcontract, quotation, payment terms. That is how the words are used here.
 */

import { num, pct, tk } from "./format";
import type { Lang } from "./i18n";
import type { Warning } from "./types";

export function warningText(w: Warning, lang: Lang): string {
  const v = w.values ?? {};
  const bn = lang === "bn";

  switch (w.code) {
    case "cashNegative":
      return bn
        ? `ব্যাংকে টাকা negative (${tk(v.cash ?? 0)})। এই মাসে বিল দেওয়ার মতো টাকা থাকবে না, বাড়তি capital ছাড়া।`
        : `Cash balance is negative (${tk(v.cash ?? 0)}). The business cannot pay its bills this month without more capital.`;

    case "thinCashBuffer":
      return bn
        ? "ব্যাংকে এক মাসের operating cost-ও নেই।"
        : "Less than one month of operating cost in the bank.";

    case "overCapacity":
      return bn
        ? `কাজ আছে ${num(v.demand ?? 0, 1)} engineer-day, হাতে আছে ${num(v.capacity ?? 0)}। ${num(v.subcontracted ?? 0, 1)} দিন subcontract করতে হবে।`
        : `Delivery demand is ${num(v.demand ?? 0, 1)} engineer-days against ${num(v.capacity ?? 0)} available. ${num(v.subcontracted ?? 0, 1)} days are subcontracted.`;

    case "noDeliveryStaff":
      return bn
        ? "কাজ schedule করা আছে কিন্তু করার লোক নিয়োগ করা হয়নি — পুরোটাই subcontract হচ্ছে।"
        : "Work is scheduled but nobody is hired to deliver it; all of it is subcontracted.";

    case "derivedHardwareCostMonth":
      return bn
        ? "Hardware-এর cost বের করে নেওয়া, নিশ্চিত করা নয়। এই মাসের hardware margin একটা assumption।"
        : "Hardware cost is derived, not confirmed. This month's hardware margin is an assumption.";

    case "derivedHardwareCostGlobal":
      return bn
        ? `${tk(v.unitPrice ?? 0)} ধরা হচ্ছে CLIENT-এর কাছে বিক্রির দাম হিসেবে। তাই আমাদের নিজের cost target margin থেকে বের করা, জানা নয়। কোনো quotation দেওয়ার আগে hardware partner-এর কাছ থেকে নিশ্চিত করুন।`
        : `${tk(v.unitPrice ?? 0)} is being treated as the CLIENT selling price. Our cost is therefore derived from the target margin, not known. Confirm with the hardware partner before committing to any quotation.`;

    case "fundingShortfall":
      return bn
        ? `এই plan-এ মাস ${num(v.month ?? 0)}-এ টাকা ফুরিয়ে যায়। ${tk(v.invested ?? 0)}-এর উপরে আরও ${tk(v.shortfall ?? 0)} লাগবে, নয়তো খরচ কমাতে হবে।`
        : `This plan runs out of money in month ${num(v.month ?? 0)}. It needs a further ${tk(v.shortfall ?? 0)} on top of the ${tk(v.invested ?? 0)}, or the cost base has to come down.`;

    case "paymentTermsSum":
      return bn
        ? `${w.subject ?? ""} payment terms যোগ করলে হয় ${pct(v.sum ?? 0)}, ১০০% নয়। Cash collection ভুল হবে।`
        : `${w.subject ?? ""} payment terms sum to ${pct(v.sum ?? 0)}, not 100%. Cash collection will be wrong.`;

    case "partnerCapitalMismatch":
      return bn
        ? `Partner-দের দেওয়া টাকা মোট ${tk(v.contributed ?? 0)}, কিন্তু total investment বসানো আছে ${tk(v.stated ?? 0)}।`
        : `Partner contributions total ${tk(v.contributed ?? 0)} but total investment is set to ${tk(v.stated ?? 0)}.`;

    case "ownershipSum":
      return bn
        ? `মালিকানার শতাংশ যোগ করলে হয় ${pct(v.sum ?? 0)}, ১০০% নয়।`
        : `Ownership percentages sum to ${pct(v.sum ?? 0)}, not 100%.`;

    case "quoteNoUnits":
      return bn
        ? "Unit সংখ্যা শূন্য — এই quote-এ কোনো hardware নেই।"
        : "Unit count is zero: this quote has no hardware in it.";

    case "quoteNoServices":
      return bn
        ? "এই quote-এ কোনো service নেই। শুধু বাক্স বিক্রি করলে দামের লড়াইয়ে নামতে হবে, যেটা জেতা যাবে না।"
        : "No service content in this quote. Selling the box alone puts you in a price fight you cannot win.";

    case "quoteHardwareHeavy":
      return bn
        ? `এই quote-এর ${pct(v.share ?? 0, 0)} just hardware। Client online-এ বাক্সের দাম মিলিয়ে দেখতে পারবে — hardware ৬০%-এর নিচে রাখুন, নয়তো একটাই bundled solution price দিন।`
        : `Hardware is ${pct(v.share ?? 0, 0)} of this quote. The client can price-check the box online; keep hardware under ~60% of the deal or quote one bundled solution price.`;

    case "quoteThinHardwareMargin":
      return bn
        ? `Hardware margin ${pct(v.margin ?? 0)} — stock ধরে রাখার খরচ, RMA-র freight আর বাকির সময়টুকু এতে উঠবে না।`
        : `Hardware margin of ${pct(v.margin ?? 0)} does not cover the cost of holding stock, RMA freight and the credit period.`;
  }
}
