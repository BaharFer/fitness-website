import { useLayoutEffect, useState, type ReactNode } from 'react';
import { LanguageContext, useLanguage, type Language } from './useLanguage';

function getLanguage(): Language {
  try {
    return localStorage.getItem('liftform-language') === 'fa' ? 'fa' : 'en';
  } catch {
    return 'en';
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState(getLanguage);
  useLayoutEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'fa' ? 'rtl' : 'ltr';
    document.title = language === 'fa' ? 'لیفت‌فرم | تمرین و مربیگری' : 'Liftform — Training & Coaching';
    try {
      localStorage.setItem('liftform-language', language);
    } catch {
      // The current selection still applies when storage is disabled.
    }
  }, [language]);

  return <LanguageContext.Provider value={{ language, toggle: () => setLanguage(language === 'fa' ? 'en' : 'fa') }}>{children}</LanguageContext.Provider>;
}

export function LanguageButton() {
  const { language, toggle } = useLanguage();
  return <button type="button" className="lift-language" onClick={toggle}
    lang={language === 'fa' ? 'en' : 'fa'} aria-label={language === 'fa' ? 'Switch to English' : 'تغییر زبان به فارسی'}>
    {language === 'fa' ? 'EN' : 'فارسی'}
  </button>;
}
