import { dicts, langs, type Dict, type Lang } from "../i18n";
import { projects as defaultProjects, type Project } from "../projects";
import { translations, type Tr } from "../projects-i18n";
import { site as defaultSite } from "../site";

/**
 * Everything AYUB can change in /admin. The code files (lib/i18n.ts, lib/projects.ts, lib/projects-i18n.ts, lib/site.ts)
 * stay the starting text; what is saved in the admin is laid over them, part by part.
 */
export type Contact = { email: string; phone: string; socials: { label: string; href: string }[] };

/** Pictures placed by hand on the home page (project pages keep theirs in the project itself). */
export const homeImages = {
  portrait: "/brand/ayub-portrait.jpg",
  safarLogo: "/work/safar-nama/logo-dark.png",
  safar1: "/work/safar-nama/lalbagh-tomb.jpg",
  safar2: "/work/safar-nama/ayub-forest.jpg",
  safar3: "/work/safar-nama/memorial-pool.jpg",
  sakinahLogo: "/work/as-sakinah/arabic.png",
  sakinah: "/work/as-sakinah/post-6-dua.jpg",
  historyLogo: "/work/story-behind-history/logo.png",
  history: "/work/story-behind-history/banner.jpg",
  mystrick: "/work/mystrick/site.jpg",
  attarLogo: "/work/attar-lagbe/logo-light.png",
  attarLogoCard: "/work/attar-lagbe/logo.png",
  attar: "/work/attar-lagbe/banner-vampire-blood.jpg",
  attarBottle: "/work/attar-lagbe/p-bakhoor-al-arais.jpg",
  sundus: "/brand/sundus-card.svg",
};
export type HomeImages = typeof homeImages;

export type Content = {
  contact: Contact;
  images: HomeImages;
  dict: Record<Lang, Dict>;
  projects: Project[];
  tr: Record<"bn" | "ar", Record<string, Tr>>;
};
/** What is stored: only the parts that differ from the code. */
export type Stored = {
  updated: string;
  contact?: unknown;
  images?: Record<string, unknown>;
  dict?: Partial<Record<Lang, Record<string, unknown>>>;
  projects?: Record<string, unknown>;
  tr?: Partial<Record<"bn" | "ar", Record<string, unknown>>>;
};

export const defaults: Content = {
  contact: { email: defaultSite.email, phone: defaultSite.phone, socials: defaultSite.socials },
  images: homeImages,
  dict: dicts,
  projects: defaultProjects,
  tr: translations,
};

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);

/** Values the layout depends on. They always come from the code. */
const LOCKED = new Set(["slug", "no", "theme", "cls", "w", "h", "dw", "dh", "invertOnDark"]);
/** Lists whose length the design depends on. */
export const FIXED = new Set(["kicker", "orb", "safarTitle", "safarCaptions", "historyTitle", "mystrickTitle", "langs"]);
const LINKS = new Set(["href", "url", "src", "desktop", "mobile"]);
const safeLink = (s: string) => s === "" || /^(https:\/\/|http:\/\/|mailto:|tel:|\/(?!\/))/i.test(s);
/** Pictures: our own files, or files uploaded in the admin. next/image refuses anything else. */
export const safeImage = (s: string) => s === "" || /^\/(?!\/)[\w./-]+$/.test(s) || /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/portfolio\/uploads\/[\w.-]+$/.test(s);
const IMAGES = new Set(["src", "desktop", "mobile"]);

const samples: Record<string, unknown> = {
  gallery: [{ src: "", alt: "", tall: true, wide: true }],
  products: [{ src: "", name: "" }],
  links: [{ label: "", href: "" }],
};
/** One example holding every field that any item of a list may have. */
export function template(key: string, list: unknown[]): unknown {
  const all = [...((samples[key] as unknown[]) ?? []), ...list];
  return all.every(isObj) ? Object.assign({}, ...all) : all[0];
}

/** Lays `val` over `def`, keeping only what has the right kind. Nothing unknown gets through. */
export function fit(def: unknown, val: unknown, key = ""): unknown {
  if (LOCKED.has(key) || val === undefined || val === null) return def;
  if (typeof def === "string") {
    if (typeof val !== "string") return def;
    const s = val.replace(/\r\n/g, "\n").slice(0, 8000);
    if (LINKS.has(key) && !safeLink(s.trim())) return def;
    if (IMAGES.has(key) && !safeImage(s.trim())) return def;
    return LINKS.has(key) ? s.trim() : s;
  }
  if (typeof def === "number") return typeof val === "number" && Number.isFinite(val) ? Math.max(0, Math.min(100, val)) : def;
  if (typeof def === "boolean") return typeof val === "boolean" ? val : def;
  if (Array.isArray(def)) {
    if (!Array.isArray(val)) return def;
    const pair = def.length > 0 && Array.isArray(def[0]); // [title, text] pairs
    if (FIXED.has(key)) return def.map((d, i) => fit(d, val[i]));
    const tpl = template(key, def);
    return val.slice(0, 60).map((v) => {
      if (pair) return (tpl as unknown[]).map((t, i) => fit(t, (v as unknown[])?.[i]));
      if (!isObj(tpl)) return fit(tpl, v);
      const out: Obj = {};
      for (const k of Object.keys(tpl)) {
        if (!isObj(v) || v[k] === undefined) continue;
        if (k === "slug") out[k] = defaultProjects.some((p) => p.slug === v[k]) ? v[k] : ""; // which project an interest points to
        else out[k] = fit((tpl as Obj)[k], v[k], k);
      }
      return out;
    });
  }
  if (isObj(def)) {
    if (!isObj(val)) return def;
    return Object.fromEntries(Object.keys(def).map((k) => [k, fit(def[k], val[k], k)]));
  }
  return def;
}

const STATUSES = ["Live business", "Active project", "Preview edition", "In preparation"];
function fitProject(p: Project, val: unknown): Project {
  const base = { links: [], ...p };
  const out = fit(base, val) as Project;
  if (!STATUSES.includes(out.status)) out.status = p.status;
  return out;
}

export function merge(s: Stored | null): Content {
  if (!s) return defaults;
  const d = defaults;
  const images = { ...d.images };
  for (const k of Object.keys(images) as (keyof HomeImages)[]) {
    const v = s.images?.[k];
    if (typeof v === "string" && v && safeImage(v)) images[k] = v;
  }
  return {
    contact: fit(d.contact, s.contact) as Contact,
    images,
    dict: Object.fromEntries(langs.map((l) => [l, fit(d.dict[l], s.dict?.[l])])) as Record<Lang, Dict>,
    projects: d.projects.map((p) => (s.projects?.[p.slug] ? fitProject(p, s.projects[p.slug]) : p)),
    tr: Object.fromEntries((["bn", "ar"] as const).map((l) => [l, Object.fromEntries(Object.entries(d.tr[l]).map(([slug, t]) => [slug, fit(t, s.tr?.[l]?.[slug])]))])) as Content["tr"],
  };
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
/** The opposite: from a full content, keep only the parts that differ from the code. */
export function difference(c: Content, updated: string): Stored {
  const d = defaults;
  const pick = (def: Obj, val: Obj) => Object.fromEntries(Object.keys(def).filter((k) => !same(def[k], val[k]) && !same(fit(def[k], def[k], k), val[k])).map((k) => [k, val[k]]));
  return {
    updated,
    ...(same(c.contact, d.contact) ? {} : { contact: c.contact }),
    images: pick(d.images, c.images),
    dict: Object.fromEntries(langs.map((l) => [l, pick(d.dict[l] as unknown as Obj, c.dict[l] as unknown as Obj)])),
    projects: Object.fromEntries(c.projects.filter((p, i) => !same(p, d.projects[i]) && !same(p, fitProject(d.projects[i], d.projects[i]))).map((p) => [p.slug, p])),
    tr: { bn: pick(d.tr.bn, c.tr.bn), ar: pick(d.tr.ar, c.tr.ar) },
  };
}
