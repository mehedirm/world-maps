import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  CircleMarker,
  GeoJSON,
  MapContainer,
  Marker,
  Polyline,
  ScaleControl,
  TileLayer,
  Tooltip,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import type { Layer, PathOptions } from 'leaflet';
import type { Feature, Geometry } from 'geojson';
import { Minus, Plus, RotateCcw, WifiOff } from 'lucide-react';
import {
  CITIES,
  COUNTRIES,
  COUNTRY_BY_CCA3,
  COUNTRY_BY_CCN3,
  OCEANS,
  PHYSICAL_FEATURES,
  REFERENCE_LINES,
  getCountryDisplayName,
} from '../data/atlasData';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type { TranslationDictionary } from '../translations/en';
import type {
  AtlasSelection,
  CountryRecord,
  Language,
  PhysicalFeature,
  ReferenceLine,
  ThemeMode,
} from '../types/atlas';
import { getWorldCountriesGeoJson, type WorldCountryProperties } from './worldGeometry';

const GRATICULE_LATS = [-75, -60, -45, -30, -15, 0, 15, 30, 45, 60, 75];
const GRATICULE_LONS = [
  -165, -150, -135, -120, -105, -90, -75, -60, -45, -30, -15, 0, 15, 30, 45, 60, 75, 90, 105,
  120, 135, 150, 165,
];

// Curated printed-atlas political coloring palettes (12 distinct harmonious shades)
const POLITICAL_PALETTE_LIGHT = [
  '#FDE68A', // warm butter yellow
  '#BFDBFE', // soft sky
  '#BBF7D0', // fresh mint green
  '#FBCFE8', // dusty rose
  '#FED7AA', // soft apricot
  '#DDD6FE', // gentle lavender
  '#A7F3D0', // seafoam green
  '#FECACA', // light coral
  '#D9F99D', // spring lime tint
  '#C7D2FE', // periwinkle
  '#F5D0FE', // orchid mist
  '#FDE0C5', // warm sand peach
];

const POLITICAL_PALETTE_DARK = [
  '#713F12', // deep ochre
  '#1E3A5F', // deep steel blue
  '#14532D', // forest sage
  '#701A4B', // muted plum rose
  '#7C2D12', // warm sienna
  '#3B2F63', // dusky indigo
  '#115E59', // deep teal
  '#7F1D1D', // muted burgundy
  '#365314', // moss olive
  '#312E81', // midnight slate violet
  '#581C87', // deep amethyst
  '#5C4033', // warm umber
];

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function getPoliticalFillColor(key: string, isDark: boolean): string {
  if (key === 'ATA') {
    return isDark ? '#334155' : '#F1F5F9'; // Antarctica rendered icy white/cool slate
  }
  const palette = isDark ? POLITICAL_PALETTE_DARK : POLITICAL_PALETTE_LIGHT;
  return palette[hashString(key) % palette.length];
}

function featureToCountry(feat: Feature<Geometry, WorldCountryProperties>): CountryRecord | null {
  if (feat.id !== undefined && feat.id !== null) {
    const padded = String(feat.id).padStart(3, '0');
    const byId = COUNTRY_BY_CCN3.get(String(feat.id)) || COUNTRY_BY_CCN3.get(padded);
    if (byId) return byId;
  }
  const name = feat.properties?.name;
  if (name === 'Kosovo') {
    return COUNTRIES.find((c) => c.cca3 === 'UNK') ?? null;
  }
  return null;
}

function getFeatureColor(feature: PhysicalFeature, dark: boolean): string {
  switch (feature.category) {
    case 'mountains':
      return dark ? '#F59E0B' : '#B45309';
    case 'rivers':
      return dark ? '#38BDF8' : '#0284C7';
    case 'deserts':
      return dark ? '#FBBF24' : '#D97706';
    case 'waterbodies':
      return dark ? '#2DD4BF' : '#0F766E';
    case 'passages':
      return dark ? '#A78BFA' : '#6D28D9';
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function createTextIcon(html: string, anchor: [number, number] = [0, 0]): L.DivIcon {
  return L.divIcon({
    className: 'atlas-map-label-root',
    html,
    iconSize: [0, 0],
    iconAnchor: anchor,
  });
}

interface MapEventsBridgeProps {
  onCoords: (coords: { lat: number; lng: number } | null) => void;
  onZoom: (zoom: number) => void;
  mapRef: React.MutableRefObject<L.Map | null>;
}

function MapEventsBridge({ onCoords, onZoom, mapRef }: MapEventsBridgeProps) {
  const map = useMap();

  useEffect(() => {
    mapRef.current = map;
    onZoom(map.getZoom());
    const timer = window.setTimeout(() => map.invalidateSize(), 180);
    return () => window.clearTimeout(timer);
  }, [map, mapRef, onZoom]);

  useMapEvents({
    mousemove(e) {
      onCoords({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
    mouseout() {
      onCoords(null);
    },
    zoomend() {
      onZoom(map.getZoom());
    },
  });

  return null;
}

interface FocusControllerProps {
  focusTarget: { center: [number, number]; zoom: number; nonce: number } | null;
}

function FocusController({ focusTarget }: FocusControllerProps) {
  const map = useMap();

  useEffect(() => {
    if (!focusTarget) return;
    map.flyTo(focusTarget.center, focusTarget.zoom, { duration: 0.7 });
  }, [focusTarget, map]);

  return null;
}

interface WorldMapProps {
  t: TranslationDictionary;
  language: Language;
  theme: ThemeMode;
  defaultZoom: number;
  showGraticule: boolean;
  showMajorParallels: boolean;
  showPhysicalMarkers: boolean;
  showOnlineTiles: boolean;
  showLabels: boolean;
  selection: AtlasSelection | null;
  focusTarget: { center: [number, number]; zoom: number; nonce: number } | null;
  layoutNonce: number;
  onSelect: (sel: AtlasSelection) => void;
  onToggleGraticule: () => void;
  onToggleParallels: () => void;
  onTogglePhysical: () => void;
  onToggleOnlineTiles: () => void;
  onToggleLabels: () => void;
}

export function WorldMap({
  t,
  language,
  theme,
  defaultZoom,
  showGraticule,
  showMajorParallels,
  showPhysicalMarkers,
  showOnlineTiles,
  showLabels,
  selection,
  focusTarget,
  layoutNonce,
  onSelect,
  onToggleGraticule,
  onToggleParallels,
  onTogglePhysical,
  onToggleOnlineTiles,
  onToggleLabels,
}: WorldMapProps) {
  const isOnline = useOnlineStatus();
  const mapRef = useRef<L.Map | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [zoom, setZoom] = useState(defaultZoom);
  const isDark = theme === 'dark';

  const geoData = useMemo(() => getWorldCountriesGeoJson(), []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      mapRef.current?.invalidateSize();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [layoutNonce]);

  const selectedCca3 = selection?.kind === 'country' ? selection.item.cca3 : null;
  const highlightedContinent = selection?.kind === 'continent' ? selection.item.matchKey : null;
  const selectedFeatureId = selection?.kind === 'feature' ? selection.item.id : null;
  const selectedLineId = selection?.kind === 'referenceLine' ? selection.item.id : null;

  const getCountryStyle = useCallback(
    (feat?: Feature<Geometry, WorldCountryProperties>): PathOptions => {
      const country = feat ? featureToCountry(feat) : null;
      const colorKey = country?.cca3 || feat?.properties?.name || 'UNK';
      const isSelected = Boolean(selectedCca3 && country?.cca3 === selectedCca3);
      const isContinentMatch = Boolean(
        highlightedContinent && country?.continent === highlightedContinent
      );

      if (isSelected) {
        return {
          fillColor: isDark ? '#0284C7' : '#0B63A6',
          fillOpacity: 0.85,
          color: isDark ? '#E0F2FE' : '#082F49',
          weight: 2.2,
        };
      }

      if (isContinentMatch) {
        return {
          fillColor: getPoliticalFillColor(colorKey, isDark),
          fillOpacity: 0.96,
          color: isDark ? '#38BDF8' : '#0369A1',
          weight: 1.6,
        };
      }

      return {
        fillColor: getPoliticalFillColor(colorKey, isDark),
        fillOpacity: showOnlineTiles && isOnline ? 0.35 : 0.92,
        color: isDark ? '#475569' : '#64748B',
        weight: 0.85,
      };
    },
    [highlightedContinent, isDark, isOnline, selectedCca3, showOnlineTiles]
  );

  const geoLayerKey = `${theme}-${selectedCca3 ?? ''}-${highlightedContinent ?? ''}-${showOnlineTiles && isOnline}-${language}`;

  const onEachCountry = useCallback(
    (feat: Feature<Geometry, WorldCountryProperties>, layer: Layer) => {
      const country = featureToCountry(feat);
      const displayName = country
        ? getCountryDisplayName(country, language)
        : feat.properties?.name || 'Unknown territory';

      layer.bindTooltip(displayName, {
        sticky: true,
        direction: 'top',
        offset: [0, -6],
        className: 'atlas-leaflet-tooltip',
      });

      layer.on({
        mouseover: (e) => {
          const target = e.target as L.Path;
          const isCurrent = selectedCca3 && country?.cca3 === selectedCca3;
          if (!isCurrent) {
            target.setStyle({
              fillOpacity: showOnlineTiles && isOnline ? 0.55 : 1,
              weight: 1.8,
              color: isDark ? '#E2E8F0' : '#0F172A',
            });
          }
        },
        mouseout: (e) => {
          const target = e.target as L.Path;
          target.setStyle(getCountryStyle(feat));
        },
        click: () => {
          if (country) {
            onSelect({ kind: 'country', item: country });
          } else {
            onSelect({ kind: 'unmappedTerritory', name: displayName });
          }
        },
      });
    },
    [getCountryStyle, isDark, isOnline, language, onSelect, selectedCca3, showOnlineTiles]
  );

  // Zoom-progressive Country Name Labels directly on the map
  const visibleCountries = useMemo(() => {
    if (!showLabels) return [];
    return COUNTRIES.filter((c) => {
      if (!c.inMapGeometry) return false;
      const area = c.areaKm2 ?? 0;
      if (zoom < 2.5) return area >= 900_000 || c.cca3 === 'BGD';
      if (zoom < 3.5) return area >= 140_000 || c.cca3 === 'BGD' || c.cca3 === 'GBR' || c.cca3 === 'JPN';
      return true;
    });
  }, [showLabels, zoom]);

  // Zoom-progressive Capitals & Major Cities Labels
  const visibleCities = useMemo(() => {
    if (!showLabels) return [];
    if (zoom < 3) {
      // Only show a handful of major world capitals cleanly at wide zoom? Keep clear!
      return [];
    }
    if (zoom < 4.5) {
      return CITIES.filter((c) => c.isCapital);
    }
    return CITIES;
  }, [showLabels, zoom]);

  // Zoom-progressive Physical Feature Labels
  const visibleFeatureLabels = useMemo(() => {
    if (!showLabels || !showPhysicalMarkers) return [];
    if (zoom < 2.5) {
      return PHYSICAL_FEATURES.filter((f) =>
        ['himalayas', 'andes', 'sahara', 'amazon', 'nile', 'mediterranean-sea'].includes(f.id)
      );
    }
    if (zoom < 4) {
      return PHYSICAL_FEATURES.filter((f) => f.category !== 'passages');
    }
    return PHYSICAL_FEATURES;
  }, [showLabels, showPhysicalMarkers, zoom]);

  const handleZoomIn = () => mapRef.current?.zoomIn();
  const handleZoomOut = () => mapRef.current?.zoomOut();
  const handleReset = () => mapRef.current?.setView([18, 12], defaultZoom, { animate: true });

  const formatCoord = (val: number, posDir: string, negDir: string) =>
    `${Math.abs(val).toFixed(2)}° ${val >= 0 ? posDir : negDir}`;

  return (
    <div
      className="relative flex-1 min-h-0 overflow-hidden"
      style={{ backgroundColor: isDark ? '#0B1D33' : '#AAD3EC' }}
    >
      <MapContainer
        center={[18, 12]}
        zoom={defaultZoom}
        minZoom={1.5}
        maxZoom={10}
        worldCopyJump
        zoomControl={false}
        attributionControl={true}
        className="w-full h-full z-0"
        style={{ backgroundColor: isDark ? '#0B1D33' : '#AAD3EC' }}
      >
        <MapEventsBridge onCoords={setCoords} onZoom={setZoom} mapRef={mapRef} />
        <FocusController focusTarget={focusTarget} />
        <ScaleControl position="bottomright" imperial={false} />

        {/* Optional Online OSM Tile Layer */}
        {showOnlineTiles && isOnline && (
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url={
              isDark
                ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
                : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
            }
          />
        )}

        {/* Regular 15° Graticule Grid */}
        {showGraticule && (
          <>
            {GRATICULE_LATS.map((lat) => (
              <Polyline
                key={`grat-lat-${lat}`}
                positions={[
                  [lat, -180],
                  [lat, 180],
                ]}
                pathOptions={{
                  color: isDark ? '#1E3A5F' : '#89BDD9',
                  weight: 0.7,
                  opacity: 0.6,
                  interactive: false,
                }}
              />
            ))}
            {GRATICULE_LONS.map((lon) => (
              <Polyline
                key={`grat-lon-${lon}`}
                positions={[
                  [-85, lon],
                  [85, lon],
                ]}
                pathOptions={{
                  color: isDark ? '#1E3A5F' : '#89BDD9',
                  weight: 0.7,
                  opacity: 0.6,
                  interactive: false,
                }}
              />
            ))}
          </>
        )}

        {/* Colorful Natural Earth 110m Political Boundaries */}
        <GeoJSON
          key={geoLayerKey}
          data={geoData}
          style={getCountryStyle}
          onEachFeature={onEachCountry}
        />

        {/* Major Earth Reference Parallels & Meridians */}
        {showMajorParallels &&
          REFERENCE_LINES.map((line: ReferenceLine) => {
            const isSelected = selectedLineId === line.id;
            const color = isDark ? line.accentColorDark : line.accentColorLight;
            const positions: [number, number][] =
              line.orientation === 'latitude'
                ? [
                    [line.value, -180],
                    [line.value, 180],
                  ]
                : [
                    [-85, line.value],
                    [85, line.value],
                  ];

            const isDashed = line.id !== 'equator' && line.id !== 'prime-meridian';
            return (
              <Polyline
                key={`ref-${line.id}`}
                positions={positions}
                pathOptions={{
                  color,
                  weight: isSelected ? 3 : 1.4,
                  opacity: isSelected ? 1 : 0.72,
                  dashArray: isDashed ? '6 5' : undefined,
                }}
                eventHandlers={{
                  click: () => onSelect({ kind: 'referenceLine', item: line }),
                }}
              >
                {showLabels && (
                  <Tooltip sticky className="atlas-leaflet-tooltip">
                    {language === 'bn' ? line.nameBn : line.nameEn}
                  </Tooltip>
                )}
              </Polyline>
            );
          })}

        {/* Physical Feature Lines & Point Markers */}
        {showPhysicalMarkers &&
          PHYSICAL_FEATURES.map((feat) => {
            const color = getFeatureColor(feat, isDark);
            const isSelected = selectedFeatureId === feat.id;
            const label = language === 'bn' ? feat.nameBn : feat.nameEn;

            if (feat.geometryType === 'line' && feat.path) {
              return (
                <Polyline
                  key={feat.id}
                  positions={feat.path}
                  pathOptions={{
                    color,
                    weight: isSelected ? 4.5 : feat.category === 'rivers' ? 2.6 : 3.2,
                    opacity: isSelected ? 1 : 0.88,
                    dashArray: feat.category === 'mountains' ? '4 4' : undefined,
                  }}
                  eventHandlers={{
                    click: () => onSelect({ kind: 'feature', item: feat }),
                  }}
                >
                  <Tooltip sticky className="atlas-leaflet-tooltip">
                    {label}
                  </Tooltip>
                </Polyline>
              );
            }

            return (
              <CircleMarker
                key={feat.id}
                center={feat.coordinates}
                radius={isSelected ? 6.5 : 4.5}
                pathOptions={{
                  color: isDark ? '#0F172A' : '#FFFFFF',
                  weight: 1.4,
                  fillColor: color,
                  fillOpacity: 0.92,
                }}
                eventHandlers={{
                  click: () => onSelect({ kind: 'feature', item: feat }),
                }}
              >
                <Tooltip direction="top" offset={[0, -5]} className="atlas-leaflet-tooltip">
                  {label}
                </Tooltip>
              </CircleMarker>
            );
          })}

        {/* Permanent Ocean Names */}
        {showLabels &&
          OCEANS.map((ocean) => {
            const label = escapeHtml(language === 'bn' ? ocean.nameBn : ocean.nameEn);
            return (
              <Marker
                key={`lbl-ocean-${ocean.id}`}
                position={ocean.center}
                icon={createTextIcon(
                  `<div class="atlas-label-ocean" style="transform:translate(-50%,-50%)">${label}</div>`
                )}
                eventHandlers={{
                  click: () => onSelect({ kind: 'ocean', item: ocean }),
                }}
              />
            );
          })}

        {/* Permanent Zoom-Responsive Country Name Labels */}
        {visibleCountries.map((country) => {
          const isLarge = (country.areaKm2 ?? 0) >= 1_500_000;
          const label = escapeHtml(getCountryDisplayName(country, language));
          return (
            <Marker
              key={`lbl-country-${country.cca3}-${language}`}
              position={country.latlng}
              icon={createTextIcon(
                `<div class="atlas-label-country ${isLarge ? 'atlas-label-country-lg' : ''}" style="transform:translate(-50%,-50%)">${label}</div>`
              )}
              eventHandlers={{
                click: () => onSelect({ kind: 'country', item: country }),
              }}
            />
          );
        })}

        {/* Permanent Zoom-Responsive Physical Feature Labels (Rivers, Mountains, Deserts, Seas, Lakes, Straits) */}
        {visibleFeatureLabels.map((feat) => {
          const label = escapeHtml(language === 'bn' ? feat.nameBn : feat.nameEn);
          const cls =
            feat.category === 'rivers' || feat.category === 'waterbodies'
              ? 'atlas-label-water'
              : feat.category === 'passages'
              ? 'atlas-label-passage'
              : 'atlas-label-landfeature';
          return (
            <Marker
              key={`lbl-feat-${feat.id}-${language}`}
              position={feat.coordinates}
              icon={createTextIcon(
                `<div class="${cls}" style="transform:translate(-50%,-135%)">${label}</div>`
              )}
              eventHandlers={{
                click: () => onSelect({ kind: 'feature', item: feat }),
              }}
            />
          );
        })}

        {/* Permanent Zoom-Responsive Capitals & Major Cities Labels */}
        {visibleCities.map((city) => {
          const name = escapeHtml(language === 'bn' && city.nameBn ? city.nameBn : city.nameEn);
          const html = city.isCapital
            ? `<div class="atlas-label-capital" style="transform:translate(-3px,-50%)"><span class="atlas-dot-capital"></span><span>${name}</span></div>`
            : `<div class="atlas-label-city" style="transform:translate(-2px,-50%)"><span class="atlas-dot-city"></span><span>${name}</span></div>`;
          return (
            <Marker
              key={`city-${city.id}-${language}`}
              position={[city.lat, city.lng]}
              icon={createTextIcon(html)}
              eventHandlers={{
                click: () => {
                  const parent = COUNTRY_BY_CCA3.get(city.countryCca3);
                  if (parent) {
                    onSelect({ kind: 'country', item: parent });
                  }
                },
              }}
            />
          );
        })}
      </MapContainer>

      {/* Top-left subtle title & offline notice */}
      <div className="pointer-events-none absolute top-3 left-3 sm:top-4 sm:left-4 z-[400] flex flex-col gap-1.5 max-w-md">
        <div className="inline-flex flex-col bg-white/92 dark:bg-slate-900/90 backdrop-blur-xs border border-slate-200 dark:border-slate-800 rounded-md px-3 py-1.5 shadow-xs">
          <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            {t.map.title}
          </span>
          <span className="text-[11px] text-slate-600 dark:text-slate-400">
            {t.map.sourceNote}
          </span>
        </div>

        {!isOnline && (
          <div className="inline-flex items-center gap-1.5 bg-amber-50 dark:bg-amber-950/90 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 rounded-md px-2.5 py-1.5 text-xs shadow-xs">
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>{t.map.offlineBanner}</span>
          </div>
        )}
      </div>

      {/* Top-right zoom & reset controls */}
      <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-[400] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden shadow-xs">
        <button
          type="button"
          onClick={handleZoomIn}
          aria-label={t.actions.zoomIn}
          title={t.actions.zoomIn}
          className="h-9 w-9 inline-flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border-b border-slate-200 dark:border-slate-800 transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          aria-label={t.actions.zoomOut}
          title={t.actions.zoomOut}
          className="h-9 w-9 inline-flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border-b border-slate-200 dark:border-slate-800 transition-colors"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleReset}
          aria-label={t.actions.resetView}
          title={t.actions.resetView}
          className="h-9 w-9 inline-flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Bottom toolbar: layer toggles + live coordinates */}
      <div className="pointer-events-none absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-24 z-[400] flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label={t.map.layersLabel}
          className="pointer-events-auto inline-flex flex-wrap items-center gap-1 p-1 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-md shadow-xs"
        >
          <LayerToggleButton active={showGraticule} onClick={onToggleGraticule} label={t.map.layerGraticule} />
          <LayerToggleButton active={showMajorParallels} onClick={onToggleParallels} label={t.map.layerParallels} />
          <LayerToggleButton active={showPhysicalMarkers} onClick={onTogglePhysical} label={t.map.layerFeatures} />
          <LayerToggleButton active={showLabels} onClick={onToggleLabels} label={t.map.layerLabels} />
          <LayerToggleButton active={showOnlineTiles} onClick={onToggleOnlineTiles} label={t.map.layerTiles} />
        </div>

        <div className="pointer-events-auto inline-flex items-center gap-2.5 px-3 py-1.5 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-md text-xs text-slate-600 dark:text-slate-300 shadow-xs">
          <span className="font-mono tabular-nums whitespace-nowrap">
            {t.map.zoomLabel}: {zoom.toFixed(1)}
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
          <span className="font-mono tabular-nums whitespace-nowrap min-w-[144px] text-right">
            {coords
              ? `${formatCoord(coords.lat, t.map.north, t.map.south)}, ${formatCoord(
                  coords.lng,
                  t.map.east,
                  t.map.west
                )}`
              : `${t.map.cursorCoords}: —`}
          </span>
        </div>
      </div>
    </div>
  );
}

function LayerToggleButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`px-2 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
        active
          ? 'bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300'
          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
      }`}
    >
      {label}
    </button>
  );
}
