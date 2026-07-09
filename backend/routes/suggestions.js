const express = require('express');
const router = express.Router();

const { buildSuggestionsPrompt } = require('../utils/buildSuggestionsPrompt');
const { getAISuggestions } = require('../utils/callClaude');

router.post('/suggestions', async (req, res) => {
  try {
    const { resumeText, jobDescription, skillMatch, atsScore } = req.body;

    if (!resumeText) {
      return res.status(400).json({ error: 'resumeText is required.' });
    }

    const prompt = buildSuggestionsPrompt({ resumeText, jobDescription, skillMatch, atsScore });
    const suggestions = await getAISuggestions(prompt);

    res.json({ suggestions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate AI suggestions.' });
  }
});

module.exports = router;