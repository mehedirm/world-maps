import { useMemo, useRef, useState } from 'react';
import { Download, Search, Star, Trash2, Upload } from 'lucide-react';
import { exportAtlasDataJson, importAtlasDataJson } from '../database/atlasDb';
import type { TranslationDictionary } from '../translations/en';
import type { FavoriteRecord, Language, NoteRecord } from '../types/atlas';

interface FavoritesViewProps {
  t: TranslationDictionary;
  language: Language;
  favorites: FavoriteRecord[];
  onRemoveFavorite: (fav: FavoriteRecord) => void;
  onOpenFavorite: (fav: FavoriteRecord) => void;
}

export function FavoritesView({
  t,
  language,
  favorites,
  onRemoveFavorite,
  onOpenFavorite,
}: FavoritesViewProps) {
  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-slate-50 dark:bg-slate-950">
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 space-y-5">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            {t.explorers.favoritesTitle}
          </h1>
        </div>

        {favorites.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-8 text-center text-sm text-slate-600 dark:text-slate-400">
            {t.explorers.favoritesEmpty}
          </div>
        ) : (
          <ul className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md divide-y divide-slate-100 dark:divide-slate-800">
            {favorites.map((fav) => (
              <li
                key={fav.entityKey}
                className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onOpenFavorite(fav)}
                  className="text-left min-w-0 flex-1"
                >
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    {language === 'bn' && fav.titleBn ? fav.titleBn : fav.titleEn}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {language === 'bn' ? fav.subtitleBn : fav.subtitleEn}
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    {fav.entityKind}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveFavorite(fav)}
                  aria-label={t.actions.favoriteRemove}
                  className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

interface NotesLibraryViewProps {
  t: TranslationDictionary;
  notes: NoteRecord[];
  onToggleFavorite: (id: number, current: boolean) => Promise<void>;
  onDeleteNote: (id: number) => Promise<void>;
  onRefresh: () => Promise<void>;
}

export function NotesLibraryView({
  t,
  notes,
  onToggleFavorite,
  onDeleteNote,
  onRefresh,
}: NotesLibraryViewProps) {
  const [query, setQuery] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.entityTitle.toLowerCase().includes(q) ||
        n.tags.some((tg) => tg.toLowerCase().includes(q))
    );
  }, [notes, query]);

  const handleExport = async () => {
    const json = await exportAtlasDataJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `world-atlas-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = await importAtlasDataJson(text);
      await onRefresh();
      setStatusMsg(`${t.explorers.notesImportDone}: ${res.notes} notes, ${res.favorites} favorites.`);
    } catch {
      setStatusMsg(t.explorers.notesImportError);
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-slate-50 dark:bg-slate-950">
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            {t.explorers.notesTitle}
          </h1>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              {t.actions.exportJson}
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              {t.actions.importJson}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />
          </div>
        </div>

        {statusMsg && (
          <div
            role="status"
            className="text-xs px-3 py-2 rounded-md bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-sky-800 dark:text-sky-200"
          >
            {statusMsg}
          </div>
        )}

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.explorers.notesSearch}
            className="w-full h-9 pl-9 pr-3 text-sm rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-600"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-8 text-center text-sm text-slate-600 dark:text-slate-400">
            {t.explorers.notesEmpty}
          </div>
        ) : (
          <ul className="space-y-3">
            {filtered.map((n) => (
              <li
                key={n.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {n.entityTitle}
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      {new Date(n.updatedAt).toLocaleDateString()}
                    </div>
                    <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                      {n.title}
                    </h2>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => n.id !== undefined && onToggleFavorite(n.id, n.isFavorite)}
                      aria-label={t.actions.favoriteAdd}
                      className={`p-1.5 rounded-sm ${
                        n.isFavorite ? 'text-amber-500' : 'text-slate-400 hover:text-slate-700'
                      }`}
                    >
                      <Star className="w-4 h-4" fill={n.isFavorite ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      onClick={() => n.id !== undefined && onDeleteNote(n.id)}
                      aria-label={t.actions.delete}
                      className="p-1.5 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                  {n.content}
                </p>
                {n.tags.length > 0 && (
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {n.tags.join(' · ')}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
