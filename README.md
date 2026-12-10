# Simcha Studio

Print-ready simcha cards for the Orthodox and Chassidish community. Pick a design, type the names in Hebrew, and download a high-resolution PNG, a letter-size PDF, or a vertical video for WhatsApp status. No account.

The product name lives in one file: [`site.config.ts`](site.config.ts).

## Run locally

```bash
npm install
cp .env.example .env.local
# set ADMIN_PASSWORD in .env.local
npm run dev
```

Open http://localhost:3000.

PNG, PDF, and video frames use headless Chrome. The app looks for, in order:

- `PUPPETEER_EXECUTABLE_PATH`
- `/usr/bin/chromium`
- `/usr/local/bin/google-chrome`

On macOS, set `PUPPETEER_EXECUTABLE_PATH` to your Chrome binary. Status videos also need `ffmpeg` and `ffprobe` on your PATH (`FFMPEG_PATH` / `FFPROBE_PATH` override that). The Docker image installs both.

`npm run music` regenerates the three original tracks in `public/music`. See `public/music/LICENSE.md`.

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
4. Download PNG, PDF, or a video for WhatsApp status. The video is a vertical MP4 of this card. The studio picks a track and animation for the simcha (Simcha for a joyful wedding, Niggun when it is calm, Hora for an upbeat bar mitzvah). You can still change them. After a file is ready, Send to WhatsApp shares it from the phone, or opens WhatsApp with a link that lasts seven days.

Hebrew is set right to left. A line that starts with English, such as a street address, stays left to right.

## Add a design

Sign in at `/admin` with `ADMIN_PASSWORD`. Upload a JSON file shaped like [`content/template.example.json`](content/template.example.json) and, for a photograph, a JPEG, PNG, or WebP with no text in the image. Panel designs can use these presets: `ivory-double`, `parchment`, `torn-slate`, `navy-gold`, `blush-frame`, `emerald-gold`, `plum-gold`.

Contact messages are stored in `data/messages.json` and listed on the admin page.

The same page has a design assistant. It can draft a new card, edit colors and wording, hide a card (with undo), or suggest designs from those customer messages. A draft stays off the public shelves until you press Publish. Permanent delete asks you to confirm. Everything it saves goes under `DATA_DIR` (`studio/` for the desk, `custom/` for published cards).

## Deploy on Railway

The repo includes a `Dockerfile` and `railway.toml`. Railway should use the Dockerfile, not Nixpacks, so Chromium and ffmpeg are installed. Chromium renders PNG, PDF, and video frames. ffmpeg encodes the status MP4 (H.264 + AAC).

1. Create a Railway project from this repository.
2. Confirm the builder is Dockerfile.
3. Set `ADMIN_PASSWORD` in the service variables. Optional: set `ADMIN_PATH` to a long unlisted slug so `/admin` is not found.
4. Optional: set `SITE_URL` (or `NEXT_PUBLIC_SITE_URL`) if the public origin is not `https://simcha.autopilotlabs.dev`. Link previews use this origin for absolute `og:image` URLs. Shipped preview JPEGs live in `public/og`. A design published from the desk also gets its own JPEG under the data volume.
5. Add a volume mounted at `/app/data` and set `DATA_DIR=/app/data` so messages, uploaded templates, the design assistant, and those preview JPEGs survive deploys.
6. For the design assistant, set `AI_API_KEY`, `AI_BASE_URL=https://api.x.ai/v1`, `AI_MODEL=grok-4.3`, and `AI_IMAGE_MODEL=grok-imagine-image`. Image generation posts `model` and `prompt` only. With no key, the panel says so and the rest of the site still runs. The public editor helper can change only the open card.
7. Generate a domain. The server listens on `0.0.0.0` and Railway's `PORT`.
8. Give the service at least 1 GB of RAM. A status video keeps one Chromium page and one ffmpeg encode at a time. ffmpeg is on the image PATH. Video files are written under the container temp directory and removed after they expire. They do not need the data volume.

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
- Status videos are about 13–18 seconds, 1080×1920, H.264 + AAC, aimed at WhatsApp status (under 30 seconds). They are a moving version of the card, not a full invitation film. One render runs at a time.
- The bundled tracks (`public/music`) are original synthesized pieces released under CC0. Customers can also upload their own audio. Do not swap in copyrighted recordings.
- Wording presets are Hebrew. Any line can be replaced with Yiddish; there is no separate Yiddish nusach.
- Very long custom lines can crowd the card. Reduce that line's size or move it.
- Admin uploads and contact messages live on the server disk. Without a Railway volume they disappear on the next deploy.
- Export needs Chromium. If the binary is missing, the editor still previews and the download returns an error.
