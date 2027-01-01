import type { Metadata } from "next";
import { Hind_Siliguri } from "next/font/google";
import "./admin.css";

const bangla = Hind_Siliguri({ subsets: ["bengali", "latin"], variable: "--f-bangla", weight: ["400", "500", "600"], display: "swap" });

export const metadata: Metadata = { title: "অ্যাডমিন", robots: { index: false, follow: false } };

/** The admin has its own small layout and styles; nothing here touches the public site. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={bangla.variable} suppressHydrationWarning>
      <head>
        {/* same light/dark choice as the site */}
        <script
          dangerouslySetInnerHTML={{
            __html: `var t;try{t=localStorage.getItem("theme")}catch(e){}if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
