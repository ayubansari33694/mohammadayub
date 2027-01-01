import { isAuthed, passwordSet } from "@/lib/auth";
import { readSoon, storageReady } from "@/lib/soon";
import { Login, SoonSwitch } from "./Panel";

export const dynamic = "force-dynamic";

/** /admin: password login and one switch, "under development" on or off. */
export default async function AdminPage() {
  const authed = await isAuthed();
  const on = authed ? await readSoon().catch(() => null) : null;
  return (
    <main className={authed ? "adm" : "adm adm--login"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="adm__mark" src="/brand/ayub-mark.png" alt="" width={900} height={661} />
      {authed ? <SoonSwitch initial={on} storageReady={storageReady()} /> : <Login passwordSet={passwordSet()} />}
    </main>
  );
}
