# Past Events

Each event has its own subfolder with:
- `event.json` – metadata (title, order, date, location, label, insta link, images)
- Image files – referenced in `event.json` or discovered automatically

**Display order** is controlled by the `order` field in each `event.json` (lower = first).

## Build (runs automatically on Netlify deploy)

The build runs automatically when you deploy to Netlify (`netlify.toml`). For local changes:

```bash
npm run build
```

Or directly: `node scripts/build-past-events.js`

Add new events via the CMS at `/admin`, or manually: create a folder with `event.json` (include `title`, `order`, `date`, `location`, `label`), add images, then run the build.
