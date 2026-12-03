import re
from collections import Counter
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

SKILLS = [
    "python", "java", "javascript", "typescript", "c++", "c", "sql",
    "html", "css", "react", "node.js", "fastapi", "flask", "django",
    "machine learning", "deep learning", "natural language processing",
    "nlp", "data analysis", "pandas", "numpy", "scikit-learn",
    "tensorflow", "pytorch", "git", "github", "docker", "aws",
    "azure", "communication", "leadership", "problem solving",
    "communication skills", "rest api", "mongodb", "sqlite", "postgresql"
]

SECTION_TERMS = {
    "Contact": ["@", "phone", "linkedin", "github"],
    "Education": ["education", "university", "college", "bachelor", "degree"],
    "Skills": ["skills", "technologies", "technical skills"],
    "Experience": ["experience", "employment", "internship", "work history"],
    "Projects": ["projects", "project"],
    "Certifications": ["certification", "certifications", "certificate"]
}

def _terms(text: str):
    return set(re.findall(r"[a-zA-Z][a-zA-Z0-9+#.]*", text.lower()))

def analyze_resume(text: str, job_description: str = ""):
    lower = text.lower()
    found = sorted({s for s in SKILLS if s in lower})
    job_lower = job_description.lower()
    job_skills = sorted({s for s in SKILLS if s in job_lower})
    matched = sorted(set(found) & set(job_skills))
    missing = sorted(set(job_skills) - set(found))

    sections = {}
    for name, terms in SECTION_TERMS.items():
        sections[name] = any(term in lower for term in terms)

    section_score = round(sum(sections.values()) / len(sections) * 100)
    keyword_score = round(len(matched) / max(len(job_skills), 1) * 100) if job_description.strip() else 0

    similarity = 0
    if job_description.strip():
        try:
            matrix = TfidfVectorizer(stop_words="english", ngram_range=(1, 2)).fit_transform([text, job_description])
            similarity = round(float(cosine_similarity(matrix[0:1], matrix[1:2])[0][0]) * 100)
        except ValueError:
            similarity = 0

    # Without a job description, report resume completeness only.
    if job_description.strip():
        score = round(0.35 * keyword_score + 0.35 * similarity + 0.30 * section_score)
        breakdown = {
            "Skills alignment": round(keyword_score),
            "Text similarity": similarity,
            "Section completeness": section_score
        }
    else:
        score = section_score
        breakdown = {"Section completeness": section_score}

    email_match = re.search(r"[\w.+-]+@[\w-]+\.[\w.-]+", text)
    phone_match = re.search(r"(?<!\w)(?:\+?\d[\d\s().-]{7,}\d)(?!\w)", text)
    profile = {
        "email": email_match.group(0) if email_match else None,
        "phone": phone_match.group(0).strip() if phone_match else None,
        "word_count": len(text.split()),
        "sections": sections
    }

    recommendations = []
    if not sections["Projects"]:
        recommendations.append("Add a Projects section with 2–3 relevant projects and measurable outcomes.")
    if not sections["Experience"]:
        recommendations.append("If you have limited work experience, include internships, volunteering or practical experience.")
    if not sections["Certifications"]:
        recommendations.append("Add relevant certifications only if you have completed them.")
    if not email_match:
        recommendations.append("Add a professional email address in your contact section.")
    if job_description.strip() and missing:
        recommendations.append("Review these job-related skills and add only those you genuinely possess: " + ", ".join(missing[:10]) + ".")
    if not recommendations:
        recommendations.append("Your resume includes the main sections detected by this starter analyzer. Refine bullets with specific actions and measurable outcomes.")

    return {
        "score": score,
        "score_label": "Resume quality estimate" if not job_description.strip() else "Job description alignment estimate",
        "breakdown": breakdown,
        "profile": profile,
        "skills": {"found": found, "job_required": job_skills, "matched": matched, "missing": missing},
        "sections": sections,
        "similarity": similarity if job_description.strip() else None,
        "recommendations": recommendations,
        "disclaimer": "This is an explainable heuristic estimate, not an official ATS score, hiring prediction or guarantee."
    }
