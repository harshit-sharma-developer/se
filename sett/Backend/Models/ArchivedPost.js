const mongoose = require('mongoose');

const archivedPostSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: true
  },
  archivedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Ensure a user can't archive the same post multiple times
archivedPostSchema.index({ user: 1, post: 1 }, { unique: true });

module.exports = mongoose.model('ArchivedPost', archivedPostSchema);