from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List
import uvicorn
import services.parser as parser
import services.ai_engine as ai_engine

app = FastAPI(title="AI Resume Screener API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/analyze")
async def analyze_resumes(
    jd_text: str = Form(...),
    files: List[UploadFile] = File(...)
):
    results = []
    for file in files:
        try:
            content = await file.read()
            text = parser.extract_text(file.filename, content)
            
            if not text.strip():
                results.append({
                    "candidate_name": file.filename,
                    "error": "Could not extract text from file.",
                    "score": 0,
                    "recommendation": "Not Fit"
                })
                continue
                
            analysis = ai_engine.analyze_resume(jd_text, text)
            results.append(analysis)
            
        except Exception as e:
            results.append({
                "candidate_name": file.filename,
                "error": str(e),
                "score": 0,
                "recommendation": "Not Fit"
            })
            
    # Rank by score descending
    results.sort(key=lambda x: x.get("score", 0), reverse=True)
    return results

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
