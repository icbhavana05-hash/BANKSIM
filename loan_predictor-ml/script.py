import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.metrics import classification_report, accuracy_score
import tensorflow as tf
from tensorflow.keras import layers, models
import joblib
import os

# ==============================
# 1️⃣ Train model if not saved
# ==============================
if not os.path.exists("loan_nn_model.h5"):
    print("🔄 Training new Neural Network model...")

    df = pd.read_csv("loan_approval_dataset.csv")
    df.columns = df.columns.str.strip()
    for col in df.select_dtypes(include=['object']).columns:
        df[col] = df[col].str.strip()

    df = df.drop(columns=["loan_id"])
    X = df.drop(columns=["loan_status"])
    y = df["loan_status"].map({'Approved': 1, 'Rejected': 0})

    categorical_cols = ["education", "self_employed"]
    numeric_cols = [c for c in X.columns if c not in categorical_cols]

    preprocessor = ColumnTransformer([
        ("num", StandardScaler(), numeric_cols),
        ("cat", OneHotEncoder(handle_unknown="ignore"), categorical_cols)
    ])

    X_preprocessed = preprocessor.fit_transform(X)
    joblib.dump(preprocessor, "loan_preprocessor.pkl")

    X_train, X_test, y_train, y_test = train_test_split(
        X_preprocessed, y, test_size=0.2, random_state=42, stratify=y
    )

    # Handle imbalance
    neg, pos = np.bincount(y_train)
    total = neg + pos
    weight_for_0 = (1 / neg) * (total / 2.0)
    weight_for_1 = (1 / pos) * (total / 2.0)
    class_weights = {0: weight_for_0, 1: weight_for_1}

    # Build Neural Network
    model = models.Sequential([
        layers.Input(shape=(X_train.shape[1],)),
        layers.Dense(32, activation='relu'),
        layers.Dropout(0.2),
        layers.Dense(16, activation='relu'),
        layers.Dense(1, activation='sigmoid')
    ])

    model.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])

    history = model.fit(
        X_train, y_train,
        epochs=40,
        batch_size=32,
        validation_data=(X_test, y_test),
        class_weight=class_weights,
        verbose=1
    )

    y_pred = (model.predict(X_test) > 0.5).astype(int)
    print("\n✅ Test Accuracy:", accuracy_score(y_test, y_pred))
    print(classification_report(y_test, y_pred, target_names=["Rejected", "Approved"]))

    model.save("loan_nn_model.h5")
    print("💾 Model saved as loan_nn_model.h5")

else:
    print("✅ Using saved model...")

# ==============================
# 2️⃣ Real-time input
# ==============================
model = tf.keras.models.load_model("loan_nn_model.h5")
preprocessor = joblib.load("loan_preprocessor.pkl")

print("\n--- Enter Loan Application Details ---")
def get_input(prompt, dtype=float):
    while True:
        val = input(prompt)
        try:
            return dtype(val)
        except ValueError:
            print("❌ Invalid input, please try again.")

no_of_dependents = int(get_input("No. of dependents: ", int))
education = input("Education (Graduate/Not Graduate): ").strip().capitalize()
self_employed = input("Self Employed? (Yes/No): ").strip().capitalize()
income_annum = get_input("Annual Income (₹): ", float)
loan_amount = get_input("Loan Amount (₹): ", float)
loan_term = get_input("Loan Term (months): ", float)
cibil_score = get_input("CIBIL Score: ", float)
residential_assets_value = get_input("Residential Assets Value (₹): ", float)
commercial_assets_value = get_input("Commercial Assets Value (₹): ", float)
luxury_assets_value = get_input("Luxury Assets Value (₹): ", float)
bank_asset_value = get_input("Bank Asset Value (₹): ", float)

input_df = pd.DataFrame([{
    "no_of_dependents": no_of_dependents,
    "education": education,
    "self_employed": self_employed,
    "income_annum": income_annum,
    "loan_amount": loan_amount,
    "loan_term": loan_term,
    "cibil_score": cibil_score,
    "residential_assets_value": residential_assets_value,
    "commercial_assets_value": commercial_assets_value,
    "luxury_assets_value": luxury_assets_value,
    "bank_asset_value": bank_asset_value
}])

input_processed = preprocessor.transform(input_df)
pred_proba = model.predict(input_processed)[0][0]
prediction = 1 if pred_proba >= 0.5 else 0

print("\n--- Prediction Result ---")
if prediction == 1:
    print(f"✅ Loan Approved! (Confidence: {pred_proba*100:.2f}%)")
else:
    print(f"❌ Loan Rejected! (Confidence: {(1-pred_proba)*100:.2f}%)")

print(f"\n📊 Approval Probability: {pred_proba*100:.2f}%")
print(f"📊 Rejection Probability: {(1-pred_proba)*100:.2f}%")
