from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.parser import extract_text
from app.analyzer import analyze_resume

app = FastAPI(title="ResuMetric API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
def health():
    return {"status": "ok", "service": "ResuMetric API"}

@app.post("/api/analyze")
async def analyze(
    resume: UploadFile = File(...),
    job_description: str = Form("")
):
    filename = resume.filename or ""
    if not filename.lower().endswith((".pdf", ".docx")):
        raise HTTPException(status_code=400, detail="Please upload a PDF or DOCX file.")
    content = await resume.read()
    if not content:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    if len(content) > 8 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File is too large. Maximum size is 8 MB.")
    try:
        text = extract_text(filename, content)
        result = analyze_resume(text, job_description[:20000])
        result["filename"] = filename
        result["extracted_text_preview"] = text[:2500]
        return result
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    except Exception:
        raise HTTPException(status_code=500, detail="Analysis failed unexpectedly. Check the backend terminal for details.")
