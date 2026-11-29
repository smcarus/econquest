/**
 * What the app made of each data file folder (Menu > Settings > Data files): the same readers the
 * panels and agents use, so "Read" here means the app can use the file. Server only.
 */
import fs from 'fs';
import path from 'path';
import type { DataFileEntry, DataFileRead, DataFileSet, DataFileStatus } from '../data/dataFiles';
import { fiscalRulesData } from '../utils/fiscalRulesStore';
import { investorBaseData } from '../utils/investorBaseStore';
import { fxRegimeData } from '../utils/fxRegimeStore';
import { dpiData } from '../utils/dpiStore';
import { emdatInput } from '../utils/disasterStore';
import { faoCpiInput } from '../utils/faoCpiStore';
import { loadWeoVintages } from '../utils/weoVintagesStore';
import { acledFileData } from '../utils/acledFileStore';
import { loadUcdpFolder, ucdpDir } from '../utils/ucdpStore';
import { aiddataDir, loadAiddataFolder } from '../utils/aiddataStore';
import { loadGdl } from './feeds/regional';
import { loadPhillySpf } from './feeds/officialForecasts';

export function dataFileDir(dataDir: string, set: DataFileSet): string {
  return path.join(dataDir, 'local', set.folder);
}

/** The files in the folder that the reader would look at (its types; no temporary or Office lock files). */
export function listDataFiles(dataDir: string, set: DataFileSet): DataFileEntry[] {
  const dir = dataFileDir(dataDir, set);
  let names: string[] = [];
  try {
    names = fs.readdirSync(dir);
  } catch {
    return [];
  }
  const out: DataFileEntry[] = [];
  for (const name of names) {
    if (name.startsWith('.') || name.startsWith('~$')) continue;
    const dot = name.lastIndexOf('.');
    if (dot <= 0 || !set.exts.includes(name.slice(dot).toLowerCase())) continue;
    try {
      const s = fs.statSync(path.join(dir, name));
      if (s.isFile()) out.push({ name, bytes: s.size, modified: s.mtime.toISOString() });
    } catch {
      /* gone meanwhile */
    }
  }
  return out.sort((a, b) => b.modified.localeCompare(a.modified));
}

/** Removes one file the folder lists (matched by name against the listing, never joined as given). Null when there is none. */
export function removeDataFile(dataDir: string, set: DataFileSet, name: string): DataFileEntry | null {
  const hit = listDataFiles(dataDir, set).find((f) => f.name === name);
  if (!hit) return null;
  fs.unlinkSync(path.join(dataFileDir(dataDir, set), hit.name));
  return hit;
}

const notRead = (skipped: Array<{ file: string; reason: string }> | undefined): string =>
  skipped?.length ? `Not read: ${skipped.map((s) => `${s.file} (${s.reason})`).join('; ')}.` : 'The file did not read.';

const withSkipped = (detail: string, skipped: Array<{ file: string; reason: string }> | undefined): string => (skipped?.length ? `${detail} ${notRead(skipped)}` : detail);

/** Runs the dataset's own reader. Only called when the folder holds a file of its types. */
async function readFolder(dataDir: string, set: DataFileSet): Promise<DataFileRead> {
  switch (set.id) {
    case 'imf_fiscal_rules': {
      const d = fiscalRulesData(dataDir);
      const t = d?.table;
      return t ? { state: 'read', detail: withSkipped(`Read ${t.file}: ${t.countries.size} countries, ${t.firstYear}-${t.lastYear}.`, d?.skipped) } : { state: 'not_read', detail: notRead(d?.skipped) };
    }
    case 'imf_investor_base': {
      const d = investorBaseData(dataDir);
      const t = d?.table;
      return t ? { state: 'read', detail: withSkipped(`Read ${t.file}${t.version ? ` (version of ${t.version})` : ''}: ${t.countries.size} countries, to ${t.lastYear}.`, d?.skipped) } : { state: 'not_read', detail: notRead(d?.skipped) };
    }
    case 'irr': {
      const d = fxRegimeData(dataDir);
      return d.ok
        ? { state: 'read', detail: `Read ${d.table.file || 'the workbook'}: ${Object.keys(d.table.countries).length} countries, ${d.table.firstMonth} to ${d.table.lastMonth}.` }
        : { state: 'not_read', detail: `The file did not read: ${d.reason}.` };
    }
    case 'dpi': {
      const d = dpiData(dataDir);
      const t = d?.table;
      return t ? { state: 'read', detail: withSkipped(`Read ${t.file}: ${t.countries.size} countries, ${t.firstYear}-${t.lastYear}.`, d?.skipped) } : { state: 'not_read', detail: notRead(d?.skipped) };
    }
    case 'emdat': {
      const d = emdatInput(dataDir);
      return d.table ? { state: 'read', detail: `Read ${d.table.file}: natural disasters in ${d.table.countries.size} countries, to ${d.table.latestYear}.` } : { state: 'not_read', detail: d.reason ? `${d.reason}.` : 'The file did not read.' };
    }
    case 'fao_cpi': {
      const d = faoCpiInput(dataDir);
      return d.table ? { state: 'read', detail: `Read ${d.table.file}: ${d.table.countries.size} countries, to ${d.table.latestMonth}.` } : { state: 'not_read', detail: d.reason ? `${d.reason}.` : 'The file did not read.' };
    }
    case 'weo_vintages': {
      // Read afresh, which also refreshes the copy the app keeps, so a file added here is used at once.
      const s = loadWeoVintages(dataDir, { fresh: true });
      return s.editions.length
        ? { state: 'read', detail: withSkipped(`Read ${s.editions.length} edition${s.editions.length === 1 ? '' : 's'}: ${s.editions.map((e) => e.vintage).join(', ')}.`, s.skipped) }
        : { state: 'not_read', detail: notRead(s.skipped) };
    }
    case 'acled': {
      const d = acledFileData(dataDir);
      return d?.files.length
        ? { state: 'read', detail: withSkipped(`Read ${d.files.map((f) => `${f.file} (${f.countries} countries, weeks ${f.firstWeek} to ${f.lastWeek})`).join('; ')}.`, d.skipped) }
        : { state: 'not_read', detail: notRead(d?.skipped) };
    }
    case 'ucdp': {
      const d = loadUcdpFolder(ucdpDir(dataDir));
      const files = d ? Object.values(d.files).filter(Boolean) : [];
      return files.length
        ? { state: 'read', detail: withSkipped(`Read ${files.map((f) => `${f!.file} (${f!.dataset}, ${f!.minYear}-${f!.maxYear})`).join('; ')}. When a release here is newer than the one shipped with the app, it is used.`, d?.skipped) }
        : { state: 'not_read', detail: notRead(d?.skipped) };
    }
    case 'aiddata': {
      const d = loadAiddataFolder(aiddataDir(dataDir));
      const t = d?.table;
      return t ? { state: 'read', detail: withSkipped(`Read ${t.file}: loans to ${t.countries.size} countries, to ${t.fileLastYear}.`, d?.skipped) } : { state: 'not_read', detail: notRead(d?.skipped) };
    }
    case 'gdl': {
      const d = loadGdl(dataDir);
      return d.rows?.length ? { state: 'read', detail: `Read ${d.file}: ${new Set(d.rows.map((r) => r.iso3)).size} countries, ${d.rows.length} rows.` } : { state: 'not_read', detail: `${d.file || 'The file'} did not read as a Global Data Lab table.` };
    }
    case 'philly_spf': {
      const d = await loadPhillySpf(dataDir);
      return d.value ? { state: 'read', detail: `Read ${d.file}.` } : { state: 'not_read', detail: `${d.file || 'The workbook'} did not read: no RGDP and CPI sheets the app could use.` };
    }
  }
}

export async function dataFileStatus(dataDir: string, set: DataFileSet): Promise<DataFileStatus> {
  const files = listDataFiles(dataDir, set);
  if (!files.length) return { id: set.id, files, read: { state: 'empty', detail: '' } };
  let read: DataFileRead;
  try {
    read = await readFolder(dataDir, set);
  } catch (e: any) {
    read = { state: 'not_read', detail: `The file could not be read (${e?.message || e}).` };
  }
  return { id: set.id, files, read };
}
