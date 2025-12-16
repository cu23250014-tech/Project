// //for forms
// const express = require('express');
// const router = express.Router();
// const db = require('../db');

// // GET /student/forms
// router.get('/forms', (req, res) => {
//   const sql = "SELECT * FROM forms ORDER BY created_at DESC";
//   db.query(sql, (err, results) => {
//     if (err) {
//       console.error("❌ Error fetching forms:", err);
//       return res.status(500).json({ success: false, message: "Error fetching forms" });
//     }
//     res.json({ success: true, forms: results });
//   });
// });


// // Route to apply for a form
// router.post('/apply-form', (req, res) => {
//   const { studentId, formId } = req.body;

//   const sql = 'INSERT INTO applications (student_id, form_id) VALUES (?, ?)';
//   db.query(sql, [studentId, formId], (err, result) => {
//     if (err) {
//       console.error('❌ Error applying for form:', err);
//       return res.status(500).json({ success: false, message: 'Server Error' });
//     }
//     return res.json({ success: true, message: '✅ Application submitted successfully!' });
//   });
// });

// router.get('/get-forms', (req, res) => {
//   db.query('SELECT * FROM forms WHERE visible = TRUE ORDER BY created_at DESC', (err, results) => {
//     if (err) return res.status(500).json({ success: false, message: 'DB error' });
//     res.json({ success: true, forms: results });
//   });
// });


// module.exports = router;

//******** *//
// const express = require('express');
// const router = express.Router();
// const db = require('../db');

// // ✅ Route: GET all visible forms (Only visible = true)
// router.get('/forms', (req, res) => {
//   const query = "SELECT * FROM forms WHERE visible = TRUE ORDER BY created_at DESC";
//   db.query(query, (err, results) => {
//     if (err) {
//       console.error("❌ Error fetching forms:", err);
//       return res.status(500).json({ success: false, message: "Error fetching forms" });
//     }
//     return res.json({ success: true, forms: results });
//   });
// });

// // ✅ Route: POST apply to a form
// router.post('/apply-form', (req, res) => {
//   const { studentId, formId } = req.body;

//   // Basic validation
//   if (!studentId || !formId) {
//     return res.status(400).json({ success: false, message: "Missing studentId or formId" });
//   }

//   // Optional: prevent duplicate application
//   const checkQuery = "SELECT * FROM applications WHERE student_id = ? AND form_id = ?";
//   db.query(checkQuery, [studentId, formId], (checkErr, checkResults) => {
//     if (checkErr) {
//       console.error('❌ Error checking existing application:', checkErr);
//       return res.status(500).json({ success: false, message: "Error checking application" });
//     }

//     if (checkResults.length > 0) {
//       return res.status(409).json({ success: false, message: "You have already applied for this form." });
//     }

//     // Insert application
//     const insertQuery = "INSERT INTO applications (student_id, form_id) VALUES (?, ?)";
//     db.query(insertQuery, [studentId, formId], (insertErr, insertResult) => {
//       if (insertErr) {
//         console.error('❌ Error applying for form:', insertErr);
//         return res.status(500).json({ success: false, message: "Server error during application" });
//       }

//       return res.json({ success: true, message: "✅ Application submitted successfully!" });
//     });
//   });
// });


// // // Multer setup to handle file uploads
// // const multer = require('multer');
// // const path = require('path');

// // Store files in 'uploads/' with original filename
// const storage = multer.diskStorage({
//   destination: 'uploads/',
//   filename: (req, file, cb) => {
//     const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
//     cb(null, uniqueSuffix + path.extname(file.originalname));
//   }
// });

// // Get questions for form
// router.get('/form-questions/:formId', (req, res) => {
//   const formId = req.params.formId;
//   db.query("SELECT * FROM form_questions WHERE form_id = ?", [formId], (err, results) => {
//     if (err) return res.status(500).json({ success: false });
//     res.json({ success: true, questions: results });
//   });
// });

// // Submit form with file (using multer)
// const multer = require('multer');
// const path = require('path');
// const upload = multer({ dest: 'uploads/' });

// router.post('/submit-form', upload.any(), (req, res) => {
//   const { studentId, formId } = req.body;
//   const files = req.files;

//   const answers = [];

//   for (const key in req.body) {
//     if (key.startsWith("q_")) {
//       answers.push({
//         questionId: key.split("_")[1],
//         answer_text: req.body[key],
//         file_path: null
//       });
//     }
//   }

//   files.forEach(file => {
//     const questionId = file.fieldname.split("_")[1];
//     const existing = answers.find(a => a.questionId == questionId);
//     if (existing) {
//       existing.file_path = file.path;
//     } else {
//       answers.push({ questionId, answer_text: null, file_path: file.path });
//     }
//   });

//   answers.forEach(ans => {
//     const query = "INSERT INTO student_answers (student_id, form_id, question_id, answer_text, file_path) VALUES (?, ?, ?, ?, ?)";
//     db.query(query, [studentId, formId, ans.questionId, ans.answer_text, ans.file_path]);
//   });

//   res.json({ success: true, message: "Form submitted successfully" });
// });


// module.exports = router;

const express = require('express');
const router = express.Router();
const db = require('../db');
const multer = require('multer');
const path = require('path');

// Multer storage
const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// GET visible forms
router.get('/forms', (req, res) => {
  db.query("SELECT * FROM forms WHERE visible = TRUE ORDER BY created_at DESC", (err, results) => {
    if (err) return res.status(500).json({ success: false, message: "Error fetching forms" });
    res.json({ success: true, forms: results });
  });
});

// POST: Apply for form
router.post('/apply-form', (req, res) => {
  const { studentId, formId } = req.body;
  if (!studentId || !formId) return res.status(400).json({ success: false, message: "Missing studentId or formId" });

  const checkQuery = "SELECT * FROM applications WHERE student_id = ? AND form_id = ?";
  db.query(checkQuery, [studentId, formId], (checkErr, checkResults) => {
    if (checkErr) return res.status(500).json({ success: false, message: "Error checking application" });
    if (checkResults.length > 0) return res.status(409).json({ success: false, message: "You already applied." });

    const insertQuery = "INSERT INTO applications (student_id, form_id) VALUES (?, ?)";
    db.query(insertQuery, [studentId, formId], (err) => {
      if (err) return res.status(500).json({ success: false, message: "Error applying" });
      res.json({ success: true, message: "✅ Application submitted!" });
    });
  });
});

// GET form questions
router.get('/form-questions/:formId', (req, res) => {
  db.query("SELECT * FROM form_questions WHERE form_id = ?", [req.params.formId], (err, results) => {
    if (err) return res.status(500).json({ success: false });
    res.json({ success: true, questions: results });
  });
});

// POST form submission (text + files)
router.post('/submit-form', upload.any(), (req, res) => {
  const { studentId, formId } = req.body;
  const files = req.files;

  const answers = [];

  for (const key in req.body) {
    if (key.startsWith("q_")) {
      answers.push({
        questionId: key.split("_")[1],
        answer_text: req.body[key],
        file_path: null
      });
    }
  }

  files.forEach(file => {
    const questionId = file.fieldname.split("_")[1];
    const existing = answers.find(a => a.questionId == questionId);
    if (existing) {
      existing.file_path = file.path;
    } else {
      answers.push({ questionId, answer_text: null, file_path: file.path });
    }
  });

 const insertPromises = answers.map(ans => {
  return new Promise((resolve, reject) => {
    const query = `
      INSERT INTO student_answers
        (student_id, form_id, question_id, answer_text, file_path)
      VALUES (?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        answer_text = VALUES(answer_text),
        file_path = VALUES(file_path),
        submitted_at = CURRENT_TIMESTAMP
    `;
    db.query(query, [studentId, formId, ans.questionId, ans.answer_text, ans.file_path], (err, result) => {
      if (err) reject(err);
      else resolve(result);
    });
  });
});


  Promise.all(insertPromises)
    .then(() => res.json({ success: true, message: "Form submitted successfully" }))
    .catch((err) => {
      console.error("❌ Error inserting answers:", err);
      res.status(500).json({ success: false, message: "Failed to submit form" });
    });
});

module.exports = router;
