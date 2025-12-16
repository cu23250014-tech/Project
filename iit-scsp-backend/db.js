// db.js
const mysql = require('mysql');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',         // your MySQL username
  password: 'root123',         // your MySQL password
  database: 'iit_register' // your database name
});

db.connect((err) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
    return;
  }
  console.log('✅ Connected to MySQL Database');
});

module.exports = db;
