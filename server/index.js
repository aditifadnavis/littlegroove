const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { required } = require('./middleware/auth');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api', required, require('./routes/study'));

// In production, serve the built React app from the same server.
const dist = path.join(__dirname, '../client/dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

const PORT = process.env.PORT || 5000;
if (require.main === module) app.listen(PORT, () => console.log(`Little Groove API on http://localhost:${PORT}`));
module.exports = app;
