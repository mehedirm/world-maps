import type { ComponentType } from 'react';
import {
  BookOpen,
  Bookmark,
  Compass,
  Flag,
  Globe,
  Layers,
  Map as MapIcon,
  Mountain,
  NotebookPen,
  Settings,
  Sun,
  Waves,
  Droplets,
} from 'lucide-react';
import type { TranslationDictionary } from '../translations/en';
import type { AtlasSectionId, NavGroupId } from '../types/atlas';

interface NavEntry {
  id: AtlasSectionId;
  icon: ComponentType<{ className?: string }>;
}

const NAV_GROUPS: Array<{ id: NavGroupId; items: NavEntry[] }> = [
  {
    id: 'explore',
    items: [
      { id: 'map', icon: MapIcon },
      { id: 'countries', icon: Flag },
      { id: 'continents', icon: Globe },
      { id: 'oceans', icon: Waves },
    ],
  },
  {
    id: 'physical',
    items: [
      { id: 'mountains', icon: Mountain },
      { id: 'rivers', icon: Droplets },
      { id: 'deserts', icon: Sun },
      { id: 'waterbodies', icon: Layers },
      { id: 'passages', icon: Compass },
    ],
  },
  {
    id: 'knowledge',
    items: [{ id: 'topics', icon: BookOpen }],
  },
  {
    id: 'personal',
    items: [
      { id: 'favorites', icon: Bookmark },
      { id: 'notes', icon: NotebookPen },
    ],
  },
];

interface SidebarProps {
  t: TranslationDictionary;
  activeSection: AtlasSectionId;
  isCollapsed: boolean;
  isMobileOpen: boolean;
  onSelectSection: (section: AtlasSectionId) => void;
  onCloseMobile: () => void;
}

export function Sidebar({
  t,
  activeSection,
  isCollapsed,
  isMobileOpen,
  onSelectSection,
  onCloseMobile,
}: SidebarProps) {
  const handleSelect = (section: AtlasSectionId) => {
    onSelectSection(section);
    onCloseMobile();
  };

  const renderContent = (compact: boolean) => (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      <nav aria-label={t.brand} className="flex-1 overflow-y-auto py-3 px-2 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.id}>
            {!compact && (
              <div className="px-2.5 pb-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.navGroups[group.id]}
              </div>
            )}
            <ul className="space-y-0.5">
              {group.items.map(({ id, icon: Icon }) => {
                const isActive = activeSection === id;
                const label = t.nav[id];
                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(id)}
                      title={compact ? label : undefined}
                      aria-current={isActive ? 'page' : undefined}
                      className={`w-full flex items-center ${
                        compact ? 'justify-center px-0' : 'gap-2.5 px-2.5'
                      } h-9 rounded-md text-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 ${
                        isActive
                          ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 font-medium'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="w-[17px] h-[17px] shrink-0" />
                      {!compact && <span className="truncate">{label}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="p-2 border-t border-slate-200 dark:border-slate-800 shrink-0">
        <button
          type="button"
          onClick={() => handleSelect('settings')}
          title={compact ? t.nav.settings : undefined}
          aria-current={activeSection === 'settings' ? 'page' : undefined}
          className={`w-full flex items-center ${
            compact ? 'justify-center px-0' : 'gap-2.5 px-2.5'
          } h-9 rounded-md text-sm transition-colors whitespace-nowrap shrink-0 ${
            activeSection === 'settings'
              ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 font-medium'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Settings className="w-[17px] h-[17px] shrink-0" />
          {!compact && <span className="truncate">{t.nav.settings}</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop collapsible sidebar */}
      <aside
        className={`hidden md:block shrink-0 h-full transition-[width] duration-150 ease-out ${
          isCollapsed ? 'w-14' : 'w-60'
        }`}
      >
        {renderContent(isCollapsed)}
      </aside>

      {/* Mobile overlay drawer */}
      {isMobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[82vw] h-full shadow-xl z-50">
            {renderContent(false)}
          </aside>
        </div>
      )}
    </>
  );
}
