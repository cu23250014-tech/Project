// routes/login.js
const express = require('express');
const router = express.Router();
const db = require('../db');

router.post('/', (req, res) => {
  const { email, password } = req.body;

  const query = 'SELECT * FROM students WHERE email = ? AND password = ?';
  db.query(query, [email, password], (err, results) => {
    if (err) {
      console.error('❌ Error querying DB:', err);
      return res.status(500).json({ message: 'Database error' });
    }

    if (results.length === 1) {
      res.status(200).json({ success: true, student: results[0] });
    } else {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
  });
});

module.exports = router;
