// ============================================================
// server.js
// A simple Node.js + Express web app with:
//   1. Login page (email + password)
//   2. Calendar page (click a date)
//   3. Diary / Notes page for that date (two options, like a notebook)
//
// IMPORTANT: We do NOT use any database (no MongoDB/MySQL).
// Everything is saved using the Node.js "fs" (file system) module,
// just like we learned in class. Users are saved in a JSON file,
// and every diary/note entry is saved as its own JSON file.
// ============================================================

const express = require('express');
const session = require('express-session');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = 3000;

// -------------------- Folders & Files (our "database") --------------------
const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const ENTRIES_DIR = path.join(DATA_DIR, 'entries');

// Create the folders/files the first time the app runs
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
if (!fs.existsSync(ENTRIES_DIR)) fs.mkdirSync(ENTRIES_DIR);
if (!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, '[]');

// -------------------- Middleware --------------------
app.use(express.json());                 // lets us read JSON sent from the browser
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public'))); // serves our HTML/CSS/JS files

app.use(session({
  secret: 'diary-app-secret-key', // used to sign the session cookie
  resave: false,
  saveUninitialized: false
}));

// -------------------- Helper functions (all use "fs") --------------------

// Read the list of users from users.json
function readUsers() {
  const data = fs.readFileSync(USERS_FILE, 'utf-8');
  return JSON.parse(data);
}

// Save the list of users back to users.json
function saveUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

// Turn a plain password into a scrambled (hashed) string.
// We never save the real password in the file, only this hash.
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// Every user gets their own folder to keep their diary entries separate
function getUserFolder(email) {
  const safeName = email.replace(/[^a-zA-Z0-9]/g, '_'); // remove @ and . etc.
  const folder = path.join(ENTRIES_DIR, safeName);
  if (!fs.existsSync(folder)) fs.mkdirSync(folder);
  return folder;
}

// One file per date, e.g. data/entries/john_gmail_com/2026-12-05.json
function getEntryFile(email, date) {
  return path.join(getUserFolder(email), `${date}.json`);
}

// -------------------- Auth middleware --------------------
// This function checks if the user is logged in before allowing
// access to calendar/diary data.
function requireLogin(req, res, next) {
  if (req.session && req.session.email) {
    next(); // logged in, continue
  } else {
    res.status(401).json({ error: 'Not logged in' });
  }
}

// ============================================================
// ROUTES
// ============================================================

// ---- Register a new user ----
app.post('/api/register', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  const users = readUsers();
  const alreadyExists = users.find(u => u.email === email);
  if (alreadyExists) {
    return res.status(400).json({ error: 'This email is already registered' });
  }

  users.push({ email: email, password: hashPassword(password) });
  saveUsers(users);

  res.json({ message: 'Registered successfully! You can log in now.' });
});

// ---- Log in an existing user ----
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const users = readUsers();
  const user = users.find(u => u.email === email);

  if (!user || user.password !== hashPassword(password)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  // Save the logged-in user's email in the session (cookie)
  req.session.email = email;
  res.json({ message: 'Login successful' });
});

// ---- Log out ----
app.post('/api/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ message: 'Logged out' });
  });
});

// ---- Check if someone is logged in (used by calendar.html / note.html) ----
app.get('/api/check-auth', (req, res) => {
  res.json({
    loggedIn: !!(req.session && req.session.email),
    email: req.session ? req.session.email : null
  });
});

// ---- Get the diary + notes saved for one date ----
app.get('/api/entry/:date', requireLogin, (req, res) => {
  const file = getEntryFile(req.session.email, req.params.date);

  if (fs.existsSync(file)) {
    const content = fs.readFileSync(file, 'utf-8');
    res.json(JSON.parse(content));
  } else {
    // Nothing saved yet for this date
    res.json({ diary: '', notes: '' });
  }
});

// ---- Save the diary OR the notes for one date ----
// type = "diary"  -> "What happened on this day"
// type = "notes"  -> free notebook writing
app.post('/api/entry/:date', requireLogin, (req, res) => {
  const { type, content } = req.body;
  const file = getEntryFile(req.session.email, req.params.date);

  let entry = { diary: '', notes: '' };
  if (fs.existsSync(file)) {
    entry = JSON.parse(fs.readFileSync(file, 'utf-8'));
  }

  entry[type] = content;
  fs.writeFileSync(file, JSON.stringify(entry, null, 2));

  res.json({ message: 'Saved!' });
});

// -------------------- Start server --------------------
app.listen(PORT, () => {
  console.log(`Diary app running at http://localhost:${PORT}`);
});
