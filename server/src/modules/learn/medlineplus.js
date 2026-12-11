/**
 * MedlinePlus health topics (U.S. National Library of Medicine), a free public web service:
 * https://medlineplus.gov/about/developers/webservices/
 *
 * The service returns XML whose "FullSummary" field is escaped HTML made of sections like
 *   "What is hypoglycemia?<p>…</p><ul><li>…</li></ul>What are the symptoms…?<p>…</p>…"
 * We turn that into plain-text sections so the UI never renders third-party HTML.
 */
const ENDPOINT = 'https://wsearch.nlm.nih.gov/ws/query';
const TIMEOUT_MS = 6000;

const ENTITIES = { '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&amp;': '&' };
const decode = (s) => s.replace(/&(lt|gt|quot|#39|amp);/g, (m) => ENTITIES[m]);
// Fields may arrive entity-encoded (&lt;span&gt;…), so decode before stripping tags.
const text = (html) => decode(decode(html).replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();

/** Split the summary HTML into [{ heading, paragraphs, bullets }]. */
function parseSections(summaryHtml) {
  const html = decode(summaryHtml).replace(/<\/?span[^>]*>/g, '');
  const sections = [];
  // A heading is the bare text that ends with "?" right before a <p> or <ul>.
  const parts = html.split(/(?:^|(?<=<\/p>|<\/ul>))([^<>]+\?)(?=<p>|<ul>)/);
  for (let i = 1; i < parts.length; i += 2) {
    const body = parts[i + 1] || '';
    sections.push({
      heading: text(parts[i]),
      paragraphs: [...body.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => text(m[1])).filter(Boolean),
      bullets: [...body.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => text(m[1])).filter(Boolean),
    });
  }
  return sections;
}

/** Parse the first <document> of a MedlinePlus XML response. */
function parseTopic(xml) {
  const doc = xml.match(/<document[^>]*url="([^"]+)"[^>]*>([\s\S]*?)<\/document>/);
  if (!doc) return null;
  const [, url, body] = doc;
  const field = (name) => body.match(new RegExp(`<content name="${name}">([\\s\\S]*?)</content>`))?.[1] ?? '';
  return { title: text(field('title')), url, sections: parseSections(field('FullSummary')) };
}

async function fetchTopic(term) {
  const params = new URLSearchParams({ db: 'healthTopics', term, retmax: '1' });
  const res = await fetch(`${ENDPOINT}?${params}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`MedlinePlus responded ${res.status}`);
  return parseTopic(await res.text());
}

module.exports = { fetchTopic, parseTopic, parseSections };
