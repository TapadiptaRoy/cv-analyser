const express = require('express');
const router = express.Router();

const { buildRewritePrompt } = require('../utils/buildRewritePrompt');
const { callClaudeForJSON } = require('../utils/callClaude');

router.post('/rewrite', async (req, res) => {
  try {
    const { originalText, jobDescription } = req.body;

    if (!originalText || !originalText.trim()) {
      return res.status(400).json({ error: 'originalText is required.' });
    }

    const prompt = buildRewritePrompt({ originalText, jobDescription });
    const result = await callClaudeForJSON(prompt, 500);

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to rewrite text.' });
  }
});

module.exports = router;