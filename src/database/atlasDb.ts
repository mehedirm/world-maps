import Dexie, { type Table } from 'dexie';
import type { FavoriteRecord, NoteRecord } from '../types/atlas';

export class WorldAtlasDatabase extends Dexie {
  notes!: Table<NoteRecord, number>;
  favorites!: Table<FavoriteRecord, string>;

  constructor() {
    super('world_atlas_db');
    this.version(1).stores({
      notes: '++id, entityKey, entityKind, isFavorite, updatedAt',
      favorites: 'entityKey, entityKind, createdAt',
    });
  }
}

export const atlasDb = new WorldAtlasDatabase();

export async function exportAtlasDataJson(): Promise<string> {
  const [notes, favorites] = await Promise.all([
    atlasDb.notes.toArray(),
    atlasDb.favorites.toArray(),
  ]);
  return JSON.stringify(
    {
      app: 'World Atlas',
      version: 1,
      exportedAt: new Date().toISOString(),
      notes,
      favorites,
    },
    null,
    2
  );
}

export async function importAtlasDataJson(rawJson: string): Promise<{ notes: number; favorites: number }> {
  const parsed = JSON.parse(rawJson) as {
    notes?: NoteRecord[];
    favorites?: FavoriteRecord[];
  };

  let importedNotes = 0;
  let importedFavorites = 0;

  if (Array.isArray(parsed.notes)) {
    for (const n of parsed.notes) {
      if (typeof n.entityKey === 'string' && typeof n.content === 'string') {
        await atlasDb.notes.add({
          entityKey: n.entityKey,
          entityKind: String(n.entityKind || 'general'),
          entityTitle: String(n.entityTitle || ''),
          title: String(n.title || 'Untitled note'),
          content: n.content,
          tags: Array.isArray(n.tags) ? n.tags.map(String) : [],
          isFavorite: Boolean(n.isFavorite),
          createdAt: typeof n.createdAt === 'number' ? n.createdAt : Date.now(),
          updatedAt: Date.now(),
        });
        importedNotes += 1;
      }
    }
  }

  if (Array.isArray(parsed.favorites)) {
    for (const f of parsed.favorites) {
      if (typeof f.entityKey === 'string' && typeof f.titleEn === 'string') {
        await atlasDb.favorites.put({
          entityKey: f.entityKey,
          entityKind: String(f.entityKind || 'general'),
          titleEn: f.titleEn,
          titleBn: f.titleBn ?? null,
          subtitleEn: String(f.subtitleEn || ''),
          subtitleBn: String(f.subtitleBn || ''),
          createdAt: typeof f.createdAt === 'number' ? f.createdAt : Date.now(),
        });
        importedFavorites += 1;
      }
    }
  }

  return { notes: importedNotes, favorites: importedFavorites };
}
