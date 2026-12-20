export type Language = 'en' | 'bn';
export type ThemeMode = 'light' | 'dark';

export type AtlasSectionId =
  | 'map'
  | 'countries'
  | 'continents'
  | 'oceans'
  | 'mountains'
  | 'rivers'
  | 'deserts'
  | 'waterbodies'
  | 'passages'
  | 'topics'
  | 'favorites'
  | 'notes'
  | 'settings';

export type NavGroupId = 'explore' | 'physical' | 'knowledge' | 'personal';

export interface AtlasPreferences {
  language: Language;
  theme: ThemeMode;
  defaultZoom: number;
  showGraticule: boolean;
  showMajorParallels: boolean;
  showLabels: boolean;
  showOnlineTiles: boolean;
  showPhysicalMarkers: boolean;
}

export type ReferenceLineOrientation = 'latitude' | 'longitude';

export interface ReferenceLine {
  id: string;
  orientation: ReferenceLineOrientation;
  value: number;
  displayDegEn: string;
  displayDegBn: string;
  nameEn: string;
  nameBn: string;
  categoryEn: string;
  categoryBn: string;
  lengthNoteEn: string;
  lengthNoteBn: string;
  summaryEn: string;
  summaryBn: string;
  significanceEn: string;
  significanceBn: string;
  sourceEn: string;
  sourceBn: string;
  accentColorLight: string;
  accentColorDark: string;
}

export interface CurrencyInfo {
  code: string;
  name: string;
  symbol: string;
}

export type RecognitionStatus = 'un_member' | 'observer' | 'disputed' | 'territory' | 'antarctica';

export interface CountryRecord {
  cca2: string;
  cca3: string;
  ccn3: string | null;
  nameEn: string;
  officialNameEn: string;
  nameBn: string | null;
  flag: string;
  capitalEn: string | null;
  capitalBn: string | null;
  continent: string;
  region: string;
  subregion: string;
  areaKm2: number | null;
  latlng: [number, number];
  borders: string[];
  landlocked: boolean;
  languages: string[];
  currencies: CurrencyInfo[];
  callingCode: string | null;
  tld: string[];
  unMember: boolean;
  recognitionStatus: RecognitionStatus;
  inMapGeometry: boolean;
}

export interface ContinentRecord {
  id: string;
  matchKey: string;
  nameEn: string;
  nameBn: string;
  areaKm2: number;
  populationApprox: string;
  populationApproxBn: string;
  center: [number, number];
  zoom: number;
  bounds: [[number, number], [number, number]];
  majorCities: string[];
  majorMountains: string[];
  majorRivers: string[];
  majorLakes: string[];
  climateZonesEn: string;
  climateZonesBn: string;
  locationEn: string;
  locationBn: string;
  overviewEn: string;
  overviewBn: string;
}

export interface OceanRecord {
  id: string;
  nameEn: string;
  nameBn: string;
  areaKm2: number;
  maxDepthM: number;
  maxDepthLocationEn: string;
  maxDepthLocationBn: string;
  avgDepthM: number;
  center: [number, number];
  zoom: number;
  surroundingContinents: string[];
  importantSeas: string[];
  majorIslands: string[];
  trenches: string[];
  currents: string[];
  locationEn: string;
  locationBn: string;
  summaryEn: string;
  summaryBn: string;
}

export type FeatureCategory = 'mountains' | 'rivers' | 'deserts' | 'waterbodies' | 'passages';

export interface PhysicalFeature {
  id: string;
  category: FeatureCategory;
  subCategory?: 'lake' | 'sea' | 'gulf' | 'strait' | 'canal';
  geometryType: 'point' | 'line';
  nameEn: string;
  nameBn: string;
  coordinates: [number, number];
  path?: [number, number][];
  metricEn: string;
  metricBn: string;
  locationEn: string;
  locationBn: string;
  countries: string[];
  descriptionEn: string;
  descriptionBn: string;
  significanceEn: string;
  significanceBn: string;
}

export interface GeographyTopic {
  id: string;
  group: 'coordinates' | 'earth' | 'climate' | 'geology';
  titleEn: string;
  titleBn: string;
  summaryEn: string;
  summaryBn: string;
  mapOverlay?: string;
}

export type AtlasSelection =
  | { kind: 'country'; item: CountryRecord }
  | { kind: 'continent'; item: ContinentRecord }
  | { kind: 'ocean'; item: OceanRecord }
  | { kind: 'feature'; item: PhysicalFeature }
  | { kind: 'referenceLine'; item: ReferenceLine }
  | { kind: 'topic'; item: GeographyTopic }
  | { kind: 'unmappedTerritory'; name: string };

export interface NoteRecord {
  id?: number;
  entityKey: string;
  entityKind: string;
  entityTitle: string;
  title: string;
  content: string;
  tags: string[];
  isFavorite: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface FavoriteRecord {
  entityKey: string;
  entityKind: string;
  titleEn: string;
  titleBn: string | null;
  subtitleEn: string;
  subtitleBn: string;
  createdAt: number;
}

export interface QuickSearchItem {
  id: string;
  kind: 'country' | 'continent' | 'ocean' | 'feature' | 'referenceLine' | 'topic' | 'section';
  labelEn: string;
  labelBn: string;
  subtitleEn: string;
  subtitleBn: string;
  sectionId: AtlasSectionId;
  entityId: string;
}

export interface PhaseSectionMeta {
  id: Exclude<AtlasSectionId, 'map' | 'settings'>;
  phase: number;
  titleEn: string;
  titleBn: string;
  descriptionEn: string;
  descriptionBn: string;
  plannedDataFile: string;
  plannedSources: string[];
  plannedScopeEn: string[];
  plannedScopeBn: string[];
}
