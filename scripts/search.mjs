// THE SEARCH, run once with Fieldwork's own search, as Configure… runs it: the three terms, open access only, 2020 to
// 2025, OpenAlex, Europe PMC and PubMed Central, every page each source holds.
//
// node scripts/search.mjs <a Fieldwork checkout, built> <a file holding an OpenAlex API key>
//
// The key travels in a header and is not written anywhere. Abstracts are removed before the search is saved: they are
// their publishers' text, and the example needs none of them. How many were removed is kept with the search.
import {readFileSync, writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import {join, dirname} from 'node:path';

const [fieldwork, keyFile] = process.argv.slice(2);
if (!fieldwork || !keyFile) throw new Error('Give the path of a built Fieldwork checkout and of a file holding an OpenAlex key.');
const {searchLiterature, termsQuery} = await import(pathToFileURL(join(fieldwork, 'build', 'literature-search.js')).href);
const root = join(dirname(new URL(import.meta.url).pathname), '..');

// The terms as Tabular data keeps them: two key columns and no value.
const lines = readFileSync(join(root, 'data', 'terms.csv'), 'utf8').trim().split('\n').slice(1).map(l => l.split(','));
const terms = {kind: 'data-table', keys: ['concept', 'term'], valueField: '', rows: lines.map(([concept, term]) => ({key: {concept, term}, value: null})),
  rowCount: lines.length, missingValueCount: 0};
const query = {blocks: termsQuery(terms, 'concept', 'term'), openAccessOnly: true, years: {from: 2020, to: 2025}};
const key = readFileSync(keyFile, 'utf8').trim();
const sources = ['openalex', 'europe-pmc', 'pmc'];
let last = 0;
const run = await searchLiterature({query, sources, by: {name: 'Fieldwork worked example'}, keys: {openalex: key},
  fetchJson: async (url, headers) => {
    const r = await fetch(url, {headers: {...headers, Accept: 'application/json', 'User-Agent': 'fieldwork-worked-example'}});
    const retry = Number(r.headers.get('Retry-After'));
    let body = null; try { body = await r.json(); } catch { body = null; }
    return {status: r.status, body, ...(Number.isFinite(retry) && retry > 0 ? {retryAfter: retry} : {})};
  },
  onProgress: p => { if (Date.now() - last > 20000) { last = Date.now(); console.log(`${p.source}: ${p.received} of ${p.reported}`); } }});
let abstracts = 0;
for (const w of run.works) if (w.abstract) { delete w.abstract; abstracts++; }
const kept = {search: run, abstractsRemoved: abstracts};
writeFileSync(join(root, 'data', 'search.json.gz'), gzipSync(JSON.stringify(kept)));
for (const s of run.sources) console.log(s.source, s.outcome, s.received, 'of', s.reported, 'pages', s.pages, s.stopped ?? '');
console.log(`${run.works.length} works; ${abstracts} abstracts removed; ${run.startedAt} to ${run.endedAt}`);
