const express = require('express');
const router = express.Router();
const db = require('../db');
const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

router.post('/submit-form', async (req, res) => {
  try {
    const { student_id, form_id, answers } = req.body;

    // Save answers to DB
    for (const answer of answers) {
      await db.query(`
        INSERT INTO form_answers (student_id, form_id, question_id, answer)
        VALUES (?, ?, ?, ?)`,
        [student_id, form_id, answer.question_id, answer.answer]
      );
    }

    // Save to Excel
    const filePath = path.join(__dirname, '../export/form_submissions.xlsx');
    let data = [];

    if (fs.existsSync(filePath)) {
      const workbook = XLSX.readFile(filePath);
      const sheetName = workbook.SheetNames[0];
      data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
    }

    const newRow = {
      StudentID: student_id,
      FormID: form_id
    };

    for (const ans of answers) {
      newRow[`Q${ans.question_id}`] = ans.answer;
    }

    data.push(newRow);

    const newWb = XLSX.utils.book_new();
    const newWs = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(newWb, newWs, 'Form Submissions');
    XLSX.writeFile(newWb, filePath);

    res.json({ message: 'Form saved in DB and Excel!' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error saving form!' });
  }
});

module.exports = router;
