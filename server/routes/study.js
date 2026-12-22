const router = require('express').Router();
const db = require('../db');
const { PLANTS, rollPlant } = require('../plants');

const getOwn = (id, userId) => db.prepare('SELECT * FROM sessions WHERE id = ? AND user_id = ?').get(id, userId);

// ---- Sessions (the checklist) ----
router.get('/sessions', (req, res) => {
  res.json(db.prepare('SELECT * FROM sessions WHERE user_id = ? ORDER BY status = \'completed\', id DESC').all(req.userId));
});

router.post('/sessions', (req, res) => {
  const { name, duration_min } = req.body || {};
  const mins = Number(duration_min);
  if (!name?.trim()) return res.status(400).json({ error: 'Give the session a name.' });
  if (!Number.isInteger(mins) || mins < 1 || mins > 240)
    return res.status(400).json({ error: 'Duration must be between 1 and 240 minutes.' });
  const info = db.prepare('INSERT INTO sessions (user_id, name, duration_min) VALUES (?,?,?)')
    .run(req.userId, name.trim().slice(0, 80), mins);
  res.status(201).json(getOwn(info.lastInsertRowid, req.userId));
});

router.patch('/sessions/:id', (req, res) => {
  const s = getOwn(req.params.id, req.userId);
  if (!s) return res.status(404).json({ error: 'Session not found.' });
  const name = req.body.name?.trim() || s.name;
  const notes = typeof req.body.notes === 'string' ? req.body.notes.slice(0, 10000) : s.notes;
  db.prepare('UPDATE sessions SET name = ?, notes = ? WHERE id = ?').run(name.slice(0, 80), notes, s.id);
  res.json(getOwn(s.id, req.userId));
});

router.delete('/sessions/:id', (req, res) => {
  const s = getOwn(req.params.id, req.userId);
  if (!s) return res.status(404).json({ error: 'Session not found.' });
  db.prepare('DELETE FROM sessions WHERE id = ?').run(s.id);
  res.status(204).end();
});

// Completing a session plants something in the garden.
router.post('/sessions/:id/complete', (req, res) => {
  const s = getOwn(req.params.id, req.userId);
  if (!s) return res.status(404).json({ error: 'Session not found.' });
  if (s.status === 'completed') return res.status(409).json({ error: 'This session is already completed.' });
  const plant = rollPlant(s.duration_min);
  const tx = db.transaction(() => {
    db.prepare("UPDATE sessions SET status='completed', completed_at=datetime('now') WHERE id=?").run(s.id);
    db.prepare('INSERT INTO plants (user_id, session_id, type) VALUES (?,?,?)').run(req.userId, s.id, plant.type);
  });
  tx();
  res.json({ session: getOwn(s.id, req.userId), plant });
});

// ---- Garden ----
router.get('/garden', (req, res) => {
  const owned = db.prepare(`SELECT p.id, p.type, p.planted_at, s.name AS session_name, s.duration_min
    FROM plants p JOIN sessions s ON s.id = p.session_id WHERE p.user_id = ? ORDER BY p.id DESC`).all(req.userId);
  const byType = Object.fromEntries(PLANTS.map((p) => [p.type, p]));
  const discovered = new Set(owned.map((o) => o.type));
  res.json({
    plants: owned.map((o) => ({ ...o, ...byType[o.type] })),
    collection: PLANTS.map((p) => ({ ...p, discovered: discovered.has(p.type) })),
  });
});

// ---- Stats ----
router.get('/stats', (req, res) => {
  const done = db.prepare("SELECT duration_min, date(completed_at) AS day FROM sessions WHERE user_id=? AND status='completed'").all(req.userId);
  const totalMinutes = done.reduce((s, d) => s + d.duration_min, 0);
  const days = new Set(done.map((d) => d.day));
  let streak = 0;
  const cursor = new Date();
  if (!days.has(cursor.toISOString().slice(0, 10))) cursor.setUTCDate(cursor.getUTCDate() - 1); // today may not be done yet
  while (days.has(cursor.toISOString().slice(0, 10))) { streak++; cursor.setUTCDate(cursor.getUTCDate() - 1); }
  res.json({ completed: done.length, totalMinutes, streak, plants: done.length });
});

module.exports = router;
