# Raflix website

The landing page for [Raflix](https://github.com/vrayen76/raflix-apk), served by GitHub Pages at
**https://vrayen76.github.io/theraflixweb/**

Plain HTML, CSS and JavaScript. No build step: whatever is on `main` is what's live,
usually within a minute of a push.

## What updates by itself

Every visit reads [`version.json`](https://github.com/vrayen76/raflix-apk/blob/main/version.json)
from the `raflix-apk` repo. When you publish a new release there, the site picks up on its own:

- the version number on every button and badge
- the APK download link
- the SHA-256 checksum
- the "What's new" card (from the `changelog` field)

Releases the site already knows (`11.4.0` and older) show hand-written notes in all six languages.
A newer release shows its `changelog` text from `version.json` in English until its translated
notes are added to `assets/i18n.js` and `assets/app.js` (`RELEASES` list).

## Changing screenshots

All images live in `assets/img/`. To replace one, upload a new file **with the same name**
(GitHub: open the folder → Add file → Upload files → commit).

| File | Where it shows |
|---|---|
| `home.webp` | Tour: Home |
| `search.webp` | Tour: Search & AI |
| `live-tv.webp` | Tour: Live TV |
| `insights.webp` | Tour: Insights |
| `notifications.webp` | Tour: Notifications |
| `downloads.webp` | Tour: Downloads |
| `profiles.webp` | Tour: Profiles |
| `settings.webp` | Tour: Settings |
| `title-details.webp` | Back phone in the top section |
| `player.webp` | The player section (landscape) |
| `tour.mp4` + `tour-poster.jpg` | The moving phone in the top section |

Phone screenshots look best at 720 × 1600 or similar. They must be `.webp`; to convert a
PNG or JPG, use any free online "PNG to WebP" converter, or `cwebp -q 82 in.png -o out.webp`.
The TV "Who's watching?" pictures are `avatar-1.webp` to `avatar-4.webp` (square, 160 × 160).

## Files

```
index.html          the page (English text lives here)
assets/site.css     all styles
assets/app.js       behaviour: language switcher, tour, release notes, version check
assets/i18n.js      Arabic, Spanish, French, Hindi and Italian text
assets/img/         screenshots, video, logo and icons
assets/fonts/       Figtree, the app's font (SIL Open Font License)
og.jpg              preview image for links shared on WhatsApp, Telegram, X
```

## Custom domain

1. Settings → Pages → Custom domain → enter it → Save (this adds a `CNAME` file).
2. At your domain registrar: for a subdomain add a `CNAME` record to `vrayen76.github.io`;
   for a root domain add `A` records to `185.199.108.153`, `185.199.109.153`,
   `185.199.110.153`, `185.199.111.153`.
3. Tick "Enforce HTTPS" once it's available.
4. Replace `https://vrayen76.github.io/theraflixweb/` with the new address in `index.html`,
   `robots.txt` and `sitemap.xml`.
