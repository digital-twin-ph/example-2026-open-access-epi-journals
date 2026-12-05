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
  // Which journals publish it?
  const journals = {type: 'group_table', id: id('group_table'), x: 640, y: 40, params: {label: 'Works in each journal', by: ['issn', 'journal'], aggregate: 'count'}};
  const journalsOut = {type: 'table_output', id: id('table_output'), x: 940, y: 40, params: {label: 'Works in each journal'}};
  // How many a year?
  const years = {type: 'group_table', id: id('group_table'), x: 640, y: 300, params: {label: 'Works each year', by: ['year'], aggregate: 'count'}};
  const chart = {type: 'chart_output', id: id('chart_output'), x: 940, y: 300, params: {label: 'Works each year', chartTitle: 'Open-access field epidemiology, works each year'}};
  // Where are its authors' institutions?
  const appraise = {type: 'appraise_works', id: id('appraise_works'), x: 640, y: 560, params: {label: 'Appraise works'}};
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
  workflows.push(workflow(1, 'Which journals publish open-access field epidemiology, how many works a year, and where are their authors?', [t, lit, journals, journalsOut, years, chart,
    appraise, countries, byCountry, area, join, map, nodes, links, network],
    [e, edge(lit.id, journals.id, 'records'), edge(journals.id, journalsOut.id, 'table'), edge(lit.id, years.id, 'records'), edge(years.id, chart.id, 'records'),
     edge(lit.id, appraise.id, 'works'), edge(appraise.id, countries.id, 'works'), edge(countries.id, byCountry.id, 'records'),
     edge(byCountry.id, join.id, 'records'), edge(area.id, join.id, 'area'), edge(join.id, map.id, 'polygons'),
     edge(countries.id, nodes.id, 'records'), edge(countries.id, links.id, 'records'), edge(nodes.id, network.id, 'nodes'), edge(links.id, network.id, 'links')]));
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
  for (const r of run.receipts) if (r.method && /group_table|join_table|appraise|appraised|shape_table/.test(r.nodeId)) console.log(`  ${r.nodeId}: ${r.method.slice(0, 300)}`);
}
const text = JSON.stringify(bundle);
writeFileSync(join(root, 'fieldwork-project.json.gz'), gzipSync(text));
console.log(`wrote fieldwork-project.json.gz: ${workflows.length} workflows, ${(text.length / 1e6).toFixed(1)} MB as JSON; boundaries at ${HELD.commit.slice(0, 7)}; `
  + `${units.length} countries, ${vertices.toLocaleString('en')} vertices`);
