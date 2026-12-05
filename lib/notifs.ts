/* Demo notifications for the bell on Home and the Notifications screen. Fictional people, demo data only.
   Read state stays in this browser (localStorage key below). */

type L = [string, string];
export type Notif = { id: string; day: 0 | 1 | 2; time: L; icon: string; tone: string; title: L; body: L; href: string };

export const NOTIF_READ_KEY = "sustho-notif-read";

export const NOTIFS: Notif[] = [
  { id: "med", day: 0, time: ["দুপুর ২:০০", "2:00 PM"], icon: "alarm", tone: "amber", title: ["ওষুধের সময়", "Time for your medicine"], body: ["প্যারাসিটামল ৫০০ মি.গ্রা., দুপুরের খাবারের পর", "Paracetamol 500 mg, after lunch"], href: "/reminders/" },
  { id: "serial", day: 0, time: ["সকাল ১১:২০", "11:20 AM"], icon: "steth", tone: "green", title: ["সিরিয়াল নিশ্চিত", "Serial confirmed"], body: ["ডা. শারমিন সুলতানা, সিরিয়াল ৭, আগামীকাল বিকাল ৫:৩০", "Dr. Sharmin Sultana, serial 7, tomorrow 5:30 PM"], href: "/serial/" },
  { id: "radar", day: 0, time: ["সকাল ৯:০৫", "9:05 AM"], icon: "radar", tone: "orange", title: ["রোগ রাডার", "Rog Radar"], body: ["মিরপুরে ডেঙ্গু বাড়ছে (ডেমো)", "Dengue rising near Mirpur (demo)"], href: "/radar/" },
  { id: "report", day: 1, time: ["সন্ধ্যা ৬:৪০", "6:40 PM"], icon: "file", tone: "blue", title: ["রিপোর্ট তৈরি", "Report ready"], body: ["বাসায় নেওয়া রক্ত পরীক্ষার (CBC) রিপোর্ট হেলথ ভল্টে", "Your home blood test (CBC) report is in the health vault"], href: "/vault/" },
  { id: "vaccine", day: 1, time: ["সকাল ১০:০০", "10:00 AM"], icon: "syringe", tone: "pink", title: ["টিকার দিন আসছে", "Vaccine due soon"], body: ["শিশুর পেন্টা ২, মঙ্গলবার সকাল ৯টা, কমিউনিটি ক্লিনিক", "Child's Penta 2, Tuesday 9 AM at the community clinic"], href: "/vaccine/" },
  { id: "blood", day: 2, time: ["৩ ডিসেম্বর", "3 Dec"], icon: "droplet", tone: "red", title: ["কাছে রক্ত দরকার", "Blood needed near you"], body: ["O+ রক্ত, ২ ব্যাগ (ডেমো অনুরোধ)", "O+ blood, 2 bags (demo request)"], href: "/blood/" },
  { id: "claim", day: 2, time: ["২ ডিসেম্বর", "2 Dec"], icon: "shieldok", tone: "teal", title: ["ইন্স্যুরেন্স ক্লেইম", "Insurance claim"], body: ["আপনার ক্লেইম যাচাই হচ্ছে (ডেমো)", "Your claim is being checked (demo)"], href: "/insurance/" },
];
