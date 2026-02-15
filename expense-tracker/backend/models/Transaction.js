const mongoose = require('mongoose');

const CATEGORIES = [
  'Food & Dining', 'Shopping', 'Transportation', 'Entertainment',
  'Healthcare', 'Housing', 'Utilities', 'Education', 'Travel', 'Other'
];

const TransactionSchema = new mongoose.Schema({
  user:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:    { type: String, required: true, trim: true },
  amount:   { type: Number, required: true, min: 0 },
  type:     { type: String, enum: ['income', 'expense'], default: 'expense' },
  category: { type: String, enum: CATEGORIES, required: true },
  date:     { type: Date, required: true, default: Date.now },
  notes:    { type: String, default: '' }
}, { timestamps: true });

// Indexes for fast search/filter
TransactionSchema.index({ user: 1, date: -1 });
TransactionSchema.index({ user: 1, category: 1 });

module.exports = mongoose.model('Transaction', TransactionSchema);
module.exports.CATEGORIES = CATEGORIES;
