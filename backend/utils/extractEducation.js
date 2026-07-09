const { getSectionText } = require('./sectionSplitter');

// Reuse the same date range pattern as experience
const DATE_RANGE_REGEX = /((?:[A-Z][a-z]+\s)?\d{4})\s*[-–—]\s*((?:[A-Z][a-z]+\s)?\d{4}|Present)/g;

// Matches common degree patterns (B.Tech, M.Tech, Bachelor of..., Master of..., etc.)
const DEGREE_REGEX = /\b(B\.?Tech|M\.?Tech|B\.?E|M\.?E|B\.?Sc|M\.?Sc|Bachelor(?:'s)? of [A-Za-z ]+|Master(?:'s)? of [A-Za-z ]+|MBA|BCA|MCA|Ph\.?D)\b/i;

// Matches CGPA/GPA like "CGPA: 8.45/10" or "GPA: 3.8/4.0" or "8.45 CGPA"
const CGPA_REGEX = /(?:CGPA|GPA)\s*[:\-]?\s*(\d+(\.\d+)?)\s*\/?\s*(\d+(\.\d+)?)?/i;

function extractEducation(fullText) {
  const sectionText = getSectionText(fullText, 'education');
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

    const degreeMatch = chunk.match(DEGREE_REGEX);
    const cgpaMatch = chunk.match(CGPA_REGEX);

    entries.push({
      dateRange: `${currentMatch[1]} - ${currentMatch[2]}`,
      degree: degreeMatch ? degreeMatch[0] : null,
      cgpa: cgpaMatch ? cgpaMatch[0] : null,
      rawText: chunk
    });
  }

  return entries;
}

module.exports = { extractEducation };