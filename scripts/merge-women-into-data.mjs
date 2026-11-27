import fs from 'node:fs';
import path from 'node:path';
import { FEMALE_PERSONALITIES } from './female-leaders-data.mjs';

const DATA_DIR = path.resolve(import.meta.dirname, '..', 'data');

const persPtPath = path.join(DATA_DIR, 'personalities.json');
const persEnPath = path.join(DATA_DIR, 'i18n', 'en', 'personalities.json');
const profilesPath = path.join(DATA_DIR, 'personality-profiles.json');
const booksPath = path.join(DATA_DIR, 'books.json');
const ideoPtPath = path.join(DATA_DIR, 'ideologies.json');
const ideoEnPath = path.join(DATA_DIR, 'i18n', 'en', 'ideologies.json');

const persPt = JSON.parse(fs.readFileSync(persPtPath, 'utf8'));
const persEn = JSON.parse(fs.readFileSync(persEnPath, 'utf8'));
const profiles = JSON.parse(fs.readFileSync(profilesPath, 'utf8'));
const books = JSON.parse(fs.readFileSync(booksPath, 'utf8'));
const ideoPt = JSON.parse(fs.readFileSync(ideoPtPath, 'utf8'));
const ideoEn = JSON.parse(fs.readFileSync(ideoEnPath, 'utf8'));

const existingIds = new Set(persPt.map((p) => p.id));
const existingEnIds = new Set(persEn.map((p) => p.id));
const existingProfIds = new Set(profiles.map((p) => p.personalityId));
const existingBookIds = new Set(books.map((b) => b.personalityId));

let addedCount = 0;

for (const fp of FEMALE_PERSONALITIES) {
  if (!existingIds.has(fp.id)) {
    persPt.push({
      id: fp.id,
      name: fp.name.pt,
      role: fp.role.pt,
      category: fp.category,
      lifespan: fp.lifespan,
      description: fp.description.pt,
      imagePath: `/personalities/portraits/${fp.id}.svg`,
      imageSourceName: 'Open 12 Axes / Wikimedia Reference',
      imageSourceUrl: `https://en.wikipedia.org/wiki/${fp.wikiTitle}`,
      imageNote: `Perfil verificado: ${fp.name.pt} (${fp.sources?.[0]?.title || 'Arquivo Histórico'}).`,
      religions: fp.religions || []
    });
    existingIds.add(fp.id);
    addedCount++;
  }

  if (!existingEnIds.has(fp.id)) {
    persEn.push({
      id: fp.id,
      name: fp.name.en,
      role: fp.role.en,
      lifespan: fp.lifespan,
      description: fp.description.en,
      imageNote: `Verified profile: ${fp.name.en} (${fp.sources?.[0]?.title || 'Historical Archive'}).`
    });
    existingEnIds.add(fp.id);
  }

  if (!existingProfIds.has(fp.id)) {
    profiles.push({
      personalityId: fp.id,
      vector: fp.vector
    });
    existingProfIds.add(fp.id);
  }

  if (fp.book && !existingBookIds.has(fp.id)) {
    const titlePt = fp.book.title.pt;
    const titleEn = fp.book.title.en || titlePt;
    books.push({
      personalityId: fp.id,
      title: {
        pt: titlePt,
        en: titleEn,
        es: titleEn,
        de: titleEn,
        it: titleEn,
        ru: titleEn,
        fr: titleEn
      },
      year: fp.book.year,
      url: { pt: '', en: '' }
    });
    existingBookIds.add(fp.id);
  }
}

for (const ideo of ideoPt) {
  if (ideo.id === 'socialismo-luxemburguista') {
    ideo.personalityId = 'rosa-luxemburgo';
  }
}
for (const ideo of ideoEn) {
  if (ideo.id === 'socialismo-luxemburguista') {
    ideo.personalityId = 'rosa-luxemburgo';
  }
}

fs.writeFileSync(persPtPath, JSON.stringify(persPt, null, 2), 'utf8');
fs.writeFileSync(persEnPath, JSON.stringify(persEn, null, 2), 'utf8');
fs.writeFileSync(profilesPath, JSON.stringify(profiles, null, 2), 'utf8');
fs.writeFileSync(booksPath, JSON.stringify(books, null, 2), 'utf8');
fs.writeFileSync(ideoPtPath, JSON.stringify(ideoPt, null, 2), 'utf8');
fs.writeFileSync(ideoEnPath, JSON.stringify(ideoEn, null, 2), 'utf8');

console.log(`Merged ${addedCount} female personalities into open-12axes/data (Total personalities: ${persPt.length}).`);
