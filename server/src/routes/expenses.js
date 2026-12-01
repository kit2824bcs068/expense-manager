const express = require('express');
const pool = require('../config/db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// every route in this file requires login
router.use(authMiddleware);

// Add an expense
router.post('/', async (req, res) => {
  try {
    const { amount, description, expense_date, category_id } = req.body;

    if (!amount || Number(amount) <= 0 || !expense_date) {
      return res.status(400).json({ message: 'A positive amount and expense_date are required' });
    }

    const result = await pool.query(
      `INSERT INTO expenses (user_id, category_id, amount, description, expense_date)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [req.user.id, category_id || null, amount, description || null, expense_date]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// List my expenses (optional filters: ?from=2026-12-01&to=2026-12-31&category_id=1)
router.get('/', async (req, res) => {
  try {
    const { from, to, category_id } = req.query;
    const params = [req.user.id];
    let sql = 'SELECT * FROM expenses WHERE user_id = $1';

    if (from) { params.push(from); sql += ` AND expense_date >= $${params.length}`; }
    if (to) { params.push(to); sql += ` AND expense_date <= $${params.length}`; }
    if (category_id) { params.push(category_id); sql += ` AND category_id = $${params.length}`; }

    sql += ' ORDER BY expense_date DESC, id DESC';

    const result = await pool.query(sql, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;