# QUPER

A fictional collection of eighteen private chalets in Verbier, Switzerland. The site includes a nine-stop tour, chalet comparisons, three illustrated floor plans, amenities, an interactive building elevation, a village guide, a gallery and viewing requests. Every page is available in English and French.

<picture>
  <source media="(max-width: 640px)" srcset="docs/mobile.jpg">
  <img alt="QUPER tower under the alpine sky" src="docs/desktop.jpg" width="100%">
</picture>

## Run locally

Use Node.js 20 or newer. The server and page generator use only the Node standard library.

```sh
npm start
```

Open [the English homepage](http://127.0.0.1:3000/) or [the French homepage](http://127.0.0.1:3000/index-fr.html). The server accepts `--host` and `--port` or the `HOST` and `PORT` environment variables.

## Explore

- Scroll, swipe, drag the altitude rail, or use the arrow keys and Page Up / Page Down. Home and End go to the first and last views. Visitors who prefer reduced motion can jump between scenes.
- Choose **Virtual tour** from the menu to play the route. Use the on-screen control to pause or resume at the current stop. Escape also pauses the tour. The round lavender button opens the floor plan selector.
- Use the search button to jump to a page or feature. Save chalets with the bookmark icon and open **My chalets** to find them on the same device. The menu provides these controls on smaller screens.
- The time slider moves through the upper levels. Feature labels link to their related sections. Each floor plan can be enlarged, panned and downloaded as a vector drawing.

## Content and layout

Run `npm run build` after changing the page templates or sample data. The generated HTML and diagrams are checked in for static hosting. Run `npm run dev` to build and start in one command.

| Path | What to edit |
| --- | --- |
| `tools/content.mjs` | Home details, photography captions, tour stops and feature positions |
| `tools/tour.mjs` and `scripts/tour.js` | Landing screen, camera path, floor transitions and playback |
| `tools/navigation.mjs` and `tools/layout.mjs` | Shared header, footer, search and page structure |
| `tools/plans.mjs` | Schematic drawings for The Larch, The Ridge and The Summit |
| `tools/fr.mjs` | French copy and localized routes |
| `tools/schedule.mjs` | Sample viewing times and date range |
| `styles/` and `scripts/` | Browser styles and interactions |

The building, prices, travel details, availability and map are illustrative. The architectural images were generated for QUPER. The tour uses local WebP images with projected door and floor transitions. It does not fetch external video. Playfair Display and Montserrat are served locally with their SIL Open Font License files in `assets/fonts/`.

## Viewing requests

Use fictitious details. The Node server accepts `POST /api/viewings` and validates a preferred date in the next 60 days in the Europe/Zurich time zone. It writes one JSON record per request to `.data/viewings/`, or to `QUPER_DATA_DIR` if set. The directory is excluded from Git and the HTTP server’s list of public paths. The reference shown to the visitor identifies the local record.

The demo sends no email, books no calendar events and makes no claims about availability. A static host without the endpoint offers a downloadable draft. To publish static files, serve only the generated root HTML files and the `assets/`, `styles/` and `scripts/` directories. Keep any request data outside the public directory.

Replace the example contact address and property details, and configure a real booking service and appropriate data handling before accepting real enquiries.

## Checks

```sh
npm run build
npm test
npm ci
npx playwright install chromium
npm run test:browser
```

Set `CHROME_PATH` to an existing Chromium executable to skip the browser download. The tests use temporary directories and local servers. They cover both languages, site links, plans, tour navigation, search, saved chalets, viewing validation and the complete mobile request flow.
