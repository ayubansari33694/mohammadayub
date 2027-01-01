import "server-only";
import { site as fixed } from "../site";
import type { Lang } from "../i18n";
import type { Project } from "../projects";
import { getContent } from "./store";

/** Everything a page needs in one language, with the admin's changes already in it. */
export async function getSite(lang: Lang) {
  const c = await getContent();
  const projects: Project[] = c.projects.map((p) => (lang === "en" ? p : { ...p, ...c.tr[lang][p.slug] }));
  const phoneHref = `tel:${c.contact.phone.replace(/[^\d+]/g, "").replace(/^(\+?880)0/, "$1")}`;
  return {
    d: c.dict[lang],
    projects,
    namesEn: Object.fromEntries(c.projects.map((p) => [p.slug, p.name])),
    site: { ...fixed, ...c.contact, phoneHref },
    img: c.images,
  };
}
export type Site = Awaited<ReturnType<typeof getSite>>;
