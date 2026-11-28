# AI Loan Risk Prediction App

A full-stack machine learning web application that predicts loan default probability and assesses borrower eligibility in real time. Built with a **FastAPI + LightGBM** inference backend and a **Next.js + TypeScript + Tailwind CSS** interactive dashboard.

---

## Overview

Evaluating credit risk requires analyzing borrower demographics, financial ratios, credit history, and loan terms simultaneously. This application pairs a gradient-boosted decision tree model trained on the **Kaggle Playground Series S4E10** loan approval dataset (`ROC-AUC: 0.9575`) with a responsive dark-mode web interface where users can test applicant profiles, load one-click Safe/Risky presets, and inspect real-time risk scores.

---

## Key Features & ML Pipeline

### Interactive Dashboard (`frontend/`)
- **Real-Time Risk Assessment:** Submits applicant and loan parameters to the FastAPI backend and visualizes default probability (`%`), approval decision (`Approved` / `Rejected`), and a dynamic risk meter.
- **1-Click Demo Presets:** Instant **Load Safe Profile** and **Load Risky Profile** buttons for quick testing and demonstrations.
- **Automated Financial Metrics:** Automatically computes `loan_percent_income` (loan-to-income ratio) and estimated annual interest cost in the UI prior to inference.
- **Bilingual Field Labels:** Supports clear English and Myanmar (Burmese) field labels across all 10 borrower inputs.

### Machine Learning & Inference Pipeline (`backend/`)
1. **Model:** `LGBMClassifier` (`lightgbm`, 500 estimators, `learning_rate=0.05`, `num_leaves=31`, `random_state=42`) serialized in `backend/loan_lgbm_model.pkl` with reported validation **ROC-AUC: 0.9575**.
2. **Categorical Encoding:** `OrdinalEncoder` (`scikit-learn`) serialized in `backend/loan_ordinal_encoder.pkl`, transforming:
   - `person_home_ownership` (`MORTGAGE`, `OTHER`, `OWN`, `RENT`)
   - `loan_intent` (`DEBTCONSOLIDATION`, `EDUCATION`, `HOMEIMPROVEMENT`, `MEDICAL`, `PERSONAL`, `VENTURE`)
   - `loan_grade` (`A`–`G`)
   - `cb_person_default_on_file` (`N`, `Y`)
3. **Feature Engineering at Inference Time:**
   - `income_to_loan_ratio = person_income / (loan_amnt + 1)`
   - `estimated_interest_cost = loan_amnt * (loan_int_rate / 100.0)`
4. **Prediction & Decision Logic:**
   - Aligns the 13 input and engineered columns to `model.feature_name_`.
   - Computes default probability via `model.predict_proba(input_df)[0, 1]`.
   - Approves applications when default probability `< 0.5` (`loan_approved = True`) and flags high-risk applications at `>= 0.5`.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend API** | Python, FastAPI, Uvicorn, Pydantic |
| **ML & Data** | LightGBM (`LGBMClassifier`), scikit-learn (`OrdinalEncoder`), pandas, NumPy, joblib |
| **Frontend** | Next.js 16 (App Router + Turbopack), React 19, TypeScript 5, Tailwind CSS 4 |

---

## Project Structure

```text
loan-risk-app/
├── backend/
│   ├── main.py                      # FastAPI app, CORS config, feature engineering, /predict endpoint
│   ├── loan_lgbm_model.pkl          # Trained LightGBM classifier artifact
│   ├── loan_ordinal_encoder.pkl     # Fitted scikit-learn OrdinalEncoder artifact
│   ├── requirements.txt             # Python dependencies
│   ├── test_load.py                 # Standalone script to verify model/encoder loading
│   └── test.py                      # Early draft script
├── frontend/
│   ├── src/app/
│   │   ├── page.tsx                 # Loan Risk Dashboard UI & API integration
│   │   ├── layout.tsx               # Root Next.js layout & Geist fonts
│   │   └── globals.css              # Tailwind CSS entry styles
│   ├── public/                      # Static SVG assets
│   ├── package.json                 # Node.js dependencies & scripts
│   ├── next.config.ts               # Next.js + Turbopack configuration
│   └── tsconfig.json                # TypeScript configuration
├── .gitignore                       # Git ignore rules for Python, Node/Next.js, env, and IDE files
└── README.md
```

---

## API Endpoints

### `POST /predict`
Evaluates a loan application and returns the predicted default probability and approval status.

Interactive Swagger documentation is also available automatically at `http://127.0.0.1:8000/docs` when the backend server is running.

#### Sample Request (`application/json`)

```json
{
  "person_age": 28,
  "person_income": 85000,
  "person_home_ownership": "OWN",
  "person_emp_length": 6.0,
  "loan_intent": "EDUCATION",
  "loan_grade": "A",
  "loan_amnt": 6000,
  "loan_int_rate": 7.5,
  "loan_percent_income": 0.07,
  "cb_person_default_on_file": "N",
  "cb_person_cred_hist_length": 7
}
```

#### Sample Response (`200 OK`)

```json
{
  "risk_probabiltiy": 0.0012,
  "risk_percentage": 0.12,
  "loan_approved": true,
  "status_level": "low risk (Approved)"
}
```

---

## Local Setup

### Prerequisites
- **Python 3.10+** (verified with Python venv)
- **Node.js 20+** and **npm**

### 1. Clone the Repository

```bash
git clone https://github.com/kyaw-koko/loan-risk-prediction-app.git
cd loan-risk-prediction-app
```

### 2. Start the Backend (FastAPI)

Create and activate a virtual environment, install dependencies, and run Uvicorn from the `backend/` directory:

**Windows (PowerShell):**
```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r backend/requirements.txt
cd backend
uvicorn main:app --reload
```

**macOS / Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
pip install -r backend/requirements.txt
cd backend
uvicorn main:app --reload
```

The API server will be running at `http://127.0.0.1:8000` (Swagger UI at `http://127.0.0.1:8000/docs`).

### 3. Start the Frontend (Next.js)

In a separate terminal, install frontend packages and launch the development server:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` in your browser to use the dashboard.
