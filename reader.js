// Downloads the feeds, cleans each story, sorts it into a category and removes duplicates.
import { FEEDS } from './feeds.js';

const MAX_AGE_DAYS = 5;
const MAX_PER_GROUP = 80; // per category + region
const MAX_PER_FEED = 25; // newest stories taken from each source

const INDIA = /\bIndia(n)?\b|₹|\bRs\.?\s?\d|\bcrore\b/;

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', ndash: '–', mdash: '—', hellip: '…' };

function decodeEntities(text) {
  return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, code) => {
    if (code[0] !== '#') return ENTITIES[code.toLowerCase()] ?? match;
    const n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
    return n <= 0x10ffff ? String.fromCodePoint(n) : match;
  });
}

// Remove CDATA wrappers, entities and HTML tags.
function clean(raw = '') {
  const unwrapped = raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  return decodeEntities(decodeEntities(unwrapped).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function tag(block, name) {
  const match = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'i'));
  return match ? match[1] : '';
}

function linkOf(block) {
  const rss = clean(tag(block, 'link'));
  if (rss) return rss;
  // Atom feeds keep the address in an attribute: <link rel="alternate" href="...">
  const atom = block.match(/<link\b(?![^>]*rel=["'](?:self|enclosure)["'])[^>]*href=["']([^"']+)["']/i);
  return atom ? decodeEntities(atom[1]) : '';
}

// The picture the publisher put in the feed, if any. Article pages are never opened.
function imageOf(block) {
  const body = decodeEntities(block.replace(/<!\[CDATA\[|\]\]>/g, ''));
  const tags = [
    ...(body.match(/<media:(content|thumbnail)\b[^>]*>/gi) ?? []),
    ...(body.match(/<enclosure\b[^>]*>/gi) ?? []),
    ...(body.match(/<img\b[^>]*>/gi) ?? []),
  ];
  for (const found of tags) {
    if (/type=["'](?!image)/i.test(found) || /\b(width|height)=["']1["']/i.test(found)) continue; // video, audio, tracking pixel
    const url = found.match(/\b(?:url|src)=["']([^"']+)["']/i)?.[1];
    if (url && /^https:\/\//i.test(url) && !/gravatar|feedburner|pixel|\.(mp3|mp4)\b/i.test(url)) return url;
  }
  return '';
}

// Drop tracking parameters from article addresses.
function untracked(link) {
  try {
    const url = new URL(link);
    const extra = [...url.searchParams.keys()].filter((k) => /^(utm_|fbclid$|gclid$|mc_cid$|mc_eid$)/i.test(k));
    if (!extra.length) return link;
    extra.forEach((k) => url.searchParams.delete(k));
    return url.href;
  } catch {
    return link;
  }
}

export function parseFeed(xml) {
  const blocks = xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/g) ?? [];
  return blocks.map((block) => ({
    title: clean(tag(block, 'title')),
    link: untracked(linkOf(block)),
    image: imageOf(block),
    summary: clean(tag(block, 'description') || tag(block, 'summary')),
    publisher: clean(tag(block, 'source')),
    date: Date.parse(clean(tag(block, 'pubDate') || tag(block, 'published') || tag(block, 'updated') || tag(block, 'dc:date'))),
  }));
}

const keyOf = (feed) => feed.name + ' ' + feed.region;

// BBC sends tiny thumbnails but serves the same picture larger at a different address.
const sharper = (url) => url.replace('/ace/standard/240/', '/ace/standard/800/');

function toStory(item, feed) {
  const title = item.title;
  if (!title || !/^https?:\/\//i.test(item.link) || !item.date) return null;

  const age = Date.now() - item.date;
  if (age > MAX_AGE_DAYS * 86400000 || age < -86400000) return null;

  let summary = item.summary === title ? '' : item.summary;
  if (summary.length > 180) summary = summary.slice(0, 180).replace(/\s+\S*$/, '') + '…';

  // India stories picked up by a US or global source belong in the India view.
  const region = feed.region !== 'IN' && INDIA.test(title) ? 'IN' : feed.region;

  return {
    title,
    link: item.link,
    image: sharper(item.image),
    summary,
    source: feed.name,
    feed: keyOf(feed),
    region,
    category: feed.type,
    date: new Date(Math.min(item.date, Date.now())).toISOString(),
  };
}

const words = (title) => new Set(title.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter((w) => w.length > 2));

// Two headlines that share most of their words are treated as the same story.
// The AI step later groups reports of the same event that are worded differently.
export function dedupe(stories) {
  const kept = [];
  const seenLinks = new Set();
  for (const story of stories) {
    if (seenLinks.has(story.link)) continue;
    const a = words(story.title);
    const duplicate = kept.some(({ tokens }) => {
      const shared = [...a].filter((w) => tokens.has(w)).length;
      return shared / (a.size + tokens.size - shared || 1) >= 0.6;
    });
    if (duplicate) continue;
    seenLinks.add(story.link);
    kept.push({ story, tokens: a });
  }
  return kept.map((k) => k.story);
}

async function readFeed(feed) {
  const response = await fetch(feed.url, {
    headers: { 'User-Agent': 'DailyDigest/0.1 (RSS reader)' },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const items = parseFeed(await response.text());
  if (!items.length) throw new Error('no stories found');
  return items.slice(0, MAX_PER_FEED).map((item) => toStory(item, feed)).filter(Boolean);
}

// If a feed fails, its stories from the previous run are kept.
export async function collectNews(previous = []) {
  const results = await Promise.allSettled(FEEDS.map(readFeed));
  const stories = [];
  const failed = [];
  results.forEach((result, i) => {
    const key = keyOf(FEEDS[i]);
    if (result.status === 'fulfilled') return stories.push(...result.value);
    failed.push(key);
    console.warn(`Feed failed: ${key}: ${result.reason.message}`);
    stories.push(...previous.filter((s) => s.feed === key && Date.now() - Date.parse(s.date) < MAX_AGE_DAYS * 86400000));
  });

  stories.sort((a, b) => b.date.localeCompare(a.date));
  const unique = dedupe(stories);

  const counts = {};
  const trimmed = unique.filter((s) => (counts[s.category + s.region] = (counts[s.category + s.region] ?? 0) + 1) <= MAX_PER_GROUP);

  return {
    updatedAt: new Date().toISOString(),
    allFailed: failed.length === FEEDS.length,
    failed,
    feedCount: FEEDS.length,
    stories: trimmed,
  };
}
