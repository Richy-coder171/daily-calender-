const mongoose = require('mongoose');

// Each document stores one user's diary and notes for one calendar date.
const entrySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: String,
    required: true,
    match: /^\d{4}-\d{2}-\d{2}$/
  },
  diary: {
    type: String,
    default: ''
  },
  notes: {
    type: String,
    default: ''
  }
});

// A user can have only one diary/notes document for each date.
entrySchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Entry', entrySchema);
