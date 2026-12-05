# Open-access field epidemiology, 2020 to 2025: which journals, how many a year, and where

A worked example for [Fieldwork](https://github.com/fieldwork-app/fieldwork). It asks five questions of the published
literature, using Fieldwork's own steps, and records where those steps fell short:

1. **Which journals publish open-access field epidemiology?**
2. **How many works a year?**
3. **Where are the institutions of the authors?**
4. **Which countries' authors publish together?**
5. **Who writes together in Eurosurveillance?**

The search: the terms *field epidemiology*, *outbreak investigation* and *field epidemiology training* (any one of
them), open access only, published 2020 to 2025, in OpenAlex, Europe PMC and PubMed Central, every page each source
holds. Run on 1 December 2026.

| Source | Works sent | Of | Requests |
| --- | --- | --- | --- |
| OpenAlex | 20,669 | 20,669 | 104 |
| Europe PMC | 6,763 | 6,763 | 7 |
| PubMed Central | 9,999 | 12,616 | 52 (it gives at most 10,000 IDs for one search) |

**25,634 works** after works found by more than one source were merged by DOI.

## In Fieldwork

`fieldwork-project.json.gz` is the project: one workflow, one search, five branches.

- **Search terms** → **Find literature for each term**, the search as kept (no network when it runs) → **Deduplicate
  records**, *One row per work*: rows sharing a title, case and punctuation set aside, compared on year, journal and
  DOI. Every branch below reads its works from here.
- **Total within groups** by journal (ISSN and name) → **Table**: works in each journal.
- **Total within groups** by year → **Chart**: works each year.
- **Appraise works** (no work decided: every work is *not screened*), with **Literature types** (`data/work-classes.csv`)
  as its classes, one class a work and none given yet → **Table of appraised works**, one row per
  country of a work → **Total within groups** by country → **Join a table to the study area**, the study area
  *The world's countries, for a world map* (Natural Earth 1:50m) → **Map**.
- The same table of countries → two **Shape as a network** steps, members `country` linked by the `work` they share,
  counted fully, one giving the nodes (placed by forces from seed 1) and one the links → **Network**.
- **Table of appraised works**, one row per author of a work → **Relate a column from another table**, each work's
  journal → **Select rows**, Eurosurveillance → two **Shape as a network** steps, an author compared by ORCID, else
  OpenAlex's author ID, else name, linked by the works they share → **Network**.

It is one workflow because a project file holds each workflow's data inline: five workflows would hold the search
five times.

## What it finds

**Journals.** 4,105 journals by ISSN. Most works:

| Works | ISSN | Journal |
| --- | --- | --- |
| 3,456 | 1937-8688 | Pan African Medical Journal |
| 369 | 3088-2311 | Weekly Epidemiological Surveillance Report, Thailand (named in Thai by OpenAlex) |
| 367 | 1932-6203 | PLoS ONE |
| 353 | 1664-302X | Frontiers in Microbiology |
| 319 | 1080-6040 | Emerging Infectious Diseases |

2,664 works have no ISSN: preprint servers (Research Square, medRxiv, bioRxiv), repositories (Zenodo, university
repositories) and books, and 498 with no journal named at all.

**Years.** 3,741 in 2020, 4,792 in 2021, 4,477 in 2022, 3,876 in 2023, 4,089 in 2024, 4,653 in 2025, and 6 dated 2026 by
their sources, kept as given.

**Countries.** 18,222 works name at least one country for an author's institution; 7,412 name none. 195 countries are
named, and all 195 join to the world's countries, 197 of 248 units carrying a value. Six join only because of changes
made to Natural Earth's countries for this map (2026-12-04): French Guiana (GF, 75 authorships), Réunion (RE, 47),
Guadeloupe (GP, 23) and Martinique (MQ, 5), which Natural Earth draws within France, are split off as units of their own;
Gibraltar (GI, 2), which it does not draw at 1:50m, is geoBoundaries' outline; and Kosovo (XK, 23) has XKX, geoBoundaries'
code, with XK, OpenAlex's, in Fieldwork's table. A work with authors in three countries counts
once in each.

**Countries publishing together.** 195 countries and 5,129 links: two countries are linked when a work has authors'
institutions in both, and a link's weight is the number of such works. Six connected groups: 190 countries in one, and
5 with no link, named only on works with no other country. Most linked: the United States (170 countries), the United
Kingdom (153), France (149), Germany (133), Brazil (130). Where a country sits in the drawing, and how far apart two
sit, mean nothing a reader can measure; and the network says who publishes this topic together, not where the disease
is.

**Who writes together in Eurosurveillance.** 2,469 authors and 25,994 links from 239 works: 57 connected groups, the
largest of 1,803 authors, and 3 authors with no link. 1,419 authors are compared by ORCID and 1,050 by name. One
journal, not the whole search: the search's 130,969 authors would take hours to lay out in a browser (measured on
4,000 to 8,000 authors, 2026-12-05). Select rows names another journal.

**Works that may be one work.** No DOI and no work key repeats, but 484 pairs of works share a title once case and
punctuation are set aside: a preprint and its article, the versions of one preprint, a work found with a DOI and
without, and works that only share a title, as peer review reports do. None is merged: each waits under **Review
pairs** in *One row per work*, for the reader to decide and to choose the row that stays. 53 works came with no title
and are not compared. Until they are decided, every count here includes both works of a pair.

**Literature types.** `data/work-classes.csv` holds 19 classes: the study designs as appraisal tools and EQUATOR's
reporting guidelines name them, and the kinds of article that are not studies (after Fieldwork's experiment 232). No
work is classed: classing is the reader's, in Appraise works' Configure….

**The outlines are drawn for a map of the world, never measured from.** Until 2026-12-04 the map used geoBoundaries'
233 countries, 1.75 million vertices, which hung Edge when the study area was opened; Natural Earth's, with the changes, are 248 and 98,022
(Fieldwork's experiment 52).

## Where Fieldwork fell short, and what was done

Found by building this example, each fixed in Fieldwork 0.210 with a test that failed first:

| Found | Done |
| --- | --- |
| Each source's first page only: 186 works, ranked by relevance | Every page read |
| A journal by its name, spelled two ways | By ISSN; a work with no ISSN takes the ISSN of the one journal in the search with its name (PubMed Central gives none: the Pan African Medical Journal was two journals) |
| Three authors kept, no institutions or countries | Every author, with ORCID, institutions and countries, as the source gave them |
| A count said as *rows* and *value* | Said as *works* |
| No world boundaries to join to | The world's countries, held in the boundaries repository |
| Countries given as two-letter codes, boundaries as three | Joined by either code |
| 23 of 233 countries refused as a study area (the antimeridian, Antarctica, simplified rings) | An outline taken as published is kept as published |
| A search of every page could not be saved on the device | Kept in the device's payload store |

Found on 2026-12-05, each fixed in Fieldwork 0.216 with a test that failed first:

| Found | Done |
| --- | --- |
| Deduplicate records matched a table's rows exactly as written, so one title written two ways was two | Matched setting aside case and punctuation, if chosen |
| Rows with no title were taken for one title: 53 works, 1,378 pairs | A row with nothing to match on is not compared, and is counted |
| A missing title was written "(no title)" | Left empty, in searches kept before too |

## Files

| File | What it is |
| --- | --- |
| `fieldwork-project.json.gz` | The Fieldwork project |
| `data/terms.csv` | The search terms |
| `data/search.json.gz` | The search as Fieldwork kept it, abstracts removed |
| `data/work-classes.csv` | The literature types Appraise works offers as classes |
| `scripts/search.mjs` | Runs the search with Fieldwork's own search (an OpenAlex key needed) |
| `scripts/build_project.mjs` | Builds the project with Fieldwork's own modules and runs it before writing |
| `provenance.json` | What was run, when, and with which versions |

## What this does not establish

A work found matched the words; nobody has read it. The counts are of what three sources held on 1 December 2026, and
PubMed Central's last 2,617 works were not read. A country is an author's institution's country, not the study's
setting. Nothing here ranks journals by quality.

## Licence and credit

See `LICENSE-data`. OpenAlex's data is CC0; Europe PMC's and PubMed Central's records keep their services' terms;
abstracts were removed; the world's countries are Natural Earth's, public domain,
but Gibraltar, geoBoundaries', CC BY 4.0.
