# Ong Family History

[**Download the current family archive**](https://github.com/jfinleyong/ong-family-history/raw/refs/heads/main/editions/2026-12-29/ong-family-history.html) · [Historian’s review](reviews/historian-2026-12-29.pdf) · [All editions](#editions)

Save the HTML file, then open it in a browser. If GitHub shows a file preview or a size warning, use **Download raw file** on the [archive file page](editions/2026-12-29/ong-family-history.html). The family tree, stories, map, citations and 67 images work offline. Following a link to an outside collection requires internet access.

## Explore the archive

Start with John Doyle Ong. Select a person to read their records without moving the tree. Use **Center tree here** to follow that person’s branch, or **Change person** to find someone else. The **1 above · 1 below** control lets you choose up to 20 generations on each side. Set either side to zero to hide it. **Fit** brings the entire chart back into view.

| Destination | What to look for |
| --- | --- |
| Tree | Individual branches, an ancestor fan and an overview of all 8,836 profiles |
| Artifacts | Document images, highlighted details, transcriptions and interpretations |
| Timeline | Illustrated episodes and a searchable list of events |
| Map | Places connected to records, with uncertain locations kept in the list |
| Register | Names, aliases, dates, family connections and evidence |
| Archive → Research | 23 stories, discoveries, family evidence, tree checks and research notes |
| Archive → Bibliography | Works cited, 316 numbered notes and the source catalog |

## Editions

| Date | Reader | Research |
| --- | --- | --- |
| 29 Dec 2026 | [Family Archive](editions/2026-12-29/ong-family-history.html) · combined generations and flexible zoom | [Historian’s review](reviews/historian-2026-12-29.pdf) |
| 28 Dec 2026 | [Whole tree](editions/2026-12-28/whole-tree.html) · [Second edition](editions/2026-12-28/second-edition.html) · [First edition](editions/2026-12-28/first-edition.html) | [Historian’s review](reviews/historian-2026-12-28.pdf) |

The current edition contains 8,361 starting profiles and 475 additions, including an unnamed child. It records 2,535 family groups and 15,172 distinct relationships. Source notes 1 and 2 explain the counts. The December 29 update changed how readers explore the material. Its evidence is the same as the December 28 Whole Tree edition.

## Evidence and privacy

**Tree only — unverified** identifies inherited claims that still need independent evidence. The reviews distinguish individually studied cases from automated checks. A flag marks a question for the family historian to investigate.

The published data keeps 1,956 private profiles anonymous. The original GEDCOM, identity mapping, DNA, unfiltered research files and account credentials are excluded. Please keep personal details about living people out of GitHub issues, commits and screenshots. Ancestry.com remains strictly read-only.

## Maintain the project

- [Source](src/) contains the HTML templates, styles and JavaScript.
- [Data](data/) contains the privacy-filtered records, images, transcriptions, stories and sources. The [data guide](docs/data-guide.md) explains how they connect.
- [Build and test](docs/development.md) describes the offline workflow and release checks. [SHA256SUMS](SHA256SUMS) covers the four editions and two reviews.
- [Product specification](docs/product-specification.md), [original brief](docs/original-brief.txt) and [project instructions](AGENTS.md) document the reader experience and research standards.

To rebuild the reader with Python 3.9 or later, run `python3 scripts/build.py`. Open `build/ong-family-history.html`. No package installation or server is required.
