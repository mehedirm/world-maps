import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CONTINENTS, COUNTRIES, OCEANS, formatArea } from '../data/atlasData';
import type { TranslationDictionary } from '../translations/en';
import type { ContinentRecord, Language, OceanRecord, ThemeMode } from '../types/atlas';

interface ContinentsViewProps {
  t: TranslationDictionary;
  language: Language;
  theme: ThemeMode;
  onSelectContinent: (continent: ContinentRecord, focusMap?: boolean) => void;
}

export function ContinentsView({ t, language, theme, onSelectContinent }: ContinentsViewProps) {
  const isDark = theme === 'dark';
  const chartData = CONTINENTS.map((c) => ({
    name: language === 'bn' ? c.nameBn : c.nameEn,
    area: Math.round(c.areaKm2 / 1_000_000 * 10) / 10,
  }));

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-slate-50 dark:bg-slate-950">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 space-y-6">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            {t.explorers.continentsTitle}
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CONTINENTS.map((c) => {
            const countryCount = COUNTRIES.filter(
              (x) =>
                x.continent === c.matchKey &&
                (x.recognitionStatus === 'un_member' || x.recognitionStatus === 'observer')
            ).length;
            return (
              <div
                key={c.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {formatArea(c.areaKm2)}
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    {language === 'bn' ? c.populationApproxBn : c.populationApprox}
                    {countryCount > 0 && (
                      <>
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        {countryCount} {language === 'bn' ? 'টি রাষ্ট্র' : 'states'}
                      </>
                    )}
                  </div>
                  <h2 className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-50">
                    {language === 'bn' ? c.nameBn : c.nameEn}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {language === 'bn' ? c.overviewBn : c.overviewEn}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onSelectContinent(c, true)}
                    className="px-3 py-1.5 text-xs font-medium rounded-md bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white transition-colors"
                  >
                    {t.actions.returnToMap}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectContinent(c, false)}
                    className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    {t.inspector.tabOverview}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-4">
            {t.explorers.areaComparisonTitle} (M km²)
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1E293B' : '#E2E8F0'} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }}
                />
                <YAxis tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                    borderColor: isDark ? '#334155' : '#CBD5E1',
                    color: isDark ? '#F1F5F9' : '#0F172A',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="area" fill={isDark ? '#38BDF8' : '#0B63A6'} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

interface OceansViewProps {
  t: TranslationDictionary;
  language: Language;
  theme: ThemeMode;
  onSelectOcean: (ocean: OceanRecord, focusMap?: boolean) => void;
}

export function OceansView({ t, language, theme, onSelectOcean }: OceansViewProps) {
  const isDark = theme === 'dark';
  const depthData = OCEANS.map((o) => ({
    name: language === 'bn' ? o.nameBn : o.nameEn,
    depth: o.maxDepthM,
  }));

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-slate-50 dark:bg-slate-950">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 space-y-6">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            {t.explorers.oceansTitle}
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {OCEANS.map((o) => (
            <div
              key={o.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums font-mono">
                  {formatArea(o.areaKm2)}
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  max {o.maxDepthM.toLocaleString('en-US')} m
                </div>
                <h2 className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-50">
                  {language === 'bn' ? o.nameBn : o.nameEn}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {language === 'bn' ? o.summaryBn : o.summaryEn}
                </p>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onSelectOcean(o, true)}
                  className="px-3 py-1.5 text-xs font-medium rounded-md bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white transition-colors"
                >
                  {t.actions.returnToMap}
                </button>
                <button
                  type="button"
                  onClick={() => onSelectOcean(o, false)}
                  className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  {t.inspector.tabOverview}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-4">
            {t.explorers.depthComparisonTitle}
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={depthData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1E293B' : '#E2E8F0'} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }}
                />
                <YAxis tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                    borderColor: isDark ? '#334155' : '#CBD5E1',
                    color: isDark ? '#F1F5F9' : '#0F172A',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="depth" fill={isDark ? '#2DD4BF' : '#0F766E'} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
