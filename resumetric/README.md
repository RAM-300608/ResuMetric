# ResuMetric — AI Resume Analyzer

A separated frontend/backend starter project:
- **Frontend:** React + Vite + TypeScript + custom CSS
- **Backend:** Python + FastAPI
- **Resume parsing:** PyMuPDF (PDF), python-docx (DOCX)
- **Matching:** TF-IDF + cosine similarity
- **Scoring:** transparent heuristic score (not a real ATS score)

## Requirements
- Python 3.10+
- Node.js 18+
- npm

## 1. Start the backend (Windows PowerShell)

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

If PowerShell blocks activation, run:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

Backend docs: http://localhost:8000/docs

## 2. Start the frontend (open a second terminal)

```powershell
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite (usually http://localhost:5173).

## Features included
- Separate React frontend and FastAPI backend
- PDF/DOCX upload with validation
- Resume text extraction
- Job-description comparison using TF-IDF/cosine similarity
- Explainable score breakdown
- Skills found / missing (starter keyword dictionary)
- AI-style recommendations generated from deterministic rules
- Interactive dashboard, charts, animated score, custom desktop cursor
- Downloadable JSON analysis report

## Important limitations
This is a functional starter, not a production hiring product:
- Scanned PDFs need OCR; currently they are detected and reported as having little/no extractable text.
- Skill extraction uses a starter dictionary and can miss synonyms/context.
- The score is an explainable heuristic, not an ATS prediction or hiring probability.
- No LLM API is configured. Suggestions are rule-based and must be reviewed.
- Files are processed in memory and are not saved to disk or database.
- Add authentication, rate limiting, malware scanning, retention controls and stronger privacy review before public deployment.

## Project structure

```text
resumetric/
  frontend/
    src/
      components/
      App.tsx
      main.tsx
      styles.css
    package.json
    index.html
    vite.config.ts
  backend/
    app/
      main.py
      parser.py
      analyzer.py
    requirements.txt
```

## API
`POST /api/analyze`
- multipart `resume`: PDF or DOCX
- form field `job_description`: optional text
- Returns extracted profile, skills, score, score breakdown, recommendations and match details.

`GET /api/health`
- health check
