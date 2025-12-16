CREATE DATABASE IF NOT EXISTS iit_register;
USE iit_register;

-- Students Table
CREATE TABLE students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  enrollment VARCHAR(20),
  name VARCHAR(100),
  email VARCHAR(100),
  mobile VARCHAR(15),
  whatsapp VARCHAR(15),
  category VARCHAR(10),
  programme VARCHAR(50),
  department VARCHAR(100),
  state VARCHAR(50),
  account VARCHAR(30),
  bank_name VARCHAR(100),
  ifsc VARCHAR(15),
  password VARCHAR(255)
);

-- Forms Table
CREATE TABLE forms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255),
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  visible BOOLEAN DEFAULT FALSE
);

-- Applications Table
CREATE TABLE applications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT,
  form_id INT,
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(20) DEFAULT 'Pending',
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (form_id) REFERENCES forms(id) ON DELETE CASCADE
);

-- Form Questions Table
CREATE TABLE form_questions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  form_id INT NOT NULL,
  question_text TEXT NOT NULL,
  type ENUM('text', 'number', 'checkbox', 'file', 'radio') NOT NULL DEFAULT 'text',
  options TEXT DEFAULT NULL, -- ✅ NEW column to store radio/checkbox options
  FOREIGN KEY (form_id) REFERENCES forms(id) ON DELETE CASCADE
);

-- Student Answers Table (✅ updated with file_path + unique key)
CREATE TABLE student_answers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT,
  form_id INT,
  question_id INT,
  answer_text TEXT,
  file_path VARCHAR(255), -- ✅ changed from file_url to match backend
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (form_id) REFERENCES forms(id) ON DELETE CASCADE,
  FOREIGN KEY (question_id) REFERENCES form_questions(id) ON DELETE CASCADE,
  UNIQUE KEY unique_answer (student_id, form_id, question_id) -- ✅ added to prevent duplicates
);
