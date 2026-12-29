# Building and checking the archive

Run commands at the repository root. The published reader is a single offline file. Building and checking it requires Python 3.9 or later. The layout test also uses Node.js 18 or later. All scripts use standard libraries.

## Build

```sh
python3 scripts/build.py
```

Open `build/ong-family-history.html` in a browser. The builder reads the manifest, embeds images, joins the templates, CSS and JavaScript, and escapes the embedded JSON. It writes only to the ignored build directory. No Ancestry account, export, secret or network connection is needed.

The [navigation](../src/html/nav.html) and [tree controls](../src/html/tools.html) are included by the main [template](../src/html/template.html). The order in [build.py](../scripts/build.py) matters because the browser scripts share the same scope.

## Checks for the December 29 edition

```sh
python3 tests/verify.py
node tests/layout.js
python3 tests/browser.py
```

1. The Python check verifies file digests, rebuilds the reader, compares it byte for byte with the dated edition and checks anonymous profiles, relationships, positions, notes and image references. It also compares the evidence with the previous Whole Tree edition.
2. The layout check independently follows recorded families, then checks placements and lines for every possible center. Use `node tests/layout.js --quick` for a smaller sample.
3. Open the generated `build/layouts.html`, `build/breakpoints.html` and `build/extended.html` in a browser. Each frame should report PASS. The tests cover narrow and wide screens, both generation settings, zoom, Back, search, navigation, citations and local images. Inspect `build/print.html` for family groups and page breaks.

The full acceptance walk-through is in the [specification](product-specification.md). Check touch interaction and actual print output separately when releasing on a new device. The code checks anonymous placeholders. An authorized family historian must also review names, free text, images and document metadata locally before publishing changes.

## Prepare another edition

1. Review the proposed changes against the last published edition. Keep uncertain links in the research notes. Preserve existing IDs and citation numbers.
2. Edit the source and filtered records, build locally and inspect the result. Keep raw records and the private identity list outside this checkout.
3. Add the reviewed HTML to a new dated directory under `editions/`. Keep earlier editions intact. Place the matching review in `reviews/` after checking every page.
4. Update the release table, edition-specific checks and SHA-256 list. Compare the new release with the preceding one and explain any changes to the evidence, totals or privacy coverage.
5. Inspect the staged files and rerun the tests before committing. Never commit a raw export, full research cache, account credentials or living person’s identity.

The December releases here are public copies. Their edition labels and review headers reflect public distribution. The family data, evidence, citations and chapter text match the corresponding local publications.
