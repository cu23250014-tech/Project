// const express = require('express');
// const router = express.Router();
// const db = require('../db'); // adjust if your DB file path is different
// const ExcelJS = require('exceljs');

// router.get('/export-submissions', async (req, res) => {
//   try {
//     const query = `
//       SELECT 
//         students.enrollment,
//         students.name,
//         students.email,
//         forms.title AS form_title,
//         form_questions.question_text,
//         student_answers.answer_text,
//         student_answers.file_path,
//         student_answers.submitted_at
//       FROM student_answers
//       JOIN students ON student_answers.student_id = students.id
//       JOIN forms ON student_answers.form_id = forms.id
//       JOIN form_questions ON student_answers.question_id = form_questions.id
//       ORDER BY student_answers.submitted_at DESC
//     `;

//     db.query(query, async (err, results) => {
//       if (err) {
//         console.error('Error exporting data:', err);
//         return res.status(500).send('Failed to export data.');
//       }

//       const workbook = new ExcelJS.Workbook();
//       const worksheet = workbook.addWorksheet('Form Submissions');

//       // Header Row
//       worksheet.columns = [
//         { header: 'Enrollment No.', key: 'enrollment', width: 20 },
//         { header: 'Name', key: 'name', width: 25 },
//         { header: 'Email', key: 'email', width: 30 },
//         { header: 'Form Title', key: 'form_title', width: 25 },
//         { header: 'Question', key: 'question_text', width: 40 },
//         { header: 'Answer', key: 'answer_text', width: 40 },
//         { header: 'File Path', key: 'file_path', width: 40 },
//         { header: 'Submitted At', key: 'submitted_at', width: 25 }
//       ];

//       // Add rows
//       results.forEach(row => {
//         worksheet.addRow(row);
//       });

//       // Set headers
//       res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
//       res.setHeader('Content-Disposition', 'attachment; filename=student_form_answers.xlsx');

//       await workbook.xlsx.write(res);
//       res.end();
//     });

//   } catch (error) {
//     console.error('Unexpected error:', error);
//     res.status(500).send('Internal Server Error');
//   }
// });

// module.exports = router;

// //http://localhost:5000/admin/export-submissions


//new code

// routes/formSubmission.js
const express = require('express');
const router = express.Router();
const db = require('../db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const ExcelJS = require('exceljs');

// File upload setup
const storage = multer.diskStorage({
  destination: './uploads/',
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage: storage });

// Submit form answers
router.post('/submit-form', upload.array('files'), async (req, res) => {
  const { student_id, form_id, answers } = req.body;
  const uploadedFiles = req.files;

  try {
    const answerList = JSON.parse(answers); // answerList is an array: [{ question_id, answer_text }, ...]

    for (let i = 0; i < answerList.length; i++) {
      const answer = answerList[i];
      const filePath = uploadedFiles[i] ? uploadedFiles[i].path : null;

      await new Promise((resolve, reject) => {
        const insertQuery = `
          INSERT INTO student_answers (student_id, form_id, question_id, answer_text, file_path)
          VALUES (?, ?, ?, ?, ?)
        `;
        db.query(insertQuery, [student_id, form_id, answer.question_id, answer.answer_text, filePath], (err) => {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    // ✅ After saving in DB, save in Excel
    saveToExcel(student_id, form_id);

    res.status(200).send({ message: 'Form submitted and saved to Excel successfully!' });
  } catch (error) {
    console.error('Submission Error:', error);
    res.status(500).send('Error submitting form');
  }
});

// ✅ Function to fetch submission data and save to Excel
async function saveToExcel(student_id, form_id) {
  const filePath = path.join(__dirname, '../export/student_form_answers.xlsx');
  const workbook = new ExcelJS.Workbook();

  // Load existing file if exists
  if (fs.existsSync(filePath)) {
    await workbook.xlsx.readFile(filePath);
  }

  const worksheet = workbook.getWorksheet('Form Submissions') || workbook.addWorksheet('Form Submissions');

  // If worksheet is empty, define headers
  if (worksheet.rowCount === 0) {
    worksheet.columns = [
      { header: 'Enrollment No.', key: 'enrollment', width: 20 },
      { header: 'Name', key: 'name', width: 25 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Form Title', key: 'form_title', width: 25 },
      { header: 'Question', key: 'question_text', width: 40 },
      { header: 'Answer', key: 'answer_text', width: 40 },
      { header: 'File Path', key: 'file_path', width: 40 },
      { header: 'Submitted At', key: 'submitted_at', width: 25 }
    ];
  }

  // Fetch data from DB for the submitted form
  const query = `
    SELECT 
      students.enrollment,
      students.name,
      students.email,
      forms.title AS form_title,
      form_questions.question_text,
      student_answers.answer_text,
      student_answers.file_path,
      student_answers.submitted_at
    FROM student_answers
    JOIN students ON student_answers.student_id = students.id
    JOIN forms ON student_answers.form_id = forms.id
    JOIN form_questions ON student_answers.question_id = form_questions.id
    WHERE student_answers.student_id = ? AND student_answers.form_id = ?
  `;

  db.query(query, async (err, results) => {
    if (err) {
      console.error('Failed to fetch answers for Excel export:', err);
      return;
    }

    results.forEach(row => {
      worksheet.addRow(row);
    });

    await workbook.xlsx.writeFile(filePath);
    console.log('✅ Saved to Excel:', filePath);
  });
}

module.exports = router;
