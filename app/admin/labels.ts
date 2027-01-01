import type { Dict } from "@/lib/i18n";
import type { HomeImages } from "@/lib/content/shape";

/** Bangla names for everything that can be edited. Looked up as "part.field" first, then "field". */
export const labels: Record<string, string> = {
  label: "ছোট শিরোনাম", title1: "বড় শিরোনাম, প্রথম অংশ", title2: "বড় শিরোনাম, রঙিন অংশ", lede: "শিরোনামের নিচের লেখা",
  title: "শিরোনাম", description: "বর্ণনা", items: "তালিকা", k: "নাম", v: "লেখা", lead: "ছোট পরিচয়",
  roles: "নামের নিচে ঘুরে ঘুরে আসা পরিচয়", first: "নামের প্রথম অংশ", last: "নামের শেষ অংশ", full: "পুরো নাম",
  "meta.title": "গুগলে দেখানো শিরোনাম", "meta.description": "গুগলে দেখানো বর্ণনা",
  "hero.kicker": "নামের উপরের দুটো ছোট লেখা", intro: "পরিচয়ের লেখা", explore: "প্রথম বোতাম", touch: "দ্বিতীয় বোতাম", caption: "ছবির নিচের লেখা", scroll: "“স্ক্রল” লেখা",
  seal: "গোল সিলের লেখা", portraitAlt: "ছবির বর্ণনা (যাঁরা দেখতে পান না)", secondary: "নামের পাশে ছোট নাম (খালি রাখা যায়)",
  statement: "বড় কথাটা", p: "অনুচ্ছেদ", aimLabel: "লক্ষ্যের শিরোনাম", aim: "লক্ষ্যের লেখা", principles: "নীতিগুলো",
  view: "“দেখুন” লেখা", "work.explore": "প্রজেক্ট খোলার বোতাম",
  "Live business": "চালু ব্যবসা", "Active project": "চলমান প্রজেক্ট", "Preview edition": "প্রাথমিক সংস্করণ", "In preparation": "প্রস্তুতি চলছে",
  safarTitle: "সফরনামা: বড় লেখা", safarCaptions: "সফরনামা: তিন ছবির নিচের লেখা", stops: "সফরনামা: ঘোরা জায়গা", sakinahList: "আস-সাকীনা: তালিকা",
  historyTitle: "হিস্টোরি: বড় লেখা", historyNote: "হিস্টোরি: পাশের লেখা", ruler: "হিস্টোরি: সময়রেখার সাল", mystrickTitle: "মিস্ট্রিক: বড় লেখা", mystrickDesks: "মিস্ট্রিক: বিভাগগুলো",
  attarFacts: "আতর লাগবে: তিনটি তথ্য", sundusRange: "সুন্দুস: পোশাকের তালিকা",
  live: "চালু ব্যবসার চিহ্ন", attar: "আতর লাগবের পরিচয়", built: "“কী বানিয়েছি” শিরোনাম", builtList: "কী কী বানিয়েছি", caseStudy: "বিস্তারিতের লিংক",
  "ventures.soon": "প্রস্তুতির চিহ্ন", sundus: "সুন্দুসের পরিচয়", planned: "পরিকল্পনার শিরোনাম", plannedList: "পরিকল্পনার তালিকা", aboutVenture: "সুন্দুসের লিংক",
  when: "সময়", level: "শ্রেণি / পরীক্ষা", school: "প্রতিষ্ঠান", place: "জায়গা", note: "ফল বা মন্তব্য", grade: "ফলটা আলাদা করে দেখাও", current: "এখন পড়ছি",
  groups: "দক্ষতার ভাগ", "skills.items": "দক্ষতা", langsTitle: "ভাষার শিরোনাম", langsNote: "ভাষার নিচের লেখা", langs: "ভাষা", native: "নিজের ভাষায় নাম", value: "কত শতাংশ",
  see: "“দেখুন” লেখা", slug: "কোন প্রজেক্টের সাথে যুক্ত", link: "লিংকের লেখা",
  email: "ইমেইল", phone: "ফোন", website: "ওয়েবসাইট", location: "ঠিকানা", locationValue: "ঠিকানার লেখা", social: "সোশ্যাল",
  form: "মেসেজ ফর্ম", "form.name": "নামের ঘর", "form.email": "ইমেইলের ঘর", subject: "বিষয়ের ঘর", message: "মেসেজের ঘর", send: "পাঠানোর বোতাম", sending: "পাঠানোর সময়", sent: "পাঠানো হলে", mailto: "ইমেইল অ্যাপ খুললে", error: "ভুল হলে", network: "ইন্টারনেট না থাকলে", hp: "লুকানো ঘর (স্প্যাম ঠেকাতে)",
  kicker: "ছোট শিরোনাম", orb: "গোল বোতামের দুই লাইন", line: "লোগোর নিচের লেখা", work: "“কাজ” লেখা", elsewhere: "“সোশ্যাল” শিরোনাম", contact: "“যোগাযোগ” লেখা", time: "ঢাকার সময়", rights: "স্বত্বের লেখা", top: "উপরে ফেরার লিংক",
  about: "“পরিচিতি” লেখা", ventures: "“ব্যবসা” লেখা", education: "“শিক্ষা” লেখা", home: "“হোম” লেখা", talk: "কথা বলার বোতাম", menu: "মেনু খোলা", close: "মেনু বন্ধ", navigate: "মেনুর শিরোনাম", projects: "“প্রজেক্ট” লেখা",
  install: "অ্যাপ ইনস্টলের বোতাম", iosHint: "আইফোনে ইনস্টলের নিয়ম", dark: "ডার্ক থিমের নাম", light: "লাইট থিমের নাম",
  overview: "“সারকথা” লেখা", role: "“আমার ভূমিকা” লেখা", "case.caption": "স্ক্রিনশটের নিচের লেখা", next: "“পরের প্রজেক্ট” লেখা", visit: "“ভিজিট” লেখা", productImagery: "আতরের ছবির শিরোনাম", posts: "আস-সাকীনার ছবির শিরোনাম", road: "সফরনামার ছবির শিরোনাম", collection: "পণ্যের শিরোনাম", "case.soon": "সুন্দুসের প্রস্তুতির লেখা", soonLink: "তার শেষের লিংক",
  // projects
  "project.name": "প্রজেক্টের নাম", "project.native": "নিজের লিপিতে নাম", category: "ধরন", tagline: "এক লাইনের পরিচয়", summary: "সারকথা", story: "বিস্তারিত অনুচ্ছেদ", facts: "তথ্য", "project.role": "আমার ভূমিকা",
  "facts.k": "কী", "facts.v": "কত / কোনটা", status: "অবস্থা", url: "ওয়েবসাইটের লিংক", urlLabel: "লিংকে যা লেখা থাকবে", links: "অন্য লিংক", "links.label": "লেখা", "socials.label": "নাম", href: "লিংক",
  logo: "লোগো", cover: "বড় ছবি", gallery: "ছবির গ্যালারি", products: "পণ্য", "products.name": "পণ্যের নাম", screens: "ওয়েবসাইটের স্ক্রিনশট", desktop: "কম্পিউটারে", mobile: "ফোনে", src: "ছবি", alt: "ছবির বর্ণনা (ইংরেজিতে)", tall: "লম্বা ছবি", wide: "চওড়া ছবি",
};
export const nameOf = (part: string, key: string) => labels[`${part}.${key}`] ?? labels[key] ?? key;

/** The text, in the order a visitor meets it. */
export const textGroups: { title: string; parts: (keyof Dict)[] }[] = [
  { title: "প্রথম পর্দা", parts: ["name", "roles", "hero"] },
  { title: "পরিচিতি", parts: ["about"] },
  { title: "হোমে প্রজেক্টের অংশ", parts: ["work", "panels", "status"] },
  { title: "ব্যবসা ও উদ্যোগ", parts: ["ventures"] },
  { title: "শিক্ষা", parts: ["edu"] },
  { title: "দক্ষতা ও ভাষা", parts: ["skills"] },
  { title: "গবেষণা ও আগ্রহ", parts: ["research"] },
  { title: "যোগাযোগের অংশ", parts: ["contact"] },
  { title: "পাতার নিচের অংশ (ফুটার)", parts: ["footer"] },
  { title: "মেনু, বোতাম ও প্রজেক্ট পাতার লেখা", parts: ["nav", "case", "app", "theme"] },
  { title: "গুগল, শুরুর পর্দা ও ৪০৪ পাতা", parts: ["meta", "loader", "notFound"] },
];
export const partNames: Partial<Record<keyof Dict, string>> = {
  name: "নাম", roles: "ঘুরে ঘুরে আসা পরিচয়", hero: "প্রথম পর্দার লেখা", work: "শিরোনাম", panels: "প্রতিটা প্রজেক্টের লেখা", status: "অবস্থার নাম", nav: "মেনু", case: "প্রজেক্ট পাতা", app: "অ্যাপ", theme: "থিমের বোতাম", meta: "গুগল", loader: "শুরুর পর্দার লেখা", notFound: "৪০৪ পাতা",
};

export const pictures: { group: string; items: [keyof HomeImages, string, string][] }[] = [
  { group: "আমার ছবি", items: [["portrait", "প্রথম পর্দার ছবি", "লম্বা ছবি, যেমন 920 × 1144"]] },
  { group: "আইয়ুব সফরনামা", items: [["safar1", "প্রথম ছবি", "লম্বা"], ["safar2", "দ্বিতীয় ছবি (মেনুতেও)", "চওড়া, 4:3"], ["safar3", "তৃতীয় ছবি", "লম্বা, 9:16"], ["safarLogo", "লোগো", "স্বচ্ছ PNG"]] },
  { group: "আস-সাকীনা", items: [["sakinah", "খিলানের ছবি (মেনুতেও)", "চারকোনা"], ["sakinahLogo", "লোগো", "স্বচ্ছ PNG"]] },
  { group: "স্টোরি বিহাইন্ড হিস্টোরি", items: [["history", "বড় ব্যানার (মেনুতেও)", "খুব চওড়া, 2000 × 761"], ["historyLogo", "লোগো", "স্বচ্ছ PNG"]] },
  { group: "মিস্ট্রিক", items: [["mystrick", "ওয়েবসাইটের ছবি (মেনুতেও)", "চওড়া, 1440 × 900"]] },
  { group: "আতর লাগবে", items: [["attar", "বড় ব্যানার (মেনুতেও)", "চওড়া, 16:9"], ["attarBottle", "পাশের বোতল", "চারকোনা"], ["attarLogo", "লোগো (কালোর উপর)", "স্বচ্ছ PNG"], ["attarLogoCard", "লোগো (ব্যবসার অংশে)", "স্বচ্ছ PNG"]] },
  { group: "সুন্দুস", items: [["sundus", "মেনুর ছবি", "চওড়া"]] },
];
