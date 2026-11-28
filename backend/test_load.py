import joblib

# သိမ်းထားသော Model နှင့် Encoder ကို ပြန်ဖတ်ခြင်း
model = joblib.load('loan_lgbm_model.pkl')
encoder = joblib.load('loan_ordinal_encoder.pkl')

print("✅ Model နှင့် Encoder ကို အောင်မြင်စွာ ဖတ်ပြီးပါပြီ!")
print("Model expects features:", model.feature_name_)