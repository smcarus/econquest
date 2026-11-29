/**
 * Data files you add yourself (Menu > Settings > Data files): the datasets the app can read but may
 * not download or ship, so each one waits for a file you download from its source. Each entry names
 * the folder under data/local/ the app already reads, the file types its reader takes, where to get
 * it and the licence row (src/data/dataLicences.ts) that says what you may do with it.
 *
 * Browser-safe, pure. The server side (list, add, remove, read check) is
 * src/server/routes/dataFiles.ts; nothing here touches the disk.
 */
import { vintageFromFileName } from '../utils/weoVintages';

// The same addresses as each reader's set-up help (checked in tests/dataFiles.test.ts), written out
// here so the Settings page does not load the readers.
const FISCAL_RULES_URL = 'https://www.imf.org/en/topics/fiscal-policies/fiscal-rules-dataset';
const INVESTOR_BASE_URL = 'https://www.imf.org/-/media/websites/imf/imported-datasets/external/pubs/ft/wp/2014/data/wp1439.zip';
const IRR_PAGE = 'https://www.ilzetzki.com/irr-data';
const DPI_URL = 'https://publications.iadb.org/en/database-political-institutions-2020-dpi2020';
const EMDAT_URL = 'https://public.emdat.be';
const FAO_CPI_URL = 'https://www.fao.org/faostat/en/#data/CP';
const ACLED_AGGREGATED_PAGE = 'https://acleddata.com/conflict-data/download-data-files/aggregated-data';
const UCDP_DOWNLOADS_PAGE = 'https://ucdp.uu.se/downloads/';

export type DataFileSetId = 'imf_fiscal_rules' | 'imf_investor_base' | 'irr' | 'dpi' | 'emdat' | 'fao_cpi' | 'weo_vintages' | 'acled' | 'ucdp' | 'aiddata' | 'gdl' | 'philly_spf';

export interface DataFileSet {
  id: DataFileSetId;
  /** The folder under data/local/ its reader looks in. */
  folder: string;
  /** The source's own name for the dataset (not translated). */
  name: string;
  /** Where to download it. */
  url: string;
  /** File types the reader takes, lower case with the dot. */
  exts: string[];
  /** True when every file in the folder is read (regions, editions, datasets); false when the newest file that reads wins. */
  many: boolean;
  /** Row in the licence register. */
  licence: string;
  /** Largest file the page takes, in MB. */
  maxMb: number;
  /** Its row in Data connections (src/utils/connectionCheck.ts), when it has one. */
  checkId?: string;
}

/** In the order the page shows them: the ones the app's panels and agents lean on most first. */
export const DATA_FILE_SETS: DataFileSet[] = [
  { id: 'imf_fiscal_rules', folder: 'imf-fiscal-rules', name: 'IMF Fiscal Rules Dataset', url: FISCAL_RULES_URL, exts: ['.xlsx', '.zip'], many: false, licence: 'imf_fiscal_rules', maxMb: 50, checkId: 'imf_fiscal_rules' },
  { id: 'imf_investor_base', folder: 'imf-investor-base', name: 'IMF Sovereign Debt Investor Base (wp1439.zip)', url: INVESTOR_BASE_URL, exts: ['.zip', '.xlsx'], many: false, licence: 'imf_investor_base', maxMb: 50, checkId: 'imf_investor_base' },
  { id: 'irr', folder: 'irr', name: 'Ilzetzki, Reinhart and Rogoff exchange rate regime classification', url: IRR_PAGE, exts: ['.xlsx', '.zip'], many: false, licence: 'irr', maxMb: 50, checkId: 'irr_file' },
  { id: 'dpi', folder: 'dpi', name: 'Database of Political Institutions (DPI2020)', url: DPI_URL, exts: ['.csv', '.xlsx', '.zip'], many: false, licence: 'dpi', maxMb: 50, checkId: 'dpi' },
  { id: 'emdat', folder: 'emdat', name: 'EM-DAT international disaster database', url: EMDAT_URL, exts: ['.xlsx', '.csv', '.zip'], many: false, licence: 'emdat', maxMb: 100 },
  { id: 'fao_cpi', folder: 'fao-cpi', name: 'FAOSTAT Consumer Price Indices', url: FAO_CPI_URL, exts: ['.zip', '.csv'], many: false, licence: 'fao_cpi', maxMb: 100 },
  { id: 'weo_vintages', folder: 'weo-vintages', name: 'IMF World Economic Outlook, past editions', url: 'https://www.imf.org/en/Publications/SPROLLs/world-economic-outlook-databases', exts: ['.xls', '.tsv', '.txt'], many: true, licence: 'imf', maxMb: 100 },
  { id: 'acled', folder: 'acled', name: 'ACLED aggregated data (by region)', url: ACLED_AGGREGATED_PAGE, exts: ['.xlsx', '.csv', '.zip'], many: true, licence: 'acled', maxMb: 100, checkId: 'acled_files' },
  { id: 'ucdp', folder: 'ucdp', name: 'UCDP conflict data (a newer release)', url: UCDP_DOWNLOADS_PAGE, exts: ['.csv', '.zip'], many: true, licence: 'ucdp', maxMb: 100, checkId: 'ucdp' },
  { id: 'aiddata', folder: 'aiddata', name: 'AidData Global Chinese Development Finance Dataset', url: 'https://www.aiddata.org/data/aiddatas-global-chinese-development-finance-dataset-version-3-0', exts: ['.xlsx', '.csv', '.zip'], many: false, licence: 'aiddata', maxMb: 200, checkId: 'aiddata_file' },
  { id: 'gdl', folder: 'gdl', name: 'Global Data Lab subnational Human Development Index', url: 'https://globaldatalab.org/shdi/', exts: ['.csv', '.txt'], many: false, licence: 'gdl', maxMb: 50 },
  { id: 'philly_spf', folder: 'philly-spf', name: 'Philadelphia Fed Survey of Professional Forecasters, median forecasts', url: 'https://www.philadelphiafed.org/surveys-and-data/real-time-data-research/median-forecasts', exts: ['.xlsx'], many: false, licence: 'philly_spf', maxMb: 20 },
];

export const DATA_FILE_IDS = DATA_FILE_SETS.map((s) => s.id);

/** The dataset behind a Data connections row, when its file is added on the Data files page. */
export function dataFileSetForCheck(checkId: string): DataFileSet | undefined {
  return DATA_FILE_SETS.find((s) => s.checkId === checkId);
}

export function dataFileSet(id: string): DataFileSet | undefined {
  return DATA_FILE_SETS.find((s) => s.id === id);
}

/** The largest file any entry takes, for the server's upload limit. */
export const DATA_FILE_MAX_MB = Math.max(...DATA_FILE_SETS.map((s) => s.maxMb));

export type UploadNameProblem = 'empty' | 'type' | 'edition';

/**
 * The name a file is saved under: the name it came with, without any folder part, other characters
 * than letters, digits, space, dot, dash, underscore and brackets turned into "_", no leading dot,
 * at most 120 characters. Its type must be one the dataset's reader takes, and a past WEO edition must
 * say its month and year (WEOOct2019all.xls), which is how the reader dates it.
 */
export function uploadName(set: DataFileSet, raw: string): { ok: true; name: string } | { ok: false; problem: UploadNameProblem } {
  const base = String(raw || '').split(/[\\/]/).pop() || '';
  let name = base
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9 ._()-]/g, '_')
    .replace(/^[.\s]+/, '')
    .trim();
  if (!name) return { ok: false, problem: 'empty' };
  const dot = name.lastIndexOf('.');
  const ext = dot > 0 ? name.slice(dot).toLowerCase() : '';
  if (!ext || !set.exts.includes(ext)) return { ok: false, problem: 'type' };
  if (name.length > 120) name = `${name.slice(0, 120 - ext.length)}${ext}`;
  if (set.id === 'weo_vintages' && !vintageFromFileName(name)) return { ok: false, problem: 'edition' };
  return { ok: true, name };
}

/** One file as the page lists it. */
export interface DataFileEntry {
  name: string;
  bytes: number;
  modified: string;
}

/** What the app made of the folder: read, a file there that did not read, or nothing there yet. */
export interface DataFileRead {
  state: 'read' | 'not_read' | 'empty';
  /** Plain English, e.g. "Read wp1439.xlsx: 24 countries, to 2025." */
  detail: string;
}

export interface DataFileStatus {
  id: DataFileSetId;
  files: DataFileEntry[];
  read: DataFileRead;
}

export interface DataFilesReply {
  sets: DataFileStatus[];
  /** Whether this request may add or remove files (this computer, or an administrator when sign-in is on). */
  canChange: boolean;
}
