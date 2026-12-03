"use client";

import { LangProvider } from "@/lib/i18n";
import { AlarmProvider } from "@/lib/alarms";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LangProvider>
      <AlarmProvider>{children}</AlarmProvider>
    </LangProvider>
  );
}
