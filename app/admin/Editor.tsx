"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { defaults, type Content } from "@/lib/content/shape";
import type { Dict, Lang } from "@/lib/i18n";
import { Field, Group, Picture } from "./Fields";
import { nameOf, partNames, pictures, textGroups } from "./labels";
import { post, SoonSwitch } from "./Panel";

type Obj = Record<string, unknown>;
const tabs = [
  ["site", "সাইট খোলা বা বন্ধ"],
  ["text", "লেখা"],
  ["projects", "প্রজেক্ট"],
  ["pictures", "হোমের ছবি"],
  ["contact", "যোগাযোগ"],
  ["history", "আগের সেভ"],
] as const;
type Tab = (typeof tabs)[number][0];
const languages: [Lang, string][] = [
  ["en", "English"],
  ["bn", "বাংলা"],
  ["ar", "العربية"],
];
const when = (name: string) => {
  const d = new Date(name.replace(/\.json$/, "").replace(/T(\d\d)-(\d\d)-(\d\d)-(\d+)Z/, "T$1:$2:$3.$4Z"));
  return d.toLocaleString("bn-BD", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Dhaka" });
};

type Saved = { updated: string; content: Content; versions: string[] };

export function Editor({ soon, storageReady, content, updated, versions: initialVersions, problem }: { soon: boolean | null; storageReady: boolean; content: Content; updated: string; versions: string[]; problem: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("site");
  const [lang, setLang] = useState<Lang>("bn");
  const [slug, setSlug] = useState(content.projects[0].slug);
  const [saved, setSaved] = useState(content);
  const [draft, setDraft] = useState(content);
  const [base, setBase] = useState(updated);
  const [versions, setVersions] = useState(initialVersions);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(problem);
  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(saved), [draft, saved]);
  const locked = !!problem || !storageReady;

  useEffect(() => {
    const read = () => {
      const h = location.hash.slice(1);
      if (tabs.some(([k]) => k === h)) setTab(h as Tab);
    };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);
  useEffect(() => {
    document.querySelector(".ed__tabs [aria-current]")?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [tab]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  const change = (next: Content) => {
    setDraft(next);
    setMessage("");
  };
  async function send(body: object, done: string) {
    setBusy(true);
    setError("");
    const r = await post<Saved>("/api/admin/content", { base, ...body });
    if (r.error) {
      setError(r.login ? "লগইনের সময় শেষ। আরেকটা ট্যাবে /admin খুলে লগইন করুন, তারপর এখানে আবার সেভ চাপুন।" : r.error);
    } else {
      setSaved(r.content!);
      setDraft(r.content!);
      setBase(r.updated!);
      setVersions(r.versions!);
      setMessage(done);
    }
    setBusy(false);
  }
  async function logout() {
    if (dirty && !confirm("সেভ না করা বদল আছে। তবু লগআউট করবেন?")) return;
    const r = await post("/api/admin/logout");
    if (r.error) setError(r.error);
    else router.refresh();
  }

  const project = draft.projects.find((p) => p.slug === slug)!;
  const code = defaults.projects.find((p) => p.slug === slug)!;
  const setProject = (v: unknown) => change({ ...draft, projects: draft.projects.map((p) => (p.slug === slug ? (v as typeof p) : p)) });
  const trText = ["name", "category", "tagline", "summary", "story", "facts", "role"];

  const Languages = (
    <div className="seg" role="group" aria-label="কোন ভাষার লেখা">
      {languages.map(([l, n]) => (
        <button key={l} type="button" lang={l} aria-pressed={lang === l} onClick={() => setLang(l)}>
          {n}
        </button>
      ))}
    </div>
  );

  return (
    <div className="ed">
      <header className="ed__top">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/ayub-mark.png" alt="" width={900} height={661} />
        <h1>অ্যাডমিন</h1>
        <nav aria-label="লিংক">
          <a href="/" target="_blank">
            সাইট দেখুন
          </a>
          <button type="button" onClick={logout}>
            লগআউট
          </button>
        </nav>
      </header>
      <nav className="ed__tabs" aria-label="অ্যাডমিনের অংশ">
        {tabs.map(([k, n]) => (
          <a key={k} href={`#${k}`} aria-current={tab === k ? "page" : undefined}>
            {n}
          </a>
        ))}
      </nav>

      <main className="ed__main">
        {/* stays mounted, so the switch keeps its state while moving between parts */}
        <div hidden={tab !== "site"}>
          <SoonSwitch initial={soon} storageReady={storageReady} />
          <p>
            <a className="plain" href="/api/soon" target="_blank">
              দর্শকের “কাজ চলছে” পাতা দেখুন
            </a>
          </p>
        </div>

        {tab === "text" && (
          <>
            <h2>সাইটের লেখা</h2>
            {Languages}
            {textGroups.map((g) => (
              <details key={g.title} className="sec">
                <summary>{g.title}</summary>
                {g.parts.map((part) => {
                  const def = defaults.dict[lang][part];
                  const value = draft.dict[lang][part];
                  const set = (v: unknown) => change({ ...draft, dict: { ...draft.dict, [lang]: { ...draft.dict[lang], [part]: v } as Dict } });
                  const title = g.parts.length > 1 ? (partNames[part] ?? "") : undefined;
                  if (part === "loader") return <Group key={part} part="" title={title} def={{ line: def }} value={{ line: value }} lang={lang} onChange={(v) => set((v as Obj).line)} />;
                  if (Array.isArray(def)) return <Field key={part} part={part} k={part} def={def} value={value} lang={lang} onChange={set} />;
                  return <Group key={part} part={part} title={title} def={def as unknown as Obj} value={value as unknown as Obj} lang={lang} onChange={set} />;
                })}
              </details>
            ))}
          </>
        )}

        {tab === "projects" && (
          <>
            <h2>প্রজেক্ট</h2>
            <div className="f">
              <label htmlFor="which">কোন প্রজেক্ট</label>
              <select id="which" value={slug} onChange={(e) => setSlug(e.target.value)}>
                {draft.projects.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <h3>লেখা</h3>
            {Languages}
            {lang === "en" ? (
              <Group key={slug} part="project" def={code as unknown as Obj} value={project as unknown as Obj} lang="en" only={trText} onChange={setProject} />
            ) : (
              <Group
                key={slug + lang}
                part="project"
                def={defaults.tr[lang][slug] as Obj}
                value={draft.tr[lang][slug] as Obj}
                lang={lang}
                onChange={(v) => change({ ...draft, tr: { ...draft.tr, [lang]: { ...draft.tr[lang], [slug]: v } } as Content["tr"] })}
              />
            )}
            <h3>সব ভাষার জন্য একই</h3>
            <Group key={`${slug}-all`} part="project" def={{ links: [], ...code } as unknown as Obj} value={project as unknown as Obj} lang="en" only={["status", "native", "url", "urlLabel", "links", "logo", "cover", "screens", "gallery", "products"]} onChange={setProject} />
          </>
        )}

        {tab === "pictures" && (
          <>
            <h2>হোম পেজের ছবি</h2>
            <p className="adm__note">প্রজেক্টের নিজের পাতার ছবি “প্রজেক্ট” অংশে বদলাবেন।</p>
            {pictures.map((g) => (
              <fieldset key={g.group} className="g">
                <legend>{g.group}</legend>
                <div className="pics">
                  {g.items.map(([k, n, hint]) => (
                    <Picture key={k} label={n} hint={hint} value={draft.images[k]} original={defaults.images[k]} onChange={(v) => change({ ...draft, images: { ...draft.images, [k]: v } })} />
                  ))}
                </div>
              </fieldset>
            ))}
          </>
        )}

        {tab === "contact" && (
          <>
            <h2>যোগাযোগ</h2>
            <p className="adm__note">এগুলো পুরো সাইটে আর “কাজ চলছে” পাতায় দেখা যায়। ঠিকানার লেখা “লেখা → যোগাযোগের অংশ”-এ।</p>
            <Group part="contactinfo" def={{ ...defaults.contact }} value={draft.contact} lang="en" onChange={(v) => change({ ...draft, contact: v as Content["contact"] })} />
          </>
        )}

        {tab === "history" && (
          <>
            <h2>আগের সেভ</h2>
            <p className="adm__note">শেষ ২০টা সেভ রাখা থাকে। কোনোটায় ফিরলে এখনকারটাও তালিকায় থেকে যাবে।</p>
            {versions.length === 0 && <p>এখনো কিছু সেভ করা হয়নি।</p>}
            <ol className="vers">
              {versions.map((v, i) => (
                <li key={v}>
                  <span>{when(v)}</span>
                  {i === 0 ? (
                    <strong>এখন সাইটে আছে</strong>
                  ) : (
                    <button type="button" className="mini" disabled={busy || dirty || locked} onClick={() => confirm(`${when(v)}-এর সংস্করণে ফিরবেন?`) && send({ restore: v }, "আগের সংস্করণে ফেরা হয়েছে।")}>
                      এটায় ফিরুন
                    </button>
                  )}
                </li>
              ))}
            </ol>
            {dirty && <p className="adm__note">আগে এখনকার বদল সেভ বা বাতিল করুন।</p>}
          </>
        )}
      </main>

      <div className="bar" data-on={dirty || !!message || !!error || undefined}>
        <p role="status" className={error ? "adm__error" : undefined}>
          {error || (dirty ? "বদল এখনো সেভ হয়নি।" : message)}
        </p>
        {dirty && (
          <>
            <button type="button" className="mini mini--quiet" disabled={busy} onClick={() => confirm("সেভ না করা সব বদল বাতিল হবে। ঠিক আছে?") && change(saved)}>
              বাতিল
            </button>
            <button type="button" className="adm__btn" disabled={busy || locked} onClick={() => send({ content: draft }, "সেভ হয়েছে, সাইটে চলে গেছে।")}>
              {busy ? "সেভ হচ্ছে…" : "সেভ করুন"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
