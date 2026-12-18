from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from ai_service import ask_gemini

import models
from database import engine, get_db

models.Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://mortgageassistant.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
@app.get("/")
def home():
    return {"message": "Mortgage API is running"}


# CREATE ENQUIRY
@app.post("/enquiries")
def create_enquiry(enquiry: dict, db: Session = Depends(get_db)):

    new_enquiry = models.Enquiry(
        id=enquiry["id"],
        full_name=enquiry["fullName"],
        email=enquiry["email"],
        loan_amount=enquiry["loanAmount"],
        employment_type=enquiry["employmentType"],
        status=enquiry["status"],
        enquiry_date=enquiry["date"]
    )

    db.add(new_enquiry)
    db.commit()
    db.refresh(new_enquiry)

    return {
        "message": "Enquiry submitted successfully",
        "data": enquiry
    }


# GET ALL ENQUIRIES
@app.get("/enquiries")
def get_enquiries(db: Session = Depends(get_db)):

    enquiries = db.query(models.Enquiry).all()

    return [
        {
            "id": item.id,
            "fullName": item.full_name,
            "email": item.email,
            "loanAmount": float(item.loan_amount),
            "employmentType": item.employment_type,
            "status": item.status,
            "date": item.enquiry_date
        }
        for item in enquiries
    ]

@app.post("/ask-ai")
def ask_ai(data: dict):

    question = data.get("question")

    if not question:
        raise HTTPException(
            status_code=400,
            detail="Question is required"
        )

    answer = ask_gemini(question)

    return {
        "question": question,
        "answer": answer
    }