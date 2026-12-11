/** The four daily reading slots, in the order they happen. Keys match the `reading_slot` DB enum. */
const SLOTS = Object.freeze({
  morning_fasting: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
});

const SLOT_KEYS = Object.freeze(Object.keys(SLOTS));
const MAX_READINGS_PER_DAY = SLOT_KEYS.length;

/** "an After lunch" / "a Morning (fasting)" — for grammatical error messages. */
const withArticle = (label) => `${/^[aeiou]/i.test(label) ? 'an' : 'a'} ${label}`;

module.exports = { SLOTS, SLOT_KEYS, MAX_READINGS_PER_DAY, withArticle };
