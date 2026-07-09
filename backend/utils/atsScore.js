function scoreCompleteness(info, experience, education) {
  let score = 0;
  const checks = [];

  // Contact info (worth 10/30 of completeness points)
  const hasContact = info.name && info.email && info.phone;
  checks.push({ label: 'Contact Info', passed: !!hasContact });
  if (hasContact) score += 10;

  // Skills present (worth 5)
  const hasSkills = info.skills && info.skills.length > 0;
  checks.push({ label: 'Skills Section', passed: hasSkills });
  if (hasSkills) score += 5;

  // Experience present (worth 10)
  const hasExperience = experience && experience.length > 0;
  checks.push({ label: 'Work Experience', passed: hasExperience });
  if (hasExperience) score += 10;

  // Education present (worth 5)
  const hasEducation = education && education.length > 0;
  checks.push({ label: 'Education', passed: hasEducation });
  if (hasEducation) score += 5;

  return { score, checks }; // score out of 30
}

function scoreContentQuality(text) {
  let score = 0;
  const checks = [];

  // Reasonable length: not too short (thin resume), not absurdly long
  const wordCount = text.trim().split(/\s+/).length;
  const goodLength = wordCount >= 150 && wordCount <= 1200;
  checks.push({ label: 'Resume Length', passed: goodLength, detail: `${wordCount} words` });
  if (goodLength) score += 10;

  // Quantifiable achievements: numbers, %, or metrics mentioned
  const hasNumbers = /\d+(\.\d+)?%|\b\d{2,}\b/.test(text);
  checks.push({ label: 'Quantifiable Achievements', passed: hasNumbers });
  if (hasNumbers) score += 10;

  // Action verbs at the start of bullet-like sentences (common ATS signal)
  const actionVerbs = ['built', 'developed', 'led', 'designed', 'implemented', 'managed', 'created', 'optimized', 'reduced', 'improved', 'architected', 'owned', 'solved'];
  const lowerText = text.toLowerCase();
  const hasActionVerbs = actionVerbs.some(verb => lowerText.includes(verb));
  checks.push({ label: 'Action Verbs Used', passed: hasActionVerbs });
  if (hasActionVerbs) score += 10;

  return { score, checks }; // score out of 30
}

function calculateATSScore({ text, info, experience, education, skillMatch }) {
  // Keyword match contributes up to 40 points
  const keywordScore = skillMatch ? Math.round((skillMatch.matchPercentage / 100) * 40) : 0;

  const completeness = scoreCompleteness(info, experience, education); // out of 30
  const contentQuality = scoreContentQuality(text); // out of 30

  const totalScore = keywordScore + completeness.score + contentQuality.score;

  return {
    totalScore, // out of 100
    breakdown: {
      keywordMatch: { score: keywordScore, outOf: 40 },
      completeness: { score: completeness.score, outOf: 30, checks: completeness.checks },
      contentQuality: { score: contentQuality.score, outOf: 30, checks: contentQuality.checks }
    }
  };
}

module.exports = { calculateATSScore };