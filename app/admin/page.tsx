import { isAuthed, passwordSet } from "@/lib/auth";
import { merge } from "@/lib/content/shape";
import { listVersions, readStored } from "@/lib/content/store";
import { readSoon, storageReady } from "@/lib/soon";
import { Editor } from "./Editor";
import { Login } from "./Panel";

export const dynamic = "force-dynamic";

/** /admin: password login, the "under development" switch, and everything on the site that AYUB can change himself. */
export default async function AdminPage() {
  if (!(await isAuthed()))
    return (
      <main className="adm adm--login">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="adm__mark" src="/brand/ayub-mark.png" alt="" width={900} height={661} />
        <Login passwordSet={passwordSet()} />
      </main>
    );
  const [on, stored] = await Promise.all([readSoon().catch(() => null), Promise.all([readStored(), listVersions()]).catch(() => undefined)]);
  return (
    <Editor
      soon={on}
      storageReady={storageReady()}
      content={merge(stored?.[0] ?? null)}
      updated={stored?.[0]?.updated ?? ""}
      versions={stored?.[1] ?? []}
      problem={stored ? "" : "সেভ করা তথ্য পড়া যাচ্ছে না, তাই এখন বদলানো বন্ধ। একটু পরে পেজটা আবার খুলুন।"}
    />
  );
}
