const mongoose = require('mongoose');

const savedVideoSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  video: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Video',
    required: true
  },
  savedAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index to prevent duplicate saves
savedVideoSchema.index({ user: 1, video: 1 }, { unique: true });

module.exports = mongoose.model('SavedVideo', savedVideoSchema);