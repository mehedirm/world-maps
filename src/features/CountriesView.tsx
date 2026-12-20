import { useMemo, useState } from 'react';
import { Bookmark, Search } from 'lucide-react';
import {
  CONTINENTS,
  COUNTRIES,
  formatArea,
  getCapitalDisplayName,
  getContinentNameBn,
  getCountryDisplayName,
} from '../data/atlasData';
import type { TranslationDictionary } from '../translations/en';
import type { CountryRecord, Language } from '../types/atlas';

interface CountriesViewProps {
  t: TranslationDictionary;
  language: Language;
  selectedCca3: string | null;
  isFavorite: (entityKey: string) => boolean;
  onSelectCountry: (country: CountryRecord, zoomMap?: boolean) => void;
  onToggleFavorite: (country: CountryRecord) => void;
}

export function CountriesView({
  t,
  language,
  selectedCca3,
  isFavorite,
  onSelectCountry,
  onToggleFavorite,
}: CountriesViewProps) {
  const [query, setQuery] = useState('');
  const [continentFilter, setContinentFilter] = useState('all');
  const [sovereignOnly, setSovereignOnly] = useState(true);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COUNTRIES.filter((c) => {
      if (sovereignOnly && c.recognitionStatus !== 'un_member' && c.recognitionStatus !== 'observer') {
        return false;
      }
      if (continentFilter !== 'all' && c.continent !== continentFilter) {
        return false;
      }
      if (!q) return true;
      return (
        c.nameEn.toLowerCase().includes(q) ||
        c.officialNameEn.toLowerCase().includes(q) ||
        (c.nameBn?.toLowerCase().includes(q) ?? false) ||
        (c.capitalEn?.toLowerCase().includes(q) ?? false) ||
        (c.capitalBn?.toLowerCase().includes(q) ?? false) ||
        c.cca2.toLowerCase().includes(q) ||
        c.cca3.toLowerCase().includes(q)
      );
    });
  }, [continentFilter, query, sovereignOnly]);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-slate-50 dark:bg-slate-950">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 space-y-5">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            {t.explorers.countriesTitle}
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 max-w-3xl">
            {t.explorers.countriesNote}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.explorers.searchCountries}
              className="w-full h-9 pl-9 pr-3 text-sm rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-600"
            />
          </div>

          <select
            value={continentFilter}
            onChange={(e) => setContinentFilter(e.target.value)}
            className="h-9 px-3 text-sm rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-600"
          >
            <option value="all">{t.explorers.filterAll}</option>
            {CONTINENTS.map((cont) => (
              <option key={cont.id} value={cont.matchKey}>
                {language === 'bn' ? cont.nameBn : cont.nameEn}
              </option>
            ))}
          </select>

          <div className="inline-flex p-0.5 rounded-md bg-slate-200/70 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setSovereignOnly(true)}
              className={`px-2.5 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap ${
                sovereignOnly
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t.explorers.filterSovereign}
            </button>
            <button
              type="button"
              onClick={() => setSovereignOnly(false)}
              className={`px-2.5 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap ${
                !sovereignOnly
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t.explorers.filterAll} ({COUNTRIES.length})
            </button>
          </div>
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {filtered.length} {t.explorers.countriesCountLabel}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.explorers.noMatches}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-4">{language === 'bn' ? 'দেশ' : 'Country'}</th>
                    <th className="py-2.5 px-3">{t.inspector.capital}</th>
                    <th className="py-2.5 px-3 hidden sm:table-cell">{t.inspector.continent}</th>
                    <th className="py-2.5 px-3 text-right hidden md:table-cell">{t.inspector.area}</th>
                    <th className="py-2.5 px-3 text-right">{language === 'bn' ? 'সংরক্ষণ' : 'Save'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filtered.map((country) => {
                    const selected = selectedCca3 === country.cca3;
                    const fav = isFavorite(`country:${country.cca3}`);
                    return (
                      <tr
                        key={country.cca3}
                        onClick={() => onSelectCountry(country, false)}
                        className={`cursor-pointer transition-colors ${
                          selected
                            ? 'bg-sky-50/80 dark:bg-sky-950/40'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <td className="py-2.5 px-4">
                          <div className="flex items-center gap-2">
                            {country.flag && <span aria-hidden="true">{country.flag}</span>}
                            <div className="min-w-0">
                              <div className="font-medium text-slate-900 dark:text-slate-100 truncate">
                                {getCountryDisplayName(country, language)}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                                {country.cca2} · {country.cca3}
                                {language === 'bn' && country.nameBn ? ` · ${country.nameEn}` : ''}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                          {getCapitalDisplayName(country, language)}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 hidden sm:table-cell">
                          {language === 'bn' ? getContinentNameBn(country.continent) : country.continent}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-xs text-slate-700 dark:text-slate-300 hidden md:table-cell">
                          {formatArea(country.areaKm2)}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleFavorite(country);
                            }}
                            aria-label={fav ? t.actions.favoriteRemove : t.actions.favoriteAdd}
                            className={`p-1.5 rounded-sm transition-colors ${
                              fav
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                            }`}
                          >
                            <Bookmark className="w-4 h-4" fill={fav ? 'currentColor' : 'none'} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
