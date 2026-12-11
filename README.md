# TAL Salon – Website & Booking Form

A one-page website for TAL Salon whose main job is to send visitors to a short,
step-by-step booking form. The questions change depending on who the
appointment is for (women or men), the service and the answers (IF / ELSE logic).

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
| `npm test`        | Checks the booking questions and Sheet columns        |

## Pages

- `/` – home page: hero, about, services, how it works, gallery, contact
- `/book` – the booking form
- `/book?service=bridal` (or `hair`, `nails`, `skin`) – the form with a service already chosen
- `/book?for=men` (or `women`) – skips the "Who is this appointment for?" step; can be combined: `/book?for=men&service=hair`

## Where to change things

| What                                         | File                          |
| -------------------------------------------- | ----------------------------- |
| Booking questions, answers, IF / ELSE logic  | `src/data/bookingFlow.js`     |
| Welcome and thank-you messages               | `src/data/bookingFlow.js`     |
| Service names, descriptions                  | `src/data/services.js`        |
| Photos (booking form and home page)           | `src/data/photos.js`          |
| Phone, email, address, hours, social links   | `src/config/site.js`          |
| Google Sheet tabs, column headers, alert email | `apps-script/Code.gs`        |
| Brand colours and fonts                      | `src/index.css` (`@theme`)    |
| Logo                                         | `src/assets/brand/`, `public/favicon.svg` |

After editing the questions, run `npm test`. It checks that every question
links to one that exists, that nothing loops, that no question is
unreachable, and that `apps-script/Code.gs` has a column for every question.
**Added or renamed a question id?** Add it to `SERVICES` in
`apps-script/Code.gs` as well, then redeploy the script (step 6 below).

## Booking form → Google Sheet

Each enquiry is saved as one row in a Google Sheet, in the tab of the chosen
service, and an alert email is sent to the salon. Women's services have light
pink tabs and men's have light blue ones (`TAB_COLORS` in the script).
IF the client books several services together, each chosen service's tab gets a
row, the "Also booking" column names the other services, and one email lists
them all. The script is `apps-script/Code.gs`.

**One-time setup**

1. Create a new Google Sheet (e.g. "TAL Salon – Enquiries") with the Google
   account that should own the data. Set File → Settings → Time zone to your
   local time zone.
2. Extensions → Apps Script. Replace everything in `Code.gs` with the contents
   of `apps-script/Code.gs`, then save.
3. ⚙️ Project Settings → Script Properties → Add script property:
   `NOTIFY_EMAIL` = the email address that should get the alerts.
4. Back in the editor, choose `setupSheet` in the function list and press
   ▶ Run. Allow the permissions it asks for (Sheets and sending email). The
   eight tabs (four for women, four for men) appear with their headers and a
   Status dropdown.
5. Deploy → New deployment → type **Web app** → Execute as: **Me**, Who has
   access: **Anyone** → Deploy. Copy the web app URL (ends in `/exec`).
   Opening it in a browser should say "TAL Salon booking endpoint is running".
6. Put that URL in the website:
   - on your PC: create `.env.local` (copy `.env.example`) with
     `VITE_BOOKING_ENDPOINT=<the URL>`, then restart `npm run dev`;
   - on Vercel: Settings → Environment Variables → `VITE_BOOKING_ENDPOINT`,
     then Deployments → ⋯ → Redeploy (the variable is built into the site, so
     a redeploy is needed).

**After changing `Code.gs`:** paste the new code, then Deploy → Manage
deployments → ✏️ Edit → Version: **New version** → Deploy. The URL stays the
same; without this step the old code keeps running. Also update
`SCRIPT_VERSION` so the web app URL shows which version is live.

**Status column:** new rows start as "New"; the team can change it to
Contacted, Booked or Not interested. Columns can be moved, and extra columns
(e.g. "Stylist") added by hand. The script finds its columns by header name.

Without `VITE_BOOKING_ENDPOINT`, local development shows the thank-you message
but saves nothing (a warning appears in the browser console), and the live
site shows an error instead of pretending the enquiry was sent.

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

Before going live, add the `VITE_BOOKING_ENDPOINT` environment variable (see
"Booking form → Google Sheet" above) and fill in `src/config/site.js`.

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
| `text-caption`  | Poppins  | Tags, small notes                      | 14px                   |
| `text-label`    | Poppins  | Buttons, navigation                    | 15px, medium           |
| `text-eyebrow`  | Poppins  | Small spaced CAPITAL labels (+ `uppercase`) | 13px, medium      |

Headings automatically balance their lines (no single word left alone on the
last line).

## Note for this Windows PC

Windows' Smart App Control blocks some unsigned native build tools here (Vite 8's
Rolldown and Rollup's native binary). That is why the project uses Vite 7 with
Rollup's WebAssembly build (`overrides` in `package.json`). The override works
on every system, including Vercel / Netlify build servers, so it is safe to
keep.
