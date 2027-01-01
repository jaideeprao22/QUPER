# QUPER

Quantum Unified Patient Evidence Registry. A yearly public list of patient-health studies run on real quantum computers.

[Website](https://quper.jaideeprao.com/) · [Studies](https://quper.jaideeprao.com/studies.html) · [Guidelines](https://quper.jaideeprao.com/guide.html)

GitHub Pages serves the English HTML files on main. Edit the catalog in scripts/catalog.js and page templates in tools. Run `npm run build` and commit the regenerated HTML. Use `npm start` for local preview.

Run `npm test` to validate the catalog and generated pages. Install Playwright with `npm ci` and Chromium with `npx playwright install chromium` to run `npm run test:browser`. Set CHROME_PATH to use an installed Chromium browser and SITE_URL to check the published site.

Study suggestions and corrections go to info@clinoble.com. The site stores bookmarks locally and counts page opens with Cloudflare Web Analytics (scripts/visits.js). It has no submission backend.

[Permanent copy](https://doi.org/10.5281/zenodo.25781900) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

For information only. Go on with the tests and treatment your own doctor advises.
