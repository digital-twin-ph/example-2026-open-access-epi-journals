// THE FIELDWORK PROJECT: open-access field epidemiology, 2020 to 2025, by journal, by year, and by the countries of its
// authors' institutions.
//
// Built with Fieldwork's own modules, as the other worked examples are: the search kept by scripts/search.mjs, the
// world's countries for a world map (Natural Earth 1:50m) as Study area reads them from the boundaries Fieldwork holds, each workflow's inventory by
// syncProjectManifest, and every workflow run headless by executeWorkflow before the file is written.
//
// node scripts/build_project.mjs <a Fieldwork checkout, built> <the boundaries checkout>
import {readFileSync, writeFileSync} from 'node:fs';
import {gunzipSync, gzipSync} from 'node:zlib';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {join, dirname} from 'node:path';

const [fieldwork, boundaries] = process.argv.slice(2);
if (!fieldwork || !boundaries) throw new Error('Give the paths of a built Fieldwork checkout and of the boundaries checkout.');
const from = path => import(pathToFileURL(join(fieldwork, 'build', path)).href);
const root = join(dirname(new URL(import.meta.url).pathname), '..');

// THE WORLD'S COUNTRIES FOR A WORLD MAP, read as the picker reads them: each file at the commit Fieldwork pins, checked by its
// digest. Natural Earth's 1:50m countries since 2026-12-04, for a map drawn and joined by code and never measured from
// (Fieldwork's experiment 52): geoBoundaries' 1.75 million vertices had hung Edge.
globalThis.fetch = async url => {
  const path = String(url).split(/boundaries\/[0-9a-f]{40}\//)[1];
  const commit = String(url).match(/boundaries\/([0-9a-f]{40})\//)[1];
  return new Response(execFileSync('git', ['-C', boundaries, 'show', `${commit}:${path}`], {maxBuffer: 1 << 30}), {status: 200});
};
const {heldWorldMap, HELD} = await from('boundaries-held.js');
const {readUnits, publishedRings} = await from('boundary-source.js');
const {decide, classify, readClasses} = await from('appraise-works.js');
const {validatePublishedGeometry, boundaryFingerprint} = await from('study-area.js');
const {syncProjectManifest} = await from('project-manifest.js');
const {executeWorkflow, validateWorkflow} = await from('core.js');

const {level, shapes} = await heldWorldMap(() => {});
const units = readUnits(level, JSON.parse(shapes));
const parts = [], owners = [];
for (const u of units) { const r = publishedRings(u.geometry); if (r) for (const p of r.parts) { parts.push(p); owners.push(u); } }
const geometry = validatePublishedGeometry({type: 'MultiPolygon', coordinates: parts});
const vertices = parts.reduce((n, rings) => n + rings.reduce((m, r) => m + r.length - 1, 0), 0);
const retrievedAt = '2026-11-30T00:00:00.000Z';
const studyArea = (id, x, y) => ({type: 'study_area', id, x, y, params: {source: 'drawn', label: "The world's countries", selectionMode: 'polygon',
  spatialReference: {datum: 'WGS84', geodeticCRS: 'EPSG:4326', geometryCRS: 'OGC:CRS84', axisOrder: 'longitude-latitude', units: 'degree'},
  geometry, boundary: {boundaryID: level.boundaryID, unitID: units.map(u => u.id).join(' '), unitName: units.map(u => u.name).join(', '),
    source: level.source, licence: level.licence, licenceSource: level.licenceSource, yearRepresented: level.yearRepresented,
    canonical: level.canonical, retrievedFrom: level.geoJsonUrl, retrievedAt, units: owners.map(u => ({id: u.id, name: u.name, code: u.code})),
    vertices, publishedHash: boundaryFingerprint(geometry), cartographic: level.cartographic}}});

// THE SEARCH, as scripts/search.mjs kept it.
const kept = JSON.parse(gunzipSync(readFileSync(join(root, 'data', 'search.json.gz'))));
const search = kept.search;
const lines = readFileSync(join(root, 'data', 'terms.csv'), 'utf8').trim().split('\n').slice(1).map(l => l.split(','));
const terms = {kind: 'data-table', keys: ['concept', 'term'], valueField: 'n', rows: lines.map(([concept, term]) => ({key: {concept, term}, value: null})),
  rowCount: lines.length, missingValueCount: lines.length, source: {filename: 'terms.csv'}};

// THE LITERATURE TYPES A WORK IS CLASSED BY (2026-12-05; the practitioner: "For epidemiology works we can use established
// literature types for the domain"): study designs as the appraisal tools and EQUATOR's reporting guidelines name them,
// and the kinds of article that are not studies, after Fieldwork's experiment 232. A few works are classed and decided
// below, to show how (2026-12-06); the rest is the reader's, in Appraise works' Configure….
const csvRows = text => {
  const rows = [];let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
};
const [classKeys, ...classLines] = csvRows(readFileSync(join(root, 'data', 'work-classes.csv'), 'utf8').trim());
const classTable = {kind: 'data-table', keys: classKeys, valueField: 'n', rows: classLines.map(r => ({key: Object.fromEntries(classKeys.map((k, i) => [k, r[i] ?? ''])), value: null})),
  rowCount: classLines.length, missingValueCount: classLines.length, source: {filename: 'work-classes.csv'}};

const project = 'open-access-epi-journals-2026';
let next = 0;
const id = type => `${type}-${1797000000000 + (next++) * 1000}`;
const edge = (a, b, port) => ({id: `e-${1797000000000 + (next++) * 1000}`, from: a, to: b, port});
const start = () => {
  const t = {type: 'table_input', id: id('table_input'), x: 40, y: 40, params: {label: 'Search terms', keys: ['concept', 'term'], valueField: 'n', data: terms}};
  const lit = {type: 'find_literature_for_terms', id: id('find_literature_for_terms'), x: 340, y: 40, params: {label: 'Open-access field epidemiology, 2020 to 2025',
    conceptColumn: 'concept', termColumn: 'term', sources: ['openalex', 'europe-pmc', 'pmc'], years: {from: 2020, to: 2025}, openAccessOnly: true,
    search: {items: [search]}}};
  return [t, lit, edge(t.id, lit.id, 'terms')];
};
const workflow = (n, name, nodes, edges) => ({key: `${project}/w${n}`, document: {schema: 'fieldwork/workflow/1', name, nodes, edges,
  projectId: project, workflowKey: `${project}/w${n}`}});

// ONE WORKFLOW, three questions, one search: a project file holds each workflow's payloads inline, so three workflows
// would carry the search three times (found 2026-11-30, recorded in Fieldwork's TODO).
const workflows = [];
{
  const [t, lit, e] = start();
  // ONE WORK, ONE ROW (2026-12-05; the practitioner: "maybe there are many duplicates?"). No key or DOI repeats, but 408
  // titles are shared once case and punctuation are set aside: a preprint and its article, a preprint's versions, a work
  // found with a DOI and without, and works that only share a title, as peer review reports do. Rows sharing a title are
  // compared on year, journal and DOI, so none merges by itself: every pair waits for the reader under Review pairs, who
  // decides and chooses the row that stays (the practitioner, 2026-12-05: "Review all 484").
  const dedup = {type: 'deduplicate_records', id: id('deduplicate_records'), x: 340, y: 300, params: {label: 'One row per work', format: 'table',
    blockColumns: ['title'], blockMatch: 'folded', compareColumns: ['year', 'journal', 'doi'], nameMatch: 'exact', decisions: []}};
  // Which journals publish it? One table, the venue's type and the work's type as their sources state them first, so the
  // journals and the rest, preprint servers, repositories and works naming no venue, add up to the search.
  const journals = {type: 'group_table', id: id('group_table'), x: 640, y: 40, params: {label: 'Works in each venue', by: ['venue_type', 'work_type', 'issn', 'journal'], aggregate: 'count'}};
  const journalsOut = {type: 'table_output', id: id('table_output'), x: 940, y: 40, params: {label: 'Works in each venue'}};
  // How many a year?
  const years = {type: 'group_table', id: id('group_table'), x: 640, y: 300, params: {label: 'Works each year', by: ['year'], aggregate: 'count'}};
  const chart = {type: 'chart_output', id: id('chart_output'), x: 940, y: 300, params: {label: 'Works each year', chartTitle: 'Open-access field epidemiology, works each year'}};
  // Where are its authors' institutions?
  const types = {type: 'table_input', id: id('table_input'), x: 340, y: 760, params: {label: 'Literature types', keys: classKeys, valueField: 'n', data: classTable}};
  const appraise = {type: 'appraise_works', id: id('appraise_works'), x: 640, y: 560, params: {label: 'Appraise works', classMode: 'single'}};
  const countries = {type: 'appraised_works_table', id: id('appraised_works_table'), x: 940, y: 560, params: {label: 'Countries of works', mart: 'countries'}};
  const byCountry = {type: 'group_table', id: id('group_table'), x: 1240, y: 560, params: {label: 'Works in each country', by: ['country'], aggregate: 'count'}};
  const area = studyArea(id('study_area'), 1240, 820);
  const join = {type: 'join_table_to_area', id: id('join_table_to_area'), x: 1540, y: 560, params: {label: 'Works on each country', keyField: 'country', normalisation: 'exact'}};
  const map = {type: 'map_output', id: id('map_output'), x: 1840, y: 560, params: {label: 'Works by the countries of their authors’ institutions'}};
  // Which countries' authors publish together? (2026-12-05: the network output added to the example.) The same table of
  // countries of works, shaped as a membership network: two countries linked when a work has authors in both, counted
  // fully; its nodes placed by forces from seed 1, and drawn by Network.
  const shape = {shape: 'membership', member: 'country', group: 'work', counting: 'full'};
  const nodes = {type: 'shape_table_as_network', id: id('shape_table_as_network'), x: 1240, y: 1080, params: {label: 'Countries, linked by shared works', ...shape, gives: 'nodes', layout: 'force', seed: 1}};
  const links = {type: 'shape_table_as_network', id: id('shape_table_as_network'), x: 1240, y: 1300, params: {label: 'Links between countries', ...shape, gives: 'links'}};
  const network = {type: 'network_output', id: id('network_output'), x: 1540, y: 1180, params: {label: 'Countries whose authors publish together'}};
  // Who writes together in Eurosurveillance? (2026-12-05: the author network added.) The authors of works, each work's
  // journal brought from the search, Eurosurveillance's kept, and shaped as a membership network: an author compared by
  // ORCID, else OpenAlex's author ID, else name. One journal and not the whole search: the force layout of all 130,969
  // authors was measured to take hours (Fieldwork's TODO, 2026-12-05), and Select rows names another journal.
  const authors = {type: 'appraised_works_table', id: id('appraised_works_table'), x: 940, y: 1560, params: {label: 'Authors of works', mart: 'authors'}};
  const journalOf = {type: 'relate_table', id: id('relate_table'), x: 1240, y: 1560, params: {label: "Each work's journal", on: 'work', bring: 'journal', several: 'each'}};
  const oneJournal = {type: 'select_rows', id: id('select_rows'), x: 1540, y: 1560, params: {label: 'Eurosurveillance', keyColumn: 'journal', values: ['Eurosurveillance']}};
  const byAuthor = {shape: 'membership', member: 'orcid', thenBy: 'openalex_author', name: 'author', noIdentifier: 'name', group: 'work', counting: 'full'};
  const authorNodes = {type: 'shape_table_as_network', id: id('shape_table_as_network'), x: 1840, y: 1460, params: {label: 'Authors, linked by shared works', ...byAuthor, gives: 'nodes', layout: 'force', seed: 1}};
  const authorLinks = {type: 'shape_table_as_network', id: id('shape_table_as_network'), x: 1840, y: 1680, params: {label: 'Links between authors', ...byAuthor, gives: 'links'}};
  const authorNetwork = {type: 'network_output', id: id('network_output'), x: 2140, y: 1560, params: {label: 'Who writes together in Eurosurveillance'}};
  // A FEW WORKS APPRAISED, TO SHOW HOW (the practitioner, 2026-12-06: "Exercising this means giving a few examples within
  // the worked example"). Six works read on their title and abstract, decided with the review's criteria, and each given
  // ONE literature type: the step takes one class a work, so an outbreak investigation with a case-control study is
  // classed as an outbreak report, which is appraised by the design of its analytic study. A hydroxychloroquine trial is
  // excluded: a treatment trial, not field epidemiology. The rest wait for the reader. Drafted for the practitioner's
  // review, under the example's name.
  const by = {name: 'Fieldwork worked example'}, known = readClasses(classTable).classes;
  const read = [
    ['10.2196/27442', 'include', ['domain', 'setting'], 'outbreak'],
    ['10.1186/s12889-022-13326-2', 'include', ['population', 'setting'], 'programme_evaluation'],
    ['10.1007/s10389-021-01590-2', 'include', ['domain', 'genre'], 'systematic_review'],
    ['10.1186/s12909-025-06982-6', 'include', ['population'], 'qualitative'],
    ['10.4314/sljbr.v15i2.2', 'include', ['domain', 'setting'], 'surveillance'],
    ['10.9778/cmajo.20210069', 'exclude', ['exposure'], 'rct'],
  ];
  let appraisal, minute = 0;
  for (const [work, decision, reasons, cls] of read) {
    if (!search.works.some(w => w.key === work)) throw new Error(`${work} is not in the kept search.`);
    const at = `2026-12-06T12:${String(minute++).padStart(2, '0')}:00.000Z`;
    appraisal = decide(appraisal, {work, stage: 'title-abstract', decision, reasons, ...(decision === 'exclude' ? {words: 'A treatment trial, not field epidemiology.'} : {})}, by, at);
    appraisal = classify(appraisal, {work, classes: [cls]}, by, at, {mode: 'single', known});
  }
  appraise.params.appraisal = appraisal;
  const decisionsTable = {type: 'appraised_works_table', id: id('appraised_works_table'), x: 940, y: 1860, params: {label: 'Decisions on works', mart: 'decisions'}};
  const decisionsOut = {type: 'table_output', id: id('table_output'), x: 1240, y: 1860, params: {label: 'Decisions on works'}};
  const classesTable = {type: 'appraised_works_table', id: id('appraised_works_table'), x: 940, y: 2120, params: {label: 'Literature types of works', mart: 'classes'}};
  const classesOut = {type: 'table_output', id: id('table_output'), x: 1240, y: 2120, params: {label: 'Literature types of works'}};
  workflows.push(workflow(1, 'Which journals publish open-access field epidemiology, how many works a year, and where are their authors?', [t, lit, dedup, journals, journalsOut, years, chart,
    types, appraise, countries, byCountry, area, join, map, nodes, links, network, authors, journalOf, oneJournal, authorNodes, authorLinks, authorNetwork,
    decisionsTable, decisionsOut, classesTable, classesOut],
    [e, edge(lit.id, dedup.id, 'records'), edge(dedup.id, journals.id, 'records'), edge(journals.id, journalsOut.id, 'table'), edge(dedup.id, years.id, 'records'), edge(years.id, chart.id, 'records'),
     edge(dedup.id, appraise.id, 'works'), edge(types.id, appraise.id, 'classes'), edge(appraise.id, countries.id, 'works'), edge(countries.id, byCountry.id, 'records'),
     edge(byCountry.id, join.id, 'records'), edge(area.id, join.id, 'area'), edge(join.id, map.id, 'polygons'),
     edge(countries.id, nodes.id, 'records'), edge(countries.id, links.id, 'records'), edge(nodes.id, network.id, 'nodes'), edge(links.id, network.id, 'links'),
     edge(appraise.id, authors.id, 'works'), edge(authors.id, journalOf.id, 'records'), edge(dedup.id, journalOf.id, 'related'),
     edge(journalOf.id, oneJournal.id, 'records'), edge(oneJournal.id, authorNodes.id, 'records'), edge(oneJournal.id, authorLinks.id, 'records'),
     edge(authorNodes.id, authorNetwork.id, 'nodes'), edge(authorLinks.id, authorNetwork.id, 'links'),
     edge(appraise.id, decisionsTable.id, 'works'), edge(decisionsTable.id, decisionsOut.id, 'table'),
     edge(appraise.id, classesTable.id, 'works'), edge(classesTable.id, classesOut.id, 'table')]));
}

const bundle = {schema: 'fieldwork/project-document/1', exportedAt: new Date().toISOString(), project: {schema: 'fieldwork/project/2', id: project,
  name: 'Open-access field epidemiology, 2020 to 2025', subject: 'Open-access field epidemiology in three sources: which journals, how many a year, '
    + 'and the countries of its authors’ institutions', workflows: workflows.map(w => w.key), createdAt: '2026-11-30T00:00:00.000Z',
  changedAt: new Date().toISOString()}, workflows};

// THE REASONER, STOOD IN FOR as Fieldwork's unit tests do: the study area's readiness, which the browser's N3 reasoner
// concludes from the area's facts. Opened in Fieldwork, the run reasons for itself.
const areas = workflows.flatMap(w => w.document.nodes.filter(n => n.type === 'study_area').map(n => n.id));
const reasoner = async () => areas.map(id => ({subject: `urn:fieldwork:area:${id}`, predicate: 'urn:fieldwork:readyForSpatialAnalysis', object: 'true'}));
for (const w of workflows) {
  syncProjectManifest(w.document, true);
  validateWorkflow(w.document);
  const t0 = Date.now();
  const run = await executeWorkflow(structuredClone(w.document), reasoner);
  const failed = run.unfinished?.length ? run.unfinished.map(u => `${u.nodeId}: ${u.message}`).join('; ') : '';
  if (failed) throw new Error(`${w.document.name}: ${failed}`);
  console.log(`ran in ${Date.now() - t0} ms: ${w.document.name}`);
  for (const r of run.receipts) if (r.method && /deduplicate|group_table|join_table|appraise|appraised|shape_table|relate_table|select_rows/.test(r.nodeId)) console.log(`  ${r.nodeId}: ${r.method.slice(0, 300)}`);
}
const text = JSON.stringify(bundle);
writeFileSync(join(root, 'fieldwork-project.json.gz'), gzipSync(text));
console.log(`wrote fieldwork-project.json.gz: ${workflows.length} workflows, ${(text.length / 1e6).toFixed(1)} MB as JSON; boundaries at ${HELD.commit.slice(0, 7)}; `
  + `${units.length} countries, ${vertices.toLocaleString('en')} vertices`);
