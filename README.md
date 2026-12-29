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
holds. Run on 1 December 2026, and again on 6 December 2026 (UTC) to carry each work's venue type and work type;
the figures here are from the second run.

| Source | Works sent | Of | Requests |
| --- | --- | --- | --- |
| OpenAlex | 20,745 | 20,745 | 104 |
| Europe PMC | 6,753 | 6,753 | 7 |
| PubMed Central | 9,999 | 12,627 | 52 (it gives at most 10,000 IDs for one search) |

**25,749 works** after works found by more than one source were merged by DOI.

## In Fieldwork

`fieldwork-project.json.gz` is the project: one workflow, one search, five branches.

- **Search terms** → **Find literature for each term**, the search as kept (no network when it runs) → **Deduplicate
  records**, *One row per work*: rows sharing a title, case and punctuation set aside, compared on year, journal and
  DOI. Every branch below reads its works from here.
- **Total within groups** by venue type, work type and journal (ISSN and name) → **Table**: works in each venue.
- **Total within groups** by year → **Chart**: works each year.
- **Appraise works**, with **Literature types** (`data/work-classes.csv`) as its classes, one class a work; six works
  decided and classed to show how, the rest *not screened* → **Table of appraised works**, one row per
  country of a work → **Total within groups** by country → **Join a table to the study area**, the study area
  *The world's countries, for a world map* (Natural Earth 1:50m) → **Map**.
- The same table of countries → two **Shape as a network** steps, members `country` linked by the `work` they share,
  counted fully, one giving the nodes (placed by forces from seed 1) and one the links → **Network**.
- **Table of appraised works**, one row per author of a work → **Relate a column from another table**, each work's
  journal → **Select rows**, Eurosurveillance → two **Shape as a network** steps, an author compared by ORCID, else
  OpenAlex's author ID, else name, linked by the works they share → **Network**.
- **Apply ruleset** (*Country named in title*, 35 major field epidemiology countries matched in `title`, order-independent so multi-country titles remain unassigned) → **Total within groups** by `title_country` → **Table** and **Join a table to the study area** (*The world's countries*) → **Map** (*Works by country named in the title*).
- **World Bank income group and GDP per capita** (`data/world-bank-income-gdp.csv`, 217 economies, CC BY 4.0) related to institutional country counts, title-named country counts, and paired first/last authors (`Select rows` on `role = first` and `role = last` from `Authors of works`) → **Total within groups** → two **Charts** (*Author-institution country-works by World Bank income group* and *Title-named setting works by World Bank income group*) and a **Heat map** (*First author × Last (senior) author World Bank income group*), each with explicit unmatched-row **Decisions**.
- **Table of appraised works**, one row per decision → **Table**; one row per class of a work → **Table**; and PRISMA 2020 screening flow counts (`flow`) → **Chart** (`flow`, titled *PRISMA 2020 screening flow (6 appraised; 25,743 awaiting review)*).
- **Writing towards:** `Bibliometric review` (`bibliometric-review`) and `Story map` (`story-map`, 8 chapters contrasting institutional geography, title-named settings, World Bank income groups, and first/last author GDP classes).

It is one workflow because a project file holds each workflow's data inline: five workflows would hold the search
five times.

## What it finds

**Journals.** 4,112 journals by ISSN. Most works:

| Works | ISSN | Journal |
| --- | --- | --- |
| 3,452 | 1937-8688 | Pan African Medical Journal |
| 369 | 3088-2311 | Weekly Epidemiological Surveillance Report, Thailand (named in Thai by OpenAlex) |
| 367 | 1932-6203 | PLoS ONE |
| 353 | 1664-302X | Frontiers in Microbiology |
| 320 | 1080-6040 | Emerging Infectious Diseases |

2,684 works have no ISSN. **Works in each venue** gives them with the rest, by the types their sources state: OpenAlex
calls the venue of 581 a repository and the work a preprint, of 562 a repository and a dissertation, of 440 a
repository and an article (Zenodo among them), and of 177 an ebook platform and a book chapter; Europe PMC calls 239 a
preprint and names their server. Most works with no ISSN: Research Square 330, medRxiv 288, Zenodo 153, ScholarWorks at
Western Michigan University 138, bioRxiv 75. 251 name no venue at all, and 40 have neither a venue type nor a work
type. 23 journal articles OpenAlex placed in a repository take their journal from another location.

Over the whole search, 2,610 works found by PubMed Central alone have no type: its summaries are not read for one.
Europe PMC's types are its lists of publication types as written, such as *research-article; Journal Article*, so the
table has 178 pairs of types, and Europe PMC's and OpenAlex's words for one kind of work are different rows.

**Years.** 3,728 in 2020, 4,810 in 2021, 4,492 in 2022, 3,901 in 2023, 4,109 in 2024, 4,703 in 2025, and 6 dated 2026 by
their sources, kept as given.

**Countries.** 18,326 works name at least one country for an author's institution; 7,423 name none. 195 countries are
named, and all 195 join to the world's countries, 197 of 248 units carrying a value. Six join only because of changes
made to Natural Earth's countries for this map (2026-12-04): French Guiana (GF, 75 authorships), Réunion (RE, 47),
Guadeloupe (GP, 23) and Martinique (MQ, 5), which Natural Earth draws within France, are split off as units of their own;
Gibraltar (GI, 2), which it does not draw at 1:50m, is geoBoundaries' outline; and Kosovo (XK, 22) has XKX, geoBoundaries'
code, with XK, OpenAlex's, in Fieldwork's table. A work with authors in three countries counts
once in each.

**Countries named in titles vs. institutional countries, by World Bank income group.** Every institutional country
code in the search comes from an OpenAlex ROR-matched institution (18,326 of 18,326 works; 190,573 of 190,573
institution entries; 0 without a ROR ID), so ROR coverage bias against FETPs and local ministries of health contributes
alongside funding concentration. Joining World Bank economy income classifications and GDP per capita
(`data/world-bank-income-gdp.csv`, `NY.GDP.PCAP.CD`, 217 economies, CC BY 4.0) quantifies the divergence without
needing two maps:

| World Bank income group | Institutional country-works (n = 29,549) | Share | Title-named setting works (35 countries, n = 6,654) | Share |
| --- | ---: | ---: | ---: | ---: |
| High income | 17,801 | 60.2% | 1,356 | 20.4% |
| Upper middle income | 5,646 | 19.1% | 1,443 | 21.7% |
| Lower middle income | 4,326 | 14.6% | 2,796 | 42.0% |
| Low income | 1,588 | 5.4% | 1,059 | 15.9% |
| Not classified by World Bank | 188 | 0.6% | 0 | 0.0% |

Applying the auditable 35-country `title` ruleset unambiguously matches **6,654 works** to a single country (92 titles
name two or more and are left unassigned; 19,003 name none), shifting the top countries from US (4,647), UK (2,008),
China (1,528), and India (1,019) by author institution to **Nigeria (838)**, **China (656)**, **Ethiopia (529)**,
**India (442)**, **United States (258)**, **Ghana (240)**, **Kenya (229)**, **Pakistan (228)**, **Uganda (218)**,
**South Africa (216)**, and **United Kingdom (206)** by title mention.

**First author × Last (senior) author World Bank income group.** Pairing each work's `first` and `last` author by
their ROR-matched World Bank income group across **13,332** multi-author works (excluding 1,431 where either author
carries multi-country affiliations) yields a **2.7 : 1** North–South senior-author asymmetry: **450** works pair a
Low- or Middle-income first author with a High-income senior author (69 Low→High, 185 Lower-middle→High, 196
Upper-middle→High) versus **167** in the reverse direction (22 High→Low, 68 High→Lower-middle, 77 High→Upper-middle),
while High→High accounts for **7,735** works (58.0%) versus **452** Low→Low (3.4%).

**Countries publishing together.** 195 countries and 5,130 links: two countries are linked when a work has authors'
institutions in both, and a link's weight is the number of such works. Six connected groups: 190 countries in one, and
5 with no link, named only on works with no other country. Most linked: the United States (170 countries), the United
Kingdom (153), France (148), Germany (133), Brazil and Switzerland (130 each). Where a country sits in the drawing, and how far apart two
sit, mean nothing a reader can measure; and the network says who publishes this topic together, not where the disease
is.

**Who writes together in Eurosurveillance.** 2,472 authors and 26,007 links from 239 works: 58 connected groups, the
largest of 1,793 authors, and 3 authors with no link. 1,425 authors are compared by ORCID, 589 by OpenAlex's author ID
and 458 by name. One journal, not the whole search: the search's 131,329 authors would take hours to lay out in a browser (measured on
4,000 to 8,000 authors, 2026-12-05). Select rows names another journal.

**Works that may be one work.** No DOI and no work key repeats, but 528 pairs of works share a title once case and
punctuation are set aside: a preprint and its article, the versions of one preprint, a work found with a DOI and
without, and works that only share a title, as peer review reports do. None is merged: each waits under **Review
pairs** in *One row per work*, for the reader to decide and to choose the row that stays. 53 works came with no title
and are not compared. Until they are decided, every count here includes both works of a pair.

**Literature types.** `data/work-classes.csv` holds 19 classes: the study designs as appraisal tools and EQUATOR's
reporting guidelines name them, and the kinds of article that are not studies (after Fieldwork's experiment 232). Six
works are decided on their title and abstract and given one type each, as *Fieldwork worked example*, to show how: an
outbreak investigation in Yemen with a case-control study is an *Outbreak report*, since the step takes one type a work;
an evaluation of FETP-Frontline in Ethiopia a *Programme evaluation*; a systematic review of measles contact tracing, a
qualitative study of how FETP residents learn, and an evaluation of HIV surveillance in Western Area Urban, Sierra Leone,
each its own type. A hydroxychloroquine trial is excluded: a treatment trial, not field epidemiology. The rest is the
reader's, in Appraise works' Configure….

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

Found on 2026-12-01, done in Fieldwork 0.217 with a test that failed first:

| Found | Done |
| --- | --- |
| 2,593 works in one blank row of the journal table: no ISSN, and nothing to say what they were | Each work's venue type and work type, as its source states them; one table with the types first |
| 38 journal articles counted under "PubMed Central", OpenAlex's repository | The journal taken from another of the work's locations |

## Files

| File | What it is |
| --- | --- |
| `fieldwork-project.json.gz` | The Fieldwork project |
| `data/terms.csv` | The search terms |
| `data/search.json.gz` | The search as Fieldwork kept it, abstracts removed |
| `data/work-classes.csv` | The literature types Appraise works offers as classes |
| `data/world-bank-income-gdp.csv` | World Bank economy income groups and GDP per capita (`NY.GDP.PCAP.CD`, 217 economies, CC BY 4.0) |
| `scripts/search.mjs` | Runs the search with Fieldwork's own search (an OpenAlex key needed) |
| `scripts/build_project.mjs` | Builds the project with Fieldwork's own modules and runs it before writing |
| `provenance.json` | What was run, when, and with which versions |

## What this does not establish

A work found matched the words; nobody has read it. The counts are of what three sources held on 6 December 2026 (UTC),
and PubMed Central's last 2,628 works were not read. A country is an author's institution's country, not the study's
setting. Nothing here ranks journals by quality.

## Licence and credit

See `LICENSE-data`. OpenAlex's data is CC0; Europe PMC's and PubMed Central's records keep their services' terms;
abstracts were removed; the world's countries are Natural Earth's, public domain,
but Gibraltar, geoBoundaries', CC BY 4.0.
