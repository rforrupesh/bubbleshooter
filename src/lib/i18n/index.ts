import en, { type Strings } from './en';
import de from './de';
import fr from './fr';

export const languages = { en, de, fr } satisfies Record<string, Strings>;
export type Lang = keyof typeof languages;
export const langNames: Record<Lang, string> = { en: 'English', de: 'Deutsch', fr: 'Français' };
export const defaultLang: Lang = 'en';
export const langs = Object.keys(languages) as Lang[];

/** Link that works with the GitHub Pages base path. English has no prefix. */
export function href(lang: Lang, page = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const parts = [lang === defaultLang ? '' : lang, page].filter(Boolean).join('/');
  return `${base}/${parts}${parts ? '/' : ''}`;
}
