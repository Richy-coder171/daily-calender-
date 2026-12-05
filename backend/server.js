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
const allowedOrigins = [
  'http://localhost:5500',
  'http://127.0.0.1:5500',
  process.env.FRONTEND_URL
].filter(Boolean);

if (!process.env.MONGO_URI || !process.env.SESSION_SECRET) {
  console.error('Set MONGO_URI and SESSION_SECRET in backend/.env before starting.');
  process.exit(1);
}

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));

app.use(express.json());

// Render runs behind a proxy; trust it so secure cookies work over HTTPS.
app.set('trust proxy', 1);

// Sessions let the server remember which user signed in using a cookie.
const isProduction = process.env.NODE_ENV === 'production';
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    // Different domains need sameSite none and secure cookies; HTTPS is required.
    sameSite: isProduction ? 'none' : 'lax',
    secure: isProduction
  }
}));

// Render can request this URL to check that the backend is alive.
app.get('/', (req, res) => {
  res.json({ status: 'Diary backend is running' });
});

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
