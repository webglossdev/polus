import { LANG, type Lang } from './index';

export function resolveLang7(lang: string = LANG): Lang {
  const code = lang.toLowerCase().slice(0, 2);
  if (code === 'pt' || code === 'en' || code === 'es' || code === 'de' || code === 'it' || code === 'ru' || code === 'fr') {
    return code;
  }
  return 'en';
}

export function pickLocale<M extends Record<Lang, unknown>>(map: M, lang: string = LANG): M[Lang] {
  return map[resolveLang7(lang)];
}
