import { describe, expect, it } from 'vitest';
import { langForcedByPath, langSwitchPath } from './index';

describe('idioma pelo caminho', () => {
  it('a comparação segue o catálogo: /compare em português e /en/compare em inglês', () => {
    expect(langForcedByPath('/compare')).toBe('pt');
    expect(langForcedByPath('/en/compare')).toBe('en');
    expect(langForcedByPath('/en/compare/')).toBe('en');
    expect(langForcedByPath('/compare.html')).toBe('pt');
  });

  it('home em /en e /br e páginas /como-funciona / /en/how-it-works forçam o idioma', () => {
    expect(langForcedByPath('/en')).toBe('en');
    expect(langForcedByPath('/br')).toBe('pt');
    expect(langForcedByPath('/como-funciona')).toBe('pt');
    expect(langForcedByPath('/en/how-it-works')).toBe('en');
    expect(langForcedByPath('/how-it-works')).toBe('en');
    expect(langSwitchPath('/como-funciona', 'en')).toBe('/en/how-it-works');
    expect(langSwitchPath('/en/how-it-works', 'pt')).toBe('/como-funciona');
    expect(langForcedByPath('/dados')).toBe('pt');
    expect(langForcedByPath('/en/data')).toBe('en');
    expect(langForcedByPath('/data')).toBe('en');
    expect(langSwitchPath('/dados', 'en')).toBe('/en/data');
    expect(langSwitchPath('/en/data', 'pt')).toBe('/dados');
    expect(langSwitchPath('/data', 'pt')).toBe('/dados');
    expect(langForcedByPath('/')).toBeNull();
    expect(langForcedByPath('/results')).toBeNull();
  });

  it('espanhol: /es e /es/compare forçam o idioma e o seletor troca as rotas', () => {
    expect(langForcedByPath('/es')).toBe('es');
    expect(langForcedByPath('/es/compare')).toBe('es');
    expect(langSwitchPath('/es/compare', 'pt')).toBe('/compare');
    expect(langSwitchPath('/compare', 'es')).toBe('/es/compare');
    expect(langSwitchPath('/es', 'en')).toBe('/en');
    expect(langSwitchPath('/es', 'pt')).toBe('/br');
    expect(langSwitchPath('/en', 'es')).toBe('/es');
  });

  it('alemão: /de e /de/compare forçam o idioma e o seletor troca as rotas', () => {
    expect(langForcedByPath('/de')).toBe('de');
    expect(langForcedByPath('/de/compare/')).toBe('de');
    expect(langSwitchPath('/de/compare', 'pt')).toBe('/compare');
    expect(langSwitchPath('/compare', 'de')).toBe('/de/compare');
    expect(langSwitchPath('/es/compare', 'de')).toBe('/de/compare');
    expect(langSwitchPath('/de', 'es')).toBe('/es');
    expect(langSwitchPath('/de', 'pt')).toBe('/br');
    expect(langSwitchPath('/en', 'de')).toBe('/de');
    expect(langForcedByPath('/deutsch')).toBeNull();
  });

  it('italiano: /it e /it/compare forçam o idioma e o seletor troca as rotas', () => {
    expect(langForcedByPath('/it')).toBe('it');
    expect(langForcedByPath('/it/compare/')).toBe('it');
    expect(langSwitchPath('/it/compare', 'pt')).toBe('/compare');
    expect(langSwitchPath('/compare', 'it')).toBe('/it/compare');
    expect(langSwitchPath('/de/compare', 'it')).toBe('/it/compare');
    expect(langSwitchPath('/it', 'de')).toBe('/de');
    expect(langSwitchPath('/it', 'pt')).toBe('/br');
    expect(langForcedByPath('/italiano')).toBeNull();
  });

  it('russo: /ru e /ru/compare forçam o idioma e o seletor troca as rotas', () => {
    expect(langForcedByPath('/ru')).toBe('ru');
    expect(langForcedByPath('/ru/compare/')).toBe('ru');
    expect(langSwitchPath('/ru/compare', 'pt')).toBe('/compare');
    expect(langSwitchPath('/compare', 'ru')).toBe('/ru/compare');
    expect(langSwitchPath('/it/compare', 'ru')).toBe('/ru/compare');
    expect(langSwitchPath('/ru', 'de')).toBe('/de');
    expect(langSwitchPath('/ru', 'pt')).toBe('/br');
    expect(langForcedByPath('/russo')).toBeNull();
  });

  it('francês: /fr e /fr/compare forçam o idioma e o seletor troca as rotas', () => {
    expect(langForcedByPath('/fr')).toBe('fr');
    expect(langForcedByPath('/fr/compare/')).toBe('fr');
    expect(langSwitchPath('/fr/compare', 'pt')).toBe('/compare');
    expect(langSwitchPath('/compare', 'fr')).toBe('/fr/compare');
    expect(langSwitchPath('/ru/compare', 'fr')).toBe('/fr/compare');
    expect(langSwitchPath('/fr', 'de')).toBe('/de');
    expect(langSwitchPath('/fr', 'pt')).toBe('/br');
    expect(langForcedByPath('/francais')).toBeNull();
  });

  it('o toggle troca entre /compare e /en/compare', () => {
    expect(langSwitchPath('/compare', 'en')).toBe('/en/compare');
    expect(langSwitchPath('/en/compare/', 'pt')).toBe('/compare');
    expect(langSwitchPath('/en', 'pt')).toBe('/br');
    expect(langSwitchPath('/br', 'en')).toBe('/en');
    expect(langSwitchPath('/results', 'en')).toBeNull();
  });

  it('suporta how-it-works, data, privacy e terms em todos os idiomas prefixados', () => {
    for (const code of ['es', 'de', 'it', 'ru', 'fr'] as const) {
      expect(langForcedByPath(`/${code}/how-it-works`)).toBe(code);
      expect(langForcedByPath(`/${code}/data`)).toBe(code);
      expect(langForcedByPath(`/${code}/privacy`)).toBe(code);
      expect(langForcedByPath(`/${code}/terms`)).toBe(code);
      expect(langSwitchPath(`/${code}/how-it-works`, 'pt')).toBe('/como-funciona');
      expect(langSwitchPath(`/${code}/how-it-works`, 'en')).toBe('/en/how-it-works');
      expect(langSwitchPath(`/${code}/data`, 'pt')).toBe('/dados');
      expect(langSwitchPath(`/${code}/data`, 'fr')).toBe('/fr/data');
      expect(langSwitchPath(`/${code}/privacy`, 'pt')).toBe('/privacy');
      expect(langSwitchPath(`/${code}/terms`, 'es')).toBe('/es/terms');
    }
    expect(langForcedByPath('/privacy')).toBeNull();
    expect(langForcedByPath('/terms')).toBeNull();
  });
});
