# QUPER · Quantum Computer Studies Register

Explore a quantum computing tower, search a bilingual sample register, or list a research study. QUPER is a working demonstration. Use fictional data only.

![The QUPER tower at twilight](docs/desktop.jpg)

## Run locally

Use Node.js 20 or newer. The server and page generator use built-in Node modules. The generated HTML, fonts and images are included.

```sh
npm start
```

Open [localhost on port 3000](http://127.0.0.1:3000/). To change the listening address or port, run `npm start -- --host 127.0.0.1 --port 3100`.

## Explore the building

Scroll or swipe to approach the entrance, step through the doors and move between floors. Reverse the scroll at any point. Select **Play tour** to travel automatically, use the right-hand rail to scrub through the building, or open **Floors** to jump directly to a room.

| Stop | Link | Research focus |
| --- | --- | --- |
| 01 | [Research tower](index.html#tower) | Exterior at dusk |
| 02 | [Main entrance](index.html#entrance) | Ground-floor entrance to the lab |
| 03 | [Quantum computer room](index.html#quantum) | Qubit operation and readout |
| 04 | [Processor room](index.html#processor) | Chips and fabrication |
| 05 | [Cooling room](index.html#cooling) | Cryogenic systems |
| 06 | [Photonics lab](index.html#photonics) | Optical devices and measurement |
| 07 | [Control room](index.html#control) | Calibration and software |
| 08 | [Tower crown](index.html#crown) | Registration and replay |

Arrow keys and Page Up or Page Down change stops. Home and End jump to the first and last views. Escape pauses playback or closes the open panel. Reduced-motion mode switches between stops without camera travel. Each research room has a marker for the equipment and a link to the corresponding studies.

![The quantum computer room](docs/lab.jpg)

[View the portrait layout](docs/mobile.jpg)

## Use the register

- Search all 15 example studies by title, terms, author, institution or QUPER ID. Narrow results by topic and status, reorder them and export the filtered set as CSV.
- Open a record for the study summary, keywords, dates, related work and a link to the associated room. Save a bookmark, copy the record link or citation, or download BibTeX.
- Choose **Register a study** and enter sample study details, team, institution and summary. Save a draft if needed. Review the public fields and confirm permission before submission.
- Switch between English and French using the language control. IDs stay consistent in both languages. Researcher-entered text stays in the original language.
- Open **My studies** in the submitting browser to update or withdraw a listing.

![Study register](docs/register.jpg)

## Data and limitations

The examples in `scripts/catalog.js` use fictional researchers and institutions. The artwork depicts an imagined research facility. QUPER does not verify affiliations, review findings or issue official registration identifiers.

With the included server, other visitors to the same instance can read submitted fields immediately. Do not enter private data. Single-process storage uses one JSON file per listing in `.data/studies/`, excluded from Git and the public file routes. Set `QUPER_DATA_DIR` to choose another directory outside the served assets. Use a persistent volume to retain data on an ephemeral host. New records remain until withdrawal or removal by the operator.

An HTTP-only editor cookie lets the submitting browser change its own records. The cookie lasts 30 days from the most recent successful registration or edit. Clearing it removes the ability to manage existing records. Editing checks the record version to prevent one open tab from silently overwriting another. Drafts and bookmarks stay in browser storage.

On a static HTTP host without the API, new records also stay in the current browser. A failed connection to an existing server displays an error. Use the included server for shared records. Before opening a real register to external researchers, add authenticated accounts, recovery, moderation, retention policies, backups and production storage.

## Development

```sh
npm run build
npm test
npm ci
npx playwright install chromium
npm run test:browser
```

Set `CHROME_PATH` to use an existing compatible Chromium executable. Both test suites use temporary data directories and isolated ports.

- Edit the templates in `tools/`, run `npm run build` and commit the updated HTML with the source. The generator builds seven pages in each language. `npm run dev` builds once and starts the server.
- `scripts/tour.js` maps a continuous scroll position to projected images, a matched opening through the entrance and perspective floor sections. The tour uses local WebP artwork with a separate portrait exterior.
- `scripts/catalog.js` holds the reference records, bilingual vocabulary and shared validation. `server.mjs` serves public files and the JSON API at `/api/studies`. The client combines new listings with the example catalog.
- The original QUPER imagery is stored in `assets/images/`. The Playfair Display and Montserrat font files are bundled with their licenses under `assets/fonts/`.

The previous alpine website is preserved on the [archive/alpine-residences branch](https://github.com/jaideeprao22/QUPER/tree/archive/alpine-residences).
