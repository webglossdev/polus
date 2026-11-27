/**
 * Idempotently fetches authentic portraits from Wikipedia / Wikimedia Commons
 * for any personality in data/personalities.json whose portrait is an .svg
 * placeholder, missing on disk, or a < 2.5KB SVG file.
 *
 * Usage:
 *   node scripts/fetch-missing-portraits.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const sharp = require(path.resolve(import.meta.dirname, '..', 'frontend', 'node_modules', 'sharp'));

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const DATA_PATH = path.join(ROOT_DIR, 'data', 'personalities.json');
const PUBLIC_DIR = path.join(ROOT_DIR, 'frontend', 'public');
const PORTRAITS_DIR = path.join(PUBLIC_DIR, 'personalities', 'portraits');

const USER_AGENT = 'PolusOpenProject/2.0 (https://polus.webglossdev.tech)';
const REQUEST_DELAY_MS = 250;
const MIN_SVG_BYTES = 2500;
const MIN_JPG_BYTES = 4096;
const MAX_WIDTH = 480;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const BLOCKED_TITLE_PATTERNS = [
  /flag_of_/i,
  /coat_of_arms/i,
  /emblem_of/i,
  /logo/i,
  /map_of/i,
  /signature/i,
  /disambig/i,
  /question_book/i,
  /ambox/i,
  /crystal_clear/i,
  /commons-logo/i,
  /wikidata/i,
  /placeholder/i
];

function isValidCandidateImageUrl(url) {
  if (!url || typeof url !== 'string') return false;
  if (!/^https?:\/\//i.test(url)) return false;
  if (BLOCKED_TITLE_PATTERNS.some((re) => re.test(url))) return false;
  return true;
}

async function fetchWithRetry(url, options = {}, retries = 3) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    await sleep(REQUEST_DELAY_MS);
    const res = await fetch(url, {
      ...options,
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/json, image/*;q=0.9, */*;q=0.8',
        ...(options.headers || {})
      }
    });

    if (res.status === 429 || res.status === 503) {
      const retryAfter = Number(res.headers.get('retry-after')) || (attempt + 1) * 2;
      await sleep(retryAfter * 1000);
      continue;
    }
    return res;
  }
  return fetch(url, {
    ...options,
    headers: { 'User-Agent': USER_AGENT, ...(options.headers || {}) }
  });
}

function extractWikiTitle(sourceUrl) {
  if (!sourceUrl) return null;
  try {
    const u = new URL(sourceUrl);
    if (u.hostname.endsWith('wikipedia.org') && u.pathname.startsWith('/wiki/')) {
      return {
        lang: u.hostname.split('.')[0],
        title: decodeURIComponent(u.pathname.slice('/wiki/'.length))
      };
    }
  } catch {
    // ignore invalid URL
  }
  return null;
}

async function queryRestSummary(lang, title) {
  const encoded = encodeURIComponent(title.replace(/ /g, '_'));
  const url = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encoded}`;
  try {
    const res = await fetchWithRetry(url);
    if (!res.ok) return null;
    const data = await res.json();
    if (data.type === 'disambiguation') return null;

    const pageUrl = data.content_urls?.desktop?.page || `https://${lang}.wikipedia.org/wiki/${encoded}`;
    const candidates = [];
    if (isValidCandidateImageUrl(data.originalimage?.source)) {
      candidates.push(data.originalimage.source);
    }
    if (isValidCandidateImageUrl(data.thumbnail?.source)) {
      candidates.push(data.thumbnail.source);
    }
    if (candidates.length === 0) return null;
    return { candidates, pageUrl };
  } catch {
    return null;
  }
}

async function queryMediaWikiSearch(host, query, isCommons = false) {
  const params = new URLSearchParams({
    action: 'query',
    generator: 'search',
    gsrsearch: query,
    gsrlimit: '5',
    prop: isCommons ? 'pageimages|imageinfo' : 'pageimages|info',
    pithumbsize: '480',
    inprop: 'url',
    format: 'json'
  });
  if (isCommons) {
    params.set('gsrnamespace', '6');
    params.set('iiprop', 'url|mime');
    params.set('iiurlwidth', '480');
  }

  const url = `https://${host}/w/api.php?${params.toString()}`;
  try {
    const res = await fetchWithRetry(url);
    if (!res.ok) return null;
    const data = await res.json();
    const pages = Object.values(data?.query?.pages || {}).sort((a, b) => (a.index ?? 999) - (b.index ?? 999));

    for (const page of pages) {
      if (BLOCKED_TITLE_PATTERNS.some((re) => re.test(page.title || ''))) continue;

      const candidates = [];
      if (isCommons) {
        const info = page.imageinfo?.[0];
        if (info?.mime && !/^image\/(jpeg|png|webp|gif|tiff|svg\+xml)$/i.test(info.mime)) continue;
        if (isValidCandidateImageUrl(info?.thumburl)) candidates.push(info.thumburl);
        if (isValidCandidateImageUrl(page.thumbnail?.source)) candidates.push(page.thumbnail.source);
        if (isValidCandidateImageUrl(info?.url) && /\.(jpe?g|png|webp)$/i.test(info.url)) {
          candidates.push(info.url);
        }
      } else {
        if (isValidCandidateImageUrl(page.thumbnail?.source)) {
          candidates.push(page.thumbnail.source);
        }
      }

      if (candidates.length > 0) {
        const pageUrl =
          page.fullurl ||
          `https://${host}/wiki/${encodeURIComponent((page.title || '').replace(/ /g, '_'))}`;
        return { candidates, pageUrl };
      }
    }
    return null;
  } catch {
    return null;
  }
}

async function downloadAndConvertToJpg(candidates, destJpgPath) {
  for (const imgUrl of candidates) {
    try {
      const res = await fetchWithRetry(imgUrl);
      if (!res.ok) continue;
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('text/html') || contentType.includes('application/json')) continue;

      const inputBuffer = Buffer.from(await res.arrayBuffer());
      if (inputBuffer.length < 512) continue;

      const outputBuffer = await sharp(inputBuffer)
        .rotate()
        .resize({ width: MAX_WIDTH, withoutEnlargement: true })
        .jpeg({ quality: 86, progressive: true })
        .toBuffer();

      const hasValidHeader =
        outputBuffer.length > MIN_JPG_BYTES &&
        outputBuffer[0] === 0xff &&
        outputBuffer[1] === 0xd8 &&
        outputBuffer[2] === 0xff;

      if (!hasValidHeader) continue;

      fs.mkdirSync(path.dirname(destJpgPath), { recursive: true });
      fs.writeFileSync(destJpgPath, outputBuffer);
      return { ok: true, bytes: outputBuffer.length, sourceImageUrl: imgUrl };
    } catch {
      // Try next candidate
    }
  }
  return { ok: false };
}

function needsPortraitFetch(entry) {
  const imagePath = entry.imagePath || '';
  if (!imagePath) return true;
  if (imagePath.toLowerCase().endsWith('.svg')) return true;

  const relPath = imagePath.replace(/^\/+/, '');
  const diskPath = path.join(PUBLIC_DIR, relPath);
  if (!fs.existsSync(diskPath)) return true;

  const stats = fs.statSync(diskPath);
  if (diskPath.toLowerCase().endsWith('.svg') && stats.size < MIN_SVG_BYTES) return true;

  return false;
}

async function findPortraitCandidates(entry) {
  const parsed = extractWikiTitle(entry.imageSourceUrl);
  const candidateTitles = [];

  if (parsed) {
    candidateTitles.push({ lang: parsed.lang, title: parsed.title });
  }
  if (entry.name) {
    candidateTitles.push({ lang: 'pt', title: entry.name });
    candidateTitles.push({ lang: 'en', title: entry.name });
  }

  // Deduplicate (lang, title) pairs while prioritizing pt before en if same title
  const seen = new Set();
  const orderedSummaryQueries = [];
  for (const lang of ['pt', 'en']) {
    for (const item of candidateTitles) {
      if (item.lang === lang) {
        const key = `${lang}:${item.title}`;
        if (!seen.has(key)) {
          seen.add(key);
          orderedSummaryQueries.push(item);
        }
      }
    }
    const nameKey = `${lang}:${entry.name}`;
    if (entry.name && !seen.has(nameKey)) {
      seen.add(nameKey);
      orderedSummaryQueries.push({ lang, title: entry.name });
    }
  }

  for (const { lang, title } of orderedSummaryQueries) {
    const result = await queryRestSummary(lang, title);
    if (result) return result;
  }

  // MediaWiki / Wikimedia Commons generator=search fallbacks
  const searchQuery = parsed?.title ? parsed.title.replace(/_/g, ' ') : entry.name;
  for (const [host, isCommons] of [
    ['pt.wikipedia.org', false],
    ['en.wikipedia.org', false],
    ['commons.wikimedia.org', true]
  ]) {
    const result = await queryMediaWikiSearch(host, searchQuery, isCommons);
    if (result) return result;
    if (entry.name && entry.name !== searchQuery) {
      const nameResult = await queryMediaWikiSearch(host, entry.name, isCommons);
      if (nameResult) return nameResult;
    }
  }

  return null;
}

async function main() {
  const personalities = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  const targets = personalities.filter(needsPortraitFetch);

  console.log(`Found ${targets.length} personalities needing portrait fetch (out of ${personalities.length}).`);
  if (targets.length === 0) {
    return;
  }

  let updatedCount = 0;
  const failures = [];

  for (let i = 0; i < targets.length; i++) {
    const entry = targets[i];
    const jpgRelPath = `/personalities/portraits/${entry.id}.jpg`;
    const jpgDiskPath = path.join(PORTRAITS_DIR, `${entry.id}.jpg`);
    const oldSvgPath = path.join(PORTRAITS_DIR, `${entry.id}.svg`);

    process.stdout.write(`[${i + 1}/${targets.length}] ${entry.id} (${entry.name})... `);

    const found = await findPortraitCandidates(entry);
    if (!found) {
      console.log('FAILED (no image found)');
      failures.push({ id: entry.id, name: entry.name, reason: 'No Wikipedia/Commons portrait found' });
      continue;
    }

    const saved = await downloadAndConvertToJpg(found.candidates, jpgDiskPath);
    if (!saved.ok) {
      console.log('FAILED (download/sharp validation failed)');
      failures.push({ id: entry.id, name: entry.name, reason: 'Download or JPEG validation failed' });
      continue;
    }

    entry.imagePath = jpgRelPath;
    if ('imageSource' in entry) {
      entry.imageSource = found.pageUrl;
    }
    if ('imageSourceUrl' in entry) {
      entry.imageSourceUrl = found.pageUrl;
    }
    if ('imageSourceName' in entry) {
      entry.imageSourceName = 'Wikimedia Commons / Wikipédia';
    }

    if (fs.existsSync(oldSvgPath)) {
      fs.unlinkSync(oldSvgPath);
    }

    updatedCount++;
    console.log(`OK (${saved.bytes} bytes) <- ${found.pageUrl}`);
  }

  fs.writeFileSync(DATA_PATH, JSON.stringify(personalities, null, 2) + '\n', 'utf8');

  console.log(`\nDone. Updated ${updatedCount}/${targets.length} personalities.`);
  if (failures.length > 0) {
    console.error(`Failures (${failures.length}):`, JSON.stringify(failures, null, 2));
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
