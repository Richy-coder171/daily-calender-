const express = require('express');
const bcrypt = require('bcrypt');
const User = require('../models/User');

const router = express.Router();
const SALT_ROUNDS = 10;

router.post('/register', async (req, res) => {
  try {
    const email = req.body.email && req.body.email.trim().toLowerCase();
    const password = req.body.password;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'This email is already registered.' });
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const user = new User({ email, password: hashedPassword });
    await user.save();

    res.json({ message: 'Registered successfully. You can log in now.' });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: 'This email is already registered.' });
    }
    console.error('Registration error:', error.message);
    res.status(500).json({ error: 'Could not register. Please try again.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const email = req.body.email && req.body.email.trim().toLowerCase();
    const password = req.body.password;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    req.session.userId = user._id.toString();
    res.json({ message: 'Login successful.' });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ error: 'Could not log in. Please try again.' });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      console.error('Logout error:', error.message);
      return res.status(500).json({ error: 'Could not log out.' });
    }

    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out.' });
  });
});

router.get('/check-auth', (req, res) => {
  res.json({ loggedIn: Boolean(req.session.userId) });
});

module.exports = router;
