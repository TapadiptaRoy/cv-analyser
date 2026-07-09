# CV Analyser — AI Resume Analyzer / ATS Checker

A full-stack web app that analyzes resumes against job descriptions, generates an ATS compatibility score, and produces AI-powered feedback using Claude.

**Live demo:** https://cv-analyser-ruddy.vercel.app

---

## Features

- **Resume Upload** — parses PDF and DOCX resumes
- **ATS Score** — weighted score (0–100) combining keyword match, section completeness, and content quality
- **Keyword Matching & Skill Gap Analysis** — compares resume skills against a pasted job description across 175+ recognized skills spanning web dev, cloud/DevOps, AI/ML, data, mobile, and more
- **AI Suggestions** — Claude-generated feedback on resume strength, missing skills, and formatting
- **Generate Professional Summary** — writes a tailored 2–3 line summary from the full resume
- **Improve This Text** — rewrites any pasted bullet point or summary line for stronger phrasing

---

## Tech Stack

**Frontend**
- React + Vite
- Tailwind CSS
- Axios

**Backend**
- Node.js + Express
- `pdf-parse` / `mammoth` for resume text extraction
- Custom regex-based section detection and skill extraction engine
- Anthropic SDK (Claude API) for AI-generated feedback

**Deployment**
- Frontend: Vercel
- Backend: Render

---

## Project Structure

```
cv-analyser/
├── backend/
│   ├── index.js                 # Express app entry point
│   ├── routes/
│   │   ├── resume.js            # Upload, parse, score, match
│   │   ├── suggestions.js       # AI suggestions endpoint
│   │   ├── summary.js           # AI summary generation endpoint
│   │   └── rewrite.js           # AI text-improvement endpoint
│   └── utils/
│       ├── cleanText.js         # Text cleanup/normalization
│       ├── extractInfo.js       # Contact info + skills extraction
│       ├── extractExperience.js
│       ├── extractEducation.js
│       ├── sectionSplitter.js   # Resume section detection
│       ├── skillsList.js        # 175+ skill taxonomy
│       ├── skillExtractor.js
│       ├── matchSkills.js       # Keyword matching / skill gap
│       ├── atsScore.js          # ATS scoring engine
│       ├── callClaude.js        # Claude API wrapper
│       ├── buildSuggestionsPrompt.js
│       ├── buildSummaryPrompt.js
│       └── buildRewritePrompt.js
└── frontend/
    └── src/
        ├── App.jsx               # Main application UI
        └── ...
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com)

### 1. Clone the repo
```bash
git clone https://github.com/TapadiptaRoy/cv-analyser.git
cd cv-analyser
```

### 2. Backend setup
```bash
cd backend
npm install
```

Create `backend/.env`:
```
ANTHROPIC_API_KEY=your_api_key_here
PORT=5000
FRONTEND_URL=http://localhost:5173
```

Run the backend:
```bash
npm run dev
```

### 3. Frontend setup
```bash
cd ../frontend
npm install
```

Create `frontend/.env`:
```
VITE_API_URL=http://localhost:5000
```

Run the frontend:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/resume/parse` | Upload a resume (+ optional job description), returns parsed data, skill match, and ATS score |
| `POST` | `/api/resume/suggestions` | Generate AI feedback based on parsed resume data |
| `POST` | `/api/resume/generate-summary` | Generate a professional summary from the full resume |
| `POST` | `/api/resume/rewrite` | Improve a single pasted line of resume text |

---

## How the ATS Score Works

The score (out of 100) combines three weighted components:

| Component | Weight | What it measures |
|---|---|---|
| Keyword Match | 40 | Overlap between resume skills and job description requirements |
| Completeness | 30 | Presence of contact info, skills, experience, and education sections |
| Content Quality | 30 | Resume length, quantifiable achievements, and use of action verbs |

Rule-based scoring and matching run entirely without AI (fast, deterministic, no API cost). The Claude API is used only for the natural-language feedback features (Suggestions, Summary, Rewrite).

---

## Notes & Known Limitations

- The skill taxonomy is a maintained list, not a fully dynamic NLP model — uncommon or brand-new tools may not be recognized
- Free-tier backend hosting (Render) spins down after inactivity; the first request after idling may take 20–30 seconds
- Resume uploads are limited to 5MB and PDF/DOCX formats only

---

## License

This project is for personal/portfolio use.
