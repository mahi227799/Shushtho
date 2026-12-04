"use client";

/* The separate Doctor screen was merged into Doctor Serial. Old links land here and move on, keeping their filters. */

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Doctors() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/serial/" + window.location.search);
  }, [router]);
  return null;
}
