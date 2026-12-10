# Research notes

Looked at public pages and one gallery walkthrough before designing Simcha Studio. Nothing below was copied: no logos, no template art, no product names, no wording, no prices.

## What I looked at

- simchacard.com homepage, and a scroll through the It's a Boy gallery (video supplied by the owner, used only as style reference).
- balsimcha.com studio and a shalom zachor design page, plus their public comparison of occasion coverage.
- jewishinvite.com category pages (bar mitzvah, shalom zachar).
- koshergraphics.com template library overview.

## Patterns worth keeping

- Two navigation rows. A top row for the studio (simchas, occasions, videos, contact, free cards) and a second row of the simchas people actually send: It's a Boy, a girl / kiddush, upsherin, bar mitzvah, tenoyim / vort, bavarfen, wedding, sheva brachos.
- It's a Boy opens to shalom zachor, vach nacht, bris, and pidyon haben. Tenoyim opens to tenoyim, vort, and l'chaim.
- A light gallery of portrait thumbnails. Filters for the sub-occasion, not a wall of unrelated graphics.
- The job is short: pick a design, type names / parsha / time / address, see the card update, download it. No account.
- Wording is already on the card in Hebrew. Every line stays editable, including the small ones.
- Popular looks: dark photograph with gold or white type, a white or ivory center with a double rule, torn paper on slate, parchment, and watercolor florals for girls and weddings.
- Imagery people expect: beer and arbes for a shalom zachor, a real chanukiah (eight branches plus the shamash), kippah and tzitzis, tefillin and a siddur, a chuppah or flowers, wine and cake for a l'chaim.
- Free cards, a contact path, and video invitations live as their own destinations. Video here is a request, not a copied clip.

## What this studio does differently

- The name lives in `site.config.ts`.
- Backgrounds are original generated stills or CSS panels. None of them contain text.
- Default Hebrew is written for this project, with three nuschaot: chassidish, ashkenaz, and short.
- Export is a high-resolution PNG and a letter-size PDF, rendered in headless Chrome so Hebrew shaping is the same as the preview.
- New designs are JSON. An admin page can add a background and a template without a code change.
