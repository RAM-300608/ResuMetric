from io import BytesIO
import re
import fitz
from docx import Document

def extract_text(filename: str, content: bytes) -> str:
    lower = filename.lower()
    if lower.endswith(".pdf"):
        chunks = []
        with fitz.open(stream=content, filetype="pdf") as doc:
            for page in doc:
                chunks.append(page.get_text("text"))
        text = "\n".join(chunks)
    elif lower.endswith(".docx"):
        doc = Document(BytesIO(content))
        paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
        for table in doc.tables:
            for row in table.rows:
                paragraphs.append(" | ".join(cell.text for cell in row.cells))
        text = "\n".join(paragraphs)
    else:
        raise ValueError("Unsupported file type. Upload a PDF or DOCX.")
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    if len(text.strip()) < 40:
        raise ValueError(
            "Very little text could be extracted. This may be a scanned PDF. "
            "Try an OCR-readable PDF or a DOCX file."
        )
    return text.strip()
