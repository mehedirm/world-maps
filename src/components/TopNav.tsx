import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  Moon,
  PanelLeft,
  PanelRight,
  Search,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import type { TranslationDictionary } from '../translations/en';
import type { AtlasSectionId, Language, QuickSearchItem, ThemeMode } from '../types/atlas';

interface TopNavProps {
  t: TranslationDictionary;
  language: Language;
  theme: ThemeMode;
  isFullscreen: boolean;
  isInspectorOpen: boolean;
  activeSection: AtlasSectionId;
  searchItems: QuickSearchItem[];
  onToggleSidebar: () => void;
  onToggleInspector: () => void;
  onLanguageChange: (lang: Language) => void;
  onThemeToggle: () => void;
  onFullscreenToggle: () => void;
  onOpenSettings: () => void;
  onSelectSearchItem: (item: QuickSearchItem) => void;
}

export function TopNav({
  t,
  language,
  theme,
  isFullscreen,
  isInspectorOpen,
  activeSection,
  searchItems,
  onToggleSidebar,
  onToggleInspector,
  onLanguageChange,
  onThemeToggle,
  onFullscreenToggle,
  onOpenSettings,
  onSelectSearchItem,
}: TopNavProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return searchItems.slice(0, 8);
    return searchItems
      .filter(
        (item) =>
          item.labelEn.toLowerCase().includes(q) ||
          item.labelBn.toLowerCase().includes(q) ||
          item.subtitleEn.toLowerCase().includes(q) ||
          item.subtitleBn.toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [query, searchItems]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="h-14 shrink-0 flex items-center justify-between gap-4 px-3 sm:px-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 z-30">
      {/* Left: sidebar toggle + single-line brand wordmark */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={t.actions.toggleSidebar}
          title={t.actions.toggleSidebar}
          className="h-9 w-9 inline-flex items-center justify-center rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-sky-600"
        >
          <PanelLeft className="w-[18px] h-[18px]" />
        </button>

        <span className="text-[17px] font-semibold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0">
          {t.brand}
        </span>
      </div>

      {/* Center: Global quick search */}
      <div ref={searchRef} className="relative flex-1 max-w-md min-w-0">
        <label htmlFor="atlas-global-search" className="sr-only">
          {t.searchPlaceholder}
        </label>
        <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          id="atlas-global-search"
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setIsOpen(false);
            }
          }}
          placeholder={t.searchPlaceholder}
          className="w-full h-9 pl-9 pr-8 text-sm rounded-md bg-slate-100/90 dark:bg-slate-800/80 border border-transparent focus:border-sky-600 dark:focus:border-sky-400 focus:bg-white dark:focus:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 outline-none transition-colors"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setIsOpen(false);
            }}
            aria-label={t.searchClear}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}

        {isOpen && (
          <div className="absolute left-0 right-0 mt-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md shadow-lg overflow-hidden z-50">
            {filtered.length === 0 ? (
              <div className="px-3.5 py-3 text-sm text-slate-500 dark:text-slate-400">
                {t.searchEmpty}
              </div>
            ) : (
              <ul role="listbox" className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((item) => {
                  const primary = language === 'bn' ? item.labelBn : item.labelEn;
                  const secondary = language === 'bn' ? item.labelEn : item.labelBn;
                  const subtitle = language === 'bn' ? item.subtitleBn : item.subtitleEn;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectSearchItem(item);
                          setQuery('');
                          setIsOpen(false);
                        }}
                        className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors flex items-baseline justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                            {primary}
                            <span className="ml-2 text-xs font-normal text-slate-500 dark:text-slate-400">
                              {secondary}
                            </span>
                          </div>
                        </div>
                        <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                          {subtitle}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Right: utility controls */}
      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
        <div
          role="group"
          aria-label={t.actions.switchLanguage}
          className="flex items-center p-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shrink-0"
        >
          <button
            type="button"
            onClick={() => onLanguageChange('en')}
            className={`px-2 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
              language === 'en'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => onLanguageChange('bn')}
            className={`px-2 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
              language === 'bn'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            বাং
          </button>
        </div>

        <button
          type="button"
          onClick={onThemeToggle}
          aria-label={t.actions.toggleTheme}
          title={t.actions.toggleTheme}
          className="h-9 w-9 inline-flex items-center justify-center rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
        </button>

        <button
          type="button"
          onClick={onFullscreenToggle}
          aria-label={isFullscreen ? t.actions.fullscreenExit : t.actions.fullscreenEnter}
          title={isFullscreen ? t.actions.fullscreenExit : t.actions.fullscreenEnter}
          className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          {isFullscreen ? (
            <Minimize2 className="w-[17px] h-[17px]" />
          ) : (
            <Maximize2 className="w-[17px] h-[17px]" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label={t.actions.openSettings}
          title={t.actions.openSettings}
          className={`h-9 w-9 inline-flex items-center justify-center rounded-md transition-colors ${
            activeSection === 'settings'
              ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Settings className="w-[18px] h-[18px]" />
        </button>

        <button
          type="button"
          onClick={onToggleInspector}
          aria-label={t.actions.toggleInspector}
          title={t.actions.toggleInspector}
          className={`h-9 w-9 inline-flex items-center justify-center rounded-md transition-colors ${
            isInspectorOpen
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <PanelRight className="w-[18px] h-[18px]" />
        </button>
      </div>
    </header>
  );
}
