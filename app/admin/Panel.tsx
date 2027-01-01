"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

async function post(url: string, body?: unknown): Promise<{ error?: string; login?: boolean }> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) });
    const data = (await res.json().catch(() => ({}))) as { error?: string; login?: boolean };
    return res.ok ? {} : { error: data.error ?? "কাজটা হয়নি। আবার চেষ্টা করুন।", login: data.login };
  } catch {
    return { error: "ইন্টারনেট সংযোগ পাওয়া যাচ্ছে না। আবার চেষ্টা করুন।" };
  }
}

export function Login({ passwordSet }: { passwordSet: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(passwordSet ? "" : "অ্যাডমিন এখনো চালু হয়নি: Vercel-এ পাসওয়ার্ড বসানো বাকি।");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const r = await post("/api/admin/login", { password: new FormData(e.currentTarget).get("password") });
    setError(r.error ?? "");
    if (!r.error) router.refresh();
    setBusy(false);
  }
  return (
    <form className="adm__login" onSubmit={submit}>
      <h1>অ্যাডমিন</h1>
      <label htmlFor="password">পাসওয়ার্ড</label>
      <input id="password" name="password" type="password" autoComplete="current-password" required autoFocus disabled={!passwordSet} aria-describedby="login-error" />
      <p id="login-error" className="adm__error" role="alert">
        {error}
      </p>
      <button className="adm__btn" disabled={busy || !passwordSet}>
        {busy ? "দেখা হচ্ছে…" : "ঢুকুন"}
      </button>
    </form>
  );
}

export function SoonSwitch({ initial, storageReady }: { initial: boolean | null; storageReady: boolean }) {
  const router = useRouter();
  const [on, setOn] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(
    !storageReady ? "সেভ করার জায়গা (Vercel Blob) যুক্ত নেই, তাই সুইচ বদলানো যাচ্ছে না।" : initial === null ? "সুইচের অবস্থা পড়া যাচ্ছে না। একটু পরে পেজটা আবার খুলুন।" : ""
  );
  async function flip() {
    if (busy || on === null) return;
    setBusy(true);
    setError("");
    const r = await post("/api/admin/soon", { on: !on });
    if (r.error) setError(r.error);
    else setOn(!on);
    if (r.login) router.refresh();
    setBusy(false);
  }
  async function logout() {
    const r = await post("/api/admin/logout");
    if (r.error) setError(r.error);
    else router.refresh();
  }
  return (
    <>
      <section className="adm__panel">
        <h1 id="soon-title">“কাজ চলছে” পাতা</h1>
        <button type="button" role="switch" className="adm__switch" aria-checked={on === true} aria-labelledby="soon-title" aria-describedby="soon-state" aria-busy={busy} disabled={busy || !storageReady || on === null} onClick={flip}>
          <i />
        </button>
        <p id="soon-state" className="adm__state" aria-live="polite">
          {on !== null && (
            <>
              <strong>{on ? "চালু আছে" : "বন্ধ আছে"}</strong>
              {on ? "দর্শকেরা সাইট দেখতে পাচ্ছেন না, “কাজ চলছে” পাতা দেখছেন।" : "সাইট সবার জন্য খোলা।"}
            </>
          )}
        </p>
        <p className="adm__error" role="alert">
          {error}
        </p>
        <p className="adm__note">সুইচ চাপলেই সাথে সাথে কাজ করে। আপনি লগইন করা, তাই আপনি সবসময় আসল সাইট দেখবেন।</p>
      </section>
      <nav className="adm__links" aria-label="লিংক">
        <a href="/" target="_blank">আসল সাইট দেখুন</a>
        <a href="/api/soon" target="_blank">দর্শকের পাতা দেখুন</a>
        <button type="button" onClick={logout}>
          লগআউট
        </button>
      </nav>
    </>
  );
}
