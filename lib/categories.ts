/* Problem categories for the home search: each one says which doctors, hospitals, tests and services to show,
   which typed words point to it, and, for emergencies, the danger signs and what to do while help comes.
   Words only suggest where to look; they never diagnose (rules.md 2.1). First aid text follows IFRC / WHO. */

type L = [string, string];

export type CatId = "cardiac" | "neuro" | "gynae" | "medicine" | "child" | "burn" | "mental" | "ortho" | "skin" | "diabetes" | "ent" | "eye";

export type Category = {
  id: CatId; l: L; icon: string; tone: string; sub: L; keys: string[];
  red?: { title: L; signs: L[]; now: L[]; cta?: { href: string; l: L; icon: string } };
  spec?: string; docsHref: string; hosp?: { tags: string[]; any?: boolean }; tests?: string[];
  links: { href: string; l: L; icon: string; tone: string }[];
};

export const CATEGORIES: Category[] = [
  {
    id: "cardiac", l: ["হৃদরোগ", "Cardiac"], icon: "heart", tone: "red", sub: ["বুকে ব্যথা, হার্ট অ্যাটাক, প্রেশার", "Chest pain, heart attack, blood pressure"],
    keys: ["heart", "cardiac", "chest", "হার্ট", "হৃদ", "বুকে ব্যথা", "বুক ব্যথা", "বুকে চাপ", "অ্যাটাক", "attack", "প্রেশার", "blood pressure", "bp", "palpitation", "বুক ধড়ফড়"],
    red: {
      title: ["এসব হলে এখনই হাসপাতালে যান", "Go to hospital now if"],
      signs: [["বুকে চাপ বা ব্যথা, বাম হাত, চোয়াল বা পিঠে ছড়াচ্ছে", "Chest pressure or pain spreading to the left arm, jaw or back"], ["ঘাম, শ্বাসকষ্ট, বমি ভাব সাথে বুকে ব্যথা", "Chest pain with sweating, breathlessness or nausea"], ["হঠাৎ অজ্ঞান, শ্বাস নিচ্ছে না", "Sudden collapse, not breathing"]],
      now: [["রোগীকে বসিয়ে রাখুন, হাঁটাবেন না। আঁটসাঁট কাপড় ঢিলা করুন।", "Keep the person sitting and still. Loosen tight clothing."], ["অজ্ঞান ও শ্বাস না নিলে বুকের মাঝখানে জোরে ও দ্রুত চাপ দিন (CPR), মিনিটে ১০০ থেকে ১২০ বার।", "If unconscious and not breathing, push hard and fast in the centre of the chest (CPR), 100 to 120 a minute."], ["কাছের ক্যাথ ল্যাব আছে এমন হাসপাতালে যান।", "Go to the nearest hospital with a cath lab."]],
      cta: { href: "/hospital/", l: ["হার্টের জন্য ঠিক হাসপাতাল", "Right hospital for the heart"], icon: "hospital" },
    },
    spec: "heart", docsHref: "/serial/?spec=heart", hosp: { tags: ["cath", "ccu"] }, tests: ["lipid", "creat", "fbs"],
    links: [{ href: "/ambulance/", l: ["অ্যাম্বুলেন্স", "Ambulance"], icon: "ambulance", tone: "red" }, { href: "/serial/", l: ["ডাক্তারের সিরিয়াল", "Doctor serial"], icon: "calendar", tone: "purple" }, { href: "/reminders/", l: ["প্রেশারের ওষুধের অ্যালার্ম", "BP medicine alarms"], icon: "alarm", tone: "amber" }],
  },
  {
    id: "neuro", l: ["নিউরো (মস্তিষ্ক)", "Neuro (brain)"], icon: "brain", tone: "purple", sub: ["স্ট্রোক, খিঁচুনি, মাথাব্যথা, অবশ", "Stroke, seizures, headache, numbness"],
    keys: ["stroke", "স্ট্রোক", "brain", "মস্তিষ্ক", "ব্রেইন", "neuro", "নিউরো", "মুখ বেঁকে", "অবশ", "paralysis", "প্যারালাইসিস", "খিঁচুনি", "seizure", "মৃগী", "epilepsy", "মাথা ঘোরা", "dizzy", "মাইগ্রেন", "migraine", "কথা জড়িয়ে"],
    red: {
      title: ["স্ট্রোকের লক্ষণ (BE FAST): এখনই হাসপাতালে যান", "Stroke signs (BE FAST): go to hospital now"],
      signs: [["মুখ এক পাশে বেঁকে যাওয়া", "Face drooping on one side"], ["এক হাত বা পা দুর্বল বা অবশ", "One arm or leg weak or numb"], ["কথা জড়িয়ে যাওয়া বা বুঝতে না পারা", "Slurred speech or trouble understanding"], ["হঠাৎ চোখে না দেখা বা ভারসাম্য হারানো", "Sudden loss of vision or balance"]],
      now: [["লক্ষণ কখন শুরু হলো সময়টা লিখে রাখুন, চিকিৎসার জন্য খুব জরুরি।", "Note the time symptoms started; it decides treatment."], ["খাবার, পানি বা ওষুধ মুখে দেবেন না।", "Give no food, water or medicine by mouth."], ["CT ও নিউরোলজিস্ট আছে এমন হাসপাতালে যান।", "Go to a hospital with CT and a neurologist."]],
      cta: { href: "/hospital/", l: ["CT ও নিউরোলজিস্ট আছে এমন হাসপাতাল", "Hospital with CT and a neurologist"], icon: "hospital" },
    },
    spec: "neuro", docsHref: "/serial/?spec=neuro", hosp: { tags: ["ct", "neuro"] }, tests: ["cbc", "fbs", "lipid"],
    links: [{ href: "/ambulance/", l: ["অ্যাম্বুলেন্স", "Ambulance"], icon: "ambulance", tone: "red" }, { href: "/first-aid/?g=faint", l: ["অজ্ঞান হলে প্রাথমিক চিকিৎসা", "First aid for fainting"], icon: "firstaid", tone: "amber" }],
  },
  {
    id: "gynae", l: ["গাইনি (নারী স্বাস্থ্য)", "Gynae (women's health)"], icon: "venus", tone: "pink", sub: ["গর্ভাবস্থা, PCOS, মাসিকের সমস্যা", "Pregnancy, PCOS, period problems"],
    keys: ["gynae", "gyno", "গাইনি", "pcos", "পিসিওএস", "pregnan", "গর্ভ", "প্রেগন্যান্ট", "period", "মাসিক", "পিরিয়ড", "সাদা স্রাব", "discharge", "menstru", "ঋতুস্রাব", "ovulation", "ডিম্বস্ফোটন", "জরায়ু", "uterus", "নারী", "women", "প্রসব", "delivery"],
    red: {
      title: ["গর্ভাবস্থায় এসব হলে এখনই হাসপাতালে", "In pregnancy, go to hospital now if"],
      signs: [["যোনিপথে রক্তপাত", "Bleeding from the vagina"], ["খিঁচুনি, বা প্রচণ্ড মাথাব্যথা ও চোখে ঝাপসা", "Fits, or severe headache with blurred vision"], ["পেটে তীব্র ব্যথা বা শিশুর নড়াচড়া কমে যাওয়া", "Severe belly pain or the baby moving less"]],
      now: [["রোগীকে বাম কাত করে শুইয়ে রাখুন।", "Lay her on her left side."], ["প্রসব কক্ষ (লেবার রুম) আছে এমন হাসপাতালে যান।", "Go to a hospital with a labour room."]],
    },
    spec: "gynae", docsHref: "/serial/?spec=gynae", hosp: { tags: ["labour"] }, tests: ["cbc", "tsh", "fbs", "urine"],
    links: [{ href: "/period/", l: ["মাসিক ট্র্যাকার", "Period tracker"], icon: "calheart", tone: "pink" }, { href: "/pregnancy/", l: ["মা ও শিশুর যত্ন", "Mother & child care"], icon: "baby", tone: "pink" }, { href: "/serial/", l: ["গাইনি ডাক্তারের সিরিয়াল", "Gynae serial"], icon: "calendar", tone: "purple" }, { href: "/lab/", l: ["বাসায় টেস্ট", "Home lab test"], icon: "flask", tone: "blue" }],
  },
  {
    id: "medicine", l: ["মেডিসিন (সাধারণ)", "Medicine (general)"], icon: "steth", tone: "teal", sub: ["জ্বর, সর্দি কাশি, ডায়রিয়া, ডেঙ্গু", "Fever, cold and cough, diarrhoea, dengue"],
    keys: ["fever", "জ্বর", "viral", "ভাইরাল", "cough", "কাশি", "cold", "সর্দি", "flu", "ফ্লু", "dengue", "ডেঙ্গু", "typhoid", "টাইফয়েড", "diarrh", "ডায়রিয়া", "পাতলা পায়খানা", "বমি", "vomit", "গ্যাস্ট্রিক", "gastric", "acidity", "দুর্বল", "weak", "medicine", "মেডিসিন", "গলা ব্যথা", "jaundice", "জন্ডিস"],
    red: {
      title: ["জ্বরের সাথে এসব হলে আজই হাসপাতালে", "With fever, go to hospital today if"],
      signs: [["পেটে ব্যথা ও বারবার বমি", "Belly pain and repeated vomiting"], ["মাড়ি বা নাক দিয়ে রক্ত", "Bleeding gums or nose"], ["শ্বাসকষ্ট, খুব ঝিমিয়ে পড়া বা এলোমেলো কথা", "Trouble breathing, very drowsy or confused"], ["পানি খেতে পারছে না, প্রস্রাব কমে গেছে", "Cannot drink, passing little urine"]],
      now: [["বেশি করে পানি ও ওরস্যালাইন খান।", "Drink plenty of water and ORS."], ["জ্বর বা ব্যথায় শুধু প্যারাসিটামল, অন্য ব্যথার ওষুধ নয় (ডেঙ্গুর মৌসুমে)।", "For fever or pain use only paracetamol, no other painkillers (dengue season)."]],
    },
    spec: "medicine", docsHref: "/serial/?spec=medicine", hosp: { tags: ["er"] }, tests: ["cbc", "ns1", "culture", "urine", "sgpt"],
    links: [{ href: "/radar/", l: ["রোগ রাডার: লক্ষণ মিলিয়ে দেখুন", "Rog Radar: compare symptoms"], icon: "radar", tone: "teal" }, { href: "/pharmacy/", l: ["ওষুধ বাসায়", "Medicine delivery"], icon: "bike", tone: "green" }, { href: "/lab/", l: ["বাসায় টেস্ট", "Home lab test"], icon: "flask", tone: "blue" }],
  },
  {
    id: "child", l: ["শিশু", "Child"], icon: "baby", tone: "blue", sub: ["শিশুর জ্বর, নিউমোনিয়া, টিকা", "Child fever, pneumonia, vaccines"],
    keys: ["child", "শিশু", "baby", "বাচ্চা", "নবজাতক", "newborn", "kid", "টিকা", "vaccine", "পেডিয়াট্রিক", "paediatric", "pediatric"],
    red: {
      title: ["শিশুর এসব হলে এখনই হাসপাতালে", "Take the child to hospital now if"],
      signs: [["খেতে বা বুকের দুধ টানতে পারছে না", "Cannot drink or breastfeed"], ["খিঁচুনি, বা খুব নিস্তেজ", "Fits, or very drowsy"], ["খুব দ্রুত শ্বাস বা বুক দেবে যাওয়া", "Very fast breathing or chest pulling in"]],
      now: [["শিশুকে উষ্ণ রাখুন, বুকের দুধ চালিয়ে যান।", "Keep the child warm and keep breastfeeding."]],
    },
    spec: "child", docsHref: "/serial/?spec=child", hosp: { tags: ["picu", "nicu"], any: true }, tests: ["cbc", "urine"],
    links: [{ href: "/vaccine/", l: ["টিকার সময়সূচি", "Vaccine schedule"], icon: "syringe", tone: "blue" }, { href: "/pregnancy/?t=child", l: ["শিশুর সমস্যা ও যত্ন", "Child problems and care"], icon: "baby", tone: "pink" }, { href: "/pregnancy/?t=special", l: ["বিশেষ শিশু", "Special child"], icon: "handheart", tone: "purple" }],
  },
  {
    id: "burn", l: ["পোড়া (বার্ন)", "Burns"], icon: "flame", tone: "orange", sub: ["আগুন, গরম পানি, বিদ্যুৎ, কেমিক্যাল", "Fire, hot water, electric, chemical"],
    keys: ["burn", "পোড়া", "পুড়ে", "আগুন", "fire", "গরম পানি", "scald", "ফোসকা", "blister", "acid", "এসিড", "কেমিক্যাল", "chemical"],
    red: {
      title: ["বড় পোড়ায় এখনই বার্ন ইউনিট বা হাসপাতালে যান", "Big burn: go to a burn unit or hospital now"],
      signs: [["হাতের তালুর চেয়ে বড় পোড়া", "Burn bigger than the person's palm"], ["মুখ, হাত, যৌনাঙ্গে পোড়া, বা বিদ্যুৎ ও কেমিক্যালে পোড়া", "Face, hands or genitals, or an electric or chemical burn"], ["ধোঁয়ায় শ্বাসকষ্ট", "Trouble breathing after smoke"]],
      now: [["পোড়া জায়গা ২০ মিনিট ঠান্ডা চলমান পানিতে রাখুন, বরফ নয়।", "Cool the burn under cool running water for 20 minutes, no ice."], ["টুথপেস্ট, ডিম, তেল লাগাবেন না।", "No toothpaste, egg or oil."]],
      cta: { href: "/burn/", l: ["জরুরি বার্ন ইউনিট: খালি বেড", "Emergency burn unit: free beds"], icon: "flame" },
    },
    docsHref: "/burn/", hosp: { tags: ["burn"] },
    links: [{ href: "/first-aid/?g=burn", l: ["পোড়ার প্রাথমিক চিকিৎসা", "Burn first aid"], icon: "firstaid", tone: "amber" }, { href: "/burn/", l: ["বার্ন বিশেষজ্ঞ", "Burn specialists"], icon: "steth", tone: "red" }],
  },
  {
    id: "mental", l: ["মানসিক স্বাস্থ্য", "Mental health"], icon: "care", tone: "purple", sub: ["দুশ্চিন্তা, বিষণ্ণতা, ঘুম, মানসিক চাপ", "Anxiety, depression, sleep, stress"],
    keys: ["mental", "মানসিক", "মন খারাপ", "depress", "বিষণ্ণ", "anxiety", "দুশ্চিন্তা", "stress", "মানসিক চাপ", "ঘুম", "sleep", "insomnia", "panic", "প্যানিক", "নেশা", "addiction", "সাইকোলজিস্ট", "psycholog", "psychiat"],
    red: {
      title: ["নিজের বা অন্যের ক্ষতির চিন্তা এলে এখনই হাসপাতালে নিন", "Thoughts of harming yourself or others: go to hospital now"],
      signs: [["নিজেকে শেষ করে দেওয়ার কথা বলা বা পরিকল্পনা", "Talking about or planning to end their life"], ["হঠাৎ খুব অস্থির, বাস্তবের সাথে যোগাযোগ নেই", "Suddenly very agitated or out of touch with reality"]],
      now: [["তাকে একা রাখবেন না, শান্তভাবে কথা শুনুন।", "Do not leave them alone; listen calmly."]],
    },
    docsHref: "/mental/", hosp: { tags: ["psych"] },
    links: [{ href: "/mental/", l: ["সাইকোলজিস্ট ও সময়সূচি", "Psychologists and times"], icon: "brain", tone: "purple" }, { href: "/settings/?s=help", l: ["হেল্পলাইন", "Helplines"], icon: "phonecall", tone: "red" }],
  },
  {
    id: "ortho", l: ["হাড় ও জোড়া", "Bone & joint"], icon: "bone", tone: "slate", sub: ["হাড় ভাঙা, মচকানো, কোমর ও হাঁটু ব্যথা", "Fracture, sprain, back and knee pain"],
    keys: ["bone", "হাড়", "fracture", "ভেঙে", "ভাঙা", "sprain", "মচকা", "joint", "জোড়া", "গিঁটে", "back pain", "কোমর", "হাঁটু", "knee", "arthritis", "বাত", "ortho", "অর্থো"],
    spec: "ortho", docsHref: "/serial/?spec=ortho", hosp: { tags: ["ortho"] }, tests: ["vitd", "cbc"],
    links: [{ href: "/first-aid/?g=sprain", l: ["মচকানোর প্রাথমিক চিকিৎসা", "Sprain first aid"], icon: "firstaid", tone: "amber" }, { href: "/serial/", l: ["ডাক্তারের সিরিয়াল", "Doctor serial"], icon: "calendar", tone: "purple" }],
  },
  {
    id: "skin", l: ["চর্ম (ত্বক)", "Skin"], icon: "hand", tone: "purple", sub: ["চুলকানি, র‍্যাশ, ব্রণ, ছত্রাক", "Itching, rash, acne, fungal"],
    keys: ["skin", "চর্ম", "ত্বক", "চামড়া", "itch", "চুলকানি", "rash", "র‍্যাশ", "ব্রণ", "acne", "pimple", "দাদ", "fungal", "ছত্রাক", "allergy", "এলার্জি", "চুল পড়া", "hair fall"],
    spec: "skin", docsHref: "/serial/?spec=skin", links: [{ href: "/pharmacy/", l: ["ওষুধ বাসায়", "Medicine delivery"], icon: "bike", tone: "green" }],
  },
  {
    id: "diabetes", l: ["ডায়াবেটিস", "Diabetes"], icon: "droplet", tone: "amber", sub: ["সুগার বেশি বা কম, ইনসুলিন", "High or low sugar, insulin"],
    keys: ["diabet", "ডায়াবেটিস", "sugar", "সুগার", "insulin", "ইনসুলিন", "বহুমূত্র", "thyroid", "থাইরয়েড"],
    red: {
      title: ["সুগারের জরুরি লক্ষণ", "Sugar emergency signs"],
      signs: [["খুব ঘাম, কাঁপুনি, এলোমেলো কথা (সুগার কমে যাওয়া)", "Heavy sweating, shaking, confusion (low sugar)"], ["বমি, পেটে ব্যথা, খুব পিপাসা ও ঝিমুনি (সুগার অনেক বেশি)", "Vomiting, belly pain, great thirst and drowsiness (very high sugar)"], ["অজ্ঞান হয়ে যাওয়া", "Unconscious"]],
      now: [["জ্ঞান থাকলে ও গিলতে পারলে চিনি, গ্লুকোজ বা মিষ্টি জুস দিন।", "If awake and able to swallow, give sugar, glucose or a sweet juice."], ["অজ্ঞান হলে মুখে কিছু দেবেন না, এখনই হাসপাতালে নিন।", "If unconscious, give nothing by mouth and get them to hospital now."]],
    },
    spec: "diabetes", docsHref: "/serial/?spec=diabetes", tests: ["fbs", "hba1c", "creat", "lipid", "tsh"],
    links: [{ href: "/ncd/", l: ["সুগার ও প্রেশার রিডিং", "Sugar and BP readings"], icon: "activity", tone: "red" }, { href: "/reminders/", l: ["ওষুধের অ্যালার্ম", "Medicine alarms"], icon: "alarm", tone: "amber" }],
  },
  {
    id: "ent", l: ["নাক কান গলা", "ENT"], icon: "volume", tone: "green", sub: ["কান ব্যথা, সাইনাস, টনসিল", "Ear pain, sinus, tonsils"],
    keys: ["ent", "কান", "ear", "নাক", "nose", "গলা", "throat", "টনসিল", "tonsil", "সাইনাস", "sinus"],
    spec: "ent", docsHref: "/serial/?spec=ent", links: [{ href: "/serial/", l: ["ডাক্তারের সিরিয়াল", "Doctor serial"], icon: "calendar", tone: "purple" }],
  },
  {
    id: "eye", l: ["চোখ", "Eye"], icon: "eye", tone: "blue", sub: ["চোখ লাল, ঝাপসা দেখা, ছানি", "Red eye, blurred vision, cataract"],
    keys: ["eye", "চোখ", "vision", "দেখতে", "ঝাপসা", "blur", "ছানি", "cataract", "চশমা", "glasses"],
    red: {
      title: ["চোখে এসব হলে আজই চোখের হাসপাতালে", "Go to an eye hospital today if"],
      signs: [["হঠাৎ এক বা দুই চোখে দেখতে না পাওয়া", "Sudden loss of sight in one or both eyes"], ["চোখে কেমিক্যাল বা চুন পড়েছে", "Chemical or lime in the eye"], ["চোখে আঘাত বা কিছু ঢুকে গেছে", "Eye injury or something stuck in the eye"]],
      now: [["কেমিক্যাল পড়লে ১৫ মিনিট পরিষ্কার পানি দিয়ে চোখ ধুতে থাকুন।", "For chemicals, keep rinsing the eye with clean water for 15 minutes."], ["চোখ ঘষবেন না, ঢুকে থাকা জিনিস টেনে বের করবেন না।", "Do not rub the eye or pull out anything stuck in it."]],
    },
    spec: "eye", docsHref: "/serial/?spec=eye", hosp: { tags: ["eye"] }, links: [{ href: "/serial/", l: ["ডাক্তারের সিরিয়াল", "Doctor serial"], icon: "calendar", tone: "purple" }],
  },
];

/** Words that mean "this may be an emergency": the search shows a go-to-hospital prompt first. */
export const EMERGENCY_KEYS = ["cardiac arrest", "heart attack", "chest pain", "বুকে ব্যথা", "বুক ব্যথা", "বুকে চাপ", "হার্ট অ্যাটাক", "stroke", "স্ট্রোক", "মুখ বেঁকে", "অজ্ঞান", "unconscious", "not breathing", "শ্বাস নিচ্ছে না", "শ্বাসকষ্ট", "breathing", "খিঁচুনি", "seizure", "paralysis", "প্যারালাইসিস", "পুড়ে", "burn", "রক্তপাত", "bleeding", "আত্মহত্যা", "suicide", "বিষ খেয়েছে", "poison", "সাপে কেটেছে", "snake", "ডুবে", "drown"];

export function matchCategories(q: string): { cat: Category; strong: boolean }[] {
  const k = q.trim().toLowerCase();
  if (k.length < 2) return [];
  const out: { cat: Category; strong: boolean; score: number }[] = [];
  for (const c of CATEGORIES) {
    const names = [...c.l, ...c.sub].join(" ").toLowerCase();
    let score = 0;
    for (const raw of c.keys) {
      const key = raw.toLowerCase();
      // short English keys (ent, ear, bp, eye) must match a whole word, so "heart" does not suggest ENT
      const hit = /^[a-z]{1,4}$/.test(key) ? new RegExp(`\\b${key}\\b`).test(k) : k.includes(key);
      if (hit) score = Math.max(score, 3);
      else if (k.length >= 3 && key.includes(k)) score = Math.max(score, 1);
    }
    if (names.includes(k)) score = Math.max(score, 2);
    if (score) out.push({ cat: c, strong: score >= 2, score });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 4);
}

export const isEmergency = (q: string) => {
  const k = q.trim().toLowerCase();
  return k.length >= 3 && EMERGENCY_KEYS.some((e) => k.includes(e.toLowerCase()));
};

/* Demo hospitals and what they can do, for the category screen. Names are made up. */
export type Hosp = { id: string; name: L; place: L; km: number; govt: boolean; tags: string[]; phone: string };
export const HOSPITALS: Hosp[] = [
  { id: "h1", name: ["সেবা নিউরো হাসপাতাল", "Sheba Neuro Hospital"], place: ["আগারগাঁও", "Agargaon"], km: 6.2, govt: false, tags: ["ct", "mri", "neuro", "icu", "er"], phone: "01000-000801" },
  { id: "h2", name: ["নিরাময় হাসপাতাল", "Niramoy Hospital"], place: ["ধানমন্ডি", "Dhanmondi"], km: 7.8, govt: false, tags: ["cath", "ccu", "ct", "neuro", "icu", "er", "labour", "nicu", "burn"], phone: "01000-000802" },
  { id: "h3", name: ["রূপনগর জেনারেল", "Rupnagar General"], place: ["রূপনগর", "Rupnagar"], km: 4.5, govt: true, tags: ["ct", "er", "icu", "labour"], phone: "01000-000803" },
  { id: "h4", name: ["শান্তি মেডিকেল সেন্টার", "Shanti Medical Centre"], place: ["মিরপুর", "Mirpur"], km: 1.4, govt: false, tags: ["er", "labour", "ortho", "icu"], phone: "01000-000804" },
  { id: "h5", name: ["মা ও শিশু কেয়ার", "Maa O Shishu Care"], place: ["মিরপুর", "Mirpur"], km: 2.0, govt: false, tags: ["labour", "nicu", "picu"], phone: "01000-000805" },
  { id: "h6", name: ["উত্তরা কেয়ার হাসপাতাল", "Uttara Care Hospital"], place: ["উত্তরা", "Uttara"], km: 12.5, govt: false, tags: ["cath", "ccu", "ct", "er", "ortho"], phone: "01000-000806" },
  { id: "h7", name: ["যাত্রাবাড়ী শিশু হাসপাতাল", "Jatrabari Children's Hospital"], place: ["যাত্রাবাড়ী", "Jatrabari"], km: 14.0, govt: true, tags: ["picu", "nicu", "er"], phone: "01000-000807" },
  { id: "h8", name: ["আলো চক্ষু হাসপাতাল", "Alo Eye Hospital"], place: ["মোহাম্মদপুর", "Mohammadpur"], km: 5.1, govt: false, tags: ["eye"], phone: "01000-000808" },
  { id: "h9", name: ["সিটি হেলথ পয়েন্ট", "City Health Point"], place: ["পুরান ঢাকা", "Old Dhaka"], km: 11.0, govt: false, tags: ["er", "ortho", "ct"], phone: "01000-000809" },
  { id: "h10", name: ["বুড়িগঙ্গা বার্ন ইনস্টিটিউট", "Buriganga Burn Institute"], place: ["লালবাগ", "Lalbagh"], km: 9.6, govt: true, tags: ["burn", "icu"], phone: "01000-000810" },
  { id: "h11", name: ["মনের যত্ন সেন্টার", "Moner Jotno Centre"], place: ["ধানমন্ডি", "Dhanmondi"], km: 7.5, govt: false, tags: ["psych"], phone: "01000-000811" },
];
export const TAG_L: Record<string, L> = {
  cath: ["ক্যাথ ল্যাব", "Cath lab"], ccu: ["সিসিইউ", "CCU"], ct: ["CT স্ক্যান", "CT scan"], mri: ["MRI", "MRI"], neuro: ["নিউরোলজিস্ট", "Neurologist"], icu: ["আইসিইউ", "ICU"],
  er: ["২৪ ঘণ্টা জরুরি", "24h emergency"], labour: ["লেবার রুম", "Labour room"], nicu: ["NICU (নবজাতক)", "NICU (newborn)"], picu: ["PICU (শিশু)", "PICU (child)"],
  ortho: ["অর্থোপেডিক", "Orthopaedics"], eye: ["চক্ষু", "Eye care"], burn: ["বার্ন ইউনিট", "Burn unit"], psych: ["মানসিক স্বাস্থ্য", "Mental health"],
};
