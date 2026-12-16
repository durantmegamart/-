# DURANT MEGA MART

A mobile-first, Nigerian-founded retail and marketplace front-end built with **HTML, CSS and Vanilla JavaScript**. This project intentionally keeps the existing 60-page architecture and is suitable for GitHub Pages as a **front-end preview / pre-integration website**.

## Brand system

- Army Green `#4B5320`
- Deep Olive `#252B18`
- Light Sage `#E7EBDD`
- Warm Ivory `#F7F6F0`
- Champagne Gold `#C5A45A`
- Responsive layouts, visible keyboard focus and native form validation.

## Deploy to GitHub Pages

1. Extract this ZIP.
2. Open the `DURANT_MEGA_MART` folder.
3. Upload **the contents of this folder** (not the enclosing folder) to the root of your GitHub repository. `index.html` must be at repository root.
4. Commit the files to your default branch.
5. In GitHub, open **Settings → Pages**.
6. Select **Deploy from a branch**, choose your default branch and `/ (root)`, then save.
7. Wait for the Pages deployment and open the URL shown in Settings → Pages.

No build command is required. The website is static and does not require Node.js to deploy.

## What works in this GitHub Pages build

- All 60 existing HTML pages and original brand assets are retained.
- Responsive shared navigation, layout and styling.
- Browser-local cart with quantity adjustment, remove and clear actions.
- Browser-local wishlist with save and remove actions.
- Local catalogue filtering where the page includes a catalogue grid.
- Native HTML form validation and clear connection-required status messages.
- CSV export for visible admin report tables where a table exists.
- Local image/video selection and preview with file type and size checks.
- No credentials, payment details or personal form submissions are stored by the demo interaction layer.

## Important launch boundary

**This build is uploadable to GitHub Pages, but it is not a live commerce service.** GitHub Pages only hosts static files. It does not provide a secure database, user authentication, server-side checkout, payment verification, stock reservation, email/SMS delivery, private file storage or live shipment tracking.

Do not accept real orders or payments and do not treat sample catalogue values as verified stock or live prices. Login, registration, checkout, payment, tracking, admin writes, supplier settlements and partner approval explicitly remain disabled until secure backend services are connected and tested. **Important:** GitHub Pages serves every HTML file publicly, including `/admin/` pages. The admin login is a placeholder, not access control. Keep the repository private for internal preview where your GitHub plan allows it, or do not publish the admin directory until real server-enforced authentication and authorization are implemented. Hiding a link or adding a JavaScript password prompt is not security.

## Supabase integration preparation

- `database/schema.sql` — original starter schema, retained.
- `database/production_foundation.sql` — additional tables and restrictive customer access policies for review.
- Apply SQL only to a dedicated Supabase project after review and backup. Test in staging first.
- Use Supabase Auth for identity, restrictive Row Level Security for data access, Storage policies for files, and trusted Edge Functions/server endpoints for privileged operations.
- Only the Supabase project URL and publishable/anon key may be used in public browser configuration. Never put a service-role key, payment secret or webhook secret in this repository.
- Payment status must be verified server-side using signed provider webhooks. Never trust a browser redirect as proof of payment.

## Feature status

See `docs/FEATURE_STATUS.md`, `docs/IMPLEMENTATION_ROADMAP.md`, `docs/PRODUCTION_CHECKLIST.md` and `docs/GITHUB_PAGES_SETUP.md` for the explicit completion boundary and next integration tasks.

## Local preview

Open `index.html` in a browser, or serve this directory with a static server. Cart and wishlist data are stored in that browser's local storage and can be cleared from the browser settings.
