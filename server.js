// server.js — RescueMesh AI Backend
// Run: node server.js (or: nodemon server.js)
// Requires: npm install express cors body-parser

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ===== MIDDLEWARE =====
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public'))); // Serve frontend from /public folder

// ===== SIMPLE FILE-BASED DB =====
const DB_PATH = path.join(__dirname, 'data');
if (!fs.existsSync(DB_PATH)) fs.mkdirSync(DB_PATH);

function readDB(file) {
  const fp = path.join(DB_PATH, file + '.json');
  if (!fs.existsSync(fp)) return [];
  return JSON.parse(fs.readFileSync(fp, 'utf8'));
}

function writeDB(file, data) {
  fs.writeFileSync(path.join(DB_PATH, file + '.json'), JSON.stringify(data, null, 2));
}

// ===== AUTH ROUTES =====

// POST /api/signup
app.post('/api/signup', (req, res) => {
  const { name, email, phone, password, role, district } = req.body;

  if (!name || !email || !phone || !password || !role || !district)
    return res.status(400).json({ error: 'All fields are required.' });

  if (!/^\d{10}$/.test(phone))
    return res.status(400).json({ error: 'Enter a valid 10-digit phone number.' });

  const users = readDB('users');
  if (users.find(u => u.email === email))
    return res.status(409).json({ error: 'Email already registered.' });

  const newUser = { id: Date.now(), name, email, phone, password, role, district, createdAt: new Date().toISOString() };
  users.push(newUser);
  writeDB('users', users);

  const { password: _, ...safeUser } = newUser;
  res.status(201).json({ message: 'Account created successfully.', user: safeUser });
});

// POST /api/login
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ error: 'Email and password required.' });

  const users = readDB('users');
  const user = users.find(u => u.email === email && u.password === password);

  if (!user)
    return res.status(401).json({ error: 'Invalid credentials.' });

  const { password: _, ...safeUser } = user;
  res.json({ message: 'Login successful.', user: safeUser });
});

// ===== SOS / ALERT ROUTES =====

// POST /api/sos
app.post('/api/sos', (req, res) => {
  const { type, location, people, desc, phone, userName } = req.body;

  if (!type || !location || !desc || !phone)
    return res.status(400).json({ error: 'Type, location, description, and phone are required.' });

  const alerts = readDB('alerts');
  const alert = {
    id: Date.now(),
    type, location, people: people || 'Unknown', desc, phone,
    userName: userName || 'Unknown',
    status: 'active',
    createdAt: new Date().toISOString()
  };
  alerts.unshift(alert);
  writeDB('alerts', alerts);

  console.log(`[SOS] ${alert.type} at ${alert.location} — ${alert.phone}`);
  res.status(201).json({ message: 'SOS sent successfully.', alert });
});

// GET /api/sos (list recent alerts)
app.get('/api/sos', (req, res) => {
  const alerts = readDB('alerts');
  res.json({ alerts: alerts.slice(0, 20) });
});

// ===== VOLUNTEER ROUTES =====

// POST /api/volunteer
app.post('/api/volunteer', (req, res) => {
  const { name, phone, skill, district, availability, notes } = req.body;

  if (!name || !phone || !skill || !district || !availability)
    return res.status(400).json({ error: 'All required fields must be filled.' });

  if (!/^\d{10}$/.test(phone))
    return res.status(400).json({ error: 'Enter a valid 10-digit phone number.' });

  const volunteers = readDB('volunteers');
  const volunteer = {
    id: Date.now(),
    name, phone, skill, district, availability,
    notes: notes || '',
    registeredAt: new Date().toISOString()
  };
  volunteers.push(volunteer);
  writeDB('volunteers', volunteers);

  console.log(`[VOLUNTEER] ${name} (${skill}) registered for ${district}`);
  res.status(201).json({ message: 'Volunteer registered successfully.', volunteer });
});

// GET /api/volunteer
app.get('/api/volunteer', (req, res) => {
  const volunteers = readDB('volunteers');
  res.json({ count: volunteers.length, volunteers });
});

// ===== LOCATION SHARING =====

// POST /api/location
app.post('/api/location', (req, res) => {
  const { name, phone, address, situation } = req.body;

  if (!name || !phone || !address || !situation)
    return res.status(400).json({ error: 'All fields are required.' });

  const locations = readDB('locations');
  const entry = {
    id: Date.now(),
    name, phone, address, situation,
    sharedAt: new Date().toISOString()
  };
  locations.push(entry);
  writeDB('locations', locations);

  console.log(`[LOCATION] ${name} at ${address} — ${situation}`);
  res.status(201).json({ message: 'Location shared with authorities.', entry });
});

// GET /api/location
app.get('/api/location', (req, res) => {
  const locations = readDB('locations');
  res.json({ locations });
});

// ===== HEALTH CHECK =====
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'RescueMesh AI Backend is running.' });
});

// ===== START SERVER =====
app.listen(PORT, () => {
  console.log(`\n🛡️  RescueMesh AI Backend running at http://localhost:${PORT}`);
  console.log(`   API endpoints available at http://localhost:${PORT}/api/\n`);
});
