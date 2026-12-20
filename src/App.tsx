import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { TopNav } from './components/TopNav';
import {
  CONTINENTS,
  COUNTRIES,
  GEOGRAPHY_TOPICS,
  OCEANS,
  PHYSICAL_FEATURES,
  REFERENCE_LINES,
  getContinentNameBn,
} from './data/atlasData';
import { ContinentsView, OceansView } from './features/ContinentsOceansView';
import { CountriesView } from './features/CountriesView';
import { FeaturesView, TopicsView } from './features/FeaturesTopicsView';
import { FavoritesView, NotesLibraryView } from './features/LibraryView';
import { useAtlasLibrary } from './hooks/useAtlasLibrary';
import { usePreferences } from './hooks/usePreferences';
import { WorldMap } from './maps/WorldMap';
import { InspectorPanel } from './panels/InspectorPanel';
import { getTranslations } from './translations';
import type {
  AtlasSectionId,
  AtlasSelection,
  CountryRecord,
  FavoriteRecord,
  QuickSearchItem,
} from './types/atlas';

export default function App() {
  const { preferences, updatePreference, resetPreferences } = usePreferences();
  const library = useAtlasLibrary();
  const t = useMemo(() => getTranslations(preferences.language), [preferences.language]);

  const workspaceRef = useRef<HTMLDivElement>(null);

  const [activeSection, setActiveSection] = useState<AtlasSectionId>('map');
  const [selection, setSelection] = useState<AtlasSelection | null>(null);
  const [focusTarget, setFocusTarget] = useState<{
    center: [number, number];
    zoom: number;
    nonce: number;
  } | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isInspectorOpen, setIsInspectorOpen] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [layoutNonce, setLayoutNonce] = useState(0);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement && workspaceRef.current) {
        await workspaceRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      setIsSidebarCollapsed((prev) => !prev);
      setIsInspectorOpen((prev) => !prev);
      setLayoutNonce((n) => n + 1);
    }
  }, []);

  const handleToggleSidebar = useCallback(() => {
    if (window.innerWidth < 768) {
      setIsMobileSidebarOpen((prev) => !prev);
    } else {
      setIsSidebarCollapsed((prev) => !prev);
      setLayoutNonce((n) => n + 1);
    }
  }, []);

  const triggerFocus = useCallback((center: [number, number], zoom: number) => {
    setActiveSection('map');
    setFocusTarget({ center, zoom, nonce: Date.now() });
  }, []);

  const handleFocusSelection = useCallback(
    (sel: AtlasSelection) => {
      switch (sel.kind) {
        case 'country': {
          const z =
            sel.item.areaKm2 && sel.item.areaKm2 > 5_000_000
              ? 3
              : sel.item.areaKm2 && sel.item.areaKm2 < 80_000
              ? 6
              : 4;
          triggerFocus(sel.item.latlng, z);
          break;
        }
        case 'continent':
          triggerFocus(sel.item.center, sel.item.zoom);
          break;
        case 'ocean':
          triggerFocus(sel.item.center, sel.item.zoom);
          break;
        case 'feature':
          triggerFocus(sel.item.coordinates, sel.item.geometryType === 'line' ? 4 : 5);
          break;
        case 'referenceLine':
          if (sel.item.orientation === 'latitude') {
            triggerFocus([sel.item.value, 10], 2);
          } else {
            triggerFocus([10, sel.item.value === 180 ? 180 : 0], 2);
          }
          break;
        default:
          setActiveSection('map');
      }
    },
    [triggerFocus]
  );

  const handleSelect = useCallback((sel: AtlasSelection) => {
    setSelection(sel);
    setIsInspectorOpen(true);
  }, []);

  const searchItems = useMemo<QuickSearchItem[]>(() => {
    const countryItems: QuickSearchItem[] = COUNTRIES.map((c) => ({
      id: `country-${c.cca3}`,
      kind: 'country',
      labelEn: c.nameEn,
      labelBn: c.nameBn || c.nameEn,
      subtitleEn: c.capitalEn ? `${c.capitalEn} · ${c.cca2}` : c.cca2,
      subtitleBn: c.capitalBn ? `${c.capitalBn} · ${c.cca2}` : c.cca2,
      sectionId: 'map',
      entityId: c.cca3,
    }));

    const contItems: QuickSearchItem[] = CONTINENTS.map((c) => ({
      id: `cont-${c.id}`,
      kind: 'continent',
      labelEn: c.nameEn,
      labelBn: c.nameBn,
      subtitleEn: 'Continent',
      subtitleBn: 'মহাদেশ',
      sectionId: 'map',
      entityId: c.id,
    }));

    const oceanItems: QuickSearchItem[] = OCEANS.map((o) => ({
      id: `ocean-${o.id}`,
      kind: 'ocean',
      labelEn: o.nameEn,
      labelBn: o.nameBn,
      subtitleEn: 'Ocean',
      subtitleBn: 'মহাসাগর',
      sectionId: 'map',
      entityId: o.id,
    }));

    const featItems: QuickSearchItem[] = PHYSICAL_FEATURES.map((f) => ({
      id: `feat-${f.id}`,
      kind: 'feature',
      labelEn: f.nameEn,
      labelBn: f.nameBn,
      subtitleEn: f.locationEn,
      subtitleBn: f.locationBn,
      sectionId: 'map',
      entityId: f.id,
    }));

    const lineItems: QuickSearchItem[] = REFERENCE_LINES.map((l) => ({
      id: `line-${l.id}`,
      kind: 'referenceLine',
      labelEn: l.nameEn,
      labelBn: l.nameBn,
      subtitleEn: l.displayDegEn,
      subtitleBn: l.displayDegBn,
      sectionId: 'map',
      entityId: l.id,
    }));

    const topicItems: QuickSearchItem[] = GEOGRAPHY_TOPICS.map((tp) => ({
      id: `topic-${tp.id}`,
      kind: 'topic',
      labelEn: tp.titleEn,
      labelBn: tp.titleBn,
      subtitleEn: 'Topic',
      subtitleBn: 'বিষয়',
      sectionId: 'topics',
      entityId: tp.id,
    }));

    return [...countryItems, ...contItems, ...oceanItems, ...featItems, ...lineItems, ...topicItems];
  }, []);

  const handleSelectSearchItem = useCallback(
    (item: QuickSearchItem) => {
      switch (item.kind) {
        case 'country': {
          const c = COUNTRIES.find((x) => x.cca3 === item.entityId);
          if (c) {
            const sel: AtlasSelection = { kind: 'country', item: c };
            handleSelect(sel);
            handleFocusSelection(sel);
          }
          break;
        }
        case 'continent': {
          const cont = CONTINENTS.find((x) => x.id === item.entityId);
          if (cont) {
            const sel: AtlasSelection = { kind: 'continent', item: cont };
            handleSelect(sel);
            handleFocusSelection(sel);
          }
          break;
        }
        case 'ocean': {
          const o = OCEANS.find((x) => x.id === item.entityId);
          if (o) {
            const sel: AtlasSelection = { kind: 'ocean', item: o };
            handleSelect(sel);
            handleFocusSelection(sel);
          }
          break;
        }
        case 'feature': {
          const f = PHYSICAL_FEATURES.find((x) => x.id === item.entityId);
          if (f) {
            const sel: AtlasSelection = { kind: 'feature', item: f };
            handleSelect(sel);
            handleFocusSelection(sel);
          }
          break;
        }
        case 'referenceLine': {
          const l = REFERENCE_LINES.find((x) => x.id === item.entityId);
          if (l) {
            const sel: AtlasSelection = { kind: 'referenceLine', item: l };
            handleSelect(sel);
            handleFocusSelection(sel);
          }
          break;
        }
        case 'topic': {
          const tp = GEOGRAPHY_TOPICS.find((x) => x.id === item.entityId);
          if (tp) {
            setActiveSection('topics');
            handleSelect({ kind: 'topic', item: tp });
          }
          break;
        }
        default:
          setActiveSection(item.sectionId);
      }
    },
    [handleFocusSelection, handleSelect]
  );

  const handleToggleCountryFavorite = useCallback(
    (country: CountryRecord) => {
      void library.toggleFavorite({
        entityKey: `country:${country.cca3}`,
        entityKind: 'country',
        titleEn: country.nameEn,
        titleBn: country.nameBn,
        subtitleEn: country.continent,
        subtitleBn: getContinentNameBn(country.continent),
      });
    },
    [library]
  );

  const handleOpenFavorite = useCallback(
    (fav: FavoriteRecord) => {
      const [kind, id] = fav.entityKey.split(':');
      if (kind === 'country') {
        const c = COUNTRIES.find((x) => x.cca3 === id);
        if (c) {
          const sel: AtlasSelection = { kind: 'country', item: c };
          handleSelect(sel);
          handleFocusSelection(sel);
        }
      } else if (kind === 'continent') {
        const c = CONTINENTS.find((x) => x.id === id);
        if (c) {
          const sel: AtlasSelection = { kind: 'continent', item: c };
          handleSelect(sel);
          handleFocusSelection(sel);
        }
      } else if (kind === 'ocean') {
        const o = OCEANS.find((x) => x.id === id);
        if (o) {
          const sel: AtlasSelection = { kind: 'ocean', item: o };
          handleSelect(sel);
          handleFocusSelection(sel);
        }
      } else if (kind === 'feature') {
        const f = PHYSICAL_FEATURES.find((x) => x.id === id);
        if (f) {
          const sel: AtlasSelection = { kind: 'feature', item: f };
          handleSelect(sel);
          handleFocusSelection(sel);
        }
      } else if (kind === 'ref') {
        const l = REFERENCE_LINES.find((x) => x.id === id);
        if (l) {
          const sel: AtlasSelection = { kind: 'referenceLine', item: l };
          handleSelect(sel);
          handleFocusSelection(sel);
        }
      } else if (kind === 'topic') {
        const tp = GEOGRAPHY_TOPICS.find((x) => x.id === id);
        if (tp) {
          setActiveSection('topics');
          handleSelect({ kind: 'topic', item: tp });
        }
      }
    },
    [handleFocusSelection, handleSelect]
  );

  const renderMainContent = () => {
    switch (activeSection) {
      case 'map':
        return (
          <WorldMap
            t={t}
            language={preferences.language}
            theme={preferences.theme}
            defaultZoom={preferences.defaultZoom}
            showGraticule={preferences.showGraticule}
            showMajorParallels={preferences.showMajorParallels}
            showPhysicalMarkers={preferences.showPhysicalMarkers}
            showOnlineTiles={preferences.showOnlineTiles}
            showLabels={preferences.showLabels}
            selection={selection}
            focusTarget={focusTarget}
            layoutNonce={layoutNonce}
            onSelect={handleSelect}
            onToggleGraticule={() =>
              updatePreference('showGraticule', !preferences.showGraticule)
            }
            onToggleParallels={() =>
              updatePreference('showMajorParallels', !preferences.showMajorParallels)
            }
            onTogglePhysical={() =>
              updatePreference('showPhysicalMarkers', !preferences.showPhysicalMarkers)
            }
            onToggleOnlineTiles={() =>
              updatePreference('showOnlineTiles', !preferences.showOnlineTiles)
            }
            onToggleLabels={() => updatePreference('showLabels', !preferences.showLabels)}
          />
        );
      case 'countries':
        return (
          <CountriesView
            t={t}
            language={preferences.language}
            selectedCca3={selection?.kind === 'country' ? selection.item.cca3 : null}
            isFavorite={library.isFavoriteKey}
            onSelectCountry={(country, zoomMap) => {
              const sel: AtlasSelection = { kind: 'country', item: country };
              handleSelect(sel);
              if (zoomMap) handleFocusSelection(sel);
            }}
            onToggleFavorite={handleToggleCountryFavorite}
          />
        );
      case 'continents':
        return (
          <ContinentsView
            t={t}
            language={preferences.language}
            theme={preferences.theme}
            onSelectContinent={(cont, focusMap) => {
              const sel: AtlasSelection = { kind: 'continent', item: cont };
              handleSelect(sel);
              if (focusMap) handleFocusSelection(sel);
            }}
          />
        );
      case 'oceans':
        return (
          <OceansView
            t={t}
            language={preferences.language}
            theme={preferences.theme}
            onSelectOcean={(ocean, focusMap) => {
              const sel: AtlasSelection = { kind: 'ocean', item: ocean };
              handleSelect(sel);
              if (focusMap) handleFocusSelection(sel);
            }}
          />
        );
      case 'mountains':
      case 'rivers':
      case 'deserts':
      case 'waterbodies':
      case 'passages':
        return (
          <FeaturesView
            t={t}
            language={preferences.language}
            category={activeSection}
            onSelectFeature={(feat, focusMap) => {
              const sel: AtlasSelection = { kind: 'feature', item: feat };
              handleSelect(sel);
              if (focusMap) handleFocusSelection(sel);
            }}
          />
        );
      case 'topics':
        return (
          <TopicsView
            t={t}
            language={preferences.language}
            onSelectTopic={(tp) => handleSelect({ kind: 'topic', item: tp })}
            onFocusReferenceLine={(line) => {
              const sel: AtlasSelection = { kind: 'referenceLine', item: line };
              handleSelect(sel);
              handleFocusSelection(sel);
            }}
          />
        );
      case 'favorites':
        return (
          <FavoritesView
            t={t}
            language={preferences.language}
            favorites={library.favorites}
            onRemoveFavorite={(fav) => void library.toggleFavorite(fav)}
            onOpenFavorite={handleOpenFavorite}
          />
        );
      case 'notes':
        return (
          <NotesLibraryView
            t={t}
            notes={library.notes}
            onToggleFavorite={async (id, current) => {
              await library.updateNote(id, { isFavorite: !current });
            }}
            onDeleteNote={library.deleteNote}
            onRefresh={library.refresh}
          />
        );
      case 'settings':
        return (
          <SettingsView
            t={t}
            preferences={preferences}
            onUpdate={updatePreference}
            onReset={resetPreferences}
            onReturnToMap={() => setActiveSection('map')}
          />
        );
    }
  };

  return (
    <div
      ref={workspaceRef}
      className="h-screen w-screen overflow-hidden flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
    >
      <TopNav
        t={t}
        language={preferences.language}
        theme={preferences.theme}
        isFullscreen={isFullscreen}
        isInspectorOpen={isInspectorOpen}
        activeSection={activeSection}
        searchItems={searchItems}
        onToggleSidebar={handleToggleSidebar}
        onToggleInspector={() => {
          setIsInspectorOpen((prev) => !prev);
          setLayoutNonce((n) => n + 1);
        }}
        onLanguageChange={(lang) => updatePreference('language', lang)}
        onThemeToggle={() =>
          updatePreference('theme', preferences.theme === 'dark' ? 'light' : 'dark')
        }
        onFullscreenToggle={handleToggleFullscreen}
        onOpenSettings={() => setActiveSection('settings')}
        onSelectSearchItem={handleSelectSearchItem}
      />

      <div className="flex-1 min-h-0 flex overflow-hidden">
        <Sidebar
          t={t}
          activeSection={activeSection}
          isCollapsed={isSidebarCollapsed}
          isMobileOpen={isMobileSidebarOpen}
          onSelectSection={(sec) => setActiveSection(sec)}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
        />

        <main className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden">
          {renderMainContent()}
        </main>

        <InspectorPanel
          t={t}
          language={preferences.language}
          isOpen={isInspectorOpen}
          selection={selection}
          notes={library.notes}
          isFavorite={library.isFavoriteKey}
          onSelect={handleSelect}
          onClearSelection={() => setSelection(null)}
          onClose={() => {
            setIsInspectorOpen(false);
            setLayoutNonce((n) => n + 1);
          }}
          onFocusOnMap={handleFocusSelection}
          onToggleFavorite={(rec) => void library.toggleFavorite(rec)}
          onAddNote={library.addNote}
          onUpdateNote={library.updateNote}
          onDeleteNote={library.deleteNote}
        />
      </div>
    </div>
  );
}
