const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all forms
router.get('/forms', (req, res) => {
  db.query('SELECT * FROM forms ORDER BY created_at DESC', (err, results) => {
    if (err) return res.status(500).json({ success: false, message: 'DB error' });
    res.json({ success: true, forms: results });
  });
});

// POST - Create a form
router.post('/create-form', (req, res) => {
  const { title, description, visible = false } = req.body;
  db.query('INSERT INTO forms (title, description, visible) VALUES (?, ?, ?)', [title, description, visible], (err) => {
    if (err) return res.status(500).json({ success: false, message: 'Insert error' });
    res.json({ success: true, message: 'Form created' });
  });
});

router.delete('/delete-form/:id', (req, res) => {
  const formId = parseInt(req.params.id);

  // First delete related applications
  db.query('DELETE FROM applications WHERE form_id = ?', [formId], (err) => {
    if (err) return res.status(500).json({ success: false, message: 'Failed to delete related applications.', error: err.message });

    // Then delete the form
    db.query('DELETE FROM forms WHERE id = ?', [formId], (err) => {
      if (err) return res.status(500).json({ success: false, message: 'Delete failed', error: err.message });
      res.json({ success: true, message: 'Form and related applications deleted successfully.' });
    });
  });
});


// UPDATE form
router.put('/update-form/:id', (req, res) => {
  const formId = req.params.id;
  const { title, description } = req.body;
  db.query('UPDATE forms SET title = ?, description = ? WHERE id = ?', [title, description, formId], (err) => {
    if (err) return res.status(500).json({ success: false, message: 'Update failed', error: err.message });
    res.json({ success: true, message: 'Form updated successfully.' });
  });
})

// TOGGLE visibility

router.patch('/toggle-form-visibility/:id', (req, res) => {
  const formId = parseInt(req.params.id);
  const { visible } = req.body;

  if (isNaN(formId)) {
    return res.status(400).json({ success: false, message: 'Invalid form ID' });
  }

  const visibility = visible ? 1 : 0;

  console.log("➡️ Visibility toggle request received:");
  console.log("Form ID:", formId);
  console.log("Visible:", visibility);

  db.query('UPDATE forms SET visible = ? WHERE id = ?', [visibility, formId], (err, result) => {
    if (err) {
      console.error("❌ DB Error:", err);
      return res.status(500).json({ success: false, message: 'Failed to update visibility', error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Form not found' });
    }

    res.json({ success: true, message: `Form visibility set to ${visibility ? 'Visible' : 'Hidden'}` });
  });
});

// POST /admin/add-question
router.post('/add-question', (req, res) => {
  const { formId, question_text, type, options } = req.body;
  const query = "INSERT INTO form_questions (form_id, question_text, type, options) VALUES (?, ?, ?, ?)";
  db.query(query, [formId, question_text, type, options || null], (err, result) => {
    if (err) return res.status(500).json({ success: false, message: "Error adding question" });
    res.json({ success: true, message: "Question added successfully" });
  });
});




module.exports = router;
