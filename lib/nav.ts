/* App navigation in one place: the bottom tabs and the service groups. Home, the laptop side panel and
   All services all read from here, so every screen sits in the same group everywhere. */

type L = [string, string];
export type NavItem = { href: string; l: L; icon: string; tone: string };
export type NavGroup = { id: string; l: L; items: NavItem[] };

export type TabId = "home" | "doctors" | "records" | "family" | "profile";
export const TABS: { id: TabId; href: string; l: L; icon: string }[] = [
  { id: "home", href: "/", l: ["হোম", "Home"], icon: "home" },
  { id: "doctors", href: "/serial/", l: ["ডাক্তার", "Doctors"], icon: "steth" },
  { id: "records", href: "/records/", l: ["রেকর্ড", "Records"], icon: "folder" },
  { id: "family", href: "/family/", l: ["পরিবার", "Family"], icon: "users" },
  { id: "profile", href: "/settings/", l: ["প্রোফাইল", "Profile"], icon: "userround" },
];

export const GROUPS: NavGroup[] = [
  {
    id: "emergency", l: ["জরুরি", "Emergency"], items: [
      { href: "/ambulance/", l: ["অ্যাম্বুলেন্স", "Ambulance"], icon: "ambulance", tone: "red" },
      { href: "/burn/", l: ["জরুরি বার্ন ইউনিট", "Burn unit"], icon: "flame", tone: "amber" },
      { href: "/blood/", l: ["রক্ত ও অঙ্গদাতা", "Blood & organ donors"], icon: "droplet", tone: "red" },
      { href: "/first-aid/", l: ["প্রাথমিক চিকিৎসা", "First aid"], icon: "firstaid", tone: "red" },
    ],
  },
  {
    id: "find", l: ["চিকিৎসা খুঁজুন", "Find care"], items: [
      { href: "/hospital/", l: ["ঠিক হাসপাতাল", "Thik Hospital"], icon: "hospital", tone: "green" },
      { href: "/serial/", l: ["ডাক্তার ও সিরিয়াল", "Doctors & serial"], icon: "steth", tone: "teal" },
      { href: "/clinics/", l: ["কমিউনিটি ক্লিনিক", "Community clinic"], icon: "landmark", tone: "green" },
      { href: "/nurse/", l: ["বাসায় নার্স", "Home nurse"], icon: "handheart", tone: "amber" },
      { href: "/mental/", l: ["মানসিক স্বাস্থ্য", "Mental health"], icon: "brain", tone: "purple" },
    ],
  },
  {
    id: "tests", l: ["টেস্ট ও ওষুধ", "Tests & medicine"], items: [
      { href: "/lab/", l: ["বাসায় টেস্ট", "Home lab test"], icon: "flask", tone: "blue" },
      { href: "/pharmacy/", l: ["ওষুধ বাসায়", "Medicine delivery"], icon: "bike", tone: "green" },
      { href: "/scan/", l: ["ওষুধ স্ক্যান", "Scan medicine"], icon: "camera", tone: "blue" },
    ],
  },
  {
    id: "track", l: ["নিজের স্বাস্থ্যের হিসাব", "Track my health"], items: [
      { href: "/ncd/", l: ["সুগার ও প্রেশার", "Sugar & BP"], icon: "activity", tone: "red" },
      { href: "/vaccine/", l: ["টিকার সময়সূচি", "Vaccine schedule"], icon: "syringe", tone: "blue" },
      { href: "/reminders/", l: ["ওষুধের অ্যালার্ম", "Medicine reminders"], icon: "alarm", tone: "purple" },
    ],
  },
  {
    id: "women", l: ["নারী ও শিশু", "Women & child"], items: [
      { href: "/pregnancy/", l: ["মা ও শিশুর যত্ন", "Pregnancy care"], icon: "baby", tone: "pink" },
      { href: "/period/", l: ["মাসিক ট্র্যাকার", "Period tracker"], icon: "calheart", tone: "pink" },
      { href: "/vaccine/", l: ["শিশুর টিকা", "Child vaccines"], icon: "syringe", tone: "blue" },
    ],
  },
  {
    id: "money", l: ["খরচ ও বিমা", "Money"], items: [
      { href: "/insurance/", l: ["ইন্স্যুরেন্স হাব", "Insurance Hub"], icon: "shieldok", tone: "green" },
      { href: "/cost/", l: ["খরচ তুলনা", "Compare costs"], icon: "scale", tone: "amber" },
    ],
  },
];

/** Laptop side panel: the tabs first, then the same groups as Home, then the extras. */
export const SIDE_MAIN: NavItem[] = [
  { href: "/", l: ["হোম", "Home"], icon: "home", tone: "green" },
  { href: "/triage/", l: ["জরুরি: ভয়েস ট্রায়াজ", "Emergency voice triage"], icon: "mic", tone: "red" },
  { href: "/radar/", l: ["রোগ রাডার", "Rog Radar"], icon: "radar", tone: "teal" },
  { href: "/records/", l: ["রেকর্ড", "Records"], icon: "folder", tone: "slate" },
  { href: "/family/", l: ["পরিবার", "Family"], icon: "users", tone: "blue" },
  { href: "/settings/", l: ["প্রোফাইল ও সেটিংস", "Profile & settings"], icon: "userround", tone: "slate" },
];
export const SIDE_RECORDS: NavGroup = {
  id: "records", l: ["রেকর্ড ও পরিবার", "Records & family"], items: [
    { href: "/vault/", l: ["হেলথ ভল্ট", "Health vault"], icon: "folder", tone: "slate" },
    { href: "/prescription/", l: ["প্রেসক্রিপশন বুঝুন", "Read prescription"], icon: "file", tone: "green" },
    { href: "/probashi/", l: ["প্রবাসী কেয়ার", "Probashi care"], icon: "plane", tone: "blue" },
  ],
};
export const SIDE_MORE: NavGroup = {
  id: "more", l: ["আরও", "More"], items: [
    { href: "/services/", l: ["সব সেবা", "All services"], icon: "grid", tone: "slate" },
    { href: "/partner/", l: ["হাসপাতাল ড্যাশবোর্ড", "Hospital dashboard"], icon: "monitor", tone: "slate" },
    { href: "/login/", l: ["সাইন ইন", "Sign in"], icon: "login", tone: "slate" },
  ],
};
