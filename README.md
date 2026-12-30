# QUPER

A static studio site with an interactive metallic brown mannequin. The default view is Contact. Work and Studio use hash links, so all three views run on a static file host.

## Layout previews

These design renders show the resting pose. Open the site to try the interactive model.

[Desktop](docs/desktop.png) · [Phone](docs/mobile.png)

<picture>
  <source media="(max-width: 600px)" srcset="docs/mobile.png">
  <img src="docs/desktop.png" alt="QUPER contact page with service options beside a metallic brown portrait">
</picture>

## Run

Open `index.html` or serve the repository root with any static web server. One option is `python3 -m http.server 3000`, then open [localhost](http://localhost:3000). The site has no build step or external runtime dependencies.

## Customize

- Edit the sample copy, projects and service options in `index.html`.
- Replace `hello@quper.example` in the header with your own address before launch. Both the direct email link and the inquiry form use it. The form prepares a draft for the visitor's email app and offers a copy option. It does not store messages or send mail from a server.
- Adjust colors, spacing and responsive rules in `style.css`. The bundled DM Sans typeface is covered by the [SIL Open Font License](fonts/OFL.txt).

## Portrait

The mesh, joint motion and lighting are generated in `sculpture.js`. Horizontal mouse movement turns the head and shoulders, while vertical movement adds a slight tilt. On compact and touch screens the portrait rotates automatically until you take control. Drag horizontally on the model, use the slider with the arrow keys, or toggle automatic rotation. Reduced motion disables passive movement by default.

WebGL draws the mesh with a vertex shader. A software renderer uses the same surface profiles and lighting when WebGL is unavailable. `portrait.png` supplies the first frame and stays visible without JavaScript.

## Verify

Run `node --test tests/portrait.test.cjs` with Node 18 or newer. Run `node tools/render-poster.cjs` on Node 22.2 or newer to regenerate the still after changing the model.

For a browser check, sweep the cursor across the page, drag the portrait on a phone, and try the rotation controls by keyboard. Choose several services, open a brief, edit the selection and copy a draft. Verify the Work and Studio links and the browser Back button.
