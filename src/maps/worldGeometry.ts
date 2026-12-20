import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { FeatureCollection, Geometry } from 'geojson';
import worldAtlasTopo from 'world-atlas/countries-110m.json';

export interface WorldCountryProperties {
  name?: string;
}

let cachedCollection: FeatureCollection<Geometry, WorldCountryProperties> | null = null;

/**
 * Decodes the bundled Natural Earth 110m TopoJSON dataset (world-atlas)
 * into a standard GeoJSON FeatureCollection once and caches it in memory.
 */
export function getWorldCountriesGeoJson(): FeatureCollection<Geometry, WorldCountryProperties> {
  if (cachedCollection) return cachedCollection;

  const topology = worldAtlasTopo as unknown as Topology<{
    countries: GeometryCollection<WorldCountryProperties>;
  }>;

  const decoded = feature(topology, topology.objects.countries) as FeatureCollection<
    Geometry,
    WorldCountryProperties
  >;

  cachedCollection = decoded;
  return decoded;
}
