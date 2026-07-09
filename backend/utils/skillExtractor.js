const { SKILL_VARIANTS } = require('./skillsList');

// Given any text, returns canonical skill names found within it
function extractSkillsFromText(text) {
  const found = new Set();

  for (const [canonicalName, variants] of Object.entries(SKILL_VARIANTS)) {
    for (const variant of variants) {
      const escaped = variant.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\b${escaped}\\b`, 'i');
      if (regex.test(text)) {
        found.add(canonicalName);
        break; // no need to check other variants once matched
      }
    }
  }

  return Array.from(found);
}

module.exports = { extractSkillsFromText };