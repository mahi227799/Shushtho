"use client";

/* Notifications (bell on Home): only the list of notifications. Tap one to open its screen; it is then marked read.
   Demo data, read state stays in this browser. */

import Link from "next/link";
import { Phone, TopBack } from "@/components/Phone";
import { I } from "@/components/Icon";
import { useLang } from "@/lib/i18n";
import { useStored } from "@/lib/store";
import { NOTIFS, NOTIF_READ_KEY } from "@/lib/notifs";

export default function NotificationsPage() {
  return (
    <Phone>
      <Body />
    </Phone>
  );
}

function Body() {
  const { t } = useLang();
  const [read, setRead] = useStored<string[]>(NOTIF_READ_KEY, []);
  const days: [0 | 1 | 2, [string, string]][] = [[0, ["আজ", "Today"]], [1, ["গতকাল", "Yesterday"]], [2, ["আগে", "Earlier"]]];

  return (
    <>
      <TopBack title={t("নোটিফিকেশন", "Notifications")} right={<span className="chip a">{t("ডেমো", "Demo")}</span>} />
      {days.map(([d, label]) => (
        <div key={d} className="set-group">
          <h3>{t(label[0], label[1])}</h3>
          {NOTIFS.filter((x) => x.day === d).map((x) => {
            const unread = !read.includes(x.id);
            return (
              <Link key={x.id} href={x.href} className="set-row" onClick={() => unread && setRead([...read, x.id])}>
                <span className={"ic tone-" + x.tone}><I n={x.icon} size={18} /></span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: "flex", gap: 8, alignItems: "baseline" }}>
                    <b style={{ flex: 1, minWidth: 0, fontWeight: unread ? 800 : 600 }}>{t(x.title[0], x.title[1])}</b>
                    <small style={{ flex: "none" }}>{t(x.time[0], x.time[1])}</small>
                  </span>
                  <small>{t(x.body[0], x.body[1])}</small>
                </span>
                {unread && <span className="notif-dot" aria-label={t("নতুন", "New")} />}
              </Link>
            );
          })}
        </div>
      ))}
    </>
  );
}
