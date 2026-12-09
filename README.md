# TAL Salon – Website & Booking Form

A one-page website for TAL Salon whose main job is to send visitors to a short,
step-by-step booking form. The questions change depending on the service the
client picks (IF / ELSE logic).

Built with React 19, Vite 7, Tailwind CSS v4 and React Router.

## Run it locally

Requires Node.js 20.19+ (or 22.12+).

```bash
npm install      # first time only
npm run dev      # opens http://localhost:3000
```

Other commands:

| Command           | What it does                                          |
| ----------------- | ----------------------------------------------------- |
| `npm run build`   | Creates the production site in `dist/`                |
| `npm run preview` | Serves the `dist/` build locally to check it          |
| `npm test`        | Checks the booking questions for mistakes             |

## Pages

- `/` – home page: hero, about, services, how it works, gallery, contact
- `/book` – the booking form
- `/book?service=bridal` (or `hair`, `nails`, `skin`) – the form with a service already chosen

## Where to change things

| What                                         | File                          |
| -------------------------------------------- | ----------------------------- |
| Booking questions, answers, IF / ELSE logic  | `src/data/bookingFlow.js`     |
| Welcome and thank-you messages               | `src/data/bookingFlow.js`     |
| Service names, descriptions, photos          | `src/data/services.js`        |
| Phone, email, address, hours, social links   | `src/config/site.js`          |
| Where submitted enquiries are sent           | `src/lib/submitEnquiry.js`    |
| Brand colours and fonts                      | `src/index.css` (`@theme`)    |
| Logo                                         | `src/assets/brand/`, `public/favicon.svg` |

After editing the questions, run `npm test`. It checks that every question
links to one that exists, that nothing loops, and that no question is
unreachable.

## ⚠️ Form submissions are not connected yet

Right now a submitted enquiry shows the thank-you message but is **not saved
or sent anywhere**. Replace the body of `submitEnquiry()` in
`src/lib/submitEnquiry.js` with your chosen destination (email service,
WhatsApp, Google Sheets, your own API…). `formatEnquiry()` in the same file
already turns an enquiry into a readable text message.

## Deploy

The site is a static build: `npm run build` produces `dist/`, which any static
host can serve.

| Setting          | Value                |
| ---------------- | -------------------- |
| Build command    | `npm run build`      |
| Output directory | `dist`               |
| Node version     | 20.19 or newer       |

**Vercel** or **Netlify**: import the GitHub repository; both detect Vite
automatically. Page routing is already set up (`vercel.json` for Vercel,
`public/_redirects` for Netlify), so opening or refreshing `/book` directly
works.

**Other hosts** (Cloudflare Pages, Render, your own server): make every unknown
path serve `index.html` (a "single-page app" fallback), otherwise `/book` shows
a 404 when refreshed.

Before going live, connect the form (section above) and fill in
`src/config/site.js`.

## Brand colours

| Name  | Hex       | Used for                                          |
| ----- | --------- | ------------------------------------------------- |
| ink   | `#211A19` | Navigation, headings, footer, buttons              |
| gold  | `#C6A36A` | Icons, borders, highlights, decoration             |
| cream | `#F7F2EC` | Page background, content sections                  |
| rose  | `#D9B8AE` | Service cards, subtle backgrounds                  |
| mocha | `#6B5147` | Secondary headings, supporting text, hover states  |

Gold is too light for text on cream backgrounds, so on light sections it is
only used for decoration; gold text is used on the dark `ink` background.

## Typography

Fonts: **Playfair Display** (headings – matches the logo's "TAL Salon") and
**Poppins** (text – matches the logo's "BEAUTY SALON"). Both are self-hosted
via `@fontsource` packages (imported in `src/main.jsx`), so no request goes to
Google and they work offline.

Use the type scale classes (defined in `src/index.css`) instead of generic
sizes like `text-sm` / `text-2xl`:

| Class           | Font     | Used for                               | Size (phone → desktop) |
| --------------- | -------- | -------------------------------------- | ---------------------- |
| `text-display`  | Playfair | Hero headline                          | 40 → 68px              |
| `text-h2`       | Playfair | Section titles                         | 30 → 44px              |
| `text-h3`       | Playfair | Service card titles                    | 22 → 26px              |
| `text-question` | Playfair | Booking form questions                 | 24 → 32px              |
| `text-h4`       | Playfair | Small headings (footer, feature lists) | 19px                   |
| `text-lead`     | Poppins  | Intro paragraphs                       | 17 → 19px              |
| `text-body`     | Poppins  | Body text, answers                     | 16px                   |
| `text-body-sm`  | Poppins  | Card and supporting text               | 15px                   |
| `text-caption`  | Poppins  | Tags, small notes                      | 13px                   |
| `text-label`    | Poppins  | Buttons, navigation                    | 14px, medium           |
| `text-eyebrow`  | Poppins  | Small spaced CAPITAL labels (+ `uppercase`) | 12px, medium      |

Headings automatically balance their lines (no single word left alone on the
last line).

## Note for this Windows PC

Windows' Smart App Control blocks some unsigned native build tools here (Vite 8's
Rolldown and Rollup's native binary). That is why the project uses Vite 7 with
Rollup's WebAssembly build (`overrides` in `package.json`). The override works
on every system, including Vercel / Netlify build servers, so it is safe to
keep.
