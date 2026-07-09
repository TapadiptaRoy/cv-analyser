const { extractSkillsFromText } = require('./skillExtractor');

function matchSkills(resumeSkills, jobDescriptionText) {
  const jdSkills = extractSkillsFromText(jobDescriptionText);

  const resumeSkillsLower = resumeSkills.map(s => s.toLowerCase());

  const matched = jdSkills.filter(skill => resumeSkillsLower.includes(skill.toLowerCase()));
  const missing = jdSkills.filter(skill => !resumeSkillsLower.includes(skill.toLowerCase()));

  const matchPercentage = jdSkills.length > 0
    ? Math.round((matched.length / jdSkills.length) * 100)
    : 0;

  return {
    jdSkills,
    matched,
    missing,
    matchPercentage
  };
}

module.exports = { matchSkills };