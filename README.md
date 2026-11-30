# Andrei Dronov | Portfolio

A multilingual portfolio covering web development, technical work, and independent music as KLAYM. The site uses HTML, CSS, and vanilla JavaScript. English is the default language, with Russian and Georgian translations. The project filter and audio player run in the browser, and audio starts only after user interaction.

## Local preview

Serve the repository root with a static HTTP server, such as VS Code Live Server, and open the preview URL it provides. If Python 3 is available, you can also run:

```sh
python -m http.server 8000
```

Then open <http://localhost:8000/>. There are no packages to install or build commands to run.

## Project structure

| Path | Purpose |
| --- | --- |
| `index.html` | Portfolio content, English interface, and page metadata |
| `style.css` | Responsive layout, visual styles, and reduced-motion rules |
| `translations.js` | Interface translations, accessible labels, and status messages |
| `script.js` | Navigation, language preference, filters, player, and contact actions |
| `assets/images/` | Site images and retained source artwork |
| `assets/audio/` | Optimized MP3 and original WAV used as a fallback |
| `assets/resume/` | Optional résumé location. The résumé link is currently disabled. |

## Maintaining the site

- Keep local asset URLs relative to the page and match filename casing exactly. This allows the site to load under a GitHub Pages repository path.
- When changing interface copy, update the English markup or translation entry and the matching Russian and Georgian entries, including accessible names and live messages.
- Keep demonstration projects and developing skills clearly labeled. Preserve source media when replacing optimized copies.
- To enable a résumé, add a public PDF under `assets/resume/` and set `config.resume` in `script.js` to its relative URL.

## GitHub Pages

1. Put the site files at the root of the branch selected for publishing.
2. In the repository, open **Settings → Pages**. Select **Deploy from a branch**, choose the branch and **/ (root)**, then save.
3. After deployment, open the URL shown in Pages settings. Confirm that the site loads at its repository path, including its images and audio.

The root `.nojekyll` file tells GitHub Pages to serve the static files without Jekyll processing. See the [GitHub Pages publishing source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Release checks

Check the layout at 360, 390, 768, 1024, and 1440 CSS pixels. Verify keyboard navigation, saved language after reload, project filters, player playback and sliders, and reduced-motion behavior. Open the public project and contact links from the deployed page.
