const path = require('path');
const fs = require('fs').promises;
const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const TYPES = ['Machine', 'Vessel', 'Tank', 'Mixer'];
const STATUSES = ['Active', 'Inactive', 'Under Maintenance'];

const DATA_FILE = path.join(__dirname, 'data', 'equipment.json');
const useSQL = !!process.env.DATABASE_URL;
let sql = null;

async function ensureDataFile() {
  try { await fs.access(DATA_FILE); } catch { await fs.mkdir(path.dirname(DATA_FILE), { recursive: true }); await fs.writeFile(DATA_FILE, JSON.stringify([], null, 2)); }
}

async function readJson() { await ensureDataFile(); const content = await fs.readFile(DATA_FILE, 'utf-8'); try { return JSON.parse(content); } catch { return []; } }
async function writeJson(data) { await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2)); }

async function init() {
  if (!useSQL) return;
  let conn = process.env.DATABASE_URL;
  if (conn.startsWith('postgresql://')) conn = 'postgres://' + conn.slice('postgresql://'.length);
  sql = neon(conn);
  await sql`
    CREATE TABLE IF NOT EXISTS equipment (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('Machine','Vessel','Tank','Mixer')),
      status TEXT NOT NULL CHECK (status IN ('Active','Inactive','Under Maintenance')),
      last_cleaned_date DATE NOT NULL
    )
  `;
}

async function list() {
  if (!useSQL) return readJson();
  const rows = await sql`SELECT id, name, type, status, TO_CHAR(last_cleaned_date, 'YYYY-MM-DD') AS "lastCleanedDate" FROM equipment ORDER BY id ASC`;
  return rows;
}

async function create(item) {
  if (!useSQL) { const data = await readJson(); const nextId = data.length ? Math.max(...data.map(e => Number(e.id) || 0)) + 1 : 1; const newItem = { id: nextId, ...item }; data.push(newItem); await writeJson(data); return newItem; }
  const rows = await sql`INSERT INTO equipment (name, type, status, last_cleaned_date) VALUES (${item.name}, ${item.type}, ${item.status}, ${item.lastCleanedDate}) RETURNING id, name, type, status, TO_CHAR(last_cleaned_date, 'YYYY-MM-DD') AS "lastCleanedDate"`;
  return rows[0];
}

async function update(id, item) {
  if (!useSQL) { const data = await readJson(); const idx = data.findIndex(e => Number(e.id) === Number(id)); if (idx === -1) return null; data[idx] = { id: Number(id), ...item }; await writeJson(data); return data[idx]; }
  const rows = await sql`UPDATE equipment SET name=${item.name}, type=${item.type}, status=${item.status}, last_cleaned_date=${item.lastCleanedDate} WHERE id=${id} RETURNING id, name, type, status, TO_CHAR(last_cleaned_date, 'YYYY-MM-DD') AS "lastCleanedDate"`;
  return rows[0] || null;
}

async function remove(id) {
  if (!useSQL) { const data = await readJson(); const idx = data.findIndex(e => Number(e.id) === Number(id)); if (idx === -1) return false; data.splice(idx, 1); await writeJson(data); return true; }
  const rows = await sql`DELETE FROM equipment WHERE id=${id} RETURNING id`;
  return rows.length > 0;
}

module.exports = { init, list, create, update, remove, TYPES, STATUSES };