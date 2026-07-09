import { useState } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function ScoreRing({ score }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? '#22c55e' : score >= 60 ? '#eab308' : '#ef4444';

  return (
    <div className="relative w-36 h-36 flex items-center justify-center">
      <svg className="w-36 h-36 -rotate-90">
        <circle cx="72" cy="72" r={radius} stroke="#e5e7eb" strokeWidth="10" fill="none" />
        <circle
          cx="72" cy="72" r={radius}
          stroke={color} strokeWidth="10" fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-semibold text-gray-900">{score}</span>
        <span className="text-xs text-gray-400">/ 100</span>
      </div>
    </div>
  );
}

function Card({ title, children, className = '' }) {
  return (
    <div className={`bg-white/95 backdrop-blur-sm border border-white/60 rounded-2xl p-6 shadow-xl shadow-slate-950/20 ${className}`}>
      {title && <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">{title}</h3>}
      {children}
    </div>
  );
}

function SkillPill({ label, variant }) {
  const styles = variant === 'matched'
    ? 'bg-green-50 text-green-700 border border-green-200'
    : 'bg-red-50 text-red-700 border border-red-200';
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium ${styles}`}>
      {label}
    </span>
  );
}

function App() {
  const [jobDescription, setJobDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [text, setText] = useState('');
  const [info, setInfo] = useState(null);
  const [experience, setExperience] = useState([]);
  const [education, setEducation] = useState([]);
  const [skillMatch, setSkillMatch] = useState(null);
  const [atsScore, setAtsScore] = useState(null);
  const [hasResult, setHasResult] = useState(false);

  const [suggestions, setSuggestions] = useState(null);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [suggestionsError, setSuggestionsError] = useState('');

  const [generatedSummary, setGeneratedSummary] = useState('');
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState('');

  const [textToImprove, setTextToImprove] = useState('');
  const [improvedResult, setImprovedResult] = useState(null);
  const [improveLoading, setImproveLoading] = useState(false);
  const [improveError, setImproveError] = useState('');

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    setSelectedFile(file || null);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setErrorMsg('Please choose a resume file first.');
      return;
    }
    setErrorMsg('');
    setLoading(true);

    const formData = new FormData();
    formData.append('resume', selectedFile);
    formData.append('jobDescription', jobDescription);

    try {
      const res = await axios.post(`${API_URL}/api/resume/parse`, formData);
      setText(res.data.text);
      setInfo(res.data.info);
      setExperience(res.data.experience || []);
      setEducation(res.data.education || []);
      setSkillMatch(res.data.skillMatch || null);
      setAtsScore(res.data.atsScore || null);
      setHasResult(true);
    } catch (err) {
      const backendMessage = err.response?.data?.error;
      setErrorMsg(backendMessage || 'Something went wrong while analyzing the resume. Please try again.');
      setHasResult(false);
    } finally {
      setLoading(false);
    }
  };

  const handleGetSuggestions = async () => {
    setSuggestionsLoading(true);
    setSuggestionsError('');
    setSuggestions(null);

    try {
      const res = await axios.post(`${API_URL}/api/resume/suggestions`, {
        resumeText: text,
        jobDescription,
        skillMatch,
        atsScore
      });
      setSuggestions(res.data.suggestions);
    } catch (err) {
      setSuggestionsError('Failed to get AI suggestions. Please try again.');
    } finally {
      setSuggestionsLoading(false);
    }
  };

  const handleGenerateSummary = async () => {
    setSummaryLoading(true);
    setSummaryError('');
    setGeneratedSummary('');

    try {
      const res = await axios.post(`${API_URL}/api/resume/generate-summary`, {
        resumeText: text,
        jobDescription,
        info,
        experience,
        education
      });
      setGeneratedSummary(res.data.summary);
    } catch (err) {
      setSummaryError('Failed to generate summary. Please try again.');
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleImproveText = async () => {
    if (!textToImprove.trim()) {
      setImproveError('Paste a resume line or bullet point first.');
      return;
    }
    setImproveLoading(true);
    setImproveError('');
    setImprovedResult(null);

    try {
      const res = await axios.post(`${API_URL}/api/resume/rewrite`, {
        originalText: textToImprove,
        jobDescription
      });
      setImprovedResult(res.data);
    } catch (err) {
      setImproveError('Failed to improve text. Please try again.');
    } finally {
      setImproveLoading(false);
    }
  };

  const handleReset = () => {
    setJobDescription('');
    setSelectedFile(null);
    setErrorMsg('');
    setText('');
    setInfo(null);
    setExperience([]);
    setEducation([]);
    setSkillMatch(null);
    setAtsScore(null);
    setHasResult(false);
    setSuggestions(null);
    setSuggestionsError('');
    setGeneratedSummary('');
    setSummaryError('');
    setTextToImprove('');
    setImprovedResult(null);
    setImproveError('');
    const fileInput = document.getElementById('resume-file-input');
    if (fileInput) fileInput.value = '';
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_left,_#0f2942_0%,_#0a1e33_28%,_#0d3b4f_52%,_#0e7490_75%,_#0891b2_100%)] relative">
      <div className="pointer-events-none fixed top-[-10%] right-[-10%] w-[40rem] h-[40rem] rounded-full bg-cyan-500/20 blur-3xl" />
      <div className="pointer-events-none fixed bottom-[-15%] left-[-10%] w-[35rem] h-[35rem] rounded-full bg-blue-900/30 blur-3xl" />

      <header className="sticky top-0 z-10 border-b border-white/10 bg-slate-950/40 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-cyan-900/40">CV</div>
            <span className="font-semibold text-white">CV Analyser</span>
          </div>
          {hasResult && (
            <button
              onClick={handleReset}
              className="text-sm text-slate-200 hover:text-white px-3 py-1.5 rounded-lg border border-white/20 hover:border-white/40 transition"
            >
              Start Over
            </button>
          )}
        </div>
      </header>

      <main className="relative max-w-6xl mx-auto px-6 py-8">

        {!hasResult && (
          <div className="max-w-2xl mx-auto">
            <h1 className="text-2xl font-semibold text-white mb-1">Analyse your resume</h1>
            <p className="text-slate-300 mb-6">Upload your resume and (optionally) a job description to get an ATS score, keyword match, and AI-powered suggestions.</p>

            <Card>
              <label className="block text-sm font-medium text-gray-700 mb-2">Job Description (optional)</label>
              <textarea
                rows={6}
                className="w-full border border-gray-200 rounded-xl p-3 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                placeholder="Paste the job description here..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
              {!jobDescription && (
                <p className="text-xs text-gray-400 mt-2">
                  No job description provided — keyword match and skill gap analysis will be skipped.
                </p>
              )}

              <label className="block text-sm font-medium text-gray-700 mt-6 mb-2">Resume File (required)</label>
              <input
                id="resume-file-input"
                type="file"
                accept=".pdf,.docx"
                onChange={handleFileSelect}
                className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:text-indigo-700 file:text-sm file:font-medium hover:file:bg-indigo-100"
              />

              <button
                onClick={handleAnalyze}
                disabled={loading}
                className={`mt-6 w-full py-2.5 rounded-xl font-medium text-white transition ${
                  loading ? 'bg-gray-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                {loading ? 'Analyzing...' : 'Analyze Resume'}
              </button>

              {errorMsg && <p className="text-red-600 text-sm font-medium mt-3">{errorMsg}</p>}
            </Card>
          </div>
        )}

        {hasResult && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {atsScore && (
              <Card className="lg:col-span-3">
                <div className="flex flex-col md:flex-row items-center md:items-stretch gap-8">
                  <div className="flex flex-col items-center justify-center">
                    <ScoreRing score={atsScore.totalScore} />
                    <span className="text-sm text-gray-500 mt-2">ATS Score</span>
                  </div>

                  <div className="flex-1 grid grid-cols-3 gap-4 items-center">
                    <div className="text-center">
                      <p className="text-2xl font-semibold text-gray-900">{atsScore.breakdown.keywordMatch.score}<span className="text-sm text-gray-400">/{atsScore.breakdown.keywordMatch.outOf}</span></p>
                      <p className="text-xs text-gray-500 mt-1">Keyword Match</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-semibold text-gray-900">{atsScore.breakdown.completeness.score}<span className="text-sm text-gray-400">/{atsScore.breakdown.completeness.outOf}</span></p>
                      <p className="text-xs text-gray-500 mt-1">Completeness</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-semibold text-gray-900">{atsScore.breakdown.contentQuality.score}<span className="text-sm text-gray-400">/{atsScore.breakdown.contentQuality.outOf}</span></p>
                      <p className="text-xs text-gray-500 mt-1">Content Quality</p>
                    </div>
                  </div>

                  <div className="flex-1 grid grid-cols-2 gap-x-4 gap-y-1 content-center text-sm">
                    {[...atsScore.breakdown.completeness.checks, ...atsScore.breakdown.contentQuality.checks].map((c, i) => (
                      <div key={i} className="flex items-center gap-1.5 text-gray-600">
                        <span className={c.passed ? 'text-green-500' : 'text-red-500'}>●</span>
                        {c.label}
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            )}

            <div className="lg:col-span-1 flex flex-col gap-6">
              {info && (
                <Card title="Contact Info">
                  <p className="text-sm text-gray-800 font-medium">{info.name}</p>
                  <p className="text-sm text-gray-500">{info.email}</p>
                  <p className="text-sm text-gray-500">{info.phone}</p>
                  {info.linkedin && (
                    <a href={info.linkedin} target="_blank" rel="noreferrer" className="text-sm text-indigo-600 hover:underline break-all">
                      {info.linkedin}
                    </a>
                  )}
                </Card>
              )}

              {experience.length > 0 && (
                <Card title={`Experience (${experience.length})`}>
                  <div className="flex flex-col gap-4">
                    {experience.map((entry, i) => (
                      <div key={i} className="border-l-2 border-indigo-200 pl-3">
                        <p className="text-xs font-semibold text-indigo-600">{entry.dateRange}</p>
                        <p className="text-sm text-gray-600 mt-1 line-clamp-4">{entry.rawText}</p>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {education.length > 0 && (
                <Card title={`Education (${education.length})`}>
                  <div className="flex flex-col gap-4">
                    {education.map((entry, i) => (
                      <div key={i} className="border-l-2 border-green-200 pl-3">
                        <p className="text-xs font-semibold text-green-600">{entry.dateRange}</p>
                        {entry.degree && <p className="text-sm text-gray-800 mt-1">{entry.degree}</p>}
                        {entry.cgpa && <p className="text-sm text-gray-500">{entry.cgpa}</p>}
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>

            <div className="lg:col-span-2 flex flex-col gap-6">
              {info && (
                <Card title="Skills">
                  <div className="flex flex-wrap gap-2">
                    {info.skills.map((s, i) => (
                      <span key={i} className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">{s}</span>
                    ))}
                  </div>
                </Card>
              )}

              {skillMatch && (
                <Card title={`Keyword Match — ${skillMatch.matchPercentage}%`}>
                  <p className="text-xs font-medium text-gray-500 mb-2">Matched</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {skillMatch.matched.map((s, i) => <SkillPill key={i} label={s} variant="matched" />)}
                  </div>
                  <p className="text-xs font-medium text-gray-500 mb-2">Missing</p>
                  <div className="flex flex-wrap gap-2">
                    {skillMatch.missing.map((s, i) => <SkillPill key={i} label={s} variant="missing" />)}
                  </div>
                </Card>
              )}

              <Card>
                <button
                  onClick={handleGetSuggestions}
                  disabled={suggestionsLoading}
                  className={`w-full py-2.5 rounded-xl font-medium text-white transition ${
                    suggestionsLoading ? 'bg-gray-300 cursor-not-allowed' : 'bg-violet-600 hover:bg-violet-700'
                  }`}
                >
                  {suggestionsLoading ? 'Generating Suggestions...' : 'Get AI Suggestions'}
                </button>
                {suggestionsError && <p className="text-red-600 text-sm font-medium mt-3">{suggestionsError}</p>}
              </Card>

              {suggestions && (
                <Card title="AI Suggestions">
                  <div className="flex flex-col gap-5 text-sm text-gray-700">
                    <div>
                      <p className="font-semibold text-gray-900 mb-1">Summary</p>
                      <p>{suggestions.summary}</p>
                    </div>
                    {suggestions.missingSkillsExplanation && (
                      <div>
                        <p className="font-semibold text-gray-900 mb-1">Why Missing Skills Matter</p>
                        <p>{suggestions.missingSkillsExplanation}</p>
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-gray-900 mb-1">Experience Improvements</p>
                      <ul className="list-disc list-inside space-y-1">
                        {suggestions.experienceImprovements?.map((item, i) => <li key={i}>{item}</li>)}
                      </ul>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 mb-1">Formatting Suggestions</p>
                      <ul className="list-disc list-inside space-y-1">
                        {suggestions.formattingSuggestions?.map((item, i) => <li key={i}>{item}</li>)}
                      </ul>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 mb-1">Actionable Next Steps</p>
                      <ul className="list-disc list-inside space-y-1">
                        {suggestions.actionableSteps?.map((item, i) => <li key={i}>{item}</li>)}
                      </ul>
                    </div>
                  </div>
                </Card>
              )}

              <Card title="Generate Professional Summary">
                <button
                  onClick={handleGenerateSummary}
                  disabled={summaryLoading}
                  className={`w-full py-2.5 rounded-xl font-medium text-white transition ${
                    summaryLoading ? 'bg-gray-300 cursor-not-allowed' : 'bg-teal-600 hover:bg-teal-700'
                  }`}
                >
                  {summaryLoading ? 'Generating...' : 'Generate Summary'}
                </button>

                {summaryError && <p className="text-red-600 text-sm font-medium mt-3">{summaryError}</p>}

                {generatedSummary && (
                  <div className="mt-4 p-4 bg-teal-50 border border-teal-100 rounded-xl text-sm text-gray-800">
                    {generatedSummary}
                  </div>
                )}
              </Card>

              <Card title="Improve This Text">
                <p className="text-xs text-gray-500 mb-2">Paste a bullet point, project line, or summary sentence from your resume:</p>
                <textarea
                  rows={3}
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  placeholder='e.g. "Built a Job Tracker."'
                  value={textToImprove}
                  onChange={(e) => setTextToImprove(e.target.value)}
                />

                <button
                  onClick={handleImproveText}
                  disabled={improveLoading}
                  className={`mt-3 w-full py-2.5 rounded-xl font-medium text-white transition ${
                    improveLoading ? 'bg-gray-300 cursor-not-allowed' : 'bg-amber-600 hover:bg-amber-700'
                  }`}
                >
                  {improveLoading ? 'Improving...' : 'Improve with AI'}
                </button>

                {improveError && <p className="text-red-600 text-sm font-medium mt-3">{improveError}</p>}

                {improvedResult && (
                  <div className="mt-4 flex flex-col gap-3">
                    <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl">
                      <p className="text-xs font-medium text-gray-400 mb-1">Before</p>
                      <p className="text-sm text-gray-600">{textToImprove}</p>
                    </div>
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
                      <p className="text-xs font-medium text-amber-600 mb-1">After</p>
                      <p className="text-sm text-gray-800">{improvedResult.improvedText}</p>
                    </div>
                    <p className="text-xs text-gray-500 italic">{improvedResult.whatChanged}</p>
                  </div>
                )}
              </Card>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;