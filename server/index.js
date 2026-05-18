const express = require('express');
const cors = require('cors');
const { buildPlan, DEFAULT_SETTINGS, normalizeSettings } = require('./planEngine');

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'personal-training-assistant-api' });
});

app.get('/api/plan', (req, res) => {
  const settings = normalizeSettings(req.query);
  res.json(buildPlan(settings));
});

app.post('/api/plan/recalculate', (req, res) => {
  try {
    const settings = normalizeSettings(req.body);
    res.json(buildPlan(settings));
  } catch (error) {
    res.status(400).json({ error: 'Unable to recalculate plan.' });
  }
});

app.listen(port, () => {
  console.log(`Training plan API listening on http://localhost:${port}`);
  console.log(`Default settings: ${JSON.stringify(DEFAULT_SETTINGS)}`);
});