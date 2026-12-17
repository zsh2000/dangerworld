# DangerWorld for Safer Policy

This is a private source snapshot of the published version 3 from December 15, 2026.
Git revision `d2c2e9bd0e8724f4c8a02908d51892f1632247a6` contains the original 36 files under `dist/` and `.openai/`.

## View the site

Extract the entire ZIP and open `dist/index.html` in a browser. Keep the files together.
The site uses relative paths, so you can also serve the contents of `dist/` with any static web server.
For a local preview, run the following command from the folder containing this README.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open <http://127.0.0.1:8000/>. No build step, database or package install is required.

## Edit the source

- `dist/index.html` contains the text, layout, policy results and initial media links.
- `dist/page.js` handles synchronized video playback, policy selection and the scenario gallery.
- `dist/style.css` sets the layout, fonts, colors and responsive behavior.
- `dist/media/` contains the paper, figures, videos, thumbnail images, fonts and font licenses.
- `.openai/hosting.json` identifies the original ChatGPT Site. It is unnecessary for local use.

## Reuse the results

This README and the two CSV exports under `data/` are additions to the snapshot.
The site reads its results directly from the two HTML tables. Changes to the CSV files will not change the page.

- `data/open_loop.csv` contains the standard driving metrics and the 10-, 15- and 20-frame shifts. Overlap values retain their percent signs.
- `data/closed_loop.csv` contains safety score in percentage points and progress. For example, 34.9 means 34.9%.

Each table has before and after rows for six policies. The exports preserve the values and precision displayed on the website. The source repository contains the displayed results and demo media only. It contains no raw training dataset or per-scene evaluation logs.
