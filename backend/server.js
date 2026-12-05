// Load settings from backend/.env so secrets and database URLs stay out of code.
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const entryRoutes = require('./routes/entryRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

if (!process.env.MONGO_URI || !process.env.SESSION_SECRET) {
  console.error('Set MONGO_URI and SESSION_SECRET in backend/.env before starting.');
  process.exit(1);
}

// These are the usual local addresses for Live Server on port 5500.
// The frontend and backend use different ports, so the browser needs CORS.
app.use(cors({
  origin: ['http://localhost:5500', 'http://127.0.0.1:5500'],
  credentials: true
}));

app.use(express.json());

// Sessions let the server remember which user signed in using a cookie.
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    sameSite: 'lax',
    // Use secure: true in production when the app is served over HTTPS.
    secure: false
  }
}));

// Keep all API addresses together under /api.
app.use('/api', authRoutes);
app.use('/api', entryRoutes);

// Connect to MongoDB before accepting requests.
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB.');
    app.listen(PORT, () => {
      console.log(`Diary backend running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Could not connect to MongoDB:', error.message);
  });
