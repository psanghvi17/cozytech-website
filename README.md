# CozyTech website

The site at https://cozytech.co.in. Plain HTML, CSS and JavaScript with no build step, served by GitHub Pages from the root of `main`. Pushing to `main` publishes.

## Run it locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Files

| File | What it is |
| --- | --- |
| `index.html` | All page content, including the house illustration (inline SVG) |
| `styles.css` | Styles. Day and night colours are the variables at the top |
| `script.js` | Theme cord, menu, the five project demos, contact form |
| `404.html` | Not-found page |
| `fonts/` | Gabarito and Figtree, self-hosted (both SIL Open Font License) |
| `og-image.png` | Preview image when the site is shared. Retake it if the hero changes |

## Contact form

Two settings at the top of `script.js` decide what the form does. The first one filled in wins.

| Setting | Effect |
| --- | --- |
| `FORM_ENDPOINT` | Sends straight from the page through a form service that accepts JSON, such as Formspree |
| `CONTACT_EMAIL` | Shows the address and opens the visitor's email app |
| Both empty (now) | Copies the message and points to LinkedIn and thepranay.com |

`hello@cozytech.co.in` is not shown because the domain has no MX records, so it cannot receive mail. Once it can, set `CONTACT_EMAIL`.

## Adding a project

1. Add an `<article class="job" id="...">` in the work section of `index.html`.
2. To give it a window in the house, copy one of the `<a class="win">` groups in the SVG and point its `href` at the new id. The drawing inside `<g id="room-...">` is reused at the top of the project.

Demo data in `script.js` is invented. Keep real client data out of it.
