const AppError = require('../../utils/AppError');
const { SLOTS, MAX_READINGS_PER_DAY, withArticle } = require('../../utils/slots');
const { MESSAGES } = require('./readings.schema');
const { reportCache } = require('../../cache');
const repo = require('./readings.repository');

const PG_UNIQUE_VIOLATION = '23505';
const NOT_FOUND = 'Reading not found.';

const slotTakenError = (slot) =>
  AppError.badRequest(`You already have ${withArticle(SLOTS[slot])} reading for this date.`, 'slot');

/** The day-level rules: at most 4 readings per day, and one per slot. */
async function assertDayRules(userId, { date, slot }, excludeId) {
  const { count, slotTaken } = await repo.dayStats(userId, date, slot, excludeId);
  if (count >= MAX_READINGS_PER_DAY) throw AppError.badRequest(MESSAGES.maxPerDay, 'date');
  if (slotTaken) throw slotTakenError(slot);
}

/** Saves through the unique constraint: if two requests race for one slot, the database decides. */
async function persist(write, slot) {
  try {
    return await write();
  } catch (err) {
    if (err.code === PG_UNIQUE_VIOLATION) throw slotTakenError(slot);
    throw err;
  }
}

async function list(userId, { page, limit, date, from, to }) {
  const { items, total } = await repo.list(userId, { date, from, to, limit, offset: (page - 1) * limit });
  return { data: items, meta: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) } };
}

async function get(userId, id) {
  const reading = await repo.findById(userId, id);
  if (!reading) throw AppError.notFound(NOT_FOUND);
  return reading;
}

async function create(userId, input) {
  await assertDayRules(userId, input);
  const reading = await persist(() => repo.create(userId, input), input.slot);
  await reportCache.invalidate(userId);
  return reading;
}

async function update(userId, id, changes) {
  const current = await get(userId, id);
  const next = {
    date: changes.date ?? current.date,
    slot: changes.slot ?? current.slot,
    value: changes.value ?? current.value,
  };
  if (next.date !== current.date || next.slot !== current.slot) await assertDayRules(userId, next, id);
  const reading = await persist(() => repo.update(userId, id, next), next.slot);
  await reportCache.invalidate(userId);
  return reading;
}

async function remove(userId, id) {
  const removed = await repo.remove(userId, id);
  if (!removed) throw AppError.notFound(NOT_FOUND);
  await reportCache.invalidate(userId);
  return removed;
}

module.exports = { list, get, create, update, remove };
