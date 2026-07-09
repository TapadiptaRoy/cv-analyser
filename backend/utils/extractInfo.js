const { extractSkillsFromText } = require('./skillExtractor');

// Extract email
function extractEmail(text) {
  const match = text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/);
  return match ? match[0] : null;
}

// Extract phone number (handles formats like +91 8777748824, 8777748824, etc.)
function extractPhone(text) {
  const match = text.match(/(\+?\d{1,3}[-.\s]?)?\d{10}/);
  return match ? match[0].trim() : null;
}

// Extract LinkedIn URL
function extractLinkedIn(text) {
  const match = text.match(/linkedin\.com\/in\/[a-zA-Z0-9-]+/);
  return match ? `https://${match[0]}` : null;
}

// Extract name — heuristic: capitalized words at the very start of the text,
// stopping before the email/phone/etc. begins.
const RESUME_HEADER_WORDS = [
  'RESUME', 'CURRICULUM VITAE', 'CV', 'BIODATA', 'PROFILE'
];

function extractName(text) {
  let trimmed = text.trim();

  for (const header of RESUME_HEADER_WORDS) {
    const headerRegex = new RegExp(`^${header}\\s*`, 'i');
    trimmed = trimmed.replace(headerRegex, '');
  }
  trimmed = trimmed.trim();

  const match = trimmed.match(/^([A-Z][a-zA-Z'.-]*(?:\s+[A-Z][a-zA-Z'.-]*){0,3})/);
  if (!match) return null;

  const candidate = match[1].trim();
  const wordCount = candidate.split(/\s+/).length;

  if (
    wordCount < 2 ||
    wordCount > 4 ||
    /\d/.test(candidate) ||
    RESUME_HEADER_WORDS.includes(candidate.toUpperCase())
  ) {
    return null;
  }

  return candidate;
}

// Extract skills — delegates to the shared, variant-aware extractor
// so "NodeJS" and "Node.js" (etc.) are always normalized to one canonical name.
function extractSkills(text) {
  return extractSkillsFromText(text);
}

function extractContactAndSkills(text) {
  return {
    name: extractName(text),
    email: extractEmail(text),
    phone: extractPhone(text),
    linkedin: extractLinkedIn(text),
    skills: extractSkills(text)
  };
}

module.exports = { extractContactAndSkills };