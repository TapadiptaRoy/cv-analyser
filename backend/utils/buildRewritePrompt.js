function buildRewritePrompt({ originalText, jobDescription }) {
  return `You are an expert resume writer and ATS optimization specialist.

${jobDescription ? `Job Description (for context, to align the rewrite with relevant keywords/tone):\n${jobDescription}\n` : ''}

Original resume text to improve:
"${originalText}"

Rewrite this to be stronger for a resume. Guidelines:
- Use strong action verbs at the start
- Quantify impact with numbers/metrics if the original implies any (do not invent fake numbers if none are implied)
- Keep it concise — a single polished sentence or short bullet, matching the style of the original
- Make it ATS-friendly by using clear, standard terminology
- Do NOT add skills, tools, or achievements that aren't implied by the original text

Return ONLY valid JSON in this exact structure, with no markdown formatting, no code fences, and no extra text:
{
  "improvedText": "string",
  "whatChanged": "string (1 short sentence explaining the key improvement made)"
}`;
}

module.exports = { buildRewritePrompt };