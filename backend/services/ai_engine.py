import os
import json
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

def analyze_resume(jd_text: str, resume_text: str):
    prompt = f"""
    You are an expert HR recruiter and AI screening assistant.
    Your task is to analyze the following candidate resume against the provided Job Description (JD).
    
    Job Description:
    {jd_text}
    
    Candidate Resume:
    {resume_text}
    
    Output the analysis in strictly valid JSON format with the following keys:
    - candidate_name: (string)
    - score: (number, 0-100)
    - strengths: (array of 2-3 strings)
    - gaps: (array of 2-3 strings)
    - recommendation: ("Strong Fit", "Moderate Fit", or "Not Fit")
    
    Respond only with JSON. Do not include any explanations.
    """
    
    completion = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0.1,
        response_format={"type": "json_object"}
    )
    
    return json.loads(completion.choices[0].message.content)
