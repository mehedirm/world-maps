import { useMemo, useState } from 'react';
import { Bookmark, Edit3, Star, Trash2, X } from 'lucide-react';
import {
  COUNTRY_BY_CCA3,
  REFERENCE_LINES,
  formatArea,
  getCapitalDisplayName,
  getContinentNameBn,
  getCountryDisplayName,
} from '../data/atlasData';
import type { TranslationDictionary } from '../translations/en';
import type {
  AtlasSelection,
  FavoriteRecord,
  Language,
  NoteRecord,
} from '../types/atlas';

function getEntityMeta(selection: AtlasSelection, lang: Language): {
  key: string;
  kind: string;
  titleEn: string;
  titleBn: string | null;
  subtitleEn: string;
  subtitleBn: string;
} {
  switch (selection.kind) {
    case 'country':
      return {
        key: `country:${selection.item.cca3}`,
        kind: 'country',
        titleEn: selection.item.nameEn,
        titleBn: selection.item.nameBn,
        subtitleEn: selection.item.continent,
        subtitleBn: getContinentNameBn(selection.item.continent),
      };
    case 'continent':
      return {
        key: `continent:${selection.item.id}`,
        kind: 'continent',
        titleEn: selection.item.nameEn,
        titleBn: selection.item.nameBn,
        subtitleEn: 'Continent',
        subtitleBn: 'মহাদেশ',
      };
    case 'ocean':
      return {
        key: `ocean:${selection.item.id}`,
        kind: 'ocean',
        titleEn: selection.item.nameEn,
        titleBn: selection.item.nameBn,
        subtitleEn: 'Ocean',
        subtitleBn: 'মহাসাগর',
      };
    case 'feature':
      return {
        key: `feature:${selection.item.id}`,
        kind: 'feature',
        titleEn: selection.item.nameEn,
        titleBn: selection.item.nameBn,
        subtitleEn: selection.item.locationEn,
        subtitleBn: selection.item.locationBn,
      };
    case 'referenceLine':
      return {
        key: `ref:${selection.item.id}`,
        kind: 'referenceLine',
        titleEn: selection.item.nameEn,
        titleBn: selection.item.nameBn,
        subtitleEn: selection.item.displayDegEn,
        subtitleBn: selection.item.displayDegBn,
      };
    case 'topic':
      return {
        key: `topic:${selection.item.id}`,
        kind: 'topic',
        titleEn: selection.item.titleEn,
        titleBn: selection.item.titleBn,
        subtitleEn: 'Geography Topic',
        subtitleBn: 'ভূগোলের বিষয়',
      };
    case 'unmappedTerritory':
      return {
        key: `territory:${selection.name.toLowerCase()}`,
        kind: 'territory',
        titleEn: selection.name,
        titleBn: null,
        subtitleEn: lang === 'bn' ? 'অঞ্চল' : 'Territory',
        subtitleBn: 'অঞ্চল',
      };
  }
}

interface InspectorPanelProps {
  t: TranslationDictionary;
  language: Language;
  isOpen: boolean;
  selection: AtlasSelection | null;
  notes: NoteRecord[];
  isFavorite: (entityKey: string) => boolean;
  onSelect: (sel: AtlasSelection) => void;
  onClearSelection: () => void;
  onClose: () => void;
  onFocusOnMap: (sel: AtlasSelection) => void;
  onToggleFavorite: (record: Omit<FavoriteRecord, 'createdAt'>) => void;
  onAddNote: (input: {
    entityKey: string;
    entityKind: string;
    entityTitle: string;
    title: string;
    content: string;
    tags: string[];
  }) => Promise<void>;
  onUpdateNote: (
    id: number,
    changes: Partial<Pick<NoteRecord, 'title' | 'content' | 'tags' | 'isFavorite'>>
  ) => Promise<void>;
  onDeleteNote: (id: number) => Promise<void>;
}

export function InspectorPanel({
  t,
  language,
  isOpen,
  selection,
  notes,
  isFavorite,
  onSelect,
  onClearSelection,
  onClose,
  onFocusOnMap,
  onToggleFavorite,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
}: InspectorPanelProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'notes'>('overview');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteTags, setNoteTags] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);

  const entityMeta = useMemo(
    () => (selection ? getEntityMeta(selection, language) : null),
    [selection, language]
  );

  const entityNotes = useMemo(
    () => (entityMeta ? notes.filter((n) => n.entityKey === entityMeta.key) : []),
    [entityMeta, notes]
  );

  const favActive = entityMeta ? isFavorite(entityMeta.key) : false;

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!entityMeta || !noteContent.trim()) return;
    const parsedTags = noteTags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);

    if (editingNoteId !== null) {
      await onUpdateNote(editingNoteId, {
        title: noteTitle.trim() || entityMeta.titleEn,
        content: noteContent.trim(),
        tags: parsedTags,
      });
      setEditingNoteId(null);
    } else {
      await onAddNote({
        entityKey: entityMeta.key,
        entityKind: entityMeta.kind,
        entityTitle: language === 'bn' && entityMeta.titleBn ? entityMeta.titleBn : entityMeta.titleEn,
        title: noteTitle.trim() || (language === 'bn' && entityMeta.titleBn ? entityMeta.titleBn : entityMeta.titleEn),
        content: noteContent.trim(),
        tags: parsedTags,
      });
    }
    setNoteTitle('');
    setNoteContent('');
    setNoteTags('');
  };

  if (!isOpen) return null;

  const renderOverview = () => {
    if (!selection) {
      return (
        <div className="space-y-5">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t.inspector.defaultSubtitle}
            </div>
            <h3 className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-50">
              {t.inspector.defaultTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {t.inspector.defaultBody}
            </p>
          </div>

          <div>
            <h4 className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
              {t.inspector.referenceListHeading}
            </h4>
            <ul className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-b border-slate-100 dark:border-slate-800">
              {REFERENCE_LINES.map((line) => (
                <li key={line.id}>
                  <button
                    type="button"
                    onClick={() => onSelect({ kind: 'referenceLine', item: line })}
                    className="w-full py-2 flex items-baseline justify-between gap-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 px-1.5 -mx-1.5 rounded-sm transition-colors"
                  >
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                      {language === 'bn' ? line.nameBn : line.nameEn}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                      {line.value === 0
                        ? '0°'
                        : line.value === 180
                        ? '±180°'
                        : `${Math.abs(line.value)}°${line.orientation === 'latitude' ? (line.value > 0 ? 'N' : 'S') : 'E'}`}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      );
    }

    if (selection.kind === 'country') {
      const c = selection.item;
      const neighbors = c.borders
        .map((code) => COUNTRY_BY_CCA3.get(code))
        .filter((x): x is NonNullable<typeof x> => Boolean(x));

      return (
        <div className="space-y-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{language === 'bn' ? getContinentNameBn(c.continent) : c.continent}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{c.cca2} / {c.cca3}</span>
            </div>
            <h3 className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-2">
              {c.flag && <span aria-hidden="true">{c.flag}</span>}
              <span>{getCountryDisplayName(c, language)}</span>
            </h3>
            {language === 'bn' && c.nameBn && (
              <p className="text-xs text-slate-500 dark:text-slate-400">{c.nameEn}</p>
            )}
            {language === 'bn' && !c.nameBn && (
              <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
                {t.inspector.englishFallbackNote}
              </p>
            )}
          </div>

          <dl className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-b border-slate-100 dark:border-slate-800 text-sm">
            <InfoRow label={t.inspector.officialName} value={c.officialNameEn} />
            <InfoRow label={t.inspector.capital} value={getCapitalDisplayName(c, language)} />
            <InfoRow
              label={t.inspector.recognition}
              value={t.inspector.recognitionLabels[c.recognitionStatus]}
            />
            <InfoRow label={t.inspector.subregion} value={c.subregion} />
            <InfoRow label={t.inspector.area} value={formatArea(c.areaKm2)} mono />
            <InfoRow
              label={t.inspector.coordinatesLabel}
              value={`${c.latlng[0].toFixed(2)}°, ${c.latlng[1].toFixed(2)}°`}
              mono
            />
            <InfoRow
              label={t.inspector.languages}
              value={c.languages.length ? c.languages.join(', ') : '—'}
            />
            <InfoRow
              label={t.inspector.currencies}
              value={
                c.currencies.length
                  ? c.currencies.map((cur) => `${cur.name} (${cur.code}${cur.symbol ? ` ${cur.symbol}` : ''})`).join(', ')
                  : '—'
              }
            />
            <InfoRow label={t.inspector.callingCode} value={c.callingCode || '—'} mono />
            <InfoRow label={t.inspector.internetDomain} value={c.tld.length ? c.tld.join(', ') : '—'} mono />
            <InfoRow
              label={t.inspector.landlocked}
              value={c.landlocked ? t.inspector.landlockedYes : t.inspector.landlockedNo}
            />
          </dl>

          <div>
            <h4 className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
              {t.inspector.borders}
            </h4>
            {neighbors.length === 0 ? (
              <p className="text-xs text-slate-600 dark:text-slate-400">{t.inspector.bordersNone}</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {neighbors.map((nb) => (
                  <button
                    key={nb.cca3}
                    type="button"
                    onClick={() => onSelect({ kind: 'country', item: nb })}
                    className="text-xs px-2 py-1 rounded-sm bg-slate-100 dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-sky-950 text-slate-700 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-300 transition-colors"
                  >
                    {getCountryDisplayName(nb, language)}
                  </button>
                ))}
              </div>
            )}
          </div>

          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            {t.inspector.populationUnavailable}
          </p>
        </div>
      );
    }

    if (selection.kind === 'continent') {
      const c = selection.item;
      return (
        <div className="space-y-4">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'bn' ? c.nameEn : c.nameBn}
            </div>
            <h3 className="mt-0.5 text-lg font-semibold text-slate-900 dark:text-slate-50">
              {language === 'bn' ? c.nameBn : c.nameEn}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {language === 'bn' ? c.overviewBn : c.overviewEn}
            </p>
          </div>
          <dl className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-b border-slate-100 dark:border-slate-800 text-sm">
            <InfoRow label={t.inspector.area} value={formatArea(c.areaKm2)} mono />
            <InfoRow label={language === 'bn' ? 'জনসংখ্যা (আনুমানিক)' : 'Population (approx.)'} value={language === 'bn' ? c.populationApproxBn : c.populationApprox} />
            <InfoRow label={t.inspector.climateZones} value={language === 'bn' ? c.climateZonesBn : c.climateZonesEn} />
            <InfoRow label={t.inspector.majorCities} value={c.majorCities.join(', ')} />
            <InfoRow label={t.inspector.majorMountains} value={c.majorMountains.join(', ')} />
            <InfoRow label={t.inspector.majorRivers} value={c.majorRivers.join(', ')} />
            <InfoRow label={t.inspector.majorLakes} value={c.majorLakes.join(', ')} />
          </dl>
        </div>
      );
    }

    if (selection.kind === 'ocean') {
      const o = selection.item;
      return (
        <div className="space-y-4">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'bn' ? o.nameEn : o.nameBn}
            </div>
            <h3 className="mt-0.5 text-lg font-semibold text-slate-900 dark:text-slate-50">
              {language === 'bn' ? o.nameBn : o.nameEn}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {language === 'bn' ? o.summaryBn : o.summaryEn}
            </p>
          </div>
          <dl className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-b border-slate-100 dark:border-slate-800 text-sm">
            <InfoRow label={t.inspector.area} value={formatArea(o.areaKm2)} mono />
            <InfoRow
              label={t.inspector.maxDepth}
              value={`${o.maxDepthM.toLocaleString('en-US')} m (${language === 'bn' ? o.maxDepthLocationBn : o.maxDepthLocationEn})`}
              mono
            />
            <InfoRow label={t.inspector.avgDepth} value={`${o.avgDepthM.toLocaleString('en-US')} m`} mono />
            <InfoRow label={t.inspector.surroundingContinents} value={o.surroundingContinents.join(', ')} />
            <InfoRow label={t.inspector.importantSeas} value={o.importantSeas.join(', ')} />
            <InfoRow label={t.inspector.majorIslands} value={o.majorIslands.join(', ')} />
            <InfoRow label={t.inspector.trenches} value={o.trenches.join(', ')} />
            <InfoRow label={t.inspector.currents} value={o.currents.join(', ')} />
          </dl>
        </div>
      );
    }

    if (selection.kind === 'feature') {
      const f = selection.item;
      return (
        <div className="space-y-4">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'bn' ? f.locationBn : f.locationEn}
            </div>
            <h3 className="mt-0.5 text-lg font-semibold text-slate-900 dark:text-slate-50">
              {language === 'bn' ? f.nameBn : f.nameEn}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'bn' ? f.nameEn : f.nameBn}
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {language === 'bn' ? f.descriptionBn : f.descriptionEn}
            </p>
          </div>
          <dl className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-b border-slate-100 dark:border-slate-800 text-sm">
            <InfoRow label={t.inspector.extentLabel} value={language === 'bn' ? f.metricBn : f.metricEn} />
            <InfoRow
              label={t.inspector.coordinatesLabel}
              value={`${f.coordinates[0].toFixed(2)}°, ${f.coordinates[1].toFixed(2)}°`}
              mono
            />
            {f.countries.length > 0 && (
              <InfoRow label={t.inspector.associatedCountries} value={f.countries.join(', ')} />
            )}
          </dl>
          <div>
            <h4 className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              {t.inspector.significanceLabel}
            </h4>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {language === 'bn' ? f.significanceBn : f.significanceEn}
            </p>
          </div>
        </div>
      );
    }

    if (selection.kind === 'referenceLine') {
      const l = selection.item;
      return (
        <div className="space-y-4">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'bn' ? l.categoryBn : l.categoryEn}
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span className="font-mono">{language === 'bn' ? l.displayDegBn : l.displayDegEn}</span>
            </div>
            <h3 className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-50">
              {language === 'bn' ? l.nameBn : l.nameEn}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {language === 'bn' ? l.summaryBn : l.summaryEn}
            </p>
          </div>
          <dl className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-b border-slate-100 dark:border-slate-800 text-sm">
            <InfoRow label={t.inspector.extentLabel} value={language === 'bn' ? l.lengthNoteBn : l.lengthNoteEn} />
            <InfoRow label={t.inspector.sourceLabel} value={language === 'bn' ? l.sourceBn : l.sourceEn} />
          </dl>
          <div>
            <h4 className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              {t.inspector.significanceLabel}
            </h4>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {language === 'bn' ? l.significanceBn : l.significanceEn}
            </p>
          </div>
        </div>
      );
    }

    if (selection.kind === 'topic') {
      const tp = selection.item;
      return (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
            {language === 'bn' ? tp.titleBn : tp.titleEn}
          </h3>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {language === 'bn' ? tp.summaryBn : tp.summaryEn}
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        <div className="text-xs text-slate-500 dark:text-slate-400">{t.inspector.unmappedTitle}</div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">{selection.name}</h3>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {t.inspector.unmappedBody}
        </p>
      </div>
    );
  };

  const renderNotesTab = () => {
    if (!entityMeta) {
      return (
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {t.inspector.notesSelectFirst}
        </p>
      );
    }

    return (
      <div className="space-y-4">
        <form onSubmit={handleSaveNote} className="space-y-2.5">
          <input
            type="text"
            value={noteTitle}
            onChange={(e) => setNoteTitle(e.target.value)}
            placeholder={t.inspector.notesTitlePlaceholder}
            className="w-full px-3 py-2 text-sm rounded-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-600"
          />
          <textarea
            value={noteContent}
            onChange={(e) => setNoteContent(e.target.value)}
            rows={4}
            placeholder={t.inspector.notesContentPlaceholder}
            required
            className="w-full px-3 py-2 text-sm rounded-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-600 resize-y"
          />
          <input
            type="text"
            value={noteTags}
            onChange={(e) => setNoteTags(e.target.value)}
            placeholder={t.inspector.notesTagsPlaceholder}
            className="w-full px-3 py-1.5 text-xs rounded-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-600"
          />
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="px-3 py-1.5 text-xs font-medium rounded-md bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white transition-colors"
            >
              {t.actions.saveNote}
            </button>
            {editingNoteId !== null && (
              <button
                type="button"
                onClick={() => {
                  setEditingNoteId(null);
                  setNoteTitle('');
                  setNoteContent('');
                  setNoteTags('');
                }}
                className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
              >
                {t.actions.cancel}
              </button>
            )}
          </div>
        </form>

        {entityNotes.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
            {t.inspector.notesEmpty}
          </p>
        ) : (
          <ul className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            {entityNotes.map((n) => (
              <li
                key={n.id}
                className="p-3 rounded-md bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {n.title}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        n.id !== undefined && onUpdateNote(n.id, { isFavorite: !n.isFavorite })
                      }
                      aria-label={t.actions.favoriteAdd}
                      className={`p-1 rounded-sm ${
                        n.isFavorite ? 'text-amber-500' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                    >
                      <Star className="w-3.5 h-3.5" fill={n.isFavorite ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNoteId(n.id ?? null);
                        setNoteTitle(n.title);
                        setNoteContent(n.content);
                        setNoteTags(n.tags.join(', '));
                      }}
                      aria-label={t.actions.edit}
                      className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => n.id !== undefined && onDeleteNote(n.id)}
                      aria-label={t.actions.delete}
                      className="p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                  {n.content}
                </p>
                {n.tags.length > 0 && (
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {n.tags.join(' · ')}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  };

  const panelContent = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800">
      <div className="px-4 pt-3 pb-3 border-b border-slate-200 dark:border-slate-800 shrink-0 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t.inspector.title}
          </h2>
          <div className="flex items-center gap-1">
            {entityMeta && (
              <button
                type="button"
                onClick={() =>
                  onToggleFavorite({
                    entityKey: entityMeta.key,
                    entityKind: entityMeta.kind,
                    titleEn: entityMeta.titleEn,
                    titleBn: entityMeta.titleBn,
                    subtitleEn: entityMeta.subtitleEn,
                    subtitleBn: entityMeta.subtitleBn,
                  })
                }
                title={favActive ? t.actions.favoriteRemove : t.actions.favoriteAdd}
                aria-label={favActive ? t.actions.favoriteRemove : t.actions.favoriteAdd}
                className={`h-7 w-7 inline-flex items-center justify-center rounded-md transition-colors ${
                  favActive
                    ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Bookmark className="w-4 h-4" fill={favActive ? 'currentColor' : 'none'} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t.actions.close}
              className="h-7 w-7 inline-flex items-center justify-center rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          role="tablist"
          className="grid grid-cols-2 p-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'overview'}
            onClick={() => setActiveTab('overview')}
            className={`py-1.5 text-xs font-medium rounded-sm transition-colors ${
              activeTab === 'overview'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {t.inspector.tabOverview}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'notes'}
            onClick={() => setActiveTab('notes')}
            className={`py-1.5 text-xs font-medium rounded-sm transition-colors ${
              activeTab === 'notes'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {t.inspector.tabNotes}
            {entityNotes.length > 0 && ` (${entityNotes.length})`}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'overview' ? renderOverview() : renderNotesTab()}
      </div>

      {selection && activeTab === 'overview' && (
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 shrink-0">
          {selection.kind !== 'topic' && selection.kind !== 'unmappedTerritory' && (
            <button
              type="button"
              onClick={() => onFocusOnMap(selection)}
              className="flex-1 px-3 py-2 text-xs font-medium rounded-md bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white transition-colors whitespace-nowrap"
            >
              {t.inspector.focusOnMap}
            </button>
          )}
          <button
            type="button"
            onClick={onClearSelection}
            className="px-3 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            {t.inspector.clearSelection}
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[336px] shrink-0 h-full">{panelContent}</aside>
      <div className="lg:hidden fixed inset-0 z-[500] flex justify-end">
        <div className="fixed inset-0 bg-slate-950/35" onClick={onClose} aria-hidden="true" />
        <aside className="relative w-80 max-w-[90vw] h-full shadow-xl z-10">{panelContent}</aside>
      </div>
    </>
  );
}

function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="py-2">
      <dt className="text-[11px] text-slate-500 dark:text-slate-400">{label}</dt>
      <dd
        className={`mt-0.5 text-slate-900 dark:text-slate-100 break-words ${
          mono ? 'font-mono tabular-nums text-[13px]' : 'text-sm'
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
