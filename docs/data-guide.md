# Data guide

[The manifest](../data/manifest.json) maps each field in the offline reader to a file in this repository. Keep identifiers as strings. Source numbers are one-based. Array positions for images are zero-based.

| Directory | Contents |
| --- | --- |
| [tree](../data/tree/) | People, aliases, family records, links between household records, totals and coordinates for the Whole tree view |
| [evidence](../data/evidence/) | Numbered source notes, works cited, evidence for people, family proofs and additional dated events |
| [research](../data/research/) | Findings, questions, automated flags, proof discussions, research scope, search log and priorities |
| [catalog](../data/catalog/) | Source records, inherited citation links and attachment references |
| [editorial](../data/editorial/) | Chapters and the original cover reference |
| [map](../data/map/) | Local geography, place references and event associations |
| [images](../data/images/) | Images used in the gallery, linked by filename from the [artifact index](../data/artifacts.json) |

## People and families

A person’s record holds their display name, surname, other names and event rows. An empty array is an anonymous person. Anonymous codes are internal labels and must remain anonymous. Records with the same name can refer to different people.

A family row holds the family ID, two partner slots, children, events and a relationship type. Each child row carries an ID and a relationship designation for each parent slot. Preserve missing slots, multiple unions, repeated placements and the distinctions between kinds of parentage. The tree can show one person in several positions while counting them once.

## Evidence

A numbered note holds a title, citation body, optional URL and a description of the form examined. Each entry in the bibliography points to the corresponding note numbers. Add new notes at the end so older links remain stable.

Each artifact entry records a local image, its source, associated profile, reading, interpretation and the coordinates of the highlighted detail. Preserve the image dimensions when editing a crop. Catalog entries are references to records in the export. A reference alone does not establish that an original was inspected or that a local image exists.

For historical claims and source-specific rights, consult the cited repository and the individual note in the app. Public availability of this archive does not grant additional rights in third-party records.
