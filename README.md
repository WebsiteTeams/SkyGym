# SKY Gym & Fitness Center — Website & Admin

Premium gym website with a MongoDB-backed admin dashboard.

**Stack:** Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS v4 · MongoDB + Mongoose · Framer Motion · Lucide · Zod · JWT sessions (jose) · bcrypt

---

## 1. Quick start (local)

```bash
npm install
cp .env.example .env.local      # then fill in the values (see below)
npm run db:dev                  # optional: local MongoDB without installing it (keep this running)
npm run seed                    # creates the owner account + starter content
npm run dev                     # http://localhost:3000  ·  admin: http://localhost:3000/admin
```

`npm run db:dev` starts a local MongoDB (data saved in `./.devdb`) and prints its URI. Put that URI in `MONGODB_URI`.
For production use MongoDB Atlas or another managed MongoDB.

### Environment variables

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string. Server-only, never sent to the browser. |
| `AUTH_SECRET` | 32+ character random string used to sign admin sessions. Generate: `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"` |
| `NEXT_PUBLIC_SITE_URL` | Public URL (e.g. `https://skygym.in`). Used for canonical URLs, sitemap, Open Graph and structured data. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | First owner account, used only by `npm run seed`. Password: 10+ characters. **Wrap values containing `#` or spaces in double quotes**, because `#` otherwise starts a comment. |

## 2. Before going live: content the gym must provide

The site **never invents business details**. The following were deliberately left empty, and the website hides each section or shows an honest empty state until real data is entered in the admin:

| Item | Where to add it |
| --- | --- |
| Phone, WhatsApp, email, address, map, opening hours, social links | Admin → **Settings** |
| Membership **prices** (currently shown as "Price on enquiry") | Admin → **Membership plans** |
| Trainer profiles and photos (with each trainer's permission) | Admin → **Trainers** |
| Member testimonials (genuine only; photos only with consent) | Admin → **Testimonials** |
| Transformation photos (require written member consent) | Admin → **Gallery**, category *Transformations* |
| SEO title / description / keywords for your city | Admin → **Settings → SEO** |

Also review the seeded starter content (plan benefits, facility descriptions, three blog articles, homepage/About copy) and edit anything that doesn't match the gym.

**Photography:** starter images are licensed stock photos from Unsplash (free for commercial use under the Unsplash License). Replace them with the gym's own professional photos when available: upload them via the image fields in the admin, or edit `src/config/images.ts` for page headers.

## 3. Admin dashboard (`/admin`)

| Area | What it does |
| --- | --- |
| Dashboard | Enquiry, booking and plan counts, status overview, recent activity |
| Enquiries | Search, filter by status, paginate; view details; call/WhatsApp/email; update status; internal notes |
| Trial bookings | Confirm / reject / reschedule (date + time slot); status; notes |
| Membership plans | Add, edit price & benefits, mark as recommended, enable/disable, order |
| Home & About | Edit hero, intro, mission, CTA, About story, mission/vision, values |
| Facilities, Trainers, Gallery, Testimonials, Blog | Full CRUD with image upload, show/hide toggles and display order |
| Settings *(owner)* | Business name, logo, contacts, address, Google Map, hours, social links, SEO |
| Admin users *(owner)* | Add owners/editors, reset passwords, deactivate accounts |
| My account | Change password |

**Roles:** *owner* has full access. *Editor* manages content, enquiries and bookings, but cannot change settings, manage users or delete leads.

Changes publish to the website immediately (cache tags are revalidated on every save).

## 4. Security

- Admin sessions: signed JWT in an `HttpOnly`, `SameSite=Lax` cookie (`Secure` in production), 8-hour expiry.
- `src/proxy.ts` guards `/admin/*` and `/api/admin/*`; every admin route handler re-verifies the session and role.
- Cross-origin write requests to the admin API are rejected (Origin check).
- Passwords hashed with bcrypt (cost 12). Failed logins are rate limited per IP (8 per 15 minutes).
- The last active owner can't be deleted, demoted or deactivated; you can't delete your own account.
- Public forms: Zod validation on the server, honeypot field, minimum fill time, per-IP rate limit (5 per 10 minutes) and duplicate suppression.
- Uploads: JPG/PNG/WebP/AVIF only, 5 MB max, file signature checked. Stored in MongoDB, so they work on serverless hosts.
- Security headers (`X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`); admin pages are `noindex`.

> The rate limiter is in-memory, which is fine for a single server. If you run several instances, back it with Redis/Upstash (`src/lib/rate-limit.ts`).

## 5. SEO

Per-page titles, descriptions, canonical URLs, Open Graph/Twitter tags, `sitemap.xml` (includes blog posts), `robots.txt` (blocks `/admin` and `/api`), `SportsActivityLocation`/`ExerciseGym` JSON-LD built only from details entered in Settings, and `BlogPosting` JSON-LD on articles. Once deployed, verify the domain in Google Search Console and submit `/sitemap.xml`.

## 6. Scripts

| Command | |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / server |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm run seed` | Create owner + starter content (only fills empty collections, safe to re-run) |
| `npm run db:dev` | Local development MongoDB |

## 7. Deployment

Works on any Node.js 20.9+ host (Vercel, Render, a VPS, etc.):

1. Create a MongoDB Atlas cluster and allow your host's IPs.
2. Set the environment variables from section 1 on the host.
3. Run `npm run seed` once against the production database (from your machine, with production env values).
4. Deploy with `npm run build && npm start` (or your platform's Next.js preset).

## 8. Project structure

```
src/
  app/
    (website)/        public pages (home, about, memberships, facilities, trainers, gallery,
                      testimonials, programs, nutrition, book-trial, blog, contact, legal)
    admin/            login + dashboard (client-rendered, session-gated)
    api/              public form endpoints, auth, admin CRUD, uploads, media
    sitemap.ts, robots.ts, not-found.tsx
  components/         common · layout · sections · cards · forms · admin
  config/             site content, images, shared constants
  hooks/              form submission, admin data loading
  lib/                db, auth/session, validation (zod), API helpers, rate limiting, SEO
  models/             Mongoose models (Admin, Page, MembershipPlan, Trainer, Facility, Gallery,
                      Testimonial, Enquiry, TrialBooking, BlogPost, SiteSettings, Media)
  services/           cached public data access ('use cache' + cache tags)
  proxy.ts            admin route protection
scripts/              seed.ts, dev-db.ts
```
