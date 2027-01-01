"use client";

import { useId, useRef, useState } from "react";
import { FIXED, template } from "@/lib/content/shape";
import { projects as known } from "@/lib/projects";
import { nameOf } from "./labels";

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const HIDDEN = new Set(["no", "theme", "cls", "w", "h", "dw", "dh", "invertOnDark"]);
const PICTURE = new Set(["src", "desktop", "mobile"]);
const LINK = new Set(["href", "url"]);
const LONG = new Set(["lede", "intro", "statement", "aim", "description", "summary", "story", "p", "v", "historyNote", "attar", "sundus", "langsNote", "soon"]);
const blank = (t: unknown): unknown => (Array.isArray(t) ? t.map(blank) : isObj(t) ? Object.fromEntries(Object.entries(t).map(([k, v]) => [k, blank(v)])) : typeof t === "boolean" ? false : typeof t === "number" ? 0 : "");

/** Makes a picture small enough to send and keeps its transparency. */
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const type = file.type === "image/jpeg" ? "image/jpeg" : "image/png";
  for (const max of [2200, 1700, 1300, 900]) {
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const out = await new Promise<Blob | null>((r) => c.toBlob(r, type, 0.88));
    if (out && out.size < 4_200_000) return out;
  }
  throw new Error("too big");
}

export function Picture({ value, onChange, label, hint, original }: { value: string; onChange: (v: string) => void; label: string; hint?: string; original?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function pick(file?: File) {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const body = await shrink(file).catch(() => {
        throw new Error("এই ছবিটা খোলা যাচ্ছে না। JPG, PNG বা WebP ছবি দিন।");
      });
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error ?? "ছবিটা আপলোড হয়নি। আবার চেষ্টা করুন।");
      onChange(data.url);
    } catch (e) {
      setError(e instanceof TypeError ? "ইন্টারনেট সংযোগ পাওয়া যাচ্ছে না।" : (e as Error).message);
    }
    setBusy(false);
    if (input.current) input.current.value = "";
  }
  return (
    <div className="pic">
      <div className="pic__frame">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" loading="lazy" />
        ) : (
          <span>ছবি নেই</span>
        )}
      </div>
      <div>
        <p className="f__label">{label}</p>
        {hint && <p className="f__hint">{hint}</p>}
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => pick(e.target.files?.[0])} />
        <div className="f__row">
          <button type="button" className="mini" disabled={busy} onClick={() => input.current?.click()}>
            {busy ? "আপলোড হচ্ছে…" : value ? "ছবি বদলান" : "ছবি দিন"}
          </button>
          {original !== undefined && original !== value && (
            <button type="button" className="mini mini--quiet" onClick={() => onChange(original)}>
              আগেরটায় ফিরুন
            </button>
          )}
        </div>
        {error && (
          <p className="adm__error" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

type Props = { part: string; k: string; def: unknown; value: unknown; lang: string; onChange: (v: unknown) => void; bare?: boolean };

/** Draws the right input for a value by looking at what it is. */
export function Field({ part, k, def, value, lang, onChange, bare }: Props) {
  const id = useId();
  const label = nameOf(part, k);
  const dir = LINK.has(k) ? "ltr" : lang === "ar" ? "rtl" : "ltr";

  if (k === "slug" || (k === "status" && typeof def === "string")) {
    const options: [string, string][] = k === "slug" ? [["", "কোনোটা না"], ...known.map((p) => [p.slug, p.name] as [string, string])] : ["Live business", "Active project", "Preview edition", "In preparation"].map((s) => [s, nameOf("", s)]);
    return (
      <div className="f">
        <label htmlFor={id}>{label}</label>
        <select id={id} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)}>
          {options.map(([v, n]) => (
            <option key={v} value={v}>
              {n}
            </option>
          ))}
        </select>
      </div>
    );
  }
  if (PICTURE.has(k) && typeof def === "string") return <Picture label={label} value={String(value ?? "")} onChange={onChange} />;
  if (typeof def === "string") {
    const v = String(value ?? "");
    const common = { id, value: v, lang: LINK.has(k) ? undefined : lang, dir, "aria-label": bare ? label : undefined };
    const long = LONG.has(k) || def.length > 75 || v.length > 75;
    return (
      <div className={bare ? "f f--bare" : "f"}>
        {!bare && <label htmlFor={id}>{label}</label>}
        {long ? <textarea {...common} rows={2} onChange={(e) => onChange(e.target.value)} /> : <input {...common} type={LINK.has(k) ? "url" : "text"} onChange={(e) => onChange(e.target.value)} />}
      </div>
    );
  }
  if (typeof def === "number")
    return (
      <div className="f">
        <label htmlFor={id}>{label}</label>
        <input id={id} type="number" min={0} max={100} value={Number(value ?? 0)} onChange={(e) => onChange(Math.max(0, Math.min(100, Number(e.target.value) || 0)))} />
      </div>
    );
  if (typeof def === "boolean")
    return (
      <label className="f f--check">
        <input type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} /> {label}
      </label>
    );
  if (Array.isArray(def)) return <List part={part} k={k} def={def} value={Array.isArray(value) ? value : []} lang={lang} onChange={onChange} />;
  if (isObj(def)) return <Group part={k} title={label} def={def} value={isObj(value) ? value : {}} lang={lang} onChange={onChange} />;
  return null;
}

export function Group({ part, title, def, value, lang, onChange, only }: { part: string; title?: string; def: Obj; value: Obj; lang: string; onChange: (v: unknown) => void; only?: string[] }) {
  return (
    <fieldset className="g">
      {title && <legend>{title}</legend>}
      {(only ?? Object.keys(def)).filter((k) => !HIDDEN.has(k) && def[k] !== undefined).map((k) => (
        <Field key={k} part={part} k={k} def={def[k]} value={value[k]} lang={lang} onChange={(v) => onChange({ ...value, [k]: v })} />
      ))}
    </fieldset>
  );
}

function List({ part, k, def, value, lang, onChange }: { part: string; k: string; def: unknown[]; value: unknown[]; lang: string; onChange: (v: unknown) => void }) {
  const fixed = FIXED.has(k);
  const tpl = template(k, def) ?? "";
  const set = (i: number, v: unknown) => onChange(value.map((x, j) => (j === i ? v : x)));
  const move = (i: number) => onChange(value.map((x, j) => (j === i - 1 ? value[i] : j === i ? value[i - 1] : x)));
  return (
    <fieldset className="g g--list">
      <legend>{nameOf(part, k)}</legend>
      {value.map((v, i) => (
        <div key={i} className={typeof tpl === "string" ? "li" : "li li--card"}>
          <div className="li__body">
            {typeof tpl === "string" ? (
              <Field part={part} k={k} def={tpl} value={v} lang={lang} onChange={(x) => set(i, x)} bare />
            ) : Array.isArray(tpl) ? (
              tpl.map((t, j) => <Field key={j} part={part} k={j ? "v" : "k"} def={t} value={(v as unknown[])[j]} lang={lang} onChange={(x) => set(i, (v as unknown[]).map((y, n) => (n === j ? x : y)))} />)
            ) : (
              Object.keys(tpl as Obj).filter((f) => !HIDDEN.has(f)).map((f) => <Field key={f} part={k} k={f} def={(tpl as Obj)[f]} value={(v as Obj)[f]} lang={lang} onChange={(x) => set(i, { ...(v as Obj), [f]: x })} />)
            )}
          </div>
          {!fixed && (
            <div className="li__tools">
              <button type="button" className="mini mini--quiet" disabled={i === 0} onClick={() => move(i)} aria-label={`${i + 1} নম্বরটা উপরে তুলুন`}>
                উপরে
              </button>
              <button type="button" className="mini mini--quiet" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label={`${i + 1} নম্বরটা মুছুন`}>
                মুছুন
              </button>
            </div>
          )}
        </div>
      ))}
      {!fixed && (
        <button type="button" className="mini" onClick={() => onChange([...value, blank(tpl)])}>
          নতুন যোগ করুন
        </button>
      )}
    </fieldset>
  );
}
