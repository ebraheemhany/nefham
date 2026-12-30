This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Tutoring requests

Requests from the booking page (`/book`) appear in the control panel. To be told about each one as well, set `BOOKING_WEBHOOK_URL` to an n8n or Zapier webhook, which receives it as JSON:

```bash
# .env.local
BOOKING_WEBHOOK_URL=https://example.com/webhook/bookings
```

A production build with neither a database nor a webhook tells visitors that booking is not open yet.

## Control panel

The team edits the site at `/admin`: units, lessons, YouTube videos, notes and questions for every subject, and the requests from the booking page. A subject shows sample content until someone publishes the real one.

- **Development**: sign up, open `/admin`, and press "أنا المسؤول". The first person to do so becomes the team.
- **Production**: sign up on the site, then run this once with the production database's settings in `.env.local`. Colleagues join with a link from the panel.

```bash
npm run make-staff -- person@example.com
```

Set `DATABASE_URL` where the site is built as well as where it runs, so that the pages are built with the published content.

## Teachers and life skills

Applications from `/teach` appear in the control panel under "المعلّمون". They need a database: without one, the form says that it is not open yet.

The life skills pages need no setup. Their content is in the code:

- `src/data/skills/levels.ts`: the ten programming levels. `src/lib/skills/robot.ts` reads and runs the students' programs.
- `src/data/skills/phrases.ts`: the English and French phrases. The browser reads them aloud and listens to the student, where it can.
- `src/lib/skills/cv.ts`: the CV's example and tips. A CV stays in the browser and is never sent.

## Languages

The site is in Arabic, English, French and German. Arabic has no prefix (`/book`); the others do (`/en/book`, `/fr/book`, `/de/book`). The control panel is in Arabic only.

- **Texts are written in Arabic where they are used**, and that Arabic is the key to its translations: `t("احجز حصة")`. Gaps look like `{name}`.
- **Translations are in `src/i18n/words`**, one file for each part of the site, as `"Arabic": [English, French, German]`. To correct one, change it there. If a text in the code has no translation, the build stops and names it.
- **New texts in client components:** the page lists the parts it sends to the browser, as in `<Words of={["me"]}>`. If a part is missing, the text stays in Arabic and the browser console names it during development.
- **What the team publishes** in the control panel (lessons, summaries, questions) appears in the language it was written in. Only the sample outlines and questions are translated.
- **Styles** say start and end instead of left and right. Where that is not possible, use `var(--start)`, `var(--end)`, `var(--way)` and `var(--dir)` from `globals.css`.

The home page opens in the language the visitor chose last. The English, French and German texts still need to be read by native speakers.

## Accounts

Students keep their plan, results and mistakes in their account, and parents follow them with a code. Development needs no setup: the database is a file in `.data` (ignored by git), and password messages are written to `.data/mail.jsonl`.

A production build opens accounts only when `DATABASE_URL`, `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` are set:

```bash
DATABASE_URL=libsql://your-database.example    # a libSQL server such as Turso, or file:/path/on/a/lasting/disk.db
DATABASE_AUTH_TOKEN=...                        # for a remote database
BETTER_AUTH_SECRET=...                         # openssl rand -base64 32
BETTER_AUTH_URL=https://your-site.example
```

"Forgot password" also needs a mail service: set `RESEND_API_KEY` and `MAIL_FROM`. The tables are created on the first request.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
