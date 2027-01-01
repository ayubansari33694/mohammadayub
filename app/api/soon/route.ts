import { getSite } from "@/lib/content/site";
import { site as fixed } from "@/lib/site";
import { scene } from "./scene";

/**
 * The "under development" page (in English, as AYUB asked). proxy.ts shows it instead of every page while the switch is on.
 * It has its own styles and does not use globals.css, so it keeps working while the site is being changed.
 * 503 + Retry-After tells search engines this is temporary, so the real pages stay listed.
 */
export const dynamic = "force-dynamic"; // a prepared answer would lose the 503

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const css = `
@font-face{font-family:Display;src:url(/fonts/soon-display.woff2) format("woff2");font-weight:300 700;font-display:swap}
@font-face{font-family:Text;src:url(/fonts/soon-text.woff2) format("woff2");font-weight:100 900;font-display:swap}
:root{--paper:#f3eee4;--ink:#121815;--soft:#2a322e;--teal:#047a6e;--line:#12181530;--gold:#b8872f;color-scheme:light}
[data-theme=dark]{--paper:#111815;--ink:#ece6da;--soft:#c9c3b6;--teal:#5cc2b3;--line:#ece6da38;color-scheme:dark}
*{box-sizing:border-box;margin:0}
html{background:var(--paper);color:var(--ink);overflow-x:hidden;-webkit-text-size-adjust:100%}
body{position:relative;min-height:100vh;min-height:100svh;display:grid;grid-template-rows:auto minmax(0,1fr) auto auto;padding:clamp(1.25rem,2.6vw,2.5rem) clamp(1.25rem,3.6vw,3.5rem);font:400 1.0625rem/1.6 Text,system-ui,sans-serif;-webkit-font-smoothing:antialiased;overflow:clip;-webkit-tap-highlight-color:transparent}
#ink{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .5s}
.live #ink{opacity:1}
header,h1,.foot{position:relative}
header{font:500 1.125rem/1.3 Display,system-ui,sans-serif;letter-spacing:-.01em}
#mark{align-self:center;justify-self:center;width:min(100%,51svh,44rem);aspect-ratio:900/661;max-height:100%;margin:1.5rem 0 2rem}
#mark svg{display:block;width:100%;height:100%}
.live #mark svg{visibility:hidden}
h1{font:500 clamp(3.4rem,min(11.9vw,23svh),15rem)/.95 Display,system-ui,sans-serif;letter-spacing:-.05em;margin-left:-.05em;white-space:nowrap}
h1 span{display:inline-block;overflow:hidden;padding:.06em .05em .12em;margin:0 -.05em -.06em}
h1 b{display:inline-block;font-weight:inherit;animation:up 1.1s calc(.35s + var(--i)*.09s) cubic-bezier(.16,1,.3,1) both}
h1 em{font-style:normal;color:var(--teal)}
.foot{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:1rem 3rem;margin-top:clamp(1rem,2vw,1.75rem);padding-top:clamp(1rem,1.6vw,1.5rem);border-top:1px solid var(--line);animation:in 1s .9s both}
.say{max-width:36rem;color:var(--soft);text-wrap:pretty}
.say strong{display:block;color:var(--ink);font:500 clamp(1.25rem,1.7vw,1.6rem)/1.35 Display,system-ui,sans-serif;letter-spacing:-.015em;margin-bottom:.3rem}
nav{display:flex;flex-wrap:wrap;gap:0 1.5rem}
nav a{color:inherit;padding:.55rem 0;text-decoration:underline;text-decoration-color:var(--line);text-decoration-thickness:1px;text-underline-offset:.35em;transition:color .2s,text-decoration-color .2s}
nav a:hover{color:var(--teal);text-decoration-color:currentColor}
a:focus-visible{outline:2px solid var(--gold);outline-offset:3px;border-radius:2px}
::selection{background:#047a6e;color:#f3eee4}
@keyframes up{from{transform:translateY(115%)}}
@keyframes in{from{opacity:0}}
@media (max-width:52rem),(max-aspect-ratio:1/1){#mark{width:min(84%,46svh)}h1{font-size:clamp(3.2rem,18.5vw,9rem);line-height:.92;white-space:normal}h1 i{display:block;height:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

const words = ["The", "ink", "is", "|", "still", "<em>wet.</em>"];

export async function GET() {
  const site = await getSite("en").then((s) => s.site, () => fixed); // never depends on storage
  let i = 0;
  const title = words.map((w) => (w === "|" ? "<i></i>" : `<span><b style="--i:${i++}">${w}</b></span>`)).join(" ");
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Mohammad Ayub: this website is under development</title>
<meta name="description" content="The website of Mohammad Ayub is under development. Please come back soon.">
<meta name="robots" content="noindex">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#f3eee4">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#111815">
<meta property="og:title" content="Mohammad Ayub">
<meta property="og:description" content="This website is under development. Please come back soon.">
<meta property="og:image" content="${site.url}/icons/icon-512.png">
<link rel="icon" href="/icons/icon-192.png">
<link rel="preload" href="/fonts/soon-display.woff2" as="font" type="font/woff2" crossorigin>
<script>function theme(){var t;try{t=localStorage.getItem("theme")}catch(e){}if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}theme()</script>
<style>${css}</style>
</head>
<body>
<canvas id="ink" aria-hidden="true"></canvas>
<header>Mohammad Ayub</header>
<div id="mark" aria-hidden="true"><svg viewBox="0 0 900 661"><path d="M301 117 118 542" stroke="#b8872f" stroke-width="235" stroke-linecap="round"/><path d="M634 117 450 542" stroke="#047a6e" stroke-width="235" stroke-linecap="round"/><path fill="#047a6e" d="M782 253 675 495A117.5 117.5 0 1 0 890 495Z"/></svg></div>
<h1 aria-label="The ink is still wet.">${title}</h1>
<div class="foot">
<p class="say"><strong>This website is under development.</strong>It is being written and designed right now. Please come back soon to see it finished.</p>
<nav aria-label="Contact"><a href="mailto:${esc(site.email)}">Email</a>${site.socials.map((s) => `<a href="${esc(s.href)}" rel="noopener">${esc(s.label)}</a>`).join("")}</nav>
</div>
<script>${scene}</script>
</body>
</html>`;
  return new Response(html, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Retry-After": "86400", "X-Robots-Tag": "noindex" } });
}
