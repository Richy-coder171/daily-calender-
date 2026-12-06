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
  'https://daily-calendar-git-version-2-acexplayer77-8180s-projects.vercel.app',
  'https://daily-calendar-liard.vercel.app',
  'https://daily-calendar-acexplayer77-8180s-projects.vercel.app',
  'https://daily-calendar-git-main-acexplayer77-8180s-projects.vercel.app',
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

app.set('trust proxy', 1);

const isProduction = process.env.NODE_ENV === 'production';
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    sameSite: isProduction ? 'none' : 'lax',
    secure: isProduction
  }
}));

app.get('/', (req, res) => {
  res.json({ status: 'Diary backend is running' });
});

app.use('/api', authRoutes);
app.use('/api', entryRoutes);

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
