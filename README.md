# Mohammad Ayub — personal portfolio

Next.js 16 (App Router) + React 19 + TypeScript, plain CSS. Deployed on Vercel.

- `lib/site.ts` — name, contact details, social links
- `lib/projects.ts` — the six projects (text, facts, images, status)
- `app/page.tsx` — home page sections (hero, about, work, ventures, education, skills, research, contact)
- `app/work/[slug]/page.tsx` — one page per project
- `app/globals.css` — the whole design system, including each project's theme
- `public/work/<project>/` — logos, photos and website screenshots

## Run locally
```
npm install
npm run dev
```

## Deploy
Every push to `main` on GitHub deploys automatically on Vercel.

## Contact form
Without settings, the form opens the visitor's email app with the message filled in.
To send directly, add `RESEND_API_KEY` (from resend.com) and `CONTACT_TO` in Vercel → Project → Settings → Environment Variables.

## Address
`https://mohammadayub.com` (bought on Vercel) is the main address; `www` redirects to it and `mohammadayub.vercel.app` keeps working. Set in `lib/site.ts`.

## "Under development" switch
`/admin` (password: `ADMIN_PASSWORD` in Vercel, never in code) has one switch. On: visitors get the page in `app/api/soon/` on every address (503, noindex). Off: the site is open. A signed-in admin always sees the real site.
- `proxy.ts` is the gate; it asks `/api/status`, whose cached answer is renewed when the switch is pressed.
- `lib/soon.ts` keeps the state in the project's public Vercel Blob store (locally: `.local-data/`). Never touched = on.
