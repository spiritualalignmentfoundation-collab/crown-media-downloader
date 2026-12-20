# Crown Media Downloader

A responsive static website for opening publicly accessible direct media-file URLs, with an optional Cloudflare Pages Functions visitor counter backed by D1.

## Important capability note

This project does **not** extract media from YouTube or other streaming platforms. It does not bypass login requirements, DRM, paywalls, or platform restrictions. The URL tool opens a user-provided HTTP(S) link in a new tab; whether it plays or downloads depends on the remote host and browser. Use only content you have permission to access and download.

## Deploy to Cloudflare Pages

1. Upload all files and folders in this project to the root of the GitHub repository.
2. In Cloudflare, create a Pages project connected to that GitHub repository.
3. Set production branch to `main`, framework preset to `None`, build command blank, and build output directory to `.`.
4. After the first deployment, open the Pages project **Settings → Functions → D1 database bindings**.
5. Add a binding with variable name `DB` and select your existing D1 database (for example, `crown-media-stats`).
6. Save and trigger a new deployment so the Functions receive the binding.

## Set up the D1 database

Open the D1 database in Cloudflare, choose **Console**, and run the contents of `schema.sql`.

The counter increments once for each page load that successfully calls `/api/visit`. It is a basic total counter, not a unique-human visitor metric; automated traffic may also be counted.

## Files

- `index.html`, `styles.css`, `app.js`: website interface
- `functions/api/visit.js`: increments and returns total visits
- `functions/api/stats.js`: reads total visits
- `schema.sql`: D1 table setup

No paid backend or build step is required. The D1 database is subject to Cloudflare's current plan limits.
