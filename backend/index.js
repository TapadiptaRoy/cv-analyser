require('dotenv').config();
const express = require('express');
const cors = require('cors');
const resumeRoutes = require('./routes/resume');
const suggestionsRoutes = require('./routes/suggestions');
const app = express();
const rewriteRoutes = require('./routes/rewrite');
const summaryRoutes = require('./routes/summary');

const allowedOrigins = [
  'http://localhost:5173', // local dev
  process.env.FRONTEND_URL // production frontend, set after Vercel deploy
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  }
}));app.use(express.json());
app.use('/api/resume', summaryRoutes);
app.use('/api/resume', suggestionsRoutes);
app.use('/api/resume', rewriteRoutes);

app.get('/api/health', (req, res) => {
  res.json({ message: 'Backend is running ' });
});

const PORT = process.env.PORT || 5000;
app.use('/api/resume', resumeRoutes);
// Catch-all error handler — must be defined last, after all routes
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});