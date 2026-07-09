const { getSectionText } = require('./sectionSplitter');

// Matches date ranges like "June 2023 – Present", "Jan 2020 - Dec 2022", "2019 - 2023"
const DATE_RANGE_REGEX = /((?:[A-Z][a-z]+\s)?\d{4})\s*[-–—]\s*((?:[A-Z][a-z]+\s)?\d{4}|Present)/g;

function extractExperience(fullText) {
  const sectionText = getSectionText(fullText, 'experience');
  if (!sectionText) return [];

  const matches = [...sectionText.matchAll(DATE_RANGE_REGEX)];
  if (matches.length === 0) return [];

  const entries = [];

  for (let i = 0; i < matches.length; i++) {
    const currentMatch = matches[i];
    const nextMatch = matches[i + 1];

    const startIdx = currentMatch.index;
    const endIdx = nextMatch ? nextMatch.index : sectionText.length;

    const chunk = sectionText.slice(startIdx, endIdx).trim();

    entries.push({
      dateRange: `${currentMatch[1]} - ${currentMatch[2]}`,
      rawText: chunk
    });
  }

  return entries;
}

module.exports = { extractExperience };