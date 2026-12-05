/* "Easy guide" text for every feature screen: what it is, why it helps, how to use it.
   Written so a 12-year-old can follow it. Each pair is [Bangla, English]. */

export type L2 = [string, string];
export type Guide = {
  icon: string;
  what: L2;
  why: L2[];
  how: { icon: string; l: L2 }[];
  /** Emergency screens start folded, so the main button stays at the top. */
  urgent?: boolean;
};

export const GUIDES: Record<string, Guide> = {
  triage: {
    icon: "mic", urgent: true,
    what: ["বিপদে মুখে বলুন কী হয়েছে, সুস্থ বলে দেবে কতটা জরুরি।", "In an emergency, say what happened and Sustho tells you how urgent it is."],
    why: [["ভয়ের সময় টাইপ করা কঠিন, বলা সহজ।", "Typing is hard when you are scared. Talking is easy."], ["কোন হাসপাতালে যেতে হবে তা দ্রুত বোঝা যায়।", "You quickly learn which kind of hospital you need."]],
    how: [
      { icon: "mic", l: ["বড় লাল মাইকে চাপুন।", "Tap the big red mic."] },
      { icon: "volume", l: ["বাংলায় বলুন কী হয়েছে।", "Say what happened, in Bangla or English."] },
      { icon: "check", l: ["অথবা নিচের লক্ষণগুলো বেছে নিন।", "Or tap the signs you see below."] },
      { icon: "hospital", l: ["“ঠিক হাসপাতাল খুঁজুন” চাপুন।", "Tap “Find the right hospital”."] },
    ],
  },
  hospital: {
    icon: "hospital", urgent: true,
    what: ["রোগীর জন্য কাছের সঠিক হাসপাতালটা দেখায়, যেখানে দরকারি ডাক্তার ও মেশিন আছে।", "Shows the right nearby hospital that has the doctors and machines the patient needs."],
    why: [["সবচেয়ে কাছের হাসপাতালে সবসময় সঠিক চিকিৎসা থাকে না।", "The closest hospital does not always have the right treatment."], ["ভুল জায়গায় গিয়ে সময় নষ্ট হয় না।", "No time lost going to the wrong place."]],
    how: [
      { icon: "map", l: ["ম্যাপে সবুজ পিনটা সবচেয়ে ভালো হাসপাতাল।", "The green pin on the map is the best hospital."] },
      { icon: "clock", l: ["কত মিনিট লাগবে আর কী কী আছে দেখুন।", "See how many minutes it takes and what it has."] },
      { icon: "send", l: ["“ER-কে আগে জানান” চাপুন, ওরা তৈরি থাকবে।", "Tap “Pre-alert the ER” so they get ready."] },
      { icon: "ambulance", l: ["দরকার হলে অ্যাম্বুলেন্স ডাকুন।", "Call an ambulance if you need one."] },
    ],
  },
  prescription: {
    icon: "file",
    what: ["ডাক্তারের প্রেসক্রিপশনের ছবি তুললে সহজ বাংলায় বুঝিয়ে দেয়।", "Take a photo of a doctor's prescription and it is explained in simple words."],
    why: [["হাতের লেখা পড়া কঠিন, ভুল ওষুধ খাওয়া বিপদ।", "Handwriting is hard to read, and the wrong medicine is dangerous."], ["কোন ওষুধ কখন, কতদিন খাবেন তা পরিষ্কার হয়।", "You learn which medicine to take, when, and for how many days."]],
    how: [
      { icon: "camera", l: ["প্রেসক্রিপশনের ছবি তুলুন।", "Take a photo of the prescription."] },
      { icon: "pill", l: ["প্রতিটা ওষুধে চাপ দিয়ে কী কাজ করে দেখুন।", "Tap each medicine to see what it does."] },
      { icon: "help", l: ["অস্পষ্ট লেখা থাকলে “হ্যাঁ” বা “অন্যটা” বলুন।", "If a word is unclear, tap “Yes” or “Other”."] },
      { icon: "alarm", l: ["অ্যালার্ম সেট করুন, সময়মতো মনে করিয়ে দেবে।", "Set alarms so you never miss a dose."] },
    ],
  },
  scan: {
    icon: "camera",
    what: ["ক্যামেরা দিয়ে ওষুধের পাতা বা বাক্স স্ক্যান করলে নাম আর দাম দেখায়।", "Scan a medicine strip or box with the camera to see its name and price."],
    why: [["ওষুধটা আসল আর মেয়াদ আছে কি না বোঝা যায়।", "You can check the medicine looks real and is not expired."], ["একই ওষুধ কম দামে কোথায় পাবেন জানা যায়।", "You find the same medicine for less money."]],
    how: [
      { icon: "camera", l: ["“ক্যামেরা চালু করুন” চাপুন।", "Tap “Open camera”."] },
      { icon: "pill", l: ["ওষুধের পাতাটা ফ্রেমের ভেতরে ধরুন।", "Hold the strip inside the frame."] },
      { icon: "check", l: ["নাম, দাম আর খাওয়ার নিয়ম পড়ুন।", "Read the name, price and how to take it."] },
      { icon: "alarm", l: ["চাইলে অ্যালার্ম যোগ করুন।", "Add an alarm if you want."] },
    ],
  },
  reminders: {
    icon: "alarm",
    what: ["ওষুধ খাওয়ার সময় হলে ফোন বেজে মনে করিয়ে দেয়।", "Your phone rings when it is time to take a medicine."],
    why: [["ওষুধ ভুলে গেলে অসুখ সারে না।", "Forgetting medicine stops you getting better."], ["অ্যান্টিবায়োটিকের পুরো কোর্স শেষ করা সহজ হয়।", "It helps you finish the full antibiotic course."]],
    how: [
      { icon: "plus", l: ["“নতুন অ্যালার্ম” চাপুন।", "Tap “New alarm”."] },
      { icon: "pencil", l: ["ওষুধের নাম আর সময় লিখুন।", "Type the medicine name and the time."] },
      { icon: "bellring", l: ["সময় হলে ফোন বাজবে।", "Your phone rings at that time."] },
      { icon: "check", l: ["খাওয়ার পর “খেয়েছি” চাপুন।", "Tap “Taken” after you take it."] },
    ],
  },
  serial: {
    icon: "steth",
    what: ["ডাক্তার খুঁজে ঘরে বসেই সিরিয়াল নিন।", "Find a doctor and book your serial from home."],
    why: [["চেম্বারে লম্বা লাইনে দাঁড়াতে হয় না।", "No standing in long lines at the chamber."], ["ফি, সময় আর অভিজ্ঞতা আগেই জানা যায়।", "You see the fee, hours and experience first."]],
    how: [
      { icon: "search", l: ["ডাক্তার বা রোগের নাম লিখে খুঁজুন।", "Search a doctor's name or a problem."] },
      { icon: "steth", l: ["একজন ডাক্তারে চাপ দিয়ে বিস্তারিত দেখুন।", "Tap a doctor to see details."] },
      { icon: "calendar", l: ["দিন বেছে সিরিয়াল নিন।", "Pick a day and book the serial."] },
      { icon: "bell", l: ["আপনার পালা আসার আগে SMS পাবেন।", "You get an SMS before your turn."] },
    ],
  },
  burn: {
    icon: "flame", urgent: true,
    what: ["পুড়ে গেলে কাছের বার্ন ইউনিট আর খালি বেড দেখায়।", "After a burn, shows the nearest burn units and free beds."],
    why: [["পোড়া রোগীর জন্য বিশেষ হাসপাতাল দরকার।", "Burn patients need a special hospital."], ["প্রথম কয়েক মিনিটের যত্ন জীবন বাঁচায়।", "Care in the first few minutes saves lives."]],
    how: [
      { icon: "firstaid", l: ["আগে “প্রাথমিক চিকিৎসা” চাপুন: ঠান্ডা পানি দিন।", "First tap “First aid”: cool the burn with water."] },
      { icon: "bed", l: ["কোন হাসপাতালে খালি বেড আছে দেখুন।", "See which hospital has a free bed."] },
      { icon: "phonecall", l: ["কল করে আগে জানিয়ে দিন।", "Call them before you go."] },
      { icon: "ambulance", l: ["অক্সিজেনসহ অ্যাম্বুলেন্স ডাকুন।", "Call an ambulance with oxygen."] },
    ],
  },
  blood: {
    icon: "droplet",
    what: ["রক্ত দরকার হলে কাছের রক্তদাতা আর ব্লাড ব্যাংক খুঁজে দেয়।", "Finds nearby blood donors and blood banks when someone needs blood."],
    why: [["জরুরি সময়ে রক্ত খুঁজতে অনেক সময় লাগে।", "Finding blood in an emergency takes too long."], ["আপনিও রক্তদাতা হয়ে কারও জীবন বাঁচাতে পারেন।", "You can become a donor and save a life too."]],
    how: [
      { icon: "droplet", l: ["রোগীর রক্তের গ্রুপ বেছে নিন।", "Pick the patient's blood group."] },
      { icon: "pin", l: ["এলাকা বেছে নিন।", "Pick the area."] },
      { icon: "phonecall", l: ["যিনি এখন দিতে পারবেন, তাকে কল করুন।", "Call a donor who can give now."] },
      { icon: "userplus", l: ["চাইলে “রক্তদাতা হোন” চাপুন।", "Tap “Become a donor” if you want."] },
    ],
  },
  vaccine: {
    icon: "syringe",
    what: ["শিশুর বা আপনার কোন টিকা কবে দিতে হবে তা দেখায় ও মনে করিয়ে দেয়।", "Shows when each vaccine is due for your child or you, and reminds you."],
    why: [["টিকা অনেক বড় রোগ থেকে বাঁচায়।", "Vaccines protect from serious diseases."], ["কাগজের কার্ড হারালেও তারিখ থাকে।", "The dates are safe even if the paper card is lost."]],
    how: [
      { icon: "userplus", l: ["শিশু বা নিজেকে যোগ করুন।", "Add your child or yourself."] },
      { icon: "camera", l: ["টিকা কার্ডের ছবি তুলুন বা তারিখ লিখুন।", "Photograph the vaccine card or type the dates."] },
      { icon: "list", l: ["কোনটা দেওয়া, কোনটা বাকি দেখুন।", "See which are given and which are due."] },
      { icon: "bell", l: ["রিমাইন্ডার চালু রাখুন।", "Keep the reminder on."] },
    ],
  },
  ncd: {
    icon: "activity",
    what: ["সুগার আর প্রেশারের মাপ লিখে রাখুন, ভালো না খারাপ বুঝুন।", "Write down your sugar and blood pressure and see if they are good or bad."],
    why: [["নিয়মিত মাপলে বিপদ আগে ধরা পড়ে।", "Checking often catches danger early."], ["ডাক্তারকে পুরো সপ্তাহের হিসাব দেখানো যায়।", "You can show the doctor a whole week of readings."]],
    how: [
      { icon: "activity", l: ["সুগার বা প্রেশার বেছে নিন।", "Pick sugar or blood pressure."] },
      { icon: "pencil", l: ["মেশিনে যা দেখাচ্ছে তা লিখুন।", "Type the number the machine shows."] },
      { icon: "check", l: ["রং দেখে বুঝুন: সবুজ ভালো, লাল বিপদ।", "Read the colour: green is good, red is danger."] },
      { icon: "up", l: ["সাত দিনের চার্ট দেখুন।", "Check the 7-day chart."] },
    ],
  },
  period: {
    icon: "calheart",
    what: ["মাসিক কবে শুরু হলো লিখে রাখুন, পরেরটা কবে আসবে জানুন।", "Log when your period starts and see when the next one will come."],
    why: [["আগে থেকে তৈরি থাকা যায়।", "You can be ready ahead of time."], ["অস্বাভাবিক কিছু হলে দ্রুত বোঝা যায়।", "You notice quickly if something is not normal."]],
    how: [
      { icon: "calendar", l: ["শুরু হলে “আজ শুরু হয়েছে” চাপুন।", "Tap “My period started today” when it starts."] },
      { icon: "check", l: ["শেষ হলে “আজ শেষ হয়েছে” চাপুন।", "Tap “My period ended today” when it ends."] },
      { icon: "calheart", l: ["ক্যালেন্ডারে পরের তারিখ দেখুন।", "See the next date on the calendar."] },
      { icon: "lock", l: ["আপনার তথ্য শুধু এই ফোনে থাকে।", "Your data stays only on this phone."] },
    ],
  },
  nurse: {
    icon: "handheart",
    what: ["যাচাই করা নার্স বাসায় এসে যত্ন নেবেন।", "A checked nurse comes to your home to give care."],
    why: [["বয়স্ক বা অসুস্থ মানুষকে হাসপাতালে নেওয়া কঠিন।", "Taking old or sick people to hospital is hard."], ["ইনজেকশন, ড্রেসিং বাসাতেই হয়।", "Injections and dressings happen at home."]],
    how: [
      { icon: "list", l: ["কী সেবা দরকার বেছে নিন।", "Pick the service you need."] },
      { icon: "user", l: ["একজন নার্সে চাপ দিয়ে দেখুন।", "Tap a nurse to see details."] },
      { icon: "calendar", l: ["দিন, সময় আর কতবার আসবে বেছে নিন।", "Pick the day, time and how many visits."] },
      { icon: "check", l: ["বুক করুন, নার্স কল করবেন।", "Book it and the nurse will call you."] },
    ],
  },
  probashi: {
    icon: "plane",
    what: ["বিদেশে থেকেও দেশে পরিবারের স্বাস্থ্যের খোঁজ রাখুন।", "Look after your family's health back home, even from abroad."],
    why: [["দূরে থাকলে মা-বাবার খবর জানা কঠিন।", "It is hard to know how parents are when you are far away."], ["ওষুধ খেলো কি না, সুগার কত, সব দেখা যায়।", "You can see if they took medicine and their sugar level."]],
    how: [
      { icon: "key", l: ["আপনার সুস্থ আইডি পরিবারকে দিন।", "Give your Sustho ID to your family."] },
      { icon: "userplus", l: ["“পরিবারের সদস্য যোগ করুন” চাপুন।", "Tap “Connect a family member”."] },
      { icon: "check", l: ["ওরা রাজি হলে তথ্য দেখা যাবে।", "Details show only when they agree."] },
      { icon: "eye", l: ["কী দেখাবেন আপনিই ঠিক করুন।", "You choose what to share."] },
    ],
  },
  cost: {
    icon: "scale",
    what: ["বিভিন্ন হাসপাতালে টেস্ট আর ভর্তির খরচ পাশাপাশি দেখায়।", "Shows test and admission prices at different hospitals side by side."],
    why: [["একই টেস্টের দাম জায়গাভেদে অনেক আলাদা।", "The same test can cost very different amounts."], ["আগে জানলে টাকা বাঁচে।", "Knowing first saves money."]],
    how: [
      { icon: "flask", l: ["টেস্ট বা ভর্তি বেছে নিন।", "Pick a test or admission."] },
      { icon: "list", l: ["তালিকা থেকে কোনটা চাই বেছে নিন।", "Choose the one you need from the list."] },
      { icon: "down", l: ["সবচেয়ে কম দাম সবার উপরে।", "The lowest price is at the top."] },
      { icon: "shieldok", l: ["বিমা থাকলে ইন্স্যুরেন্স হাব দেখুন।", "Have insurance? Check the Insurance Hub."] },
    ],
  },
  insurance: {
    icon: "shieldok",
    what: ["স্বাস্থ্য বিমার প্ল্যানগুলো সহজ ভাষায় তুলনা করুন।", "Compare health insurance plans in simple words."],
    why: [["হঠাৎ বড় হাসপাতাল বিল থেকে বাঁচায়।", "It protects you from sudden big hospital bills."], ["কঠিন বিমার শব্দ সহজে বোঝা যায়।", "Hard insurance words are explained simply."]],
    how: [
      { icon: "users", l: ["কার জন্য বিমা চান বেছে নিন।", "Pick who the insurance is for."] },
      { icon: "list", l: ["প্ল্যানগুলোর দাম আর সুবিধা দেখুন।", "Look at each plan's price and cover."] },
      { icon: "scale", l: ["দুটো প্ল্যান “তুলনা” তে যোগ করুন।", "Add two plans to “Compare”."] },
      { icon: "info", l: ["কেনার আগে “কেনার আগে” অংশটা পড়ুন।", "Read “Before you buy” first."] },
    ],
  },
  fund: {
    icon: "handcoins",
    what: ["টাকার অভাবে যারা চিকিৎসা পায় না, তাদের জন্য দান করুন।", "Give money to help people who cannot pay for treatment."],
    why: [["টাকার জন্য কেউ যেন চিকিৎসা থেকে বাদ না পড়ে।", "No one should miss care because of money."], ["প্রতিটা দানের রসিদ পাবেন।", "You get a receipt for every gift."]],
    how: [
      { icon: "wallet", l: ["কত টাকা দেবেন বেছে নিন।", "Pick how much to give."] },
      { icon: "heart", l: ["টাকা কোন কাজে যাবে বেছে নিন।", "Pick what it goes to."] },
      { icon: "check", l: ["নিশ্চিত করুন আর পেমেন্ট দিন।", "Confirm and pay."] },
      { icon: "receipt", l: ["রসিদ “আমার দান” অংশে থাকবে।", "Your receipt stays in “My giving”."] },
    ],
  },
  firstaid: {
    icon: "firstaid", urgent: true,
    what: ["ডাক্তার আসার আগে কী করবেন, ধাপে ধাপে দেখায়।", "Shows what to do, step by step, before medical help arrives."],
    why: [["প্রথম কয়েক মিনিটের সঠিক কাজ জীবন বাঁচায়।", "Doing the right thing in the first minutes saves lives."], ["ভুল ঘরোয়া চিকিৎসা থেকে বাঁচায়।", "It stops harmful home remedies."]],
    how: [
      { icon: "search", l: ["সমস্যা লিখে খুঁজুন: পোড়া, কাটা, সাপ…", "Search the problem: burn, cut, snake…"] },
      { icon: "list", l: ["একটা কার্ডে চাপ দিন।", "Tap a card."] },
      { icon: "check", l: ["“কী করবেন” ধাপগুলো মানুন।", "Follow the “What to do” steps."] },
      { icon: "ban", l: ["“করবেন না” অংশটাও পড়ুন।", "Also read the “Do not” part."] },
    ],
  },
  radar: {
    icon: "radar",
    what: ["এখন আপনার এলাকায় কোন রোগ ছড়াচ্ছে তা দেখায়।", "Shows which diseases are spreading in your area right now."],
    why: [["আগে জানলে সাবধান থাকা যায়।", "Knowing early helps you stay safe."], ["আপনার লক্ষণ কোন রোগের মতো তা মেলানো যায়।", "You can compare your symptoms with them."]],
    how: [
      { icon: "radar", l: ["এই সপ্তাহে কী ছড়াচ্ছে দেখুন।", "See what is spreading this week."] },
      { icon: "shieldok", l: ["কীভাবে বাঁচবেন পড়ুন।", "Read how to stay safe."] },
      { icon: "check", l: ["“আমার লক্ষণ মেলান” চাপুন।", "Tap “Compare my symptoms”."] },
      { icon: "steth", l: ["লাল দেখালে ডাক্তার দেখান।", "If it shows red, see a doctor."] },
    ],
  },
  nosmart: {
    icon: "smartphone",
    what: ["স্মার্টফোন না থাকলেও সাধারণ ফোন বা স্বাস্থ্যকর্মীর মাধ্যমে সেবা নিন।", "Get help without a smartphone, using a basic phone or a health worker."],
    why: [["সবার কাছে স্মার্টফোন বা ইন্টারনেট নেই।", "Not everyone has a smartphone or internet."], ["কেউ যেন বাদ না পড়ে।", "So no one is left out."]],
    how: [
      { icon: "phone", l: ["সাধারণ ফোনে কোড ডায়াল করুন।", "Dial the code on a basic phone."] },
      { icon: "send", l: ["অথবা একটা শব্দ SMS করুন, যেমন JOR।", "Or send one word by SMS, like JOR."] },
      { icon: "pin", l: ["কাছের সেন্টারে সাহায্য নিন।", "Get help at a nearby centre."] },
      { icon: "users", l: ["স্বাস্থ্যকর্মী বাসায় এসে দেখবেন।", "A health worker can visit you."] },
    ],
  },
  partner: {
    icon: "monitor",
    what: ["হাসপাতালের জন্য: কোন রোগী আসছে আর কত বেড খালি তা দেখে।", "For hospitals: see which patients are coming and how many beds are free."],
    why: [["রোগী আসার আগেই হাসপাতাল তৈরি থাকে।", "The hospital gets ready before the patient arrives."], ["খালি বেডের ঠিক খবর রোগীরা পায়।", "Patients see correct bed counts."]],
    how: [
      { icon: "bell", l: ["নতুন রোগীর খবর উপরে আসে।", "New patients show at the top."] },
      { icon: "check", l: ["“গ্রহণ” চাপুন অথবা অন্য হাসপাতালে পাঠান।", "Tap “Accept”, or redirect them."] },
      { icon: "bed", l: ["+ / − দিয়ে খালি বেড ঠিক করুন।", "Use + / − to update free beds."] },
      { icon: "steth", l: ["ডিউটিতে কোন ডাক্তার আছেন দেখান।", "Show which doctors are on duty."] },
    ],
  },
  ambulance: {
    icon: "ambulance", urgent: true,
    what: ["কাছের যাচাই করা অ্যাম্বুলেন্স খুঁজে ডাকুন।", "Find and call a checked ambulance near you."],
    why: [["জরুরি সময়ে নম্বর খুঁজতে সময় নষ্ট হয় না।", "No time wasted hunting for a number."], ["আগে থেকে ভাড়া আর অক্সিজেন আছে কি না জানা যায়।", "You see the fare and if it has oxygen first."]],
    how: [
      { icon: "list", l: ["কোন ধরনের অ্যাম্বুলেন্স চান বেছে নিন।", "Pick the type of ambulance."] },
      { icon: "ambulance", l: ["একটা অ্যাম্বুলেন্সে চাপ দিন।", "Tap an ambulance."] },
      { icon: "pin", l: ["“আমার লোকেশনে পাঠান” চাপুন।", "Tap “Send to my location”."] },
      { icon: "firstaid", l: ["অপেক্ষার সময় প্রাথমিক চিকিৎসা দেখুন।", "Check first aid while you wait."] },
    ],
  },
  clinics: {
    icon: "building",
    what: ["কাছের সরকারি কমিউনিটি ক্লিনিক খুঁজুন, যেখানে চিকিৎসা ও ওষুধ ফ্রি।", "Find your nearest government community clinic, where care and medicine are free."],
    why: [["ছোট অসুখে দূরের হাসপাতালে যেতে হয় না।", "No long trip to a big hospital for small illnesses."], ["টাকা লাগে না।", "It costs nothing."]],
    how: [
      { icon: "pin", l: ["আপনার উপজেলা বেছে নিন।", "Pick your upazila."] },
      { icon: "clock", l: ["কোনটা এখন খোলা দেখুন।", "See which clinic is open now."] },
      { icon: "building", l: ["ক্লিনিকে চাপ দিয়ে সেবা দেখুন।", "Tap a clinic to see its services."] },
      { icon: "map", l: ["“পথ দেখুন” চাপুন।", "Tap “Get directions”."] },
    ],
  },
  lab: {
    icon: "flask",
    what: ["বাসায় এসে রক্ত বা প্রস্রাবের নমুনা নিয়ে যাবে, রিপোর্ট ফোনে আসবে।", "Someone comes home to take a blood or urine sample. The report comes to your phone."],
    why: [["অসুস্থ শরীরে লাইনে দাঁড়াতে হয় না।", "No waiting in line when you feel sick."], ["কোন ল্যাবে কম দাম তা দেখা যায়।", "You can see which lab costs less."]],
    how: [
      { icon: "pin", l: ["আপনার এলাকা বেছে নিন।", "Pick your area."] },
      { icon: "flask", l: ["কোন টেস্ট লাগবে বেছে নিন।", "Choose the tests you need."] },
      { icon: "scale", l: ["ল্যাবগুলোর দাম মিলিয়ে দেখুন।", "Compare lab prices."] },
      { icon: "check", l: ["“বাসায় নমুনা বুক করুন” চাপুন।", "Tap “Book home sample”."] },
    ],
  },
  mental: {
    icon: "brain",
    what: ["মন খারাপ বা দুশ্চিন্তায় বিশেষজ্ঞের সাথে গোপনে কথা বলুন।", "Talk privately with an expert when you feel low or worried."],
    why: [["মন খারাপ দুর্বলতা নয়, কথা বললে ভালো লাগে।", "Feeling low is not a weakness. Talking helps."], ["আপনার কথা গোপন থাকে।", "What you say stays private."]],
    how: [
      { icon: "help", l: ["কাকে দেখাবেন পড়ে নিন।", "Read who you should see."] },
      { icon: "user", l: ["একজন বিশেষজ্ঞে চাপ দিন।", "Tap an expert."] },
      { icon: "video", l: ["কীভাবে কথা বলবেন বেছে নিন: ভিডিও, কল বা সামনাসামনি।", "Pick how to talk: video, call or in person."] },
      { icon: "calendar", l: ["দিন বেছে সেশন বুক করুন।", "Pick a day and book a session."] },
    ],
  },
  pharmacy: {
    icon: "pill",
    what: ["ওষুধ অর্ডার করুন, বাসায় পৌঁছে যাবে।", "Order medicine and get it delivered home."],
    why: [["অসুস্থ শরীরে দোকানে যেতে হয় না।", "No trip to the shop when you are sick."], ["কোন ফার্মেসিতে দাম কম দেখা যায়।", "You see which pharmacy is cheaper."]],
    how: [
      { icon: "search", l: ["ওষুধের নাম লিখে খুঁজুন।", "Search the medicine name."] },
      { icon: "cart", l: ["“যোগ করুন” চাপুন।", "Tap “Add”."] },
      { icon: "file", l: ["দরকার হলে প্রেসক্রিপশনের ছবি দিন।", "Add a prescription photo if needed."] },
      { icon: "check", l: ["“অর্ডার করুন” চাপুন।", "Tap “Place order”."] },
    ],
  },
  mother: {
    icon: "baby",
    what: ["গর্ভের সময় মায়ের আর জন্মের পর শিশুর যত্নের সহজ গাইড।", "A simple care guide for mothers in pregnancy and for babies and children."],
    why: [["কী খাবেন, কখন ডাক্তার দেখাবেন জানা যায়।", "You learn what to eat and when to see a doctor."], ["বিপদের লক্ষণ আগে চেনা যায়।", "You can spot danger signs early."]],
    how: [
      { icon: "users", l: ["মা, শিশু বা বিশেষ শিশু বেছে নিন।", "Pick Mother, Child or Special child."] },
      { icon: "search", l: ["সমস্যা লিখে খুঁজুন: জ্বর, বমি…", "Search a problem: fever, vomiting…"] },
      { icon: "list", l: ["যত্নের গাইডটা পড়ুন।", "Read the care guide."] },
      { icon: "warn", l: ["বিপদ চিহ্ন দেখলে হাসপাতালে যান।", "Go to hospital if you see a danger sign."] },
    ],
  },
  vault: {
    icon: "folder",
    what: ["সব রিপোর্ট আর প্রেসক্রিপশন এক জায়গায় রাখুন।", "Keep all your reports and prescriptions in one place."],
    why: [["কাগজ হারিয়ে যায়, ফোনে থাকলে হারায় না।", "Paper gets lost. On your phone it does not."], ["ডাক্তারকে সাথে সাথে দেখানো যায়।", "You can show a doctor right away."]],
    how: [
      { icon: "camera", l: ["“ছবি তুলুন” চাপুন।", "Tap “Take photo”."] },
      { icon: "pencil", l: ["নাম আর ধরন লিখুন।", "Add a name and type."] },
      { icon: "sparkles", l: ["“সহজ ভাষায় বুঝুন” চাপুন।", "Tap “Explain in simple words”."] },
      { icon: "lock", l: ["ফাইল শুধু এই ফোনে থাকে।", "Files stay only on this phone."] },
    ],
  },
};

/** Green banner at the top of each feature screen, in the style of the example layout:
    a short question and one button that jumps to the feature. [Bangla, English] */
export const HEROES: Record<string, { q: L2; cta: L2 }> = {
  prescription: { q: ["প্রেসক্রিপশন পড়তে পারছেন না?", "Can't read your prescription?"], cta: ["ছবি তুলুন", "Take a photo"] },
  scan: { q: ["এই ওষুধটা কী?", "What is this medicine?"], cta: ["স্ক্যান করুন", "Scan it"] },
  reminders: { q: ["ওষুধ খেতে ভুলে যান?", "Do you forget your medicine?"], cta: ["অ্যালার্ম দিন", "Set an alarm"] },
  serial: { q: ["কোন ডাক্তার দেখাবেন?", "Looking for the right doctor?"], cta: ["ডাক্তার খুঁজুন", "Find a doctor"] },
  blood: { q: ["জরুরি রক্ত দরকার?", "Need blood urgently?"], cta: ["রক্তদাতা খুঁজুন", "Find donors"] },
  vaccine: { q: ["টিকার তারিখ মনে থাকে না?", "Can't remember vaccine dates?"], cta: ["সময়সূচি দেখুন", "See schedule"] },
  ncd: { q: ["সুগার আর প্রেশার ঠিক আছে তো?", "Are your sugar and BP okay?"], cta: ["মাপ লিখুন", "Add a reading"] },
  period: { q: ["পরের মাসিক কবে?", "When is your next period?"], cta: ["ট্র্যাক করুন", "Track it"] },
  nurse: { q: ["বাসায় নার্স দরকার?", "Need a nurse at home?"], cta: ["নার্স খুঁজুন", "Find a nurse"] },
  probashi: { q: ["বিদেশ থেকে পরিবারের খোঁজ নিতে চান?", "Caring for family from abroad?"], cta: ["যুক্ত হোন", "Connect"] },
  cost: { q: ["কোথায় খরচ কম?", "Where does it cost less?"], cta: ["দাম মিলান", "Compare prices"] },
  insurance: { q: ["বড় হাসপাতাল বিলের ভয়?", "Worried about big hospital bills?"], cta: ["প্ল্যান দেখুন", "See plans"] },
  fund: { q: ["কারও চিকিৎসায় সাহায্য করবেন?", "Want to help someone get care?"], cta: ["দান করুন", "Donate"] },
  radar: { q: ["এখন কোন রোগ ছড়াচ্ছে?", "What is spreading right now?"], cta: ["রাডার দেখুন", "See the radar"] },
  nosmart: { q: ["স্মার্টফোন নেই?", "No smartphone?"], cta: ["কীভাবে দেখুন", "See how"] },
  partner: { q: ["কোন রোগী আসছে?", "Which patients are coming?"], cta: ["তালিকা দেখুন", "See the list"] },
  clinics: { q: ["ফ্রি চিকিৎসা খুঁজছেন?", "Looking for free care nearby?"], cta: ["ক্লিনিক খুঁজুন", "Find a clinic"] },
  lab: { q: ["বাসায় বসে টেস্ট করাবেন?", "Want a test from home?"], cta: ["টেস্ট বেছে নিন", "Pick a test"] },
  mental: { q: ["মন ভালো নেই?", "Not feeling okay?"], cta: ["কথা বলুন", "Talk to someone"] },
  pharmacy: { q: ["ওষুধ বাসায় চান?", "Need medicine at home?"], cta: ["ওষুধ খুঁজুন", "Find medicine"] },
  mother: { q: ["মা ও শিশুর যত্ন নিয়ে প্রশ্ন?", "Questions about mother or baby care?"], cta: ["গাইড দেখুন", "Open the guide"] },
  vault: { q: ["রিপোর্ট হারিয়ে যায়?", "Do your reports get lost?"], cta: ["রিপোর্ট রাখুন", "Save a report"] },
};

/** Each feature's colour, used for its banner icon and step circles. */
export const TONES: Record<string, string> = {
  triage: "red", hospital: "teal", prescription: "green", scan: "blue", reminders: "purple", serial: "blue", burn: "orange",
  blood: "red", vaccine: "blue", ncd: "teal", period: "pink", nurse: "teal", probashi: "blue", cost: "slate", insurance: "green",
  fund: "amber", firstaid: "red", radar: "amber", nosmart: "slate", partner: "blue", ambulance: "red", clinics: "green",
  lab: "pink", mental: "purple", pharmacy: "green", mother: "pink", vault: "slate",
};
