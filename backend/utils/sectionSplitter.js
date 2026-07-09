// Common section header variants we might encounter
const SECTION_HEADERS = {
  experience: ['work experience', 'experience', 'employment history', 'professional experience'],
  education: ['education', 'academic background'],
  skills: ['skills', 'technical skills'],
  projects: ['project work', 'projects', 'personal projects']
};

// Finds the start index of each known section in the text
function findSectionBoundaries(text) {
  const lowerText = text.toLowerCase();
  const found = [];

  for (const [sectionName, variants] of Object.entries(SECTION_HEADERS)) {
    for (const variant of variants) {
      const regex = new RegExp(`\\b${variant}\\b`, 'i');
      const match = lowerText.match(regex);
      if (match) {
        found.push({ section: sectionName, index: match.index });
        break; // stop after first variant match for this section
      }
    }
  }

  // Sort by position in text
  found.sort((a, b) => a.index - b.index);
  return found;
}

// Extracts the raw text chunk belonging to a specific section
function getSectionText(text, sectionName) {
  const boundaries = findSectionBoundaries(text);
  const idx = boundaries.findIndex(b => b.section === sectionName);
  if (idx === -1) return '';

  const start = boundaries[idx].index;
  const end = idx + 1 < boundaries.length ? boundaries[idx + 1].index : text.length;

  return text.slice(start, end).trim();
}

module.exports = { findSectionBoundaries, getSectionText };