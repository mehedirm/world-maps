import countriesRaw from './countries.json';
import continentsRaw from './continents.json';
import oceansRaw from './oceans.json';
import featuresRaw from './features.json';
import topicsRaw from './geography-topics.json';
import citiesRaw from './cities.json';
import { REFERENCE_LINES } from './referenceLines';
import type {
  ContinentRecord,
  CountryRecord,
  GeographyTopic,
  OceanRecord,
  PhysicalFeature,
} from '../types/atlas';

export interface CityRecord {
  id: string;
  nameEn: string;
  nameBn: string | null;
  countryCca3: string;
  lat: number;
  lng: number;
  isCapital: boolean;
}

export const COUNTRIES = countriesRaw as CountryRecord[];
export const CONTINENTS = continentsRaw as ContinentRecord[];
export const OCEANS = oceansRaw as OceanRecord[];
export const PHYSICAL_FEATURES = featuresRaw as PhysicalFeature[];
export const GEOGRAPHY_TOPICS = topicsRaw as GeographyTopic[];
export const CITIES = citiesRaw as CityRecord[];
export { REFERENCE_LINES };

export const COUNTRY_BY_CCA3 = new Map<string, CountryRecord>(
  COUNTRIES.map((c) => [c.cca3, c])
);

export const COUNTRY_BY_CCN3 = new Map<string, CountryRecord>(
  COUNTRIES.filter((c) => c.ccn3).map((c) => [String(c.ccn3), c])
);

export function getCountryDisplayName(country: CountryRecord, lang: 'en' | 'bn'): string {
  if (lang === 'bn' && country.nameBn) return country.nameBn;
  return country.nameEn;
}

export function getCapitalDisplayName(country: CountryRecord, lang: 'en' | 'bn'): string {
  if (!country.capitalEn) return lang === 'bn' ? 'তথ্য নেই' : 'Unavailable';
  if (lang === 'bn' && country.capitalBn) return country.capitalBn;
  return country.capitalEn;
}

export function formatArea(km2: number | null): string {
  if (km2 === null || Number.isNaN(km2)) return '—';
  return `${km2.toLocaleString('en-US')} km²`;
}

export function getContinentNameBn(continent: string): string {
  const match = CONTINENTS.find((c) => c.matchKey === continent);
  return match ? match.nameBn : continent;
}
