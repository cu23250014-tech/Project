// // routes/register.js
// const express = require('express');
// const router = express.Router();
// const db = require('../db');

// router.post('/', (req, res) => {
//   const {
//     enrollment,
//     name,
//     email,
//     mobile,
//     whatsapp,
//     category,
//     programme,
//     department,
//     state,
//     account,
//     bank_name,
//     ifsc,
//     password
//   } = req.body;

//   const sql = `
//     INSERT INTO students (
//       enrollment, name, email, mobile, whatsapp,
//       category, programme, department, state,
//       account, bank_name, ifsc, password
//     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
//   `;

//   db.query(sql, [
//     enrollment, name, email, mobile, whatsapp,
//     category, programme, department, state,
//     account, bank_name, ifsc, password
//   ], (err, result) => {
//     if (err) {
//       console.error('❌ Error:', err);
//       res.status(500).json({ message: 'Database error' });
//     } else {
//       res.status(200).json({ message: 'Registered successfully!' });
//     }
//   });
// });

// module.exports = router;


// routes/register.js
const express = require('express');
const router = express.Router();
const db = require('../db');
const fs = require('fs');
const XLSX = require('xlsx');
const path = require('path');

const excelPath = path.join(__dirname, '../export/registered_students.xlsx');

router.post('/', (req, res) => {
  const {
    enrollment,
    name,
    email,
    mobile,
    whatsapp,
    category,
    programme,
    department,
    state,
    account,
    bank_name,
    ifsc,
    password
  } = req.body;

  const sql = `
    INSERT INTO students (
      enrollment, name, email, mobile, whatsapp,
      category, programme, department, state,
      account, bank_name, ifsc, password
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(sql, [
    enrollment, name, email, mobile, whatsapp,
    category, programme, department, state,
    account, bank_name, ifsc, password
  ], (err, result) => {
    if (err) {
      console.error('❌ Error:', err);
      return res.status(500).json({ message: 'Database error' });
    }

    // 👉 Prepare data row for Excel
    const newData = [{
      enrollment, name, email, mobile, whatsapp,
      category, programme, department, state,
      account, bank_name, ifsc
    }];

    // 👉 Check if file exists
    let workbook;
    if (fs.existsSync(excelPath)) {
      // Read existing file
      workbook = XLSX.readFile(excelPath);
      const sheet = workbook.Sheets['Students'] || workbook.Sheets[workbook.SheetNames[0]];
      const data = XLSX.utils.sheet_to_json(sheet);
      const updatedData = [...data, ...newData];
      const newSheet = XLSX.utils.json_to_sheet(updatedData);
      workbook.Sheets['Students'] = newSheet;
    } else {
      // Create new workbook and sheet
      const sheet = XLSX.utils.json_to_sheet(newData);
      workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, sheet, 'Students');
    }

    // 👉 Write file to export folder
    XLSX.writeFile(workbook, excelPath);

    // ✅ Success response
    res.status(200).json({ message: 'Registered successfully and stored in Excel!' });
  });
});

module.exports = router;
