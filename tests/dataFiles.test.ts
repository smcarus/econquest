import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import express from 'express';

// The routes write the audit log under DATA_DIR: point it at a scratch folder before they load.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'eq-datafiles-'));
process.env.DATA_DIR = TMP;

const { DATA_FILE_SETS, dataFileSet, dataFileSetForCheck, uploadName } = await import('../src/data/dataFiles');
const { DATA_LICENCES } = await import('../src/data/dataLicences');
const { MENU } = await import('../src/i18n/messages/menu');
const { MENU_ES } = await import('../src/i18n/es/menu');
const { MENU_FR } = await import('../src/i18n/fr/menu');
const { MENU_PT } = await import('../src/i18n/pt/menu');
const { registerDataFileRoutes } = await import('../src/server/routes/dataFiles');
const { FISCAL_RULES_URL } = await import('../src/utils/fiscalRules');
const { INVESTOR_BASE_URL } = await import('../src/utils/investorBase');
const { IRR_PAGE } = await import('../src/utils/fxRegime');
const { DPI_URL } = await import('../src/utils/politicalFeasibility');
const { EMDAT_URL } = await import('../src/utils/disasters');
const { FAO_CPI_URL } = await import('../src/utils/foodPrices');
const { ACLED_AGGREGATED_PAGE } = await import('../src/utils/acledFiles');
const { UCDP_DOWNLOADS_PAGE } = await import('../src/utils/ucdpConflict');
const { fiscalRulesDir } = await import('../src/utils/fiscalRulesStore');
const { investorBaseDir } = await import('../src/utils/investorBaseStore');
const { fxRegimeDir } = await import('../src/utils/fxRegimeStore');
const { dpiDir } = await import('../src/utils/dpiStore');
const { emdatDir } = await import('../src/utils/disasterStore');
const { faoCpiDir } = await import('../src/utils/faoCpiStore');
const { weoVintageDir } = await import('../src/utils/weoVintagesStore');
const { acledDir } = await import('../src/utils/acledFileStore');
const { ucdpDir } = await import('../src/utils/ucdpStore');
const { aiddataDir } = await import('../src/utils/aiddataStore');
const { gdlDir } = await import('../src/server/feeds/regional');
const { phillyDir } = await import('../src/server/feeds/officialForecasts');

test('each dataset points at the folder its reader reads, the address its set-up help gives, and a licence row', () => {
  const readerDir: Record<string, (d: string) => string> = {
    imf_fiscal_rules: fiscalRulesDir,
    imf_investor_base: investorBaseDir,
    irr: fxRegimeDir,
    dpi: dpiDir,
    emdat: emdatDir,
    fao_cpi: faoCpiDir,
    weo_vintages: weoVintageDir,
    acled: acledDir,
    ucdp: ucdpDir,
    aiddata: aiddataDir,
    gdl: gdlDir,
    philly_spf: phillyDir,
  };
  assert.deepEqual(DATA_FILE_SETS.map((s) => s.id).sort(), Object.keys(readerDir).sort());
  for (const s of DATA_FILE_SETS) {
    assert.equal(readerDir[s.id]('/d'), path.join('/d', 'local', s.folder), s.id);
    assert.ok(DATA_LICENCES.some((r) => r.id === s.licence), `${s.id}: licence row ${s.licence}`);
    assert.ok(s.exts.every((e) => /^\.[a-z]+$/.test(e)), s.id);
  }
  const url = (id: string) => dataFileSet(id)!.url;
  assert.equal(url('imf_fiscal_rules'), FISCAL_RULES_URL);
  assert.equal(url('imf_investor_base'), INVESTOR_BASE_URL);
  assert.equal(url('irr'), IRR_PAGE);
  assert.equal(url('dpi'), DPI_URL);
  assert.equal(url('emdat'), EMDAT_URL);
  assert.equal(url('fao_cpi'), FAO_CPI_URL);
  assert.equal(url('acled'), ACLED_AGGREGATED_PAGE);
  assert.equal(url('ucdp'), UCDP_DOWNLOADS_PAGE);
  assert.equal(dataFileSetForCheck('irr_file')?.id, 'irr');
  assert.equal(dataFileSetForCheck('eia'), undefined);
});

test('every dataset has its two sentences in all four languages', () => {
  for (const s of DATA_FILE_SETS) {
    for (const k of [`df_${s.id}_feeds`, `df_${s.id}_how`]) {
      for (const [lang, table] of [['en', MENU.en], ['es', MENU_ES], ['fr', MENU_FR], ['pt', MENU_PT]] as const) {
        assert.ok((table as Record<string, string | undefined>)[k], `${lang} ${k}`);
      }
    }
  }
});

test('upload names: no folder part, safe characters, the reader\'s types, WEO editions named', () => {
  const dpi = dataFileSet('dpi')!;
  assert.deepEqual(uploadName(dpi, 'DPI2020.csv'), { ok: true, name: 'DPI2020.csv' });
  assert.deepEqual(uploadName(dpi, '../../etc/DPI 2020 (v1).XLSX'), { ok: true, name: 'DPI 2020 (v1).XLSX' });
  assert.deepEqual(uploadName(dpi, 'C:\\Users\\me\\Downloads\\dpi;rm -rf.csv'), { ok: true, name: 'dpi_rm -rf.csv' });
  assert.deepEqual(uploadName(dpi, '.hidden.csv'), { ok: true, name: 'hidden.csv' });
  assert.deepEqual(uploadName(dpi, 'notes.pdf'), { ok: false, problem: 'type' });
  assert.deepEqual(uploadName(dpi, 'csv'), { ok: false, problem: 'type' });
  assert.deepEqual(uploadName(dpi, '../'), { ok: false, problem: 'empty' });
  const weo = dataFileSet('weo_vintages')!;
  assert.deepEqual(uploadName(weo, 'WEOOct2019all.xls'), { ok: true, name: 'WEOOct2019all.xls' });
  assert.deepEqual(uploadName(weo, 'weo.xls'), { ok: false, problem: 'edition' });
  const long = uploadName(dpi, `${'a'.repeat(200)}.csv`);
  assert.ok(long.ok && long.name.length === 120 && long.name.endsWith('.csv'));
});

const DPI_CSV = ['countryname,ifs,year,system,checks,frac,polariz,yrcurnt', 'Brazil,BRA,2019,0,5,0.95,0,3', 'Brazil,BRA,2020,0,5,0.94,0,2'].join('\n');

test('routes: list, add, read straight away, refuse what does not fit, remove only a listed file', async () => {
  const dataDir = fs.mkdtempSync(path.join(TMP, 'data-'));
  let allowed = true;
  const changed: string[] = [];
  const app = express();
  app.use(express.json());
  registerDataFileRoutes(app, { canChange: () => allowed, who: () => 'this computer', onChanged: (id) => changed.push(id), dataDir });
  const server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/settings/data-files`;
  const put = (id: string, name: string, body: string) => fetch(`${base}/${id}?name=${encodeURIComponent(name)}`, { method: 'PUT', headers: { 'Content-Type': 'application/octet-stream' }, body });
  try {
    let r = await fetch(base);
    let j = await r.json();
    assert.equal(j.canChange, true);
    assert.equal(j.sets.length, DATA_FILE_SETS.length);
    assert.deepEqual(j.sets.find((s: any) => s.id === 'dpi'), { id: 'dpi', files: [], read: { state: 'empty', detail: '' } });

    r = await put('dpi', 'DPI2020.csv', DPI_CSV);
    j = await r.json();
    assert.equal(r.status, 200, JSON.stringify(j));
    assert.equal(j.saved, 'DPI2020.csv');
    const dpi = j.sets.find((s: any) => s.id === 'dpi');
    assert.equal(dpi.files[0].name, 'DPI2020.csv');
    assert.equal(dpi.read.state, 'read');
    assert.match(dpi.read.detail, /^Read DPI2020\.csv: 1 countries, 2019-2020\./);
    assert.ok(fs.existsSync(path.join(dataDir, 'local', 'dpi', 'DPI2020.csv')));
    assert.deepEqual(changed, ['dpi']);

    // A file that does not read is kept and said so.
    r = await put('gdl', 'shdi.csv', 'just,some\nwords,here');
    j = await r.json();
    assert.equal(j.sets.find((s: any) => s.id === 'gdl').read.state, 'not_read');

    assert.equal((await put('dpi', 'DPI2020.pdf', 'x')).status, 400);
    assert.equal((await put('dpi', 'DPI2020.xlsx', '<html>not a workbook</html>')).status, 400);
    assert.equal((await put('weo_vintages', 'weo.xls', 'x')).status, 400);
    assert.equal((await put('nothing', 'a.csv', 'x')).status, 400);
    assert.equal((await put('dpi', 'empty.csv', '')).status, 400);

    // Removing: only a name the folder lists; a path is never joined as given.
    fs.writeFileSync(path.join(dataDir, 'local', 'keep.csv'), 'x');
    assert.equal((await fetch(`${base}/dpi/${encodeURIComponent('../keep.csv')}`, { method: 'DELETE' })).status, 404);
    assert.ok(fs.existsSync(path.join(dataDir, 'local', 'keep.csv')));

    allowed = false;
    assert.equal((await put('dpi', 'DPI2021.csv', DPI_CSV)).status, 403);
    assert.equal((await fetch(`${base}/dpi/DPI2020.csv`, { method: 'DELETE' })).status, 403);
    assert.equal((await (await fetch(base)).json()).canChange, false);
    allowed = true;

    r = await fetch(`${base}/dpi/DPI2020.csv`, { method: 'DELETE' });
    j = await r.json();
    assert.equal(r.status, 200);
    assert.equal(j.sets.find((s: any) => s.id === 'dpi').read.state, 'empty');
    assert.ok(!fs.existsSync(path.join(dataDir, 'local', 'dpi', 'DPI2020.csv')));

    const audit = fs.readdirSync(path.join(TMP, 'local', 'audit')).map((f) => fs.readFileSync(path.join(TMP, 'local', 'audit', f), 'utf8')).join('\n');
    assert.match(audit, /Added DPI2020\.csv to data\/local\/dpi\//);
    assert.match(audit, /Removed DPI2020\.csv from data\/local\/dpi\//);
    assert.doesNotMatch(audit, /Brazil/);
  } finally {
    server.close();
  }
});
