/* ======================================================
   IMAGE GALLERY BACKEND
   A tiny Express server that stores signed-up users in
   a real file on disk: backend/data/users.json

   Run it with:
     cd backend
     npm install
     npm start
   It listens on http://localhost:4000
   ====================================================== */

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const app = express();
app.use(cors());
app.use(express.json());

const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// Make sure the folder + file exist before we try to use them
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, '[]');

function readUsers() {
  try {
    return JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));
  } catch (e) {
    return [];
  }
}

function writeUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

// ---------- SIGN UP ----------
app.post('/api/signup', async (req, res) => {
  const { name, email, password } = req.body || {};

  if (!name || !email || !password) {
    return res.status(400).json({ ok: false, message: 'Name, email and password are all required.' });
  }

  const cleanEmail = String(email).trim().toLowerCase();
  const users = readUsers();

  if (users.some(u => u.email === cleanEmail)) {
    return res.status(409).json({ ok: false, message: 'An account with that email already exists. Try logging in instead.' });
  }

  // Never store the plain password - only a hash
  const passwordHash = await bcrypt.hash(password, 10);

  users.push({ name: String(name).trim(), email: cleanEmail, passwordHash, createdAt: new Date().toISOString() });
  writeUsers(users);

  res.json({ ok: true, message: `Welcome, ${String(name).trim()}!`, user: { name: String(name).trim(), email: cleanEmail } });
});

// ---------- LOG IN ----------
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();

  const users = readUsers();
  const user = users.find(u => u.email === cleanEmail);

  if (!user) {
    return res.status(401).json({ ok: false, message: 'Incorrect email or password.' });
  }

  const matches = await bcrypt.compare(password || '', user.passwordHash);
  if (!matches) {
    return res.status(401).json({ ok: false, message: 'Incorrect email or password.' });
  }

  res.json({ ok: true, message: `Welcome back, ${user.name}!`, user: { name: user.name, email: user.email } });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Image Gallery backend running at http://localhost:${PORT}`);
  console.log(`Users are being saved to: ${USERS_FILE}`);
});
