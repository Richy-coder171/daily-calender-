const express = require('express');
const Entry = require('../models/Entry');
const requireLogin = require('../middleware/requireLogin');

const router = express.Router();
const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;

// Load the signed-in user's diary and notes for one date.
router.get('/entry/:date', requireLogin, async (req, res) => {
  try {
    const date = req.params.date;
    if (!DATE_FORMAT.test(date)) {
      return res.status(400).json({ error: 'Date must use YYYY-MM-DD format.' });
    }

    const entry = await Entry.findOne({ userId: req.session.userId, date });
    if (!entry) {
      return res.json({ diary: '', notes: '' });
    }

    res.json({ diary: entry.diary, notes: entry.notes });
  } catch (error) {
    console.error('Read entry error:', error.message);
    res.status(500).json({ error: 'Could not load this entry.' });
  }
});

// Save either the diary text or notes text without replacing the other field.
router.post('/entry/:date', requireLogin, async (req, res) => {
  try {
    const date = req.params.date;
    const { type, content } = req.body;

    if (!DATE_FORMAT.test(date)) {
      return res.status(400).json({ error: 'Date must use YYYY-MM-DD format.' });
    }
    if (!['diary', 'notes'].includes(type) || typeof content !== 'string') {
      return res.status(400).json({ error: 'Provide diary or notes text to save.' });
    }

    // The user ID and date choose one document; only the selected text field changes.
    await Entry.findOneAndUpdate(
      { userId: req.session.userId, date },
      {
        $set: { [type]: content },
        $setOnInsert: { userId: req.session.userId, date }
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    res.json({ message: 'Saved!' });
  } catch (error) {
    console.error('Save entry error:', error.message);
    res.status(500).json({ error: 'Could not save this entry.' });
  }
});

module.exports = router;
