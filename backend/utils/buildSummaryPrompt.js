function buildSummaryPrompt({ resumeText, jobDescription, info, experience, education }) {
  const skills = info?.skills?.join(', ') || 'Not specified';
  const yearsHint = experience?.length
    ? `The candidate has ${experience.length} listed work experience entr${experience.length > 1 ? 'ies' : 'y'}.`
    : 'No structured work experience was detected.';

  return `You are an expert resume writer.

${jobDescription ? `Target Job Description (tailor tone/keywords to this role where genuinely accurate):\n${jobDescription}\n` : ''}

Full Resume Text:
${resumeText}

Key Skills Detected: ${skills}
${yearsHint}

Write a professional summary for the top of this resume (2-3 sentences, no more). Guidelines:
- Open with a role/title descriptor and years of experience if inferable from the resume (do not invent a number if it's not clear — use a phrase like "experienced" instead)
- Mention 3-5 of the most relevant technical skills/tools
- Reference the scale or impact of their work if the resume shows quantifiable achievements
- Do NOT invent facts, metrics, job titles, or skills not present in the resume
- Write in third person implied (no "I"), resume-style phrasing — e.g. "Backend Developer with 2+ years..." not "I am a backend developer..."

Return ONLY valid JSON in this exact structure, with no markdown formatting, no code fences, and no extra text:
{
  "summary": "string"
}`;
}

module.exports = { buildSummaryPrompt };