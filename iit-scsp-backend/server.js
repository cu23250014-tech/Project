// server.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const registerRoute = require('./routes/register');
//for admin
//const adminLoginRoute = require('./routes/adminLogin')

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use('/register', registerRoute);
//for admin
//app.use('/admin-login', adminLoginRoute);

const loginRoute = require('./routes/login');
app.use('/login', loginRoute);
//for forms 
const adminRoutes = require('./routes/admin');
const studentRoutes = require('./routes/student');

app.use('/admin', adminRoutes);
app.use('/student', studentRoutes);

const formSubmissionRoute = require('./routes/formSubmission');
app.use('/student', formSubmissionRoute);




const exportAnswersRoute = require('./routes/exportAnswers'); // ✅ filename check

app.use('/admin', exportAnswersRoute); // ✅ match variable name



const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
