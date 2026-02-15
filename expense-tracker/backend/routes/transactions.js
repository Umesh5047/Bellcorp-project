const router = require('express').Router();
const Transaction = require('../models/Transaction');
const protect = require('../middleware/auth');

// All routes protected
router.use(protect);

// GET /api/transactions  — list with search, filter, pagination
router.get('/', async (req, res) => {
  try {
    const {
      page = 1, limit = 10,
      search = '', category = '', type = '',
      dateFrom = '', dateTo = '',
      amountMin = '', amountMax = '',
      sortBy = 'date', sortOrder = 'desc'
    } = req.query;

    const filter = { user: req.user._id };

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { notes: { $regex: search, $options: 'i' } }
      ];
    }
    if (category && category !== 'all') filter.category = category;
    if (type && type !== 'all') filter.type = type;
    if (dateFrom || dateTo) {
      filter.date = {};
      if (dateFrom) filter.date.$gte = new Date(dateFrom);
      if (dateTo) filter.date.$lte = new Date(new Date(dateTo).setHours(23, 59, 59));
    }
    if (amountMin || amountMax) {
      filter.amount = {};
      if (amountMin) filter.amount.$gte = Number(amountMin);
      if (amountMax) filter.amount.$lte = Number(amountMax);
    }

    const total = await Transaction.countDocuments(filter);
    const transactions = await Transaction.find(filter)
      .sort({ [sortBy]: sortOrder === 'asc' ? 1 : -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      transactions,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit)
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/transactions/stats  — dashboard summary
router.get('/stats', async (req, res) => {
  try {
    const uid = req.user._id;

    const [totals, categoryBreakdown, recent] = await Promise.all([
      Transaction.aggregate([
        { $match: { user: uid } },
        { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } }
      ]),
      Transaction.aggregate([
        { $match: { user: uid, type: 'expense' } },
        { $group: { _id: '$category', total: { $sum: '$amount' } } },
        { $sort: { total: -1 } }
      ]),
      Transaction.find({ user: uid }).sort({ date: -1 }).limit(5)
    ]);

    const income  = totals.find(t => t._id === 'income')?.total  || 0;
    const expense = totals.find(t => t._id === 'expense')?.total || 0;

    res.json({ income, expense, balance: income - expense, categoryBreakdown, recent });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/transactions/:id
router.get('/:id', async (req, res) => {
  try {
    const t = await Transaction.findOne({ _id: req.params.id, user: req.user._id });
    if (!t) return res.status(404).json({ message: 'Not found' });
    res.json(t);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/transactions
router.post('/', async (req, res) => {
  try {
    const { title, amount, type, category, date, notes } = req.body;
    if (!title || !amount || !category)
      return res.status(400).json({ message: 'title, amount, category required' });

    const t = await Transaction.create({
      user: req.user._id, title, amount, type, category,
      date: date ? new Date(date) : new Date(),
      notes: notes || ''
    });
    res.status(201).json(t);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/transactions/:id
router.put('/:id', async (req, res) => {
  try {
    const t = await Transaction.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!t) return res.status(404).json({ message: 'Not found' });
    res.json(t);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/transactions/:id
router.delete('/:id', async (req, res) => {
  try {
    const t = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!t) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
