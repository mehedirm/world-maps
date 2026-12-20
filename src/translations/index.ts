import type { Language } from '../types/atlas';
import { bn } from './bn';
import { en, type TranslationDictionary } from './en';

const dictionaries: Record<Language, TranslationDictionary> = {
  en,
  bn,
};

export function getTranslations(language: Language): TranslationDictionary {
  return dictionaries[language];
}
