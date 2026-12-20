import { useCallback, useEffect, useState } from 'react';
import { atlasDb } from '../database/atlasDb';
import type { FavoriteRecord, NoteRecord } from '../types/atlas';

export function useAtlasLibrary() {
  const [notes, setNotes] = useState<NoteRecord[]>([]);
  const [favorites, setFavorites] = useState<FavoriteRecord[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const [allNotes, allFavs] = await Promise.all([
        atlasDb.notes.orderBy('updatedAt').reverse().toArray(),
        atlasDb.favorites.orderBy('createdAt').reverse().toArray(),
      ]);
      setNotes(allNotes);
      setFavorites(allFavs);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const addNote = useCallback(
    async (input: {
      entityKey: string;
      entityKind: string;
      entityTitle: string;
      title: string;
      content: string;
      tags: string[];
    }) => {
      const now = Date.now();
      await atlasDb.notes.add({
        ...input,
        isFavorite: false,
        createdAt: now,
        updatedAt: now,
      });
      await refresh();
    },
    [refresh]
  );

  const updateNote = useCallback(
    async (
      id: number,
      changes: Partial<Pick<NoteRecord, 'title' | 'content' | 'tags' | 'isFavorite'>>
    ) => {
      await atlasDb.notes.update(id, {
        ...changes,
        updatedAt: Date.now(),
      });
      await refresh();
    },
    [refresh]
  );

  const deleteNote = useCallback(
    async (id: number) => {
      await atlasDb.notes.delete(id);
      await refresh();
    },
    [refresh]
  );

  const toggleFavorite = useCallback(
    async (record: Omit<FavoriteRecord, 'createdAt'>) => {
      const existing = await atlasDb.favorites.get(record.entityKey);
      if (existing) {
        await atlasDb.favorites.delete(record.entityKey);
      } else {
        await atlasDb.favorites.put({
          ...record,
          createdAt: Date.now(),
        });
      }
      await refresh();
    },
    [refresh]
  );

  const isFavoriteKey = useCallback(
    (entityKey: string) => favorites.some((f) => f.entityKey === entityKey),
    [favorites]
  );

  return {
    notes,
    favorites,
    isLoaded,
    refresh,
    addNote,
    updateNote,
    deleteNote,
    toggleFavorite,
    isFavoriteKey,
  };
}
