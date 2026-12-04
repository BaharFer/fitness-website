import { createContext, useContext } from 'react';
import { persian } from './constants/persian';

export type Language = 'en' | 'fa';
export const LanguageContext = createContext({ language: 'en' as Language, toggle: () => {} });

export function useLanguage() {
  const { language, toggle } = useContext(LanguageContext);
  const t = (text: string) => language === 'fa' ? (persian[text] ?? text) : text;
  const number = (value: number) => new Intl.NumberFormat(language).format(value);
  return { language, toggle, t, number };
}
