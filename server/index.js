const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;
const { TYPES, STATUSES } = db;

app.use(cors());
app.use(express.json());

function validateEquipment(payload) {
  const errors = [];
  const name = typeof payload.name === 'string' ? payload.name.trim() : '';
  const type = payload.type;
  const status = payload.status;
  const lastCleanedDate = payload.lastCleanedDate;

  if (!name) errors.push('Name is required');
  if (!TYPES.includes(type)) errors.push('Type must be one of: ' + TYPES.join(', '));
  if (!STATUSES.includes(status)) errors.push('Status must be one of: ' + STATUSES.join(', '));
  if (!lastCleanedDate || isNaN(Date.parse(lastCleanedDate))) errors.push('Last Cleaned Date must be a valid date');

  return { valid: errors.length === 0, errors, value: { name, type, status, lastCleanedDate } };
}

app.get('/api/equipment', async (req, res) => {
  try {
    const data = await db.list();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to read equipment data' });
  }
});

app.post('/api/equipment', async (req, res) => {
  try {
    const { valid, errors, value } = validateEquipment(req.body || {});
    if (!valid) return res.status(400).json({ errors });

    const newItem = await db.create(value);
    res.status(201).json(newItem);
  } catch (err) {
    res.status(500).json({ error: 'Failed to add equipment' });
  }
});

app.put('/api/equipment/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ error: 'Invalid id' });
    const { valid, errors, value } = validateEquipment(req.body || {});
    if (!valid) return res.status(400).json({ errors });

    const updated = await db.update(id, value);
    if (!updated) return res.status(404).json({ error: 'Equipment not found' });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update equipment' });
  }
});

app.delete('/api/equipment/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ error: 'Invalid id' });
    const ok = await db.remove(id);
    if (!ok) return res.status(404).json({ error: 'Equipment not found' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete equipment' });
  }
});

db.init().then(() => {
  app.listen(PORT, () => {
    console.log(`Equipment API running on http://localhost:${PORT}`);
  });
});