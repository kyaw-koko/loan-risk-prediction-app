"use client";

import { useState } from "react";

// ၁။ Backend သို့ ပို့မည့် Data Type သတ်မှတ်ခြင်း
interface LoanFormData {
  person_age: number;
  person_income: number;
  person_home_ownership: string;
  person_emp_length: number;
  loan_intent: string;
  loan_grade: string;
  loan_amnt: number;
  loan_int_rate: number;
  cb_person_default_on_file: string;
  cb_person_cred_hist_length: number;
}

// ၂။ Backend မှ ပြန်လာမည့် အဖြေ Type သတ်မှတ်ခြင်း
interface PredictionResult {
  risk_probability: number;
  risk_percentage: number;
  loan_approved: boolean;
  status_label: string;
}

export default function LoanRiskDashboard() {
  // မူလ Form တန်ဖိုးများ (Safe Profile ဖြင့် စတင်ထားသည်)
  const [formData, setFormData] = useState<LoanFormData>({
    person_age: 28,
    person_income: 85000,
    person_home_ownership: "OWN",
    person_emp_length: 6.0,
    loan_intent: "EDUCATION",
    loan_grade: "A",
    loan_amnt: 6000,
    loan_int_rate: 7.5,
    cb_person_default_on_file: "N",
    cb_person_cred_hist_length: 7,
  });

  const [result, setResult] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Input ပြောင်းလဲမှုများကို ဖမ်းယူခြင်း
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? parseFloat(value) || 0 : value,
    }));
  };

  // အစမ်းစမ်းသပ်ရန် Preset ခလုတ်များ
  const loadPreset = (type: "safe" | "risky") => {
    setResult(null);
    if (type === "safe") {
      setFormData({
        person_age: 28,
        person_income: 85000,
        person_home_ownership: "OWN",
        person_emp_length: 6.0,
        loan_intent: "EDUCATION",
        loan_grade: "A",
        loan_amnt: 6000,
        loan_int_rate: 7.5,
        cb_person_default_on_file: "N",
        cb_person_cred_hist_length: 7,
      });
    } else {
      setFormData({
        person_age: 21,
        person_income: 18000,
        person_home_ownership: "RENT",
        person_emp_length: 0.0,
        loan_intent: "PERSONAL",
        loan_grade: "D",
        loan_amnt: 12000,
        loan_int_rate: 16.5,
        cb_person_default_on_file: "Y",
        cb_person_cred_hist_length: 2,
      });
    }
  };

  // FastAPI Backend (/predict) သို့ လှမ်းပို့ခြင်း
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // loan_percent_income ကို အလိုအလျောက် တွက်ချက်ပေးခြင်း
    const loan_percent_income =
      formData.person_income > 0
        ? Number((formData.loan_amnt / formData.person_income).toFixed(2))
        : 0;

    try {
      const response = await fetch("http://127.0.0.1:8000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          loan_percent_income,
        }),
      });

      if (!response.ok) {
        throw new Error("Backend API နှင့် ချိတ်ဆက်ရာတွင် အမှားရှိနေပါသည်။");
      }

      const data: PredictionResult = await response.json();
      setResult(data);
    } catch (err) {
      setError(
        "FastAPI Server (Port 8000) ပွင့်နေခြင်း ရှိ/မရှိ ပြန်စစ်ပေးပါ။"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12">
      <div className="max-w-5xl mx-auto">
        {/* Header အပိုင်း */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-3 py-1 rounded-full">
              Kaggle S4E10 • LightGBM + FastAPI
            </span>
            <h1 className="text-3xl font-bold mt-3 text-white">
              AI Loan Eligibility & Risk Calculator
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              ချေးငွေလျှောက်ထားသူ၏ အချက်အလက်များကို သုံးသပ်၍ ဆုံးရှုံးနိုင်ခြေ (Default Risk) ကို ခန့်မှန်းပေးသည့်စနစ်
            </p>
          </div>

          {/* 1-Click Demo ခလုတ်များ */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => loadPreset("safe")}
              className="px-3 py-2 text-xs font-medium rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition"
            >
              Load Safe Profile
            </button>
            <button
              type="button"
              onClick={() => loadPreset("risky")}
              className="px-3 py-2 text-xs font-medium rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 transition"
            >
              Load Risky Profile
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* ဘယ်ဘက်ခြမ်း - Input Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6"
          >
            <h2 className="text-lg font-semibold text-white border-b border-slate-800 pb-3">
              Applicant & Loan Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Annual Income ($) — တစ်နှစ်ဝင်ငွေ
                </label>
                <input
                  type="number"
                  name="person_income"
                  value={formData.person_income}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Loan Amount ($) — ချေးယူမည့်ပမာဏ
                </label>
                <input
                  type="number"
                  name="loan_amnt"
                  value={formData.loan_amnt}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Interest Rate (%) — အတိုးနှုန်း
                </label>
                <input
                  type="number"
                  step="0.01"
                  name="loan_int_rate"
                  value={formData.loan_int_rate}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Loan Grade — ချေးငွေအဆင့်
                </label>
                <select
                  name="loan_grade"
                  value={formData.loan_grade}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  {["A", "B", "C", "D", "E", "F", "G"].map((g) => (
                    <option key={g} value={g}>
                      Grade {g}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Home Ownership — အိမ်ပိုင်ဆိုင်မှု
                </label>
                <select
                  name="person_home_ownership"
                  value={formData.person_home_ownership}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  <option value="RENT">RENT (အိမ်ငှား)</option>
                  <option value="OWN">OWN (ကိုယ်ပိုင်အိမ်)</option>
                  <option value="MORTGAGE">MORTGAGE (အပေါင်)</option>
                  <option value="OTHER">OTHER (အခြား)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Loan Intent — ချေးငွေရည်ရွယ်ချက်
                </label>
                <select
                  name="loan_intent"
                  value={formData.loan_intent}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  <option value="EDUCATION">EDUCATION (ပညာရေး)</option>
                  <option value="MEDICAL">MEDICAL (ကျန်းမာရေး)</option>
                  <option value="VENTURE">VENTURE (စီးပွားရေး)</option>
                  <option value="PERSONAL">PERSONAL (ကိုယ်ရေးကိုယ်တာ)</option>
                  <option value="DEBTCONSOLIDATION">DEBT CONSOLIDATION (အကြွေးဆပ်ရန်)</option>
                  <option value="HOMEIMPROVEMENT">HOME IMPROVEMENT (အိမ်ပြင်ရန်)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Age — အသက်
                </label>
                <input
                  type="number"
                  name="person_age"
                  value={formData.person_age}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Employment Length (Years) — အလုပ်သက်တမ်း
                </label>
                <input
                  type="number"
                  step="0.5"
                  name="person_emp_length"
                  value={formData.person_emp_length}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Previous Default on File — ယခင်ကြွေးကျန်မှတ်တမ်း
                </label>
                <select
                  name="cb_person_default_on_file"
                  value={formData.cb_person_default_on_file}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  <option value="N">No (မရှိပါ)</option>
                  <option value="Y">Yes (ရှိပါသည်)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Credit History Length (Years) — ခရက်ဒစ်သက်တမ်း
                </label>
                <input
                  type="number"
                  name="cb_person_cred_hist_length"
                  value={formData.cb_person_cred_hist_length}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white font-semibold rounded-xl transition cursor-pointer"
            >
              {loading ? "Analyzing Risk..." : "Analyze Loan Risk →"}
            </button>
          </form>

          {/* ညာဘက်ခြမ်း - Prediction Result Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white border-b border-slate-800 pb-3 mb-6">
                AI Risk Assessment
              </h2>

              {error && (
                <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm mb-4">
                  {error}
                </div>
              )}

              {!result && !error && (
                <div className="text-center py-12 text-slate-500 text-sm">
                  ဘယ်ဘက်မှ အချက်အလက်များကို ဖြည့်ပြီး <br />
                  <span className="text-slate-300 font-medium">
                    &quot;Analyze Loan Risk&quot;
                  </span>{" "}
                  ခလုတ်ကို နှိပ်ပါ။
                </div>
              )}

              {result && (
                <div className="space-y-6">
                  {/* Status Badge */}
                  <div
                    className={`p-4 rounded-xl border text-center ${
                      result.loan_approved
                        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                        : "bg-rose-500/10 border-rose-500/30 text-rose-300"
                    }`}
                  >
                    <p className="text-xs uppercase tracking-wider opacity-80">
                      Decision Status
                    </p>
                    <p className="text-xl font-bold mt-1">
                      {result.status_label}
                    </p>
                  </div>

                  {/* Risk Percentage Meter */}
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-slate-400">Default Risk Score</span>
                      <span className="font-bold text-white">
                        {result.risk_percentage}%
                      </span>
                    </div>
                    <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-500 ${
                          result.loan_approved ? "bg-emerald-500" : "bg-rose-500"
                        }`}
                        style={{
                          width: `${Math.min(result.risk_percentage, 100)}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Auto-calculated Ratio Info */}
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs space-y-2 text-slate-400">
                    <div className="flex justify-between">
                      <span>Loan-to-Income Ratio:</span>
                      <span className="text-slate-200 font-medium">
                        {formData.person_income > 0
                          ? (
                              (formData.loan_amnt / formData.person_income) *
                              100
                            ).toFixed(1)
                          : 0}
                        %
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Est. Annual Interest:</span>
                      <span className="text-slate-200 font-medium">
                        $
                        {(
                          formData.loan_amnt *
                          (formData.loan_int_rate / 100)
                        ).toFixed(0)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <p className="text-[11px] text-slate-500 mt-6 pt-4 border-t border-slate-800">
              Model: LightGBM Classifier (ROC-AUC: 0.9575)
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}