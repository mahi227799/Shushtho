"use client";
/* Small label shown next to the Sustho logo: the logo was made with an AI image tool (Rulebook 7.2). */
import { useLang } from "@/lib/i18n";

export function AiTag({ both, style }: { both?: boolean; style?: React.CSSProperties }) {
  const { t } = useLang();
  return (
    <span className="ai-tag" style={style} title={t("লোগোটি AI দিয়ে তৈরি", "The logo was made with an AI image tool")}>
      {both ? "AI-generated logo · লোগো AI দিয়ে তৈরি" : t("AI দিয়ে তৈরি লোগো", "AI-generated logo")}
    </span>
  );
}
