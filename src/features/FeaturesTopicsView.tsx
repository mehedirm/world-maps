import { useMemo, useState } from 'react';
import { GEOGRAPHY_TOPICS, PHYSICAL_FEATURES, REFERENCE_LINES } from '../data/atlasData';
import type { TranslationDictionary } from '../translations/en';
import type {
  FeatureCategory,
  GeographyTopic,
  Language,
  PhysicalFeature,
  ReferenceLine,
} from '../types/atlas';

interface FeaturesViewProps {
  t: TranslationDictionary;
  language: Language;
  category: FeatureCategory;
  onSelectFeature: (feat: PhysicalFeature, focusMap?: boolean) => void;
}

export function FeaturesView({ t, language, category, onSelectFeature }: FeaturesViewProps) {
  const [subFilter, setSubFilter] = useState('all');

  const items = useMemo(
    () =>
      PHYSICAL_FEATURES.filter((f) => {
        if (f.category !== category) return false;
        if (subFilter === 'all') return true;
        return f.subCategory === subFilter;
      }),
    [category, subFilter]
  );

  const subTabs =
    category === 'waterbodies'
      ? [
          { id: 'all', label: t.explorers.showSubAll },
          { id: 'lake', label: t.explorers.showSubLakes },
          { id: 'sea', label: t.explorers.showSubSeas },
          { id: 'gulf', label: t.explorers.showSubGulfs },
        ]
      : category === 'passages'
      ? [
          { id: 'all', label: t.explorers.showSubAll },
          { id: 'strait', label: t.explorers.showSubStraits },
          { id: 'canal', label: t.explorers.showSubCanals },
        ]
      : [];

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-slate-50 dark:bg-slate-950">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            {t.nav[category]}
          </h1>
          {subTabs.length > 0 && (
            <div className="inline-flex p-0.5 rounded-md bg-slate-200/70 dark:bg-slate-800">
              {subTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSubFilter(tab.id)}
                  className={`px-3 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap ${
                    subFilter === tab.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((feat) => (
            <div
              key={feat.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {language === 'bn' ? feat.locationBn : feat.locationEn}
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span className="font-mono tabular-nums">
                    {feat.coordinates[0].toFixed(2)}°, {feat.coordinates[1].toFixed(2)}°
                  </span>
                </div>
                <h2 className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-50">
                  {language === 'bn' ? feat.nameBn : feat.nameEn}
                </h2>
                <div className="text-xs text-sky-700 dark:text-sky-400 mt-0.5">
                  {language === 'bn' ? feat.metricBn : feat.metricEn}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {language === 'bn' ? feat.descriptionBn : feat.descriptionEn}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelectFeature(feat, true)}
                  className="px-3 py-1.5 text-xs font-medium rounded-md bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white transition-colors"
                >
                  {t.actions.returnToMap}
                </button>
                <button
                  type="button"
                  onClick={() => onSelectFeature(feat, false)}
                  className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  {t.inspector.tabOverview}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface TopicsViewProps {
  t: TranslationDictionary;
  language: Language;
  onSelectTopic: (topic: GeographyTopic) => void;
  onFocusReferenceLine: (line: ReferenceLine) => void;
}

export function TopicsView({ t, language, onSelectTopic, onFocusReferenceLine }: TopicsViewProps) {
  const [groupFilter, setGroupFilter] = useState<'all' | GeographyTopic['group']>('all');

  const items = GEOGRAPHY_TOPICS.filter((tp) => groupFilter === 'all' || tp.group === groupFilter);

  const groups: Array<{ id: 'all' | GeographyTopic['group']; en: string; bn: string }> = [
    { id: 'all', en: 'All (20)', bn: 'সকল (২০)' },
    { id: 'coordinates', en: 'Coordinates', bn: 'স্থানাঙ্ক ও রেখা' },
    { id: 'earth', en: 'Earth & Time', bn: 'পৃথিবী ও সময়' },
    { id: 'climate', en: 'Climate & Oceans', bn: 'জলবায়ু ও স্রোত' },
    { id: 'geology', en: 'Tectonics', bn: 'ভূতত্ত্ব ও প্লেট' },
  ];

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-slate-50 dark:bg-slate-950">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            {t.explorers.topicsTitle}
          </h1>
          <div className="inline-flex flex-wrap p-0.5 rounded-md bg-slate-200/70 dark:bg-slate-800">
            {groups.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setGroupFilter(g.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap ${
                  groupFilter === g.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {language === 'bn' ? g.bn : g.en}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((tp) => {
            const linkedLine = tp.mapOverlay
              ? REFERENCE_LINES.find((l) => l.id === tp.mapOverlay)
              : null;
            return (
              <article
                key={tp.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                    {language === 'bn' ? tp.titleBn : tp.titleEn}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {language === 'bn' ? tp.summaryBn : tp.summaryEn}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {linkedLine && (
                    <button
                      type="button"
                      onClick={() => onFocusReferenceLine(linkedLine)}
                      className="px-3 py-1.5 text-xs font-medium rounded-md bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white transition-colors"
                    >
                      {t.actions.returnToMap}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectTopic(tp)}
                    className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    {t.inspector.tabOverview}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
