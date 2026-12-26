const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'recipes.json');
const DIFFICULTIES = ['easy', 'medium', 'hard'];

const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;

const rules = {
  name: (v) => (isNonEmptyString(v) ? null : 'name must be a non-empty string'),
  cuisine: (v) => (isNonEmptyString(v) ? null : 'cuisine must be a non-empty string'),
  difficulty: (v) =>
    DIFFICULTIES.includes(v) ? null : `difficulty must be one of: ${DIFFICULTIES.join(', ')}`,
  cookingTime: (v) =>
    Number.isInteger(v) && v > 0 ? null : 'cookingTime must be an integer greater than 0',
};

const FIELDS = Object.keys(rules);

// all fields are required, except in partial mode (PATCH)
function validateRecipe(body, { partial = false } = {}) {
  const errors = [];
  for (const field of FIELDS) {
    if (!Object.hasOwn(body, field)) {
      if (!partial) errors.push(`${field} is required`);
      continue;
    }
    const error = rules[field](body[field]);
    if (error) errors.push(error);
  }
  return errors;
}

// keeps only known fields, so id/createdAt/updatedAt from the client are ignored
function pickFields(body) {
  return Object.fromEntries(
    FIELDS.filter((field) => Object.hasOwn(body, field)).map((field) => [field, body[field]]),
  );
}

async function writeAll(records) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(records, null, 2), 'utf8');
}

async function readAll() {
  try {
    return JSON.parse(await fs.readFile(DATA_FILE, 'utf8'));
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
    await writeAll([]);
    return [];
  }
}

async function findAll(difficulty) {
  const records = await readAll();
  if (difficulty === undefined) return records;
  return records.filter((r) => String(r.difficulty).toLowerCase() === difficulty.toLowerCase());
}

async function findById(id) {
  const records = await readAll();
  return records.find((r) => r.id === id);
}

async function create(body) {
  const records = await readAll();
  const now = new Date().toISOString();
  const recipe = { id: crypto.randomUUID(), ...pickFields(body), createdAt: now, updatedAt: now };
  records.push(recipe);
  await writeAll(records);
  return recipe;
}

// saves the record built by change(existing); returns undefined if the id is unknown
async function save(id, change) {
  const records = await readAll();
  const index = records.findIndex((r) => r.id === id);
  if (index === -1) return undefined;
  records[index] = { ...change(records[index]), updatedAt: new Date().toISOString() };
  await writeAll(records);
  return records[index];
}

const replace = (id, body) =>
  save(id, ({ createdAt }) => ({ id, ...pickFields(body), createdAt }));

const update = (id, body) => save(id, (existing) => ({ ...existing, ...pickFields(body) }));

async function remove(id) {
  const records = await readAll();
  const remaining = records.filter((r) => r.id !== id);
  if (remaining.length === records.length) return false;
  await writeAll(remaining);
  return true;
}

module.exports = { validateRecipe, findAll, findById, create, replace, update, remove };
