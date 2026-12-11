const { remember } = require('../../cache/sharedCache');
const logger = require('../../utils/logger');
const { fetchTopic } = require('./medlineplus');

const DAY_SECONDS = 24 * 60 * 60;

/** Topics the app links to, keyed by what the patient's readings show. */
const TOPICS = Object.freeze({
  low: { term: 'hypoglycemia', headline: 'Know the signs of low blood sugar' },
  high: { term: 'hyperglycemia', headline: 'Know the signs of high blood sugar' },
  glucose: { term: 'blood glucose', headline: 'Understanding your blood sugar' },
});

const pick = (sections, pattern) => sections.find((s) => pattern.test(s.heading));

/** A short, patient-friendly card: what it is, the symptoms, and where to read more. */
function toCard(key, topic) {
  const { headline } = TOPICS[key];
  const what = pick(topic.sections, new RegExp(`^What (is|are) ${topic.title}`, 'i')) ?? topic.sections[0];
  const symptoms = pick(topic.sections, /symptom/i);
  let summary = what?.paragraphs.slice(0, 2).join(' ') ?? '';
  // "…drops below what is healthy for you:" introduces a list; keep its first point.
  if (summary.endsWith(':') && what.bullets[0]) summary = `${summary} ${what.bullets[0]}`;
  return {
    key,
    headline,
    title: topic.title,
    summary,
    symptoms: symptoms?.bullets.slice(0, 10) ?? [],
    url: topic.url,
    source: 'MedlinePlus, U.S. National Library of Medicine',
  };
}

/** Returns the card, or null when MedlinePlus is unreachable (the UI then simply hides it). */
async function getTopic(key) {
  try {
    return await remember(`learn:${key}`, DAY_SECONDS, async () => {
      const topic = await fetchTopic(TOPICS[key].term);
      return topic ? toCard(key, topic) : null;
    });
  } catch (err) {
    logger.warn({ err: err.message, key }, 'MedlinePlus unavailable');
    return null;
  }
}

module.exports = { TOPICS, getTopic, toCard };
