# Vaniya Chettiar Varan — வாணிய செட்டியார் வரன்

Community matrimony website: works on desktop and mobile, installs on phones like an app (PWA), has a bilingual English/Tamil interface, an admin panel the client can edit, and an AI search assistant powered by Groq.

## What's included (client requirements → feature)

| Client asked for | Where it is |
|---|---|
| Anyone can see all profiles, male & female | Home page, public, no login |
| Filter 1: Male / Female | Brides / Grooms tabs + Gender filter |
| Filter 2: Star (Nakshatram) & Rasi | 27 stars + 12 rasis (English + Tamil names) |
| District-wise filter | All Tamil Nadu districts + Puducherry, Bengaluru, Other State, Abroad (editable) |
| Age-wise, auto-updating every year | Age is **calculated from date of birth**, so someone who is 25 this year shows as 26 next year automatically. Birth year is also shown. |
| Filters must be in the UI, not only in chat | Full filter panel (sidebar on desktop, bottom sheet on mobile). The chat also *sets* these same filters. |
| AI chat ("Neyveli profiles only") | AI assistant: understands Tamil, English, and Tanglish. Groq LLM, with an offline fallback |
| Upload profiles + jathagam | Public **Register** form (goes to "Pending" for approval) + admin **Add profile**. Up to 3 photos + jathagam (photo or PDF) |
| Viewable as an app on mobile, shareable link | Mobile-first design, "Add to Home screen" PWA, share button on every profile, filter links are shareable (`/?gender=Female&district=Cuddalore`) |
| Easily editable after one-time purchase | Admin panel: add/edit/approve/hide/delete profiles, edit site text (English + Tamil), contact numbers, WhatsApp, districts list, options, password. No coding needed. |
| Future: Middle class / Upper middle class etc. | Easy to add later as another field + filter (Phase 2) |

### Extra features (matching the big matrimony sites)

| Feature | Notes |
|---|---|
| **Thirumana Porutham checker** | Free on the home page: pick the bride's and groom's star and rasi to get 7 key poruthams (Dinam, Ganam, Mahendram, Stree Deergham, Rasi, Rajju, Vedhai), a score out of 7 and a verdict. Shown as "indicative only". The full jathagam still goes to the astrologer. |
| Porutham inside every profile | "Check porutham with your star": a visitor picks their own star and sees the match with that profile. |
| Shortlist ♥ | Visitors save favourite profiles. They are kept on the visitor's own phone, with no login. |
| Verified badge | Every approved profile shows "✓ Verified". |
| Similar profiles | Each profile suggests others of the same gender, star or district. |
| More filters | Marital status, dosham, "with photo only", "with jathagam only". Picking a rasi narrows the star list to the stars of that rasi. |
| Featured strip and photo collage | Profiles marked *Featured* in admin appear at the top. |
| Happy Couples section | 3 sample testimonials. Replace them with real ones once the client has them. |
| Wedding tagline | "Two hearts. Two families. One sacred bond." / "இரு மனங்கள் · இரு குடும்பங்கள் · ஒரு புனித பந்தம்" (editable in Settings). |

**Demo photos:** the 24 sample profiles use **AI-generated portraits of fictional people** (`public/demo/`), not photos of real people. Using real people's photos without their consent would be a privacy and legal problem. All sample profiles, including their photos, are removed with one click: Admin → *Remove sample profiles*.

**Demo video and screenshots:** `docs/demo-video.mp4` (about 3.5 min, desktop plus mobile, with captions) and `docs/screenshots/`.

Privacy: phone numbers are **never** shown publicly by default. Every "Enquire on WhatsApp" button goes to the client's own WhatsApp with the profile ID pre-filled, so the client stays in control (same as today's WhatsApp workflow). This can be changed in Settings.

## Run it locally

Requires Node.js 18.17 or newer.

```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm start
```

- Website: http://localhost:3000
- Admin: http://localhost:3000/admin (password = `ADMIN_PASSWORD` from `.env`; local demo default `admin@123`. **Change it** in Admin → Settings)

24 sample profiles are created so the demo looks real. Remove them in one click: Admin → **Remove sample profiles**.

## Turn on the Groq AI

1. Create a free key at https://console.groq.com/keys
2. Put it in `.env`:
   ```
   GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxx
   GROQ_MODEL=llama-3.3-70b-versatile
   ```
3. Restart (`npm start`). The startup message will show `AI chat : Groq (...)`.

The key stays on the server and is never sent to the browser. Only the visitor's chat message goes to Groq; no profile data is sent. If Groq is down, rate-limited, or the key is missing, the chat automatically switches to the built-in keyword search, which also understands Tamil, stars, rasis, districts, towns, ages, and jobs. Any Groq chat model works; to change it, edit `GROQ_MODEL`. For a faster, cheaper model use `llama-3.1-8b-instant`.

## Deploy on Hostinger (Node.js + MySQL)

The live site keeps **everything in MySQL**: profiles, settings, the admin login, and every photo and jathagam file. Redeploying from GitHub, restarting, or moving servers never loses data or images. With no database configured, the app uses the local `data/db.json` file instead (handy for demos).

1. **Create the database:** hPanel → Websites → Databases → *MySQL Databases*. Note the database name, user, and password (use a strong one).
2. **Create the Node.js site:** hPanel → Websites → *Add website* → *Node.js Apps*, choose *Import Git repository*, and pick this GitHub repo (`main` branch).
   - Node version: 20 or 22 · Entry file: `server.js` · Install: `npm install` · Start: `npm start`
3. **Environment variables** (in the Node.js app settings, never in GitHub):
   ```
   NODE_ENV=production
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_NAME=u123456789_varan
   DB_USER=u123456789_varan
   DB_PASSWORD=<the database password>
   ADMIN_PASSWORD=<strong password, min 8 characters>
   GROQ_API_KEY=<optional, from console.groq.com/keys>
   SEED_DEMO=1            # 0 = start with no sample profiles
   ```
   Use `127.0.0.1`, not `localhost`: Node may resolve `localhost` to IPv6 and the database user won't match.
4. **Deploy.** On the first start the app creates its tables (`vc_profiles`, `vc_files`, `vc_meta`) by itself. If a `data/db.json` exists, it's copied in, along with its uploaded photos.
5. **Check:** open `https://<your-domain>/api/health`. It should show `{"ok":true,"storage":"mysql"}`.
6. Point the domain at the site and turn on SSL. HTTPS is needed for "install as app".

**Updating the site:** push to GitHub, then press *Redeploy* in hPanel (or turn on auto-deploy). Data stays in MySQL.

**Backups:** Hostinger takes automatic database backups (hPanel → Databases → Backups). Admin → **Download backup** also gives a JSON copy of all profiles at any time. Photos are inside the database, so a database backup includes them.

**Other hosts / VPS:** any Node.js 18.17+ host works. Set the same `DB_*` variables (or `DATABASE_URL=mysql://user:pass@host:3306/db`).

## Security

- Admin password hashed with scrypt; signed login tokens expire after 7 days, and changing the password logs out every session. Login is rate-limited (10 tries / 15 min).
- On a live site (`NODE_ENV=production`), a missing or weak `ADMIN_PASSWORD` is never used. A random one is generated and printed once in the app log.
- Uploads: each file's real type is checked from its bytes (JPG/PNG/WEBP, or PDF for jathagam). A renamed file is rejected. Max 6 MB each, 3 photos + 1 jathagam per profile. Files get random names and are served with a sandboxing Content-Security-Policy.
- Strict Content-Security-Policy (no inline scripts), HSTS on HTTPS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy.
- Phone numbers and admin notes are never sent to visitors unless "show contact" is turned on. Pending, hidden, and married profiles aren't public.
- All SQL uses parameterised queries. All text shown on pages is HTML-escaped.
- Secrets (`.env`, DB password, Groq key) stay out of Git and out of the browser. `npm audit`: 0 vulnerabilities.

## Storage: answer for the client

Photos are automatically compressed in the browser before upload (≈150–300 KB each).

| Profiles | With 3 photos + jathagam each | Fits in |
|---|---|---|
| 200 | ~200 MB | any basic hosting plan |
| 1,000 | ~1 GB | any basic hosting plan |
| 5,000 | ~5 GB | entry-level VPS / Hostinger Business |

So storage doesn't limit 100–200 horoscopes. The usual cost is just hosting (~₹150–400/month) plus a domain (~₹800–1,000/year). Groq has a free tier that is enough for normal community traffic.

## Admin guide (for the client)

- **New registrations** appear under *Pending*. Check them, then press **Approve** to publish.
- **Edit** any profile: change details, replace or remove photos, upload a jathagam.
- **Hide**: temporarily remove a profile from the site. Status **Married**: keep the record but hide it.
- **Featured**: show a profile at the top.
- **Settings**: site name, headline, about text (English and Tamil), phone, WhatsApp number, address, districts list, whether visitors can register online, whether jathagam files are visible, and whether family phone numbers are shown.
- **Forgot password?** Add the environment variable `RESET_ADMIN_PASSWORD=newpass` (hPanel or `.env`), restart once, then remove it.

## Project structure

```
server.js            Express server + all API routes
lib/constants.js     Stars, rasis, districts, town aliases
lib/db.js            Storage: MySQL (live) or JSON file (demo); photos stored in MySQL
lib/search.js        Filtering + auto age calculation
lib/chat.js          Groq AI + offline Tamil/English parser
lib/auth.js          Admin password (scrypt) + signed login tokens
lib/seed.js          Sample profiles
public/              Website (index, register, admin), CSS, JS, PWA files
public/js/porutham.js  Thirumana porutham (7 poruthams) calculator
public/demo/         AI-generated portraits for the sample profiles
docs/                Demo video + screenshots for the client
data/                Local JSON mode only: db.json, uploads/, backups/ (not in Git)
```
