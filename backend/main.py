from pathlib import Path
import joblib 
import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="AI loan risk prediction")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = Path(__file__).resolve().parent
model = joblib.load(BASE_DIR / "loan_lgbm_model.pkl" )
encoder = joblib.load(BASE_DIR / "loan_ordinal_encoder.pkl")

class LoanApplication(BaseModel):
    person_age: int
    person_income: int
    person_home_ownership: str
    person_emp_length: float
    loan_intent: str                 # ဥပမာ - "EDUCATION", "MEDICAL", "PERSONAL"
    loan_grade: str                  # ဥပမာ - "A", "B", "C"
    loan_amnt: int
    loan_int_rate: float
    loan_percent_income: float
    cb_person_default_on_file: str   # "Y" သို့မဟုတ် "N"
    cb_person_cred_hist_length: int
    
@app.post("/predict")
def predict_loan_risk(data: LoanApplication):
    input_df = pd.DataFrame([data.model_dump()])
    
    cat_cols = [
        "person_home_ownership",
        "loan_intent",
        "loan_grade",
        "cb_person_default_on_file"
    ]
    
    input_df[cat_cols] = encoder.transform(input_df[cat_cols])
    
    input_df["income_to_loan_ratio"] = input_df["person_income"] / (input_df["loan_amnt"]+1)
    input_df["estimated_interest_cost"] = input_df["loan_amnt"] * (input_df["loan_int_rate"] / 100.0)
    
    input_df = input_df[model.feature_name_]
    risk_prob = float(model.predict_proba(input_df)[0,1])
    
    return {
         "risk_probabiltiy" : round(risk_prob, 4),
         "risk_percentage": round(risk_prob * 100, 2),
         "loan_approved" : bool(risk_prob < 0.5),
         "status_level" :   "High risk (Rejected)" if risk_prob >= 0.5 else "low risk (Approved)"
         
     }
    
    

