import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, ExternalLink, FileUp, XCircle } from 'lucide-react';
import { useT, useTx } from '../i18n/useLang';
import { MENU } from '../i18n/messages/menu';
import { DATA_FILE_SETS, type DataFileSet, type DataFileStatus, type DataFilesReply } from '../data/dataFiles';
import { DATA_LICENCES, LICENCE_STATUS_LABEL } from '../data/dataLicences';

/**
 * Menu > Settings > Data files (src/data/dataFiles.ts): one card per dataset the app can read but not
 * download or ship. Each card says what the dataset feeds, where to get it and its licence, lists the
 * files in place with what the app made of them, and adds or removes a file. Files go to the server
 * on this computer (src/server/routes/dataFiles.ts) and are read at once. Lazy-loaded.
 */

const size = (bytes: number) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

const DataFileCard: React.FC<{ set: DataFileSet; status: DataFileStatus | undefined; canChange: boolean; onReply: (r: DataFilesReply) => void }> = ({ set, status, canChange, onReply }) => {
  const t = useT(MENU);
  const tx = useTx();
  const fileRef = useRef<HTMLInputElement>(null);
  const [adding, setAdding] = useState('');
  const [removing, setRemoving] = useState('');
  const busy = Boolean(adding || removing);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState('');
  const licence = DATA_LICENCES.find((r) => r.id === set.licence);
  const types = set.exts.join(', ');
  const read = status?.read;

  const send = async (file: File | undefined) => {
    if (fileRef.current) fileRef.current.value = '';
    if (!file) return;
    setError('');
    setNote('');
    const dot = file.name.lastIndexOf('.');
    if (dot <= 0 || !set.exts.includes(file.name.slice(dot).toLowerCase())) return setError(t('df_wrongType', { file: file.name, types }));
    if (file.size > set.maxMb * 1024 * 1024) return setError(t('df_tooBig', { file: file.name, mb: set.maxMb }));
    setAdding(t('df_adding', { file: file.name }));
    try {
      const r = await fetch(`/api/settings/data-files/${set.id}?name=${encodeURIComponent(file.name)}`, { method: 'PUT', headers: { 'Content-Type': 'application/octet-stream' }, body: file });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(body.error || `HTTP ${r.status}`);
      onReply(body as DataFilesReply);
      setNote(t('df_added', { file: body.saved || file.name }));
    } catch (e) {
      setError(tx(e instanceof Error ? e.message : String(e)));
    } finally {
      setAdding('');
    }
  };

  const remove = async (name: string) => {
    setConfirm('');
    setError('');
    setNote('');
    setRemoving(name);
    try {
      const r = await fetch(`/api/settings/data-files/${set.id}/${encodeURIComponent(name)}`, { method: 'DELETE' });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(body.error || `HTTP ${r.status}`);
      onReply(body as DataFilesReply);
      setNote(t('df_removed', { file: name }));
    } catch (e) {
      setError(tx(e instanceof Error ? e.message : String(e)));
    } finally {
      setRemoving('');
    }
  };

  const tone = read?.state === 'read' ? 'text-emerald-700 dark:text-emerald-400' : read?.state === 'not_read' ? 'text-rose-700 dark:text-rose-400' : 'text-slate-600 dark:text-slate-400';

  return (
    <section className="border border-slate-200 dark:border-slate-800 p-3" aria-labelledby={`df-${set.id}-name`} data-data-file={set.id} data-data-file-state={read?.state || 'empty'}>
      <h4 id={`df-${set.id}-name`} className="text-sm font-semibold text-slate-900 dark:text-white">{set.name}</h4>
      <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">{t(`df_${set.id}_feeds` as never)}</p>
      <details className="mt-1 text-xs" data-data-file-details={set.id}>
        <summary className="cursor-pointer text-blue-700 dark:text-blue-400">{t('df_details')}</summary>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          {t(`df_${set.id}_how` as never)}{' '}
          <a href={set.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 underline">
            {t('df_where')} <ExternalLink className="w-3 h-3" aria-hidden />
          </a>
        </p>
        {licence ? (
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            {t('df_licence', { status: tx(LICENCE_STATUS_LABEL[licence.status]) })} {tx(licence.display)}
          </p>
        ) : null}
        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
          {t('df_types', { types })} {set.many ? t('df_every') : t('df_newest')} {t('df_folder', { folder: `data/local/${set.folder}/` })}
        </p>
      </details>
      <div className={`mt-2 flex items-start gap-1.5 text-xs ${tone}`} role="status" data-data-file-read={read?.state || 'empty'}>
        {read?.state === 'read' ? <CheckCircle2 className="w-3.5 h-3.5 mt-px shrink-0" aria-hidden /> : read?.state === 'not_read' ? <XCircle className="w-3.5 h-3.5 mt-px shrink-0" aria-hidden /> : null}
        <span>
          {read && read.state !== 'empty' ? tx(read.detail) : t('df_empty')}
        </span>
      </div>

      {status?.files.length ? (
        <ul className="mt-2 space-y-1" aria-label={t('df_filesAria', { name: set.name })}>
          {status.files.map((f) => (
            <li key={f.name} className="flex flex-wrap items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
              <span className="font-mono break-all">{f.name}</span>
              <span className="text-slate-500">
                {size(f.bytes)}, {f.modified.slice(0, 10)}
              </span>
              {canChange ? (
                confirm === f.name ? (
                  <span className="inline-flex items-center gap-1">
                    <span>{t('df_confirmRemove', { file: f.name })}</span>
                    <button type="button" className="ui-btn ui-btn-ghost text-rose-700 dark:text-rose-400" onClick={() => void remove(f.name)} disabled={busy}>
                      {t('df_yesRemove')}
                    </button>
                    <button type="button" className="ui-btn ui-btn-ghost" onClick={() => setConfirm('')}>
                      {t('c_cancel')}
                    </button>
                  </span>
                ) : (
                  <button type="button" className="ui-btn ui-btn-ghost" onClick={() => setConfirm(f.name)} disabled={busy} data-data-file-remove={f.name}>
                    {t('df_remove')}
                  </button>
                )
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}

      {canChange ? (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <input ref={fileRef} id={`df-${set.id}-file`} type="file" accept={set.exts.join(',')} className="sr-only" onChange={(e) => void send(e.target.files?.[0])} data-data-file-input={set.id} />
          <button type="button" className="ui-btn inline-flex items-center gap-1.5" onClick={() => fileRef.current?.click()} disabled={busy} aria-describedby={`df-${set.id}-name`}>
            <FileUp className="w-3.5 h-3.5" aria-hidden /> {t('df_add')}
          </button>
          {adding ? <span className="text-xs text-slate-500" role="status">{adding}</span> : null}
        </div>
      ) : null}
      {note ? <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400" role="status">{note}</p> : null}
      {error ? <p className="mt-1 text-xs text-rose-700 dark:text-rose-400" role="alert">{error}</p> : null}
    </section>
  );
};

const DataFilesSettings: React.FC = () => {
  const t = useT(MENU);
  const [reply, setReply] = useState<DataFilesReply | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const r = await fetch('/api/settings/data-files');
      const body = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(body.error || `HTTP ${r.status}`);
      setReply(body as DataFilesReply);
    } catch (e) {
      setError(t('c_serverDown', { detail: e instanceof Error ? e.message : String(e) }));
    }
  }, [t]);
  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div data-data-files="true">
      <p className="text-xs text-slate-600 dark:text-slate-400">{t('df_intro')}</p>
      {reply && !reply.canChange ? <p className="mt-2 text-xs text-amber-700 dark:text-amber-400" role="note">{t('df_locked')}</p> : null}
      {error ? <p className="mt-2 text-xs text-rose-700 dark:text-rose-400" role="alert">{error}</p> : null}
      {!reply && !error ? <p className="mt-2 text-xs text-slate-500">{t('c_loading')}</p> : null}
      {reply ? (
        <div className="mt-3 space-y-3">
          {DATA_FILE_SETS.map((s) => (
            <DataFileCard key={s.id} set={s} status={reply.sets.find((x) => x.id === s.id)} canChange={reply.canChange} onReply={setReply} />
          ))}
        </div>
      ) : null}
    </div>
  );
};

export default DataFilesSettings;
