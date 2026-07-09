const Anthropic = require('@anthropic-ai/sdk');

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

async function callClaudeForJSON(prompt, maxTokens = 1000) {
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: maxTokens,
    messages: [
      { role: 'user', content: prompt }
    ]
  });

  const rawText = response.content
    .filter(block => block.type === 'text')
    .map(block => block.text)
    .join('\n');

  let cleaned = rawText.replace(/```json|```/g, '').trim();

  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    console.error('Failed to parse Claude response as JSON. Raw response was:');
    console.error(rawText);
    throw err;
  }
}

// Keep the old name working too, so suggestions.js doesn't need changes
async function getAISuggestions(prompt) {
  return callClaudeForJSON(prompt, 2000);
}

module.exports = { getAISuggestions, callClaudeForJSON };