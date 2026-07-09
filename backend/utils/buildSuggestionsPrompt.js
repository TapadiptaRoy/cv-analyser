function buildSuggestionsPrompt({ resumeText, jobDescription, skillMatch, atsScore }) {
  const matchedSkills = skillMatch?.matched?.join(', ') || 'None';
  const missingSkills = skillMatch?.missing?.join(', ') || 'None';
  const matchPercentage = skillMatch?.matchPercentage ?? 'N/A';

  return `You are an experienced ATS recruiter and resume coach.

Job Description:
${jobDescription || 'No job description was provided.'}

Resume Text:
${resumeText}

Automated Analysis Results:
- ATS Score: ${atsScore?.totalScore ?? 'N/A'} / 100
- Keyword Match: ${matchPercentage}%
- Matched Skills: ${matchedSkills}
- Missing Skills: ${missingSkills}

Based on this, provide:
1. A short summary of the resume's overall strength (2-3 sentences)
2. An explanation of why the missing skills matter for this role (if any)
3. 2-3 suggestions to improve the project/experience descriptions
4. 2-3 suggestions to improve resume formatting or structure
5. Three specific, actionable next steps the candidate should take

Return ONLY valid JSON in this exact structure, with no markdown formatting, no code fences, and no extra text before or after:
{
  "summary": "string",
  "missingSkillsExplanation": "string",
  "experienceImprovements": ["string", "string"],
  "formattingSuggestions": ["string", "string"],
  "actionableSteps": ["string", "string", "string"]
}`;
}

module.exports = { buildSuggestionsPrompt };