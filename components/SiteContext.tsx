"use client";

import { createContext, useContext } from "react";
import type { Dict, Lang } from "@/lib/i18n";

/** The saved text and contact details, for the parts of the page that run in the browser. */
export type SiteValue = {
  lang: Lang;
  d: Dict;
  site: { email: string; phone: string; phoneHref: string; socials: { label: string; href: string }[] };
  projects: { slug: string; no: string; name: string; thumb: string }[];
};
const Ctx = createContext<SiteValue | null>(null);
export function SiteProvider({ value, children }: { value: SiteValue; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function useSite() {
  const v = useContext(Ctx);
  if (!v) throw new Error("SiteProvider is missing");
  return v;
}
