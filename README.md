# Simcha Studio

Print-ready simcha cards for the Orthodox and Chassidish community. Pick a design, type the names in Hebrew, and download a high-resolution PNG and a letter-size PDF. No account.

The product name lives in one file: [`site.config.ts`](site.config.ts).

## Run locally

```bash
npm install
cp .env.example .env.local
# set ADMIN_PASSWORD in .env.local
npm run dev
```

Open http://localhost:3000.

PNG and PDF export uses headless Chrome. The app looks for, in order:

- `PUPPETEER_EXECUTABLE_PATH`
- `/usr/bin/chromium`
- `/usr/local/bin/google-chrome`

On macOS, set `PUPPETEER_EXECUTABLE_PATH` to your Chrome binary.

```bash
npm run typecheck
npm run build
npm start
```

`npm run generate` rewrites `content/templates.json` from `scripts/generate-templates.mjs`. Edit the JSON directly if you only want to change one design. Admin uploads land in `data/custom` and are not overwritten by the script.

## Make a card

1. Choose a simcha in the second header row.
2. Open a design. Load the sample if you want a starting point, then replace the names, parsha, time, hall, and street address.
3. Switch nusach (Chassidish, Ashkenaz, Short), change size and color, and nudge any line up or down.
4. Download PNG or PDF.

Hebrew is set right to left. A line that starts with English, such as a street address, stays left to right.

## Add a design

Sign in at `/admin` with `ADMIN_PASSWORD`. Upload a JSON file shaped like [`content/template.example.json`](content/template.example.json) and, for a photograph, a JPEG, PNG, or WebP with no text in the image. Panel designs can use these presets: `ivory-double`, `parchment`, `torn-slate`, `navy-gold`, `blush-frame`, `emerald-gold`, `plum-gold`.

Contact messages are stored in `data/messages.json` and listed on the admin page.

The same page has a design assistant. It can draft a new card, edit colors and wording, hide a card (with undo), or suggest designs from those customer messages. A draft stays off the public shelves until you press Publish. Permanent delete asks you to confirm. Everything it saves goes under `DATA_DIR` (`studio/` for the desk, `custom/` for published cards).

## Deploy on Railway

The repo includes a `Dockerfile` and `railway.toml`. Railway should use the Dockerfile, not Nixpacks, so Chromium is installed for export.

1. Create a Railway project from this repository.
2. Confirm the builder is Dockerfile.
3. Set `ADMIN_PASSWORD` in the service variables.
4. Optional: set `NEXT_PUBLIC_SITE_URL` to the public URL.
5. Add a volume mounted at `/app/data` and set `DATA_DIR=/app/data` so messages, uploaded templates, and the design assistant survive deploys.
6. For the design assistant on `/admin`, set `AI_API_KEY`. Optional `AI_BASE_URL` (default `https://api.openai.com/v1`) and `AI_MODEL` (default `gpt-4o-mini`). For xAI, use `AI_BASE_URL=https://api.x.ai/v1` and a Grok model name. Optional `AI_IMAGE_MODEL` (for example `dall-e-3`) turns on original background images through the OpenAI-compatible `POST /images/generations` endpoint. Leave it unset and new cards use the built-in panels. With no `AI_API_KEY`, the panel says so and the rest of the site still runs.
7. Generate a domain. The server listens on `0.0.0.0` and Railway's `PORT`.

`PUPPETEER_EXECUTABLE_PATH` is set to `/usr/bin/chromium` in the image.

Screenshots from a local run are in `docs/screenshots` (homepage, a category gallery, the editor, and an exported card).

## Templates

Forty-nine starter designs, at least three in each category:

- It's a Boy: shalom zachor, vach nacht, bris, pidyon haben
- It's a Girl / Kiddush, upsherin, bar mitzvah
- Tenoyim, vort, l'chaim
- Bavarfen (aufruf), wedding, sheva brachos
- Occasions: Chanukah, Purim, yom tov

Background photographs are original generated stills. Formal cards are CSS panels (double rule, parchment, torn paper, navy, blush, emerald, plum).

## Limitations

- Downloads are free. There is no checkout.
- Video invitations are a request through the contact form. The Videos page shows motion studies, not a rendered MP4.
- Wording presets are Hebrew. Any line can be replaced with Yiddish; there is no separate Yiddish nusach.
- Very long custom lines can crowd the card. Reduce that line's size or move it.
- Admin uploads and contact messages live on the server disk. Without a Railway volume they disappear on the next deploy.
- Export needs Chromium. If the binary is missing, the editor still previews and the download returns an error.
