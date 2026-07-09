const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { PDFParse } = require('pdf-parse'); // v2 API
const mammoth = require('mammoth');

const { cleanExtractedText } = require('../utils/cleanText');
const { extractContactAndSkills } = require('../utils/extractInfo');
const { extractExperience } = require('../utils/extractExperience');
const { extractEducation } = require('../utils/extractEducation');
const { matchSkills } = require('../utils/matchSkills');
const { calculateATSScore } = require('../utils/atsScore');

const router = express.Router();

const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    const allowedExtensions = ['.pdf', '.docx'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      return cb(new Error('INVALID_FILE_TYPE'));
    }
    cb(null, true);
  }
});

router.post('/parse', (req, res, next) => {
  // Wrap multer so its errors (bad type, too large) don't crash the server
  // and instead return a clean JSON error response.
  upload.single('resume')(req, res, (err) => {
    if (err) {
      if (err.message === 'INVALID_FILE_TYPE') {
        return res.status(400).json({ error: 'Only PDF and DOCX files are supported.' });
      }
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'File is too large. Please upload a resume under 5MB.' });
      }
      console.error('Upload error:', err);
      return res.status(400).json({ error: 'Failed to upload file. Please try again.' });
    }
    next();
  });
}, async (req, res) => {
  let filePath;
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No resume file was received.' });
    }

    filePath = req.file.path;
    const originalName = req.file.originalname;
    const jobDescription = req.body.jobDescription || '';

    let extractedText = '';

    if (originalName.endsWith('.pdf')) {
      const dataBuffer = fs.readFileSync(filePath);
      const parser = new PDFParse({ data: dataBuffer });
      const result = await parser.getText();
      await parser.destroy();
      extractedText = result.text;
    } else if (originalName.endsWith('.docx')) {
      const result = await mammoth.extractRawText({ path: filePath });
      extractedText = result.value;
    } else {
      fs.unlinkSync(filePath);
      return res.status(400).json({ error: 'Unsupported file type. Use PDF or DOCX.' });
    }

    // Clean up the temp uploaded file as soon as we're done reading it
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    extractedText = cleanExtractedText(extractedText);

    // Guard against scanned/image-only PDFs, corrupted files, or empty uploads
    // that would otherwise sail through and produce a meaningless score.
    if (!extractedText || extractedText.trim().length < 50) {
      return res.status(422).json({
        error: 'Could not extract readable text from this file. It may be a scanned image, corrupted, or empty. Please upload a text-based PDF or DOCX.'
      });
    }

    const structuredInfo = extractContactAndSkills(extractedText);
    const experience = extractExperience(extractedText);
    const education = extractEducation(extractedText);

    const skillMatch = jobDescription
      ? matchSkills(structuredInfo.skills, jobDescription)
      : null;

    const atsScore = calculateATSScore({
      text: extractedText,
      info: structuredInfo,
      experience,
      education,
      skillMatch
    });

    res.json({
      text: extractedText,
      info: structuredInfo,
      experience,
      education,
      jobDescription,
      skillMatch,
      atsScore
    });
  } catch (err) {
    console.error(err);
    // Make sure the temp file is cleaned up even if something failed mid-way
    if (filePath && fs.existsSync(filePath)) {
      try { fs.unlinkSync(filePath); } catch (_) { /* ignore cleanup errors */ }
    }
    if (err.message && err.message.toLowerCase().includes('pdf')) {
      return res.status(422).json({ error: 'This PDF could not be read. It may be corrupted or password-protected.' });
    }
    res.status(500).json({ error: 'Failed to parse resume. Please try again.' });
  }
});

module.exports = router;