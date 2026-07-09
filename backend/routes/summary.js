const express = require('express');
const router = express.Router();

const { buildSummaryPrompt } = require('../utils/buildSummaryPrompt');
const { callClaudeForJSON } = require('../utils/callClaude');

router.post('/generate-summary', async (req, res) => {
  try {
    const { resumeText, jobDescription, info, experience, education } = req.body;

    if (!resumeText) {
      return res.status(400).json({ error: 'resumeText is required.' });
    }

    const prompt = buildSummaryPrompt({ resumeText, jobDescription, info, experience, education });
    const result = await callClaudeForJSON(prompt, 400);

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate summary.' });
  }
});

module.exports = router;