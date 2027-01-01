"use client";

import Link from "next/link";
import { href } from "@/lib/i18n";
import { useSite } from "@/components/SiteContext";

export default function NotFound() {
  const { lang, d, projects } = useSite();
  const n = d.notFound;
  return (
    <section className="nf">
      <title>{`${n.label} — ${d.name.full}`}</title>
      <div className="wrap">
        <p className="label">{n.label}</p>
        <h1 className="nf__title">
          {n.title1} <em>{n.title2}</em>
        </h1>
        <p className="nf__lede">{n.lede}</p>
        <div className="pactions">
          <Link className="btn btn--solid" href={href(lang, "/")}>
            {n.home} <span aria-hidden className="flip">→</span>
          </Link>
          <Link className="btn btn--line" href={href(lang, "/#contact")}>
            {n.contact}
          </Link>
        </div>
        <ul className="nf__list">
          {projects.map((p) => (
            <li key={p.slug}>
              <Link href={href(lang, `/work/${p.slug}`)}>
                <span>{p.no}</span> {p.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
