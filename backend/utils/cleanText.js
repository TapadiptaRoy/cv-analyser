function cleanExtractedText(rawText) {
  let text = rawText;

  // Remove non-printable / control characters
  text = text.replace(/[\x00-\x1F\x7F-\x9F]/g, ' ');

  // Normalize en-dash (–) and em-dash (—) to a plain hyphen BEFORE stripping
  // junk symbols below — otherwise date ranges like "2023 – Present" lose
  // their separator and become unparseable.
  text = text.replace(/[\u2012-\u2015]/g, '-');

  // Remove common broken icon-font glyphs (private use unicode area + odd symbols)
  text = text.replace(/[\uE000-\uF8FF]/g, ''); // Private Use Area (most icon fonts land here)

  // Remove stray single weird symbols surrounded by spaces (common leftover icon artifacts)
  text = text.replace(/(^|\s)[^\w\s.,:;()@/+\-]{1}(?=\s)/g, ' ');

  // Normalize multiple spaces into one
  text = text.replace(/[ \t]+/g, ' ');

  // Normalize multiple blank lines into one
  text = text.replace(/\n\s*\n+/g, '\n');

  // Trim leading/trailing whitespace per line
  text = text.split('\n').map(line => line.trim()).join('\n');

  return text.trim();
}

module.exports = { cleanExtractedText };